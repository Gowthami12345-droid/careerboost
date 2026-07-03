import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardList, RotateCcw, Check, X } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

export default function PracticeTest() {
  const [stage, setStage] = useState('setup'); // setup | testing | results
  const [role, setRole] = useState('');
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await api.generatePracticeTest(role);
      setTest(result);
      setAnswers({});
      setStage('testing');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(qIndex, optIndex) {
    if (stage !== 'testing') return;
    setAnswers((a) => ({ ...a, [qIndex]: optIndex }));
  }

  function submitTest() {
    setStage('results');
  }

  function resetAll() {
    setStage('setup');
    setRole('');
    setTest(null);
    setAnswers({});
    setError('');
  }

  const score = test
    ? test.questions.reduce((acc, q, i) => acc + (answers[i] === q.correct_index ? 1 : 0), 0)
    : 0;

  return (
    <Page className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 font-display text-2xl font-semibold text-paper">Practice Test</h1>

      <AnimatePresence mode="wait">
        {stage === 'setup' && (
          <motion.form
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={handleGenerate}
            className="rounded-xl border border-white/10 bg-ink-light/30 p-6"
          >
            <p className="mb-5 text-sm text-paper/55">
              An 8-question multiple choice test to sanity-check your readiness for a role.
            </p>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Role</label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Backend Engineer"
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
            />

            {error && <p className="mt-4 text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex items-center gap-2 rounded-md bg-boost px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <ClipboardList size={15} /> {loading ? 'Generating…' : 'Generate test'}
            </button>
          </motion.form>
        )}

        {stage === 'testing' && test && (
          <motion.div key="testing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {test.note && (
              <p className="mb-5 rounded-md border border-signal/25 bg-signal/10 p-3 text-xs text-signal">
                {test.note}
              </p>
            )}
            <div className="space-y-5">
              {test.questions.map((q, qi) => (
                <div key={qi} className="rounded-xl border border-white/10 bg-ink-light/20 p-5">
                  <p className="mb-3 text-sm font-medium text-paper">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => (
                      <button
                        type="button"
                        key={oi}
                        onClick={() => selectAnswer(qi, oi)}
                        className={`block w-full rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                          answers[qi] === oi
                            ? 'border-boost/60 bg-boost/10 text-paper'
                            : 'border-white/10 text-paper/60 hover:border-white/25'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={submitTest}
              disabled={Object.keys(answers).length < test.questions.length}
              className="mt-6 rounded-md bg-boost px-6 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-40"
            >
              Submit test ({Object.keys(answers).length}/{test.questions.length} answered)
            </button>
          </motion.div>
        )}

        {stage === 'results' && test && (
          <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-6 rounded-xl border border-white/10 bg-ink-light/30 p-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-boost font-mono text-xl font-semibold text-boost">
                {score}/{test.questions.length}
              </div>
              <h2 className="mt-4 font-display text-xl font-semibold text-paper">
                {score === test.questions.length
                  ? 'Perfect score!'
                  : score >= test.questions.length * 0.6
                  ? 'Solid result'
                  : 'Room to grow'}
              </h2>
              <button
                onClick={resetAll}
                className="mx-auto mt-4 flex items-center gap-1.5 rounded-md border border-white/10 px-4 py-2 text-sm text-paper/70 hover:border-boost/40 hover:text-paper"
              >
                <RotateCcw size={14} /> Try another role
              </button>
            </div>

            <div className="space-y-3">
              {test.questions.map((q, qi) => {
                const correct = answers[qi] === q.correct_index;
                return (
                  <div
                    key={qi}
                    className={`rounded-lg border p-4 ${correct ? 'border-mint/30 bg-mint/5' : 'border-danger/30 bg-danger/5'}`}
                  >
                    <div className="flex items-start gap-2">
                      {correct ? (
                        <Check size={15} className="mt-0.5 shrink-0 text-mint" />
                      ) : (
                        <X size={15} className="mt-0.5 shrink-0 text-danger" />
                      )}
                      <div>
                        <p className="text-sm text-paper/85">{q.question}</p>
                        <p className="mt-1 text-xs text-paper/50">
                          Correct answer: <span className="text-paper/75">{q.options[q.correct_index]}</span>
                        </p>
                        <p className="mt-1 text-xs text-paper/40">{q.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
