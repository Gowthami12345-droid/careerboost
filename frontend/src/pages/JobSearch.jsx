import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, ExternalLink, BookmarkPlus, Check, Wifi } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

export default function JobSearch() {
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [savedSlugs, setSavedSlugs] = useState(new Set());

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await api.searchJobs(role, location);
      setJobs(res.jobs);
    } catch (err) {
      setError(err.message);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(job) {
    try {
      await api.createJob({
        company: job.company_name,
        role: job.title,
        location: job.location || (job.remote ? 'Remote' : ''),
        job_description: job.description,
        source_url: job.url,
        status: 'saved',
      });
      setSavedSlugs((s) => new Set(s).add(job.slug));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Page className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="mb-2 font-display text-2xl font-semibold text-paper">Find Jobs</h1>
      <p className="mb-6 text-sm text-paper/50">
        Live listings pulled from a public job board. Save any posting straight into your
        tracker.
      </p>

      <form onSubmit={handleSearch} className="mb-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-paper/30" />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role or keyword (e.g. frontend developer)"
            className="w-full rounded-md border border-white/10 bg-ink-light/30 py-2.5 pl-9 pr-3 text-sm text-paper outline-none focus:border-boost/50"
          />
        </div>
        <div className="relative flex-1 sm:max-w-[220px]">
          <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-paper/30" />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (optional)"
            className="w-full rounded-md border border-white/10 bg-ink-light/30 py-2.5 pl-9 pr-3 text-sm text-paper outline-none focus:border-boost/50"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-boost px-6 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          <Wifi size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!searched && !loading && (
        <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-paper/40">
          Search for a role above to see live job postings.
        </div>
      )}

      <div className="space-y-3">
        <AnimatePresence>
          {jobs.map((job, i) => (
            <motion.div
              key={job.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03 }}
              className="rounded-xl border border-white/10 bg-ink-light/25 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-paper">{job.title}</h3>
                  <p className="mt-0.5 text-sm text-paper/55">
                    {job.company_name}
                    {job.location && <> · {job.location}</>}
                    {job.remote && <span className="ml-2 rounded-full bg-mint/15 px-2 py-0.5 text-[10px] font-medium text-mint">Remote</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs text-paper/70 hover:border-white/25 hover:text-paper"
                  >
                    <ExternalLink size={12} /> View & Apply
                  </a>
                  <button
                    onClick={() => handleSave(job)}
                    disabled={savedSlugs.has(job.slug)}
                    className="flex items-center gap-1.5 rounded-md bg-boost/90 px-3 py-1.5 text-xs font-semibold text-ink transition-transform hover:scale-[1.03] disabled:cursor-default disabled:bg-mint/80 disabled:opacity-90"
                  >
                    {savedSlugs.has(job.slug) ? (
                      <>
                        <Check size={12} /> Saved
                      </>
                    ) : (
                      <>
                        <BookmarkPlus size={12} /> Save to tracker
                      </>
                    )}
                  </button>
                </div>
              </div>

              {job.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.tags.slice(0, 8).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-signal/10 px-2.5 py-0.5 text-[11px] text-signal"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {job.description && (
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-paper/45">
                  {job.description}
                </p>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {searched && !loading && jobs.length === 0 && !error && (
          <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-paper/40">
            No listings matched that search. Try a broader keyword.
          </div>
        )}
      </div>
    </Page>
  );
}
