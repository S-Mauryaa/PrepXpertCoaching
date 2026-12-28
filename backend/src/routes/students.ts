import { Router, Request, Response } from 'express';
import Student from '../models/Student';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET all students
router.get('/', async (_req: Request, res: Response) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// GET single student
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST create student
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    if (!req.body.studentId) {
      const date = req.body.admissionDate ? new Date(req.body.admissionDate) : new Date();
      const yy = date.getFullYear().toString().slice(-2);
      const mm = (date.getMonth() + 1).toString().padStart(2, '0');
      const dd = date.getDate().toString().padStart(2, '0');
      const mobileRaw = req.body.mobile || '';
      let last4 = mobileRaw.replace(/\\D/g, '').slice(-4);
      if (last4.length < 4) last4 = last4.padStart(4, '0');
      
      let newId = `${yy}${mm}${dd}${last4}`;
      const existing = await Student.findOne({ studentId: newId });
      if (existing) {
        newId = `${newId}${Math.floor(100 + Math.random() * 900)}`;
      }
      req.body.studentId = newId;
    }
    if (!req.body.dueDate) {
      req.body.dueDate = '5';
    }
    const student = new Student(req.body);
    const saved = await student.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PUT update student
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Student not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// DELETE student
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST add payment to student
router.post('/:id/payments', requireAuth, async (req: Request, res: Response) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (!student.payments) student.payments = [];
    student.payments.push(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PATCH update attendance
router.patch('/:id/attendance', requireAuth, async (req: Request, res: Response) => {
  try {
    const { date, status } = req.body;
    const studentExists = await Student.exists({ _id: req.params.id });
    if (!studentExists) return res.status(404).json({ message: 'Student not found' });
    
    await Student.updateOne(
      { _id: req.params.id },
      { $set: { [`attendance.${date}`]: status } },
      { strict: false }
    );
    
    const updatedStudent = await Student.findById(req.params.id);
    res.json(updatedStudent);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

export default router;
