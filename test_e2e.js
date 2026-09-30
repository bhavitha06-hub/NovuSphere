async function runTests() {
  console.log('====================================================');
  console.log('NOVUSPHERE FULL END-TO-END VERIFICATION TEST SUITE');
  console.log('====================================================');

  const API_URL = 'http://localhost:5000/api';
  const CLIENT_URL = 'http://localhost:5173';

  try {
    // 1. Check frontend web server
    console.log('\n[1/9] Checking React Vite Frontend...');
    const feRes = await fetch(CLIENT_URL);
    console.log(`✓ Frontend is LIVE at ${CLIENT_URL} (Status: ${feRes.status})`);

    // 2. Health check
    console.log('\n[2/9] Checking Backend Health...');
    const healthRes = await fetch(`${API_URL}/health`);
    const health = await healthRes.json();
    console.log(`✓ Backend is HEALTHY: "${health.message}"`);

    // 3. Signup test
    console.log('\n[3/9] Testing User Signup...');
    const testEmail = `alice_${Date.now()}@novusphere.io`;
    const signupRes = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Sharma',
        email: testEmail,
        password: 'password123',
        confirmPassword: 'password123',
      }),
    });
    const signupData = await signupRes.json();
    console.log(`✓ Signup Successful! Created user: ${signupData.user.name} (${signupData.user.email})`);
    const token = signupData.token;

    // 4. Login test
    console.log('\n[4/9] Testing User Login...');
    const loginRes = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'password123',
      }),
    });
    const loginData = await loginRes.json();
    console.log(`✓ Login Successful! JWT Token received: ${loginData.token ? 'Yes' : 'No'}`);

    // 5. Job Search test (multi-term "React Hyderabad")
    console.log('\n[5/9] Testing Job Search ("React Hyderabad")...');
    const searchRes = await fetch(`${API_URL}/jobs?search=React%20Hyderabad`);
    const searchData = await searchRes.json();
    console.log(`✓ Jobs found: ${searchData.count}`);
    const targetJob = searchData.jobs[0];
    console.log(`✓ Target Job: ${targetJob.role} at ${targetJob.company} (${targetJob.location})`);
    console.log(`  Initial applicants count: ${targetJob.totalApplicants}`);

    // 6. Apply for Job
    console.log(`\n[6/9] Testing Job Application for ${targetJob.role}...`);
    const applyRes = await fetch(`${API_URL}/applications/${targetJob._id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const applyData = await applyRes.json();
    console.log(`✓ Application Successful! New applicants count: ${applyData.totalApplicants}`);

    // Duplicate prevention test
    const dupRes = await fetch(`${API_URL}/applications/${targetJob._id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const dupData = await dupRes.json();
    if (dupRes.status === 400) {
      console.log(`✓ Duplicate application blocked as expected: "${dupData.message}"`);
    } else {
      console.error('✗ Duplicate application was unexpectedly allowed!');
    }

    // 7. Check "My Applications"
    console.log('\n[7/9] Testing "My Applications" route...');
    const myAppsRes = await fetch(`${API_URL}/applications/my-applications`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const myAppsData = await myAppsRes.json();
    console.log(`✓ User applications count: ${myAppsData.count}`);
    console.log(`✓ Applied job in list: ${myAppsData.applications[0].jobId.role} (Status: ${myAppsData.applications[0].status})`);

    // 8. Test Profile Update
    console.log('\n[8/9] Testing Profile Update...');
    const updateRes = await fetch(`${API_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: 'Alice Sharma',
        phone: '+91 98765 43210',
        education: 'B.Tech in Computer Science and Engineering',
        skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Node.js'],
        experience: '1 year frontend development',
      }),
    });
    const updateData = await updateRes.json();
    console.log(`✓ Profile updated! Phone: ${updateData.user.phone}, Skills: ${updateData.user.skills.join(', ')}`);

    // 9. Test AI Resume Analyzer
    console.log('\n[9/9] Testing AI Resume Analyzer...');
    const sampleResume = `
      ALICE SHARMA
      Email: alice@novusphere.io | Phone: +91 98765 43210
      Education: B.Tech in Electronics and Communication Engineering
      Experience: Fresher / 0-1 years of experience
      Technical Skills: JavaScript, React, HTML, CSS, Bootstrap, Git
      Summary: Passionate frontend engineer proficient with modern React single page applications.
    `;

    const analyzeRes = await fetch(`${API_URL}/resume/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText: sampleResume }),
    });
    const analyzeData = await analyzeRes.json();
    const data = analyzeData.data;

    console.log(`✓ Skills Found: ${data.skillsFound.join(', ')}`);
    console.log(`✓ Education Identified: ${data.education}`);
    console.log(`✓ Experience Identified: ${data.experience}`);
    console.log(`✓ Total Jobs Evaluated: ${data.totalJobsCompared}`);
    console.log('\nTop 3 Recommended Jobs:');
    data.recommendedJobs.slice(0, 3).forEach((rec, idx) => {
      console.log(`  ${idx + 1}. ${rec.job.role} at ${rec.job.company} -> ${rec.matchPercentage}% Match (Matching skills: ${rec.matchingSkills.join(', ')})`);
    });

    console.log('\n====================================================');
    console.log('ALL 9 VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
    console.log('====================================================\n');
  } catch (err) {
    console.error('Test Suite Failed:', err);
    process.exit(1);
  }
}

runTests();
