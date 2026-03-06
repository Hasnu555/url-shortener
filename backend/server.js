import express from 'express';
import dotenv from 'dotenv';
import { rateLimit } from 'express-rate-limit';
import pool from './src/config/db.js';
import urlRoutes from './src/routes/urlRoutes.js';
import redisClient from './src/config/redis.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT ||3000;

// Trust proxy - required when behind Nginx
app.set('trust proxy', 1);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting configuration
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // 100 requests per minute
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Database connected successfully');
  }
});

// Routes with rate limiting
app.use('/api', apiLimiter, urlRoutes);

// Basic health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Redirect route - must be last to avoid catching other routes
app.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;

    // Check Redis cache first
    const cachedUrl = await redisClient.get(`url:${shortCode}`);
    
    if (cachedUrl) {
      console.log('Cache hit for:', shortCode);
      
      // Check expiration even for cached URLs
      const expiryCheck = await pool.query(
        'SELECT expires_at FROM urls WHERE short_code = $1',
        [shortCode]
      );
      
      if (expiryCheck.rows.length > 0 && expiryCheck.rows[0].expires_at) {
        const expiresAt = new Date(expiryCheck.rows[0].expires_at);
        if (expiresAt < new Date()) {
          // Remove from cache if expired
          await redisClient.del(`url:${shortCode}`);
          return res.status(410).send('Link has expired');
        }
      }
      
      // Update click count asynchronously (non-blocking)
      pool.query(
        'UPDATE urls SET click_count = click_count + 1 WHERE short_code = $1',
        [shortCode]
      ).catch(err => console.error('Error updating click count:', err));
      
      return res.redirect(cachedUrl);
    }

    console.log('Cache miss for:', shortCode);
    
    // If not in cache, query PostgreSQL
    const result = await pool.query(
      'SELECT * FROM urls WHERE short_code=$1',
      [shortCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).send('URL not found');
    }

    const urlData = result.rows[0];
    
    // Check if URL has expired
    if (urlData.expires_at) {
      const expiresAt = new Date(urlData.expires_at);
      if (expiresAt < new Date()) {
        return res.status(410).send('Link has expired');
      }
    }
    
    const originalUrl = urlData.original_url;
    
    // Update click count
    await pool.query(
      'UPDATE urls SET click_count = click_count + 1 WHERE short_code = $1',
      [shortCode]
    );
    
    // Store in Redis cache with 1 hour expiration
    await redisClient.setEx(`url:${shortCode}`, 3600, originalUrl);
    
    res.redirect(originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Server error');
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
