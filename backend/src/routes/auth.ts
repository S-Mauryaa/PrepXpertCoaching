import { Router, Request, Response } from 'express';
import { createAuthToken, credentialsMatch } from '../middleware/auth';

const router = Router();

router.post('/login', (req: Request, res: Response) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string' || !credentialsMatch(username, password)) {
    res.status(401).json({ message: 'Invalid credentials' });
    return;
  }
  res.json({ token: createAuthToken() });
});

export default router;
