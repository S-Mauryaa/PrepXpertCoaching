const API_URL = 'http://localhost:5001/api';

async function seed() {
  console.log('Starting seed process...');
  try {
    console.log('Creating subject course...');
    const courseRes = await fetch(`${API_URL}/courses`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ class: 'Class 12', subjectName: 'Physics', instructor: 'Dr. Sharma' })
    });
    const courseObj = await courseRes.json();
    if (!courseRes.ok) throw new Error(JSON.stringify(courseObj));

    console.log('Creating lesson...');
    const lessonRes = await fetch(`${API_URL}/lessons`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: courseObj._id || courseObj.id, title: 'Quantum Mechanics Intro', duration: '60 mins' })
    });
    const lessonObj = await lessonRes.json();
    if (!lessonRes.ok) throw new Error(JSON.stringify(lessonObj));

    const today = new Date();
    const todayStr = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate(), 12, 0, 0);
    const lastMonthStr = lastMonth.toISOString().split('T')[0];

    console.log('Creating Demo Students and payments/attendance...');
    for (let i = 1; i <= 3; i++) {
      const studentData = {
        name: `Seeded Student ${i}`,
        class: 'Class 12',
        subjects: ['Physics'],
        monthlyFee: 2000,
        admissionDate: lastMonthStr,
        mobile: '999888777' + i
      };

      const sRes = await fetch(`${API_URL}/students`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData)
      });
      const sObj = await sRes.json();
      if (!sRes.ok) throw new Error(JSON.stringify(sObj));
      const sId = sObj._id || sObj.id;
      
      if (i <= 2) {
        await fetch(`${API_URL}/students/${sId}/payments`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: 2000, date: todayStr, monthFor: 'Previous Month', method: 'UPI', subjects: ['Physics'] })
        });
      }

      await fetch(`${API_URL}/students/${sId}/attendance`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: todayStr, status: i % 2 === 0 ? 'present' : 'late' })
      });
      console.log(`Successfully populated Seeded Student ${i}`);
    }

    console.log('Database Seed complete!');
  } catch(e) {
    console.error('Error during seeding:', e);
  }
}

seed();
