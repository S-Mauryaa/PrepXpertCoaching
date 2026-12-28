import { Router, Request, Response } from 'express';
import Lesson from '../models/Lesson';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET all lessons
router.get('/', async (_req: Request, res: Response) => {
  try {
    const lessons = await Lesson.find().sort({ createdAt: -1 });
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// GET lessons by courseId
router.get('/course/:courseId', async (req: Request, res: Response) => {
  try {
    const lessons = await Lesson.find({ courseId: req.params.courseId });
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// GET single lesson
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST create lesson
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const lesson = new Lesson(req.body);
    const saved = await lesson.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PUT update lesson
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const updated = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Lesson not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// DELETE lesson
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await Lesson.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Lesson not found' });
    res.json({ message: 'Lesson deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

export default router;
