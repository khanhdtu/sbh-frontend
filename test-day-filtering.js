// Test script to debug day filtering
const API_BASE_URL = 'https://dev-sbh-be.yellowocean-92ab1503.australiaeast.azurecontainerapps.io/api';

async function testDayFiltering() {
  console.log('🚀 Testing Day Filtering Logic');
  console.log('═'.repeat(60));

  // First, get all vessels with hourlyRateRules to see the data structure
  console.log('\n📥 Fetching all vessels with hourlyRateRules...');

  try {
    const response = await fetch(`${API_BASE_URL}/vessels?populate=hourlyRateRules`);
    if (!response.ok) {
      throw new Error(`Failed to fetch vessels: ${response.status}`);
    }

    const data = await response.json();
    const vessels = Array.isArray(data) ? data : data.data || [];
    console.log(`✅ Found ${vessels.length} vessels with hourlyRateRules`);

    // Analyze the days field structure
    console.log('\n🔍 Analyzing days field structure...');
    const sampleVessel = vessels[0];
    if (sampleVessel && sampleVessel.hourlyRateRules && sampleVessel.hourlyRateRules.length > 0) {
      console.log(`📋 Sample vessel: ${sampleVessel.vesselName}`);
      console.log(`📋 Sample hourlyRateRules:`);
      sampleVessel.hourlyRateRules.forEach((rule, index) => {
        console.log(`  Rule ${index + 1}:`);
        console.log(`    Days: "${rule.days}"`);
        console.log(`    Months: "${rule.months}"`);
        console.log(`    Charter: ${rule.minCharter}-${rule.maxCharter}h`);
        console.log(`    Guests: ${rule.minGuest}-${rule.maxGuest}`);
        console.log(`    Price: $${rule.pricePerHour}/hour`);
      });
    }

    // Test different day filtering approaches
    const testDays = [1, 15, 16, 25, 30];

    for (const testDay of testDays) {
      console.log(`\n🧪 Testing day = ${testDay}`);

      // Test different query formats
      const queryFormats = [
        {
          name: 'Contains day as string',
          query: `filters[hourlyRateRules][days][$containsi]=${testDay}`
        },
        {
          name: 'Contains day with comma',
          query: `filters[hourlyRateRules][days][$containsi]=${testDay},`
        },
        {
          name: 'Contains day with comma prefix',
          query: `filters[hourlyRateRules][days][$containsi]=,${testDay}`
        },
        {
          name: 'Exact match',
          query: `filters[hourlyRateRules][days][$eq]=${testDay}`
        }
      ];

      for (const format of queryFormats) {
        console.log(`  📝 ${format.name}: ${format.query}`);

        try {
          const queryParams = new URLSearchParams();
          queryParams.append('filters[vesselStatus][$eq]', 'ACTIVATED');
          queryParams.append(format.query.split('=')[0], format.query.split('=')[1]);
          queryParams.append('populate', 'hourlyRateRules');

          const response = await fetch(`${API_BASE_URL}/vessels?${queryParams.toString()}`);

          if (response.ok) {
            const data = await response.json();
            const vessels = Array.isArray(data) ? data : data.data || [];
            console.log(`    ✅ Found ${vessels.length} vessels`);
          } else {
            console.log(`    ❌ Failed with status: ${response.status}`);
          }
        } catch (error) {
          console.log(`    ❌ Error: ${error.message}`);
        }
      }
    }

  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
  }
}

// Run the test
async function runTest() {
  console.log('🧪 Starting Day Filtering Test');
  console.log('⏰ Time:', new Date().toISOString());
  console.log('═'.repeat(60));

  await testDayFiltering();

  console.log('\n🏁 Test completed!');
}

// Execute if running directly
if (require.main === module) {
  runTest();
}

module.exports = {
  testDayFiltering,
  runTest
};
