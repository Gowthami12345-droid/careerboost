import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { scoreJobFit } from '../ai.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const jobs = db
    .find('jobs', (j) => j.user_id === req.user.id)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  res.json(jobs);
});

router.post('/', async (req, res) => {
  const { company, role, location, status, job_description, notes, applied_date, source_url } = req.body;
  if (!company || !role) {
    return res.status(400).json({ error: 'Company and role are required' });
  }
  const job = await db.insert('jobs', {
    user_id: req.user.id,
    company,
    role,
    location: location || '',
    status: status || 'saved',
    job_description: job_description || '',
    notes: notes || '',
    applied_date: applied_date || null,
    source_url: source_url || null,
    fit_score: null,
    fit_feedback: null,
  });
  res.status(201).json(job);
});

router.put('/:id', async (req, res) => {
  const existing = db.findOne(
    'jobs',
    (j) => j.id === Number(req.params.id) && j.user_id === req.user.id
  );
  if (!existing) return res.status(404).json({ error: 'Job not found' });

  const updated = await db.update('jobs', req.params.id, req.body);
  res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const removed = await db.remove(
    'jobs',
    (j) => j.id === Number(req.params.id) && j.user_id === req.user.id
  );
  if (removed === 0) return res.status(404).json({ error: 'Job not found' });
  res.status(204).send();
});

router.post('/:id/fit-score', async (req, res) => {
  const job = db.findOne(
    'jobs',
    (j) => j.id === Number(req.params.id) && j.user_id === req.user.id
  );
  if (!job) return res.status(404).json({ error: 'Job not found' });

  const resumes = db
    .find('resumes', (r) => r.user_id === req.user.id)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  const latestResume = resumes[0];

  const summary = latestResume
    ? `Headline: ${latestResume.headline}\nSummary: ${latestResume.summary}\nSkills: ${JSON.stringify(latestResume.skills)}\nExperience: ${JSON.stringify(latestResume.experience)}`
    : null;

  try {
    const result = await scoreJobFit(summary, job);
    await db.update('jobs', job.id, {
      fit_score: result.fit_score,
      fit_feedback: result.feedback,
    });
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
