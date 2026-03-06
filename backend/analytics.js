import pool from './src/config/db.js';

try {
  const result = await pool.query(
    'SELECT short_code, original_url, click_count, created_at FROM urls ORDER BY click_count DESC'
  );

  console.log('\n=== Click Analytics Summary ===\n');
  console.log('Total URLs:', result.rows.length);
  console.log('\nTop URLs by Clicks:\n');
  
  result.rows.forEach((row, index) => {
    console.log(`${index + 1}. ${row.short_code}`);
    console.log(`   URL: ${row.original_url}`);
    console.log(`   Clicks: ${row.click_count}`);
    console.log(`   Created: ${row.created_at.toISOString()}`);
    console.log('');
  });
  
  const totalClicks = result.rows.reduce((sum, row) => sum + row.click_count, 0);
  console.log(`Total Clicks Across All URLs: ${totalClicks}`);
  
} catch (error) {
  console.error('Error:', error);
} finally {
  await pool.end();
}
