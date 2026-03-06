// Test rate limiting by making multiple requests
const numRequests = 105; // Exceed the limit of 100
let successCount = 0;
let rateLimitedCount = 0;

console.log(`\n╔════════════════════════════════════════════════╗`);
console.log(`║      Testing Rate Limiting (100 req/min)      ║`);
console.log(`╚════════════════════════════════════════════════╝\n`);
console.log(`Making ${numRequests} requests to test rate limiting...\n`);

const testRequests = async () => {
  for (let i = 1; i <= numRequests; i++) {
    try {
      const response = await fetch('http://localhost:3000/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          url: `https://example.com/test-${i}`
        })
      });

      if (response.ok) {
        successCount++;
        if (i % 10 === 0) {
          console.log(`✅ Request ${i}: Success (Total: ${successCount})`);
        }
      } else if (response.status === 429) {
        rateLimitedCount++;
        if (rateLimitedCount === 1) {
          console.log(`\n⚠️  Rate limit reached at request ${i}`);
          const body = await response.text();
          console.log(`   Response: ${body}`);
        }
      }
    } catch (error) {
      console.error(`❌ Request ${i} failed:`, error.message);
    }
  }

  console.log(`\n───────────────────────────────────────────────────`);
  console.log(`Results:`);
  console.log(`✅ Successful requests: ${successCount}`);
  console.log(`⚠️  Rate limited requests: ${rateLimitedCount}`);
  console.log(`───────────────────────────────────────────────────\n`);
  
  if (rateLimitedCount > 0) {
    console.log(`✅ Rate limiting is working correctly!`);
  } else {
    console.log(`❌ Rate limiting may not be working as expected.`);
  }
};

testRequests();
