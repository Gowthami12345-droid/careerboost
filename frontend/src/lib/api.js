const BASE = '/api';

function getToken() {
  return localStorage.getItem('careerboost_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // auth
  signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  // resumes
  listResumes: () => request('/resumes'),
  getResume: (id) => request(`/resumes/${id}`),
  createResume: (payload) => request('/resumes', { method: 'POST', body: JSON.stringify(payload) }),
  updateResume: (id, payload) =>
    request(`/resumes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteResume: (id) => request(`/resumes/${id}`, { method: 'DELETE' }),
  reviewResume: (id) => request(`/resumes/${id}/review`, { method: 'POST' }),

  // jobs
  listJobs: () => request('/jobs'),
  createJob: (payload) => request('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  updateJob: (id, payload) => request(`/jobs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteJob: (id) => request(`/jobs/${id}`, { method: 'DELETE' }),
  scoreJobFit: (id) => request(`/jobs/${id}/fit-score`, { method: 'POST' }),

  // interviews
  listInterviews: () => request('/interviews'),
  getInterview: (id) => request(`/interviews/${id}`),
  startInterview: (payload) => request('/interviews/start', { method: 'POST', body: JSON.stringify(payload) }),
  answerInterview: (id, payload) =>
    request(`/interviews/${id}/answer`, { method: 'POST', body: JSON.stringify(payload) }),
  finishInterview: (id) => request(`/interviews/${id}/finish`, { method: 'POST' }),

  // resume analyzer (ATS)
  listAtsAnalyses: () => request('/resume-analyzer'),
  analyzeResumeFile: async (file, jobDescription) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('resume', file);
    if (jobDescription) formData.append('job_description', jobDescription);

    const res = await fetch(`${BASE}/resume-analyzer`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  },
  deleteAtsAnalysis: (id) => request(`/resume-analyzer/${id}`, { method: 'DELETE' }),

  // job search
  searchJobs: (role, location) =>
    request(`/job-search?role=${encodeURIComponent(role || '')}&location=${encodeURIComponent(location || '')}`),

  // practice tests
  generatePracticeTest: (role, difficulty) =>
    request('/practice-test/generate', { method: 'POST', body: JSON.stringify({ role, difficulty }) }),

  // roadmap
  generateRoadmap: (role) =>
    request('/roadmap/generate', { method: 'POST', body: JSON.stringify({ role }) }),
};

export function setToken(token) {
  if (token) localStorage.setItem('careerboost_token', token);
  else localStorage.removeItem('careerboost_token');
}

export function getStoredToken() {
  return getToken();
}
