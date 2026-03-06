import pool from './src/config/db.js';
import { nanoid } from 'nanoid';

try {
  // Create a URL that's already expired
  const shortCode = nanoid(6);
  const expiredTime = new Date();
  expiredTime.setHours(expiredTime.getHours() - 1); // 1 hour ago
  
  await pool.query(
    'INSERT INTO urls (id, short_code, original_url, expires_at) VALUES (gen_random_uuid(), $1, $2, $3)',
    [shortCode, 'https://expired-link.example.com', expiredTime]
  );
  
  console.log(`\n✅ Created EXPIRED test link: http://localhost:3000/${shortCode}`);
  console.log(`   Original URL: https://expired-link.example.com`);
  console.log(`   Expired at: ${expiredTime.toISOString()}`);
  console.log(`\nTest this link - it should return 410 Gone`);
  
} catch (error) {
  console.error('Error:', error);
} finally {
  await pool.end();
}
