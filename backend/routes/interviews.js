import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import {
  generateInterviewQuestion,
  evaluateInterviewAnswer,
  summarizeInterview,
} from '../ai.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const sessions = db
    .find('interviewSessions', (s) => s.user_id === req.user.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(sessions);
});

router.get('/:id', (req, res) => {
  const session = db.findOne(
    'interviewSessions',
    (s) => s.id === Number(req.params.id) && s.user_id === req.user.id
  );
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

// Start a session and get the first question
router.post('/start', async (req, res) => {
  const { role, focus } = req.body;
  if (!role) return res.status(400).json({ error: 'Role is required' });

  const session = await db.insert('interviewSessions', {
    user_id: req.user.id,
    role,
    focus: focus || 'mixed',
    transcript: [],
    overall_score: null,
    overall_feedback: null,
  });

  try {
    const { question } = await generateInterviewQuestion(role, focus || 'mixed', []);
    res.status(201).json({ session_id: session.id, question });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// Submit an answer, get feedback + next question
router.post('/:id/answer', async (req, res) => {
  const { question, answer } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer are required' });
  }

  const session = db.findOne(
    'interviewSessions',
    (s) => s.id === Number(req.params.id) && s.user_id === req.user.id
  );
  if (!session) return res.status(404).json({ error: 'Session not found' });

  try {
    const { score, feedback } = await evaluateInterviewAnswer(session.role, question, answer);
    const transcript = [...session.transcript, { question, answer, score, feedback }];
    await db.update('interviewSessions', session.id, { transcript });

    let nextQuestion = null;
    if (transcript.length < 5) {
      const next = await generateInterviewQuestion(session.role, session.focus, transcript);
      nextQuestion = next.question;
    }

    res.json({ score, feedback, next_question: nextQuestion, done: transcript.length >= 5 });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// Finish session and get overall summary
router.post('/:id/finish', async (req, res) => {
  const session = db.findOne(
    'interviewSessions',
    (s) => s.id === Number(req.params.id) && s.user_id === req.user.id
  );
  if (!session) return res.status(404).json({ error: 'Session not found' });

  if (!session.transcript || session.transcript.length === 0) {
    return res.status(400).json({ error: 'No answers recorded yet for this session' });
  }

  try {
    const { overall_score, overall_feedback } = await summarizeInterview(
      session.role,
      session.transcript
    );
    await db.update('interviewSessions', session.id, { overall_score, overall_feedback });
    res.json({ overall_score, overall_feedback });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
