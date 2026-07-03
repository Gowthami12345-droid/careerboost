import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resumes.js';
import jobRoutes from './routes/jobs.js';
import interviewRoutes from './routes/interviews.js';
import resumeAnalyzerRoutes from './routes/resumeAnalyzer.js';
import jobSearchRoutes from './routes/jobSearch.js';
import practiceTestRoutes from './routes/practiceTest.js';
import roadmapRoutes from './routes/roadmap.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  const hasRealKey = Boolean(key) && key !== 'your-key-here';
  res.json({ status: 'ok', ai_mode: hasRealKey ? 'live' : 'mock' });
});

app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/resume-analyzer', resumeAnalyzerRoutes);
app.use('/api/job-search', jobSearchRoutes);
app.use('/api/practice-test', practiceTestRoutes);
app.use('/api/roadmap', roadmapRoutes);

app.use((err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    return res.status(400).json({ error: err.message });
  }
  if (err && err.message?.includes('Unsupported file type')) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`CareerBoost API running on http://localhost:${PORT}`);
});
