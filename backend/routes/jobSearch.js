import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Simple in-memory cache so we don't hammer the upstream API on every keystroke
let cache = { fetchedAt: 0, jobs: [] };
const CACHE_TTL_MS = 5 * 60 * 1000;

async function getAllJobs() {
  if (Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.jobs.length) {
    return cache.jobs;
  }

  const response = await fetch('https://www.arbeitnow.com/api/job-board-api');
  if (!response.ok) {
    throw new Error(`Job board API error (${response.status})`);
  }
  const data = await response.json();
  cache = { fetchedAt: Date.now(), jobs: data.data || [] };
  return cache.jobs;
}

function stripHtml(html = '') {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}
router.get('/', async (req, res) => {
  const { role = '', location = '', remote_only } = req.query;

  try {
    const all = await getAllJobs();
    const roleTerms = role.toLowerCase().split(/\s+/).filter(Boolean);
    const locationTerm = location.toLowerCase().trim();

    let filtered = all.filter((job) => {
      const haystack = `${job.title} ${(job.tags || []).join(' ')}`.toLowerCase();
      const matchesRole = roleTerms.length === 0 || roleTerms.some((term) => haystack.includes(term));
      const matchesLocation =
        !locationTerm || (job.location || '').toLowerCase().includes(locationTerm);
      const matchesRemote = remote_only !== 'true' || job.remote;
      return matchesRole && matchesLocation && matchesRemote;
    });

    filtered = filtered
      .sort((a, b) => (b.created_at || 0) - (a.created_at || 0))
      .slice(0, 40)
      .map((job) => ({
        slug: job.slug,
        title: job.title,
        company_name: job.company_name,
        location: job.location,
        remote: job.remote,
        tags: job.tags || [],
        job_types: job.job_types || [],
        url: job.url,
        description: stripHtml(job.description).slice(0, 900),
        created_at: job.created_at,
      }));

    res.json({ jobs: filtered, total_available: all.length });
  } catch (err) {
    res.status(502).json({ error: `Couldn't reach the job board right now: ${err.message}` });
  }
});

export default router;
