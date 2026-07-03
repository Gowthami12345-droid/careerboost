import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generateRoadmap } from '../ai.js';

const router = Router();
router.use(requireAuth);

router.post('/generate', async (req, res) => {
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: 'Role is required' });

  try {
    const roadmap = await generateRoadmap(role);
    res.json(roadmap);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
