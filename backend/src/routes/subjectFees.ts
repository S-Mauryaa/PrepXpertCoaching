import { Router, Request, Response } from 'express';
import SubjectFee from '../models/SubjectFee';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET all subject fees
router.get('/', async (_req: Request, res: Response) => {
  try {
    const fees = await SubjectFee.find().sort({ name: 1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST create subject fee
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const fee = new SubjectFee(req.body);
    const saved = await fee.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PUT update subject fee
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const updated = await SubjectFee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'SubjectFee not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// DELETE subject fee
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await SubjectFee.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'SubjectFee not found' });
    res.json({ message: 'SubjectFee deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

export default router;
