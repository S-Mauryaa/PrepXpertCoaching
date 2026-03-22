const API_URL = 'http://localhost:5001/api';

async function testAttendance() {
  try {
    // get a student
    const res = await fetch(`${API_URL}/students`);
    const students = await res.json();
    if (!students.length) {
       console.log("No students");
       return;
    }
    const student = students[0];
    const sId = student._id || student.id;
    console.log("Testing attendance for student", student.name);
    
    const patchRes = await fetch(`${API_URL}/students/${sId}/attendance`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: '2026-03-22', status: 'present' })
    });
    
    if (!patchRes.ok) {
       console.error("PATCH failed:", await patchRes.text());
       return;
    }
    const patched = await patchRes.json();
    console.log("Patched response attendance:", JSON.stringify(patched.attendance, null, 2));

  } catch(e) {
    console.error(e);
  }
}
testAttendance();
