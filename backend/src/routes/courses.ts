import { Router, Request, Response } from 'express';
import Course from '../models/Course';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET all courses
router.get('/', async (_req: Request, res: Response) => {
  try {
    const courses = await Course.find().sort({ subjectName: 1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// GET single course
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST create course
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const course = new Course(req.body);
    const saved = await course.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PUT update course
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Course not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// DELETE course
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

export default router;
