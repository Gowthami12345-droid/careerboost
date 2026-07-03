import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { reviewResume } from '../ai.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const resumes = db
    .find('resumes', (r) => r.user_id === req.user.id)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  res.json(resumes);
});

router.get('/:id', (req, res) => {
  const resume = db.findOne(
    'resumes',
    (r) => r.id === Number(req.params.id) && r.user_id === req.user.id
  );
  if (!resume) return res.status(404).json({ error: 'Resume not found' });
  res.json(resume);
});

router.post('/', async (req, res) => {
  const { title, full_name, headline, summary, experience, education, skills } = req.body;
  const resume = await db.insert('resumes', {
    user_id: req.user.id,
    title: title || 'Untitled Resume',
    full_name: full_name || '',
    headline: headline || '',
    summary: summary || '',
    experience: experience || [],
    education: education || [],
    skills: skills || [],
    ai_feedback: null,
  });
  res.status(201).json(resume);
});

router.put('/:id', async (req, res) => {
  const existing = db.findOne(
    'resumes',
    (r) => r.id === Number(req.params.id) && r.user_id === req.user.id
  );
  if (!existing) return res.status(404).json({ error: 'Resume not found' });

  const updated = await db.update('resumes', req.params.id, req.body);
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const removed = await db.remove(
    'resumes',
    (r) => r.id === Number(req.params.id) && r.user_id === req.user.id
  );
  if (removed === 0) return res.status(404).json({ error: 'Resume not found' });
  res.status(204).send();
});

router.post('/:id/review', async (req, res) => {
  const resume = db.findOne(
    'resumes',
    (r) => r.id === Number(req.params.id) && r.user_id === req.user.id
  );
  if (!resume) return res.status(404).json({ error: 'Resume not found' });

  try {
    const feedback = await reviewResume(resume);
    await db.update('resumes', resume.id, { ai_feedback: feedback });
    res.json(feedback);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
