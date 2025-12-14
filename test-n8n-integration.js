/**
 * Test Script for n8n Integration
 * 
 * This script tests the n8n webhook to make sure it's working correctly
 * before you test with the actual app.
 * 
 * Usage:
 *   node test-n8n-integration.js
 */

const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook/telemedicine-patient';

// Test data
const testPatientData = {
  name: 'Ram Bahadur',
  symptoms: 'टाउको दुख्छ र ज्वरो आएको छ',
  timestamp: new Date().toISOString(),
  platform: 'test-script',
};

console.log('🧪 Testing n8n Integration...\n');
console.log('📍 Webhook URL:', N8N_WEBHOOK_URL);
console.log('📋 Test Data:', JSON.stringify(testPatientData, null, 2));
console.log('\n⏳ Sending request...\n');

// Send test request
fetch(N8N_WEBHOOK_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(testPatientData),
})
  .then(response => {
    console.log('📡 Response Status:', response.status, response.statusText);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  })
  .then(data => {
    console.log('\n✅ SUCCESS! n8n is working correctly!\n');
    console.log('📦 Response Data:');
    console.log(JSON.stringify(data, null, 2));
    console.log('\n🎉 Your n8n workflow is ready to use with the app!');
    console.log('\nNext steps:');
    console.log('1. Start your app: npm start');
    console.log('2. Press "w" for web');
    console.log('3. Test the patient intake form');
  })
  .catch(error => {
    console.error('\n❌ ERROR! n8n connection failed\n');
    console.error('Error:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Make sure n8n is running: npx n8n');
    console.log('2. Check n8n is accessible: http://localhost:5678');
    console.log('3. Make sure your workflow is ACTIVE (toggle switch ON)');
    console.log('4. Verify the webhook path is: telemedicine-patient');
    console.log('5. Check the Executions tab in n8n for error details');
  });

