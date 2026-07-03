import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, ScanSearch, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import Page from '../components/Page';

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  function handleFileSelect(f) {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError('');
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    handleFileSelect(f);
  }

  async function handleAnalyze() {
    if (!file) return;
    setAnalyzing(true);
    setError('');
    try {
      const res = await api.analyzeResumeFile(file, jobDescription);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  function reset() {
    setFile(null);
    setJobDescription('');
    setResult(null);
    setError('');
  }

  return (
    <Page className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-2 font-display text-2xl font-semibold text-paper">Resume Analyzer</h1>
      <p className="mb-8 text-sm text-paper/55">
        Upload a resume file and get an ATS (Applicant Tracking System) compatibility score, plus
        specific fixes to raise it.
      </p>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-white/10 bg-ink-light/30 p-6"
          >
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragActive ? 'border-boost bg-boost/5' : 'border-white/15 hover:border-white/25'
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              {file ? (
                <div className="flex items-center gap-2 text-paper">
                  <FileText size={20} className="text-boost" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <X
                    size={15}
                    className="text-paper/40 hover:text-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                  />
                </div>
              ) : (
                <>
                  <Upload className="mb-3 text-paper/40" size={28} strokeWidth={1.5} />
                  <p className="text-sm text-paper/70">
                    Drop your resume here, or <span className="text-boost">browse</span>
                  </p>
                  <p className="mt-1 text-xs text-paper/40">PDF, DOCX, or TXT — up to 5MB</p>
                </>
              )}
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-paper/60">
                Target job description <span className="text-paper/35">(optional)</span>
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a job description to score fit against that specific role, or leave blank for a general ATS check."
                className="w-full resize-none rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/50"
              />
            </div>

            {error && <p className="mt-4 text-sm text-danger">{error}</p>}

            <button
              onClick={handleAnalyze}
              disabled={!file || analyzing}
              className="mt-5 flex items-center gap-2 rounded-md bg-boost px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ScanSearch size={15} /> {analyzing ? 'Analyzing…' : 'Analyze resume'}
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div className="rounded-xl border border-white/10 bg-ink-light/30 p-6">
              <div className="flex items-center gap-5">
                <ScoreGauge score={result.ats_score} />
                <div>
                  <div className="text-xs uppercase tracking-wide text-paper/40">ATS Score</div>
                  <p className="mt-1 max-w-sm text-sm text-paper/70">{result.verdict}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Panel
                icon={<CheckCircle2 size={16} className="text-mint" />}
                title="Strengths"
                items={result.strengths}
              />
              <Panel
                icon={<AlertTriangle size={16} className="text-boost" />}
                title="Issues found"
                items={result.issues}
              />
            </div>

            {result.missing_keywords?.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-ink-light/20 p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-signal">
                  Missing keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missing_keywords.map((k, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-signal/15 px-3 py-1 text-xs text-signal"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Panel title="How to improve" items={result.suggestions} accent />

            <button
              onClick={reset}
              className="rounded-md border border-white/10 px-4 py-2 text-sm text-paper/70 hover:border-boost/40 hover:text-paper"
            >
              Analyze another resume
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}

function Panel({ icon, title, items, accent }) {
  if (!items?.length) return null;
  return (
    <div
      className={`rounded-xl border p-5 ${
        accent ? 'border-boost/25 bg-boost/5' : 'border-white/10 bg-ink-light/20'
      }`}
    >
      <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-paper/60">
        {icon} {title}
      </h3>
      <ul className="space-y-1.5">
        {items.map((s, i) => (
          <li key={i} className="text-xs leading-relaxed text-paper/60">
            • {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreGauge({ score = 0 }) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 75 ? '#6EE7B7' : score >= 50 ? '#FFB454' : '#F87171';

  return (
    <svg width="104" height="104" viewBox="0 0 104 104" className="shrink-0">
      <circle cx="52" cy="52" r="42" stroke="#ffffff15" strokeWidth="9" fill="none" />
      <motion.circle
        cx="52"
        cy="52"
        r="42"
        stroke={color}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        transform="rotate(-90 52 52)"
      />
      <text x="52" y="59" textAnchor="middle" className="font-mono" fontSize="24" fill="#F5F3EE">
        {score}
      </text>
    </svg>
  );
}
