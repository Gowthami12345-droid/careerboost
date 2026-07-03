import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Sparkles, X, Save, Download, Check } from 'lucide-react';
import { api } from '../lib/api';
import { RESUME_TEMPLATES, openResumePreview } from '../lib/resumeTemplates';
import Page from '../components/Page';

const emptyDraft = {
  title: 'Untitled Resume',
  full_name: '',
  headline: '',
  summary: '',
  experience: [],
  education: [],
  skills: [],
  template: 'modern',
};

export default function ResumeBuilder() {
  const [resumes, setResumes] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    const list = await api.listResumes();
    setResumes(list);
  }

  function selectResume(r) {
    setActiveId(r.id);
    setDraft({ template: 'modern', ...r });
    setFeedback(r.ai_feedback || null);
    setError('');
  }

  function newResume() {
    setActiveId(null);
    setDraft(emptyDraft);
    setFeedback(null);
    setError('');
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      if (activeId) {
        const updated = await api.updateResume(activeId, draft);
        setDraft(updated);
      } else {
        const created = await api.createResume(draft);
        setActiveId(created.id);
        setDraft(created);
      }
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    await api.deleteResume(id);
    if (activeId === id) newResume();
    await refresh();
  }

  async function handleReview() {
    if (!activeId) {
      setError('Save your resume before requesting AI feedback.');
      return;
    }
    setReviewing(true);
    setError('');
    try {
      const result = await api.reviewResume(activeId);
      setFeedback(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewing(false);
    }
  }

  function addSkill(e) {
    e.preventDefault();
    if (!skillInput.trim()) return;
    setDraft((d) => ({ ...d, skills: [...d.skills, skillInput.trim()] }));
    setSkillInput('');
  }

  function removeSkill(i) {
    setDraft((d) => ({ ...d, skills: d.skills.filter((_, idx) => idx !== i) }));
  }

  function addExperience() {
    setDraft((d) => ({
      ...d,
      experience: [...d.experience, { role: '', company: '', duration: '', details: '' }],
    }));
  }

  function updateExperience(i, field, value) {
    setDraft((d) => ({
      ...d,
      experience: d.experience.map((exp, idx) => (idx === i ? { ...exp, [field]: value } : exp)),
    }));
  }

  function removeExperience(i) {
    setDraft((d) => ({ ...d, experience: d.experience.filter((_, idx) => idx !== i) }));
  }

  return (
    <Page className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-paper">Resume Builder</h1>
        <button
          onClick={newResume}
          className="flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-sm text-paper/70 hover:border-boost/40 hover:text-paper"
        >
          <Plus size={15} /> New resume
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr_280px]">
        {/* Resume list */}
        <div className="space-y-2">
          {resumes.map((r) => (
            <button
              key={r.id}
              onClick={() => selectResume(r)}
              className={`group flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm transition-colors ${
                activeId === r.id
                  ? 'border-boost/50 bg-boost/10 text-paper'
                  : 'border-white/10 text-paper/60 hover:border-white/20'
              }`}
            >
              <span className="truncate">{r.title}</span>
              <Trash2
                size={13}
                className="shrink-0 opacity-0 transition-opacity hover:text-danger group-hover:opacity-70"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(r.id);
                }}
              />
            </button>
          ))}
          {resumes.length === 0 && (
            <p className="text-xs text-paper/40">No resumes yet — start your first draft.</p>
          )}
        </div>

        {/* Editor */}
        <div className="space-y-5">
          <input
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            className="w-full border-b border-white/10 bg-transparent pb-2 font-display text-xl font-semibold text-paper outline-none focus:border-boost/50"
            placeholder="Resume title (e.g. Frontend Engineer — 2026)"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              value={draft.full_name}
              onChange={(v) => setDraft((d) => ({ ...d, full_name: v }))}
            />
            <Field
              label="Headline"
              value={draft.headline}
              onChange={(v) => setDraft((d) => ({ ...d, headline: v }))}
              placeholder="Senior Frontend Engineer"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Summary</label>
            <textarea
              rows={3}
              value={draft.summary}
              onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
              className="w-full resize-none rounded-md border border-white/10 bg-ink-light/30 px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
              placeholder="2-3 sentences on who you are and what you're great at."
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-paper/60">Experience</label>
              <button
                onClick={addExperience}
                className="flex items-center gap-1 text-xs text-boost hover:underline"
              >
                <Plus size={12} /> Add role
              </button>
            </div>
            <div className="space-y-3">
              {draft.experience.map((exp, i) => (
                <div key={i} className="rounded-md border border-white/10 bg-ink-light/20 p-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      value={exp.role}
                      onChange={(e) => updateExperience(i, 'role', e.target.value)}
                      placeholder="Role"
                      className="rounded border border-white/10 bg-ink px-2 py-1.5 text-xs text-paper outline-none focus:border-boost/50"
                    />
                    <input
                      value={exp.company}
                      onChange={(e) => updateExperience(i, 'company', e.target.value)}
                      placeholder="Company"
                      className="rounded border border-white/10 bg-ink px-2 py-1.5 text-xs text-paper outline-none focus:border-boost/50"
                    />
                  </div>
                  <input
                    value={exp.duration}
                    onChange={(e) => updateExperience(i, 'duration', e.target.value)}
                    placeholder="Duration (e.g. 2023–Present)"
                    className="mt-2 w-full rounded border border-white/10 bg-ink px-2 py-1.5 text-xs text-paper outline-none focus:border-boost/50"
                  />
                  <textarea
                    value={exp.details}
                    onChange={(e) => updateExperience(i, 'details', e.target.value)}
                    placeholder="Key achievements, with numbers where you can."
                    rows={2}
                    className="mt-2 w-full resize-none rounded border border-white/10 bg-ink px-2 py-1.5 text-xs text-paper outline-none focus:border-boost/50"
                  />
                  <button
                    onClick={() => removeExperience(i)}
                    className="mt-2 text-xs text-paper/40 hover:text-danger"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Skills</label>
            <form onSubmit={addSkill} className="flex flex-wrap items-center gap-2">
              {draft.skills.map((s, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 rounded-full bg-signal/15 px-3 py-1 text-xs text-signal"
                >
                  {s}
                  <X size={11} className="cursor-pointer" onClick={() => removeSkill(i)} />
                </span>
              ))}
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a skill, press Enter"
                className="min-w-[140px] flex-1 rounded-md border border-white/10 bg-ink-light/30 px-3 py-1.5 text-xs text-paper outline-none focus:border-boost/50"
              />
            </form>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Template</label>
            <div className="grid grid-cols-3 gap-2">
              {RESUME_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setDraft((d) => ({ ...d, template: t.id }))}
                  className={`relative rounded-md border px-3 py-2.5 text-left transition-colors ${
                    draft.template === t.id
                      ? 'border-boost/50 bg-boost/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  {draft.template === t.id && (
                    <Check size={13} className="absolute right-2 top-2 text-boost" />
                  )}
                  <div className="text-xs font-semibold text-paper">{t.label}</div>
                  <div className="mt-0.5 text-[10px] text-paper/45">{t.description}</div>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-md bg-boost px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              <Save size={14} /> {saving ? 'Saving…' : 'Save resume'}
            </button>
            <button
              onClick={handleReview}
              disabled={reviewing}
              className="flex items-center gap-1.5 rounded-md border border-signal/40 px-4 py-2 text-sm font-semibold text-signal transition-colors hover:bg-signal/10 disabled:opacity-60"
            >
              <Sparkles size={14} /> {reviewing ? 'Reviewing…' : 'Get AI feedback'}
            </button>
            <button
              onClick={() => openResumePreview(draft, draft.template)}
              className="flex items-center gap-1.5 rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-paper/80 transition-colors hover:border-white/25"
            >
              <Download size={14} /> Preview &amp; download PDF
            </button>
          </div>
        </div>

        {/* Feedback panel */}
        <div>
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="sticky top-24 rounded-xl border border-white/10 bg-ink-light/30 p-5"
              >
                <ScoreRing score={feedback.score} />
                <p className="mt-4 text-sm text-paper/70">{feedback.summary}</p>

                <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-mint">
                  Strengths
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {feedback.strengths?.map((s, i) => (
                    <li key={i} className="text-xs text-paper/60">
                      • {s}
                    </li>
                  ))}
                </ul>

                <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-boost">
                  Improve
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {feedback.improvements?.map((s, i) => (
                    <li key={i} className="text-xs text-paper/60">
                      • {s}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : (
              <div className="sticky top-24 rounded-xl border border-dashed border-white/10 p-5 text-center text-xs text-paper/40">
                Save your resume, then request AI feedback to see a score and specific
                improvements here.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Page>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-paper/60">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-white/10 bg-ink-light/30 px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
      />
    </div>
  );
}

function ScoreRing({ score = 0 }) {
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? '#6EE7B7' : score >= 50 ? '#FFB454' : '#F87171';

  return (
    <div className="flex items-center gap-4">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r="36" stroke="#ffffff15" strokeWidth="8" fill="none" />
        <motion.circle
          cx="45"
          cy="45"
          r="36"
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          transform="rotate(-90 45 45)"
        />
        <text
          x="45"
          y="51"
          textAnchor="middle"
          className="font-mono"
          fontSize="20"
          fill="#F5F3EE"
        >
          {score}
        </text>
      </svg>
      <div>
        <div className="text-xs uppercase tracking-wide text-paper/40">Resume score</div>
        <div className="font-display text-sm font-medium text-paper">out of 100</div>
      </div>
    </div>
  );
}
