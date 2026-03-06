import pool from './src/config/db.js';

try {
  const result = await pool.query(`
    SELECT 
      short_code, 
      original_url, 
      expires_at,
      CASE 
        WHEN expires_at IS NULL THEN 'Never expires'
        WHEN expires_at < NOW() THEN 'EXPIRED'
        ELSE 'Active'
      END as status,
      click_count,
      created_at
    FROM urls 
    ORDER BY created_at DESC
  `);

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('           URL Shortener - All Links Status           ');
  console.log('═══════════════════════════════════════════════════════\n');
  
  result.rows.forEach((row, index) => {
    const statusColor = row.status === 'EXPIRED' ? '🔴' : row.status === 'Never expires' ? '🟢' : '🟡';
    console.log(`${statusColor} ${row.short_code} - ${row.status}`);
    console.log(`   URL: ${row.original_url}`);
    console.log(`   Clicks: ${row.click_count}`);
    if (row.expires_at) {
      console.log(`   Expires: ${new Date(row.expires_at).toISOString()}`);
    }
    console.log('');
  });
  
  const stats = {
    total: result.rows.length,
    expired: result.rows.filter(r => r.status === 'EXPIRED').length,
    active: result.rows.filter(r => r.status === 'Active').length,
    permanent: result.rows.filter(r => r.status === 'Never expires').length
  };
  
  console.log('───────────────────────────────────────────────────────');
  console.log(`Total Links: ${stats.total}`);
  console.log(`🟢 Permanent: ${stats.permanent} | 🟡 Active: ${stats.active} | 🔴 Expired: ${stats.expired}`);
  console.log('═══════════════════════════════════════════════════════\n');
  
} catch (error) {
  console.error('Error:', error);
} finally {
  await pool.end();
}
