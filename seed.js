const API_URL = 'http://localhost:5001/api';

async function seed() {
  console.log('Starting seed process...');
  try {
    const contentSeed = [
      {
        className: 'Class 9',
        subjectName: 'Mathematics',
        description: 'Core mathematics for Class 9.',
        units: ['Number Systems', 'Polynomials']
      },
      {
        className: 'Class 9',
        subjectName: 'Science',
        description: 'Physics, chemistry and biology fundamentals for Class 9.',
        units: ['Matter in Our Surroundings', 'Motion']
      },
      {
        className: 'Class 9',
        subjectName: 'Social Science',
        description: 'History, geography, political science and economics.',
        units: ['The French Revolution', 'India - Size and Location']
      },
      {
        className: 'Class 9',
        subjectName: 'English',
        description: 'Language, literature and writing skills for Class 9.',
        units: ['Reading Comprehension', 'Grammar and Writing']
      },
      {
        className: 'Class 10',
        subjectName: 'Mathematics',
        description: 'Board preparation for Class 10 mathematics.',
        units: ['Real Numbers', 'Quadratic Equations']
      },
      {
        className: 'Class 10',
        subjectName: 'Science',
        description: 'Board preparation for Class 10 science.',
        units: ['Chemical Reactions', 'Light - Reflection and Refraction']
      },
      {
        className: 'Class 10',
        subjectName: 'Social Science',
        description: 'History, geography, civics and economics for Class 10.',
        units: ['Nationalism in India', 'Resources and Development']
      },
      {
        className: 'Class 10',
        subjectName: 'English',
        description: 'Literature, grammar and writing skills for Class 10.',
        units: ['First Flight', 'Writing Tasks']
      },
      {
        className: 'Class 11',
        subjectName: 'Physics',
        description: 'Foundational physics concepts for Class 11.',
        units: ['Units and Measurements', 'Motion in a Straight Line']
      },
      {
        className: 'Class 11',
        subjectName: 'Chemistry',
        description: 'Foundational chemistry concepts for Class 11.',
        units: ['Some Basic Concepts of Chemistry', 'Atomic Structure']
      },
      {
        className: 'Class 12',
        subjectName: 'Physics',
        description: 'Advanced physics and board exam preparation for Class 12.',
        units: ['Electric Charges and Fields', 'Electrostatic Potential']
      },
      {
        className: 'Class 12',
        subjectName: 'Chemistry',
        description: 'Advanced chemistry and board exam preparation for Class 12.',
        units: ['Solutions', 'Electrochemistry']
      }
    ];

    console.log('Populating learning content...');
    for (const courseData of contentSeed) {
      const coursesRes = await fetch(`${API_URL}/courses`);
      if (!coursesRes.ok) throw new Error('Unable to read existing courses');
      const courses = await coursesRes.json();
      let course = courses.find((item) =>
        item.class === courseData.className &&
        item.subjectName === courseData.subjectName
      );

      if (!course) {
        const courseRes = await fetch(`${API_URL}/courses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            class: courseData.className,
            subjectName: courseData.subjectName,
            description: courseData.description
          })
        });
        const createdCourse = await courseRes.json();
        if (!courseRes.ok) throw new Error(JSON.stringify(createdCourse));
        course = createdCourse;
      }

      const courseId = course._id || course.id;
      const lessonsRes = await fetch(`${API_URL}/lessons/course/${courseId}`);
      const existingLessons = lessonsRes.ok ? await lessonsRes.json() : [];

      for (const [unitIndex, unitTitle] of courseData.units.entries()) {
        const existingUnit = existingLessons.find((lesson) => lesson.title === unitTitle);
        if (existingUnit) continue;

        const lessonRes = await fetch(`${API_URL}/lessons`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId,
            title: unitTitle,
            description: `Study material and lectures for ${unitTitle}.`,
            topics: [
              {
                id: `${courseId}-${unitIndex + 1}-topic`,
                title: `${unitTitle} - Concept Lecture`,
                description: `Detailed explanation of the ${unitTitle} concepts.`,
                youtubeId: 'M7lc1UVf-VE'
              }
            ],
            oneShots: [
              {
                id: `${courseId}-${unitIndex + 1}-oneshot`,
                title: `${unitTitle} - One Shot Revision`,
                description: `Quick revision of ${unitTitle} for tests and exams.`,
                youtubeId: 'M7lc1UVf-VE'
              }
            ]
          })
        });
        const lesson = await lessonRes.json();
        if (!lessonRes.ok) throw new Error(JSON.stringify(lesson));
      }
      console.log(`Seeded ${courseData.className} ${courseData.subjectName}`);
    }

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
