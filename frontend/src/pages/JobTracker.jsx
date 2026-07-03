import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

const COLUMNS = [
  { key: 'saved', label: 'Saved' },
  { key: 'applied', label: 'Applied' },
  { key: 'interviewing', label: 'Interviewing' },
  { key: 'offer', label: 'Offer' },
  { key: 'rejected', label: 'Rejected' },
];

export default function JobTracker() {
  const [jobs, setJobs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ company: '', role: '', location: '', job_description: '' });
  const [error, setError] = useState('');
  const [scoringId, setScoringId] = useState(null);

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    setJobs(await api.listJobs());
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createJob(form);
      setForm({ company: '', role: '', location: '', job_description: '' });
      setShowModal(false);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function moveJob(id, status) {
    await api.updateJob(id, { status });
    await refresh();
  }

  async function handleDelete(id) {
    await api.deleteJob(id);
    await refresh();
  }

  async function handleScore(id) {
    setScoringId(id);
    try {
      await api.scoreJobFit(id);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setScoringId(null);
    }
  }

  return (
    <Page className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-paper">Job Tracker</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-md bg-boost px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-[1.02]"
        >
          <Plus size={15} /> Add job
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-danger">{error}</p>}

      <div className="grid gap-4 overflow-x-auto pb-4 lg:grid-cols-5">
        {COLUMNS.map((col) => (
          <div key={col.key} className="min-w-[240px] rounded-xl border border-white/10 bg-ink-light/20 p-3">
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-paper/60">
                {col.label}
              </h3>
              <span className="font-mono text-xs text-paper/30">
                {jobs.filter((j) => j.status === col.key).length}
              </span>
            </div>
            <div className="space-y-2">
              <AnimatePresence>
                {jobs
                  .filter((j) => j.status === col.key)
                  .map((job) => (
                    <motion.div
                      key={job.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="group rounded-lg border border-white/10 bg-ink p-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-sm font-medium text-paper">{job.role}</div>
                          <div className="text-xs text-paper/50">{job.company}</div>
                        </div>
                        <Trash2
                          size={13}
                          className="cursor-pointer text-paper/20 opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                          onClick={() => handleDelete(job.id)}
                        />
                      </div>

                      {job.location && (
                        <div className="mt-1 text-[11px] text-paper/35">{job.location}</div>
                      )}

                      {job.fit_score != null ? (
                        <div className="mt-2 flex items-center gap-1.5">
                          <span
                            className={`font-mono text-xs font-semibold ${
                              job.fit_score >= 75
                                ? 'text-mint'
                                : job.fit_score >= 50
                                ? 'text-boost'
                                : 'text-danger'
                            }`}
                          >
                            {job.fit_score}% fit
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleScore(job.id)}
                          disabled={scoringId === job.id}
                          className="mt-2 flex items-center gap-1 text-[11px] text-signal hover:underline disabled:opacity-50"
                        >
                          <Sparkles size={10} />
                          {scoringId === job.id ? 'Scoring…' : 'AI fit score'}
                        </button>
                      )}

                      {job.fit_feedback && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-paper/45">
                          {job.fit_feedback}
                        </p>
                      )}

                      <select
                        value={job.status}
                        onChange={(e) => moveJob(job.id, e.target.value)}
                        className="mt-2 w-full rounded border border-white/10 bg-ink-light/40 px-2 py-1 text-[11px] text-paper/70 outline-none"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.key} value={c.key}>
                            Move to {c.label}
                          </option>
                        ))}
                      </select>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6"
            onClick={() => setShowModal(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAdd}
              className="w-full max-w-md rounded-xl border border-white/10 bg-ink-light p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-paper">Add a job</h2>
                <X
                  size={18}
                  className="cursor-pointer text-paper/40 hover:text-paper"
                  onClick={() => setShowModal(false)}
                />
              </div>
              <div className="space-y-3">
                <input
                  required
                  placeholder="Company"
                  value={form.company}
                  onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  className="w-full rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-boost/50"
                />
                <input
                  required
                  placeholder="Role"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-boost/50"
                />
                <input
                  placeholder="Location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  className="w-full rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-boost/50"
                />
                <textarea
                  placeholder="Paste the job description (used for AI fit scoring)"
                  rows={4}
                  value={form.job_description}
                  onChange={(e) => setForm((f) => ({ ...f, job_description: e.target.value }))}
                  className="w-full resize-none rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-paper outline-none focus:border-boost/50"
                />
              </div>
              <button
                type="submit"
                className="mt-4 w-full rounded-md bg-boost py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.01]"
              >
                Add to pipeline
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
