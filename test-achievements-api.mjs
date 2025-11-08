import fetch from 'node-fetch';

async function testAPI() {
  try {
    const response = await fetch('http://localhost:3000/api/trpc/achievements.getStudentAchievements?input=' + encodeURIComponent(JSON.stringify({ studentId: 1 })));
    
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    
    const text = await response.text();
    console.log('Response:', text);
    
    if (response.ok) {
      const data = JSON.parse(text);
      console.log('Data:', JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testAPI();
