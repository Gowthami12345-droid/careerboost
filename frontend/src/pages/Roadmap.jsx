import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, BookOpen, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

export default function Roadmap() {
  const [role, setRole] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGenerate(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await api.generateRoadmap(role);
      setRoadmap(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setRoadmap(null);
    setRole('');
    setError('');
  }

  return (
    <Page className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-8 font-display text-2xl font-semibold text-paper">Learning Roadmap</h1>

      <AnimatePresence mode="wait">
        {!roadmap ? (
          <motion.form
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={handleGenerate}
            className="rounded-xl border border-white/10 bg-ink-light/30 p-6"
          >
            <p className="mb-5 text-sm text-paper/55">
              A staged learning path with in-demand skills and courses for a target role.
            </p>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">
              Target role
            </label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Data Analyst"
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
            />
            {error && <p className="mt-4 text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex items-center gap-2 rounded-md bg-boost px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Map size={15} /> {loading ? 'Building roadmap…' : 'Generate roadmap'}
            </button>
          </motion.form>
        ) : (
          <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-ink-light/30 p-5">
              <div>
                <h2 className="font-display text-lg font-semibold text-paper">{roadmap.role}</h2>
                <p className="mt-1 text-sm text-paper/55">{roadmap.summary}</p>
              </div>
              <button
                onClick={reset}
                className="flex shrink-0 items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs text-paper/60 hover:border-boost/40 hover:text-paper"
              >
                <RotateCcw size={12} /> New roadmap
              </button>
            </div>

            <div className="relative pl-8">
              <div className="absolute bottom-4 left-[15px] top-4 w-px bg-gradient-to-b from-signal via-boost to-mint" />
              {roadmap.stages.map((stage, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.12, duration: 0.4 }}
                  className="relative mb-8 last:mb-0"
                >
                  <span className="absolute -left-8 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-boost bg-ink font-mono text-[10px] font-semibold text-boost">
                    {i + 1}
                  </span>
                  <div className="rounded-xl border border-white/10 bg-ink-light/20 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-paper">
                        {stage.title}
                      </h3>
                      <span className="font-mono text-xs text-paper/40">{stage.duration}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {stage.skills?.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-signal/10 px-2.5 py-0.5 text-[11px] text-signal"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    {stage.courses?.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {stage.courses.map((c, ci) => (
                          <div key={ci} className="flex items-start gap-2 text-xs">
                            <BookOpen size={13} className="mt-0.5 shrink-0 text-mint" />
                            <div>
                              <span className="font-medium text-paper/80">{c.name}</span>
                              <span className="text-paper/40"> — {c.provider}</span>
                              {c.note && <p className="mt-0.5 text-paper/40">{c.note}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
