import pool from './src/config/db.js';

try {
  // Get rate limit configuration
  const rateLimitWindow = process.env.RATE_LIMIT_WINDOW_MS || 60000;
  const maxRequests = process.env.RATE_LIMIT_MAX_REQUESTS || 100;
  
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║         Rate Limiting Configuration            ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  
  console.log(`Window: ${rateLimitWindow}ms (${rateLimitWindow / 1000} seconds)`);
  console.log(`Max Requests: ${maxRequests} per window`);
  console.log(`\nRate Limit: ${maxRequests} requests per ${rateLimitWindow / 1000} seconds`);
  
  console.log('\n───────────────────────────────────────────────────');
  console.log('Response Headers:');
  console.log('  • RateLimit-Limit: Maximum requests per window');
  console.log('  • RateLimit-Remaining: Requests remaining');
  console.log('  • RateLimit-Reset: Unix timestamp when limit resets');
  
  console.log('\n───────────────────────────────────────────────────');
  console.log('When Limit Exceeded:');
  console.log('  • Status Code: 429 (Too Many Requests)');
  console.log('  • Message: "Too many requests from this IP, please try again later."');
  
  console.log('\n───────────────────────────────────────────────────');
  console.log('Protected Endpoints:');
  console.log('  • POST /api/shorten - Create short URL');
  console.log('  • All /api/* routes');
  
  console.log('\n───────────────────────────────────────────────────');
  console.log('Unprotected Endpoints:');
  console.log('  • GET /:shortCode - Redirect (no limit)');
  console.log('  • GET /health - Health check (no limit)');
  
  console.log('\n╚════════════════════════════════════════════════╝\n');
  
} catch (error) {
  console.error('Error:', error);
} finally {
  // Don't close pool if it's not open
  if (pool.totalCount > 0) {
    await pool.end();
  }
}
