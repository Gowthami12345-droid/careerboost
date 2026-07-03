import { Router } from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { analyzeATS } from '../ai.js';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type. Please upload a PDF, DOCX, or TXT file.'));
  },
});

async function extractText(file) {
  if (file.mimetype === 'application/pdf') {
    const result = await pdfParse(file.buffer);
    return result.text;
  }
  if (
    file.mimetype ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  }
  return file.buffer.toString('utf-8');
}

router.get('/', (req, res) => {
  const history = db
    .find('atsAnalyses', (a) => a.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(history);
});

router.post('/', upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a resume file (PDF, DOCX, or TXT).' });
  }

  let resumeText;
  try {
    resumeText = (await extractText(req.file)).trim();
  } catch (err) {
    return res.status(400).json({ error: 'Could not read that file. Try a different format.' });
  }

  if (!resumeText || resumeText.length < 40) {
    return res.status(400).json({
      error: 'Could not find enough readable text in that file — it may be an image-only scan.',
    });
  }

  try {
    const result = await analyzeATS(resumeText, req.body.job_description || null);
    const saved = await db.insert('atsAnalyses', {
      user_id: req.user.id,
      file_name: req.file.originalname,
      job_description: req.body.job_description || null,
      ...result,
    });
    res.status(201).json(saved);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const removed = await db.remove(
    'atsAnalyses',
    (a) => a.id === Number(req.params.id) && a.user_id === req.user.id
  );
  if (removed === 0) return res.status(404).json({ error: 'Analysis not found' });
  res.status(204).send();
});

export default router;
