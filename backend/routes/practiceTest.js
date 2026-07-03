import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generatePracticeTest } from '../ai.js';

const router = Router();
router.use(requireAuth);

router.post('/generate', async (req, res) => {
  const { role, difficulty } = req.body;
  if (!role) return res.status(400).json({ error: 'Role is required' });

  try {
    const test = await generatePracticeTest(role, difficulty || 'mixed');
    res.json(test);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
