import pool from './src/config/db.js';

const shortCode = process.argv[2];

if (!shortCode) {
  console.error('Please provide a short code');
  process.exit(1);
}

try {
  const result = await pool.query(
    'SELECT short_code, original_url, click_count, created_at FROM urls WHERE short_code = $1',
    [shortCode]
  );

  if (result.rows.length === 0) {
    console.log('URL not found');
  } else {
    console.log('URL Analytics:');
    console.log('Short Code:', result.rows[0].short_code);
    console.log('Original URL:', result.rows[0].original_url);
    console.log('Click Count:', result.rows[0].click_count);
    console.log('Created At:', result.rows[0].created_at);
  }
} catch (error) {
  console.error('Error:', error);
} finally {
  await pool.end();
}
