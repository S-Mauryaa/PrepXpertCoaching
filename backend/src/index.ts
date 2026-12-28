import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import connectDB from './config/db';
import studentRoutes from './routes/students';
import batchRoutes from './routes/batches';
import subjectFeeRoutes from './routes/subjectFees';
import courseRoutes from './routes/courses';
import lessonRoutes from './routes/lessons';
import settingsRoutes from './routes/settings';
import authRoutes from './routes/auth';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requireAuth } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'PrepXpert API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/students', requireAuth, studentRoutes);
app.use('/api/batches', requireAuth, batchRoutes);
app.use('/api/subject-fees', requireAuth, subjectFeeRoutes);
app.use('/api/courses', requireAuth, courseRoutes);
app.use('/api/lessons', requireAuth, lessonRoutes);
app.use('/api/settings', requireAuth, settingsRoutes);

// ─── 404 + Error Handlers ────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 PrepXpert API running on http://localhost:${PORT}`);
    console.log(`📋 Routes available:`);
    console.log(`   GET  /api/health`);
    console.log(`   REST /api/students`);
    console.log(`   REST /api/batches`);
    console.log(`   REST /api/subject-fees`);
    console.log(`   REST /api/courses`);
    console.log(`   REST /api/lessons`);
    console.log(`   REST /api/settings`);
  });
};

start();

export default app;
