import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

export default function InterviewCoach() {
  const [stage, setStage] = useState('setup'); // setup | running | done
  const [role, setRole] = useState('');
  const focus = 'mixed';
  const [sessionId, setSessionId] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [transcript, setTranscript] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  async function startInterview(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.startInterview({ role, focus });
      setSessionId(res.session_id);
      setQuestion(res.question);
      setTranscript([]);
      setStage('running');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer(e) {
    e.preventDefault();
    if (!answer.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.answerInterview(sessionId, { question, answer });
      setTranscript((t) => [...t, { question, answer, score: res.score, feedback: res.feedback }]);
      setAnswer('');
      if (res.done) {
        const finalRes = await api.finishInterview(sessionId);
        setSummary(finalRes);
        setStage('done');
      } else {
        setQuestion(res.next_question);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function resetAll() {
    setStage('setup');
    setRole('');
    setSessionId(null);
    setQuestion('');
    setAnswer('');
    setTranscript([]);
    setSummary(null);
    setError('');
  }

  return (
    <Page className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 font-display text-2xl font-semibold text-paper">AI Interview Practice</h1>

      <AnimatePresence mode="wait">
        {stage === 'setup' && (
          <motion.form
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={startInterview}
            className="rounded-xl border border-white/10 bg-ink-light/30 p-6"
          >
            <p className="mb-5 text-sm text-paper/55">
              Pick a role and the AI will ask five questions tailored specifically to it, scoring
              each answer as you go, with an overall summary at the end.
            </p>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">
              Role you're interviewing for
            </label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Senior Product Designer, Backend Engineer, Data Analyst…"
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
            />

            {error && <p className="mt-4 text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex items-center gap-2 rounded-md bg-boost px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Mic size={15} /> {loading ? 'Starting…' : 'Start interview'}
            </button>
          </motion.form>
        )}

        {stage === 'running' && (
          <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-xs text-paper/40">
                Question {transcript.length + 1} of 5
              </span>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 w-8 rounded-full ${
                      i < transcript.length ? 'bg-mint' : i === transcript.length ? 'bg-boost' : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {transcript.map((t, i) => (
                <div key={i} className="rounded-lg border border-white/10 bg-ink-light/20 p-4">
                  <p className="text-sm text-paper/80">{t.question}</p>
                  <p className="mt-2 text-sm text-paper/50">{t.answer}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-signal">
                      {t.score}/10
                    </span>
                    <span className="text-xs text-paper/45">{t.feedback}</span>
                  </div>
                </div>
              ))}
            </div>

            <motion.form
              onSubmit={submitAnswer}
              layout
              className="mt-4 rounded-xl border border-boost/30 bg-ink-light/30 p-5"
            >
              <p className="mb-3 font-display text-base font-medium text-paper">{question}</p>
              <textarea
                autoFocus
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={4}
                placeholder="Type your answer…"
                className="w-full resize-none rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
              />
              {error && <p className="mt-2 text-sm text-danger">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="mt-3 flex items-center gap-1.5 rounded-md bg-boost px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                <Send size={13} /> {loading ? 'Scoring…' : 'Submit answer'}
              </button>
            </motion.form>
          </motion.div>
        )}

        {stage === 'done' && summary && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-white/10 bg-ink-light/30 p-6 text-center"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-boost font-mono text-2xl font-semibold text-boost">
              {summary.overall_score}
            </div>
            <h2 className="mt-4 font-display text-xl font-semibold text-paper">
              Interview complete
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-paper/60">
              {summary.overall_feedback}
            </p>
            <button
              onClick={resetAll}
              className="mx-auto mt-6 flex items-center gap-1.5 rounded-md border border-white/10 px-4 py-2 text-sm text-paper/70 hover:border-boost/40 hover:text-paper"
            >
              <RotateCcw size={14} /> Run another
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
