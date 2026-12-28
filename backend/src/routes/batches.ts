import { Router, Request, Response } from 'express';
import Batch from '../models/Batch';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET all batches
router.get('/', async (_req: Request, res: Response) => {
  try {
    const batches = await Batch.find().sort({ createdAt: -1 });
    res.json(batches);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

// POST create batch
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const batch = new Batch(req.body);
    const saved = await batch.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// PUT update batch
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const updated = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Batch not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Validation error', error: err });
  }
});

// DELETE batch
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const deleted = await Batch.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Batch not found' });
    res.json({ message: 'Batch deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err });
  }
});

export default router;
