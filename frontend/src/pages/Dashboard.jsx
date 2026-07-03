import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Briefcase, Mic, ArrowUpRight } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Page from '../components/Page';
import TrajectoryPath from '../components/TrajectoryPath';

export default function Dashboard() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listResumes(), api.listJobs(), api.listInterviews()])
      .then(([r, j, i]) => {
        setResumes(r);
        setJobs(j);
        setInterviews(i);
      })
      .finally(() => setLoading(false));
  }, []);

  const applied = jobs.filter((j) => j.status !== 'saved').length;
  const offers = jobs.filter((j) => j.status === 'offer').length;
  const avgInterviewScore =
    interviews.filter((i) => i.overall_score != null).length > 0
      ? Math.round(
          interviews
            .filter((i) => i.overall_score != null)
            .reduce((a, b) => a + b.overall_score, 0) /
            interviews.filter((i) => i.overall_score != null).length
        )
      : null;

  const stats = [
    { label: 'Resumes drafted', value: resumes.length, icon: FileText, to: '/resume' },
    { label: 'Jobs tracked', value: jobs.length, icon: Briefcase, to: '/jobs' },
    { label: 'Applications sent', value: applied, icon: ArrowUpRight, to: '/jobs' },
    {
      label: 'Avg interview score',
      value: avgInterviewScore != null ? `${avgInterviewScore}/100` : '—',
      icon: Mic,
      to: '/interview',
    },
  ];

  return (
    <Page className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 grid items-center gap-8 rounded-2xl border border-white/10 bg-ink-light/40 p-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-boost">
            Welcome back, {user?.name?.split(' ')[0]}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-paper">
            {offers > 0
              ? `${offers} offer${offers > 1 ? 's' : ''} on the board 🎉`
              : "Here's where your search stands."}
          </h1>
          <p className="mt-2 max-w-md text-sm text-paper/55">
            Keep your resume sharp, your pipeline moving, and get another interview rep in before
            your next call.
          </p>
        </div>
        <TrajectoryPath className="h-40 w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
          >
            <Link
              to={s.to}
              className="block rounded-xl border border-white/10 bg-ink-light/30 p-5 transition-colors hover:border-boost/40"
            >
              <s.icon className="mb-3 text-signal" size={20} strokeWidth={1.75} />
              <div className="font-mono text-2xl font-medium text-paper">
                {loading ? '—' : s.value}
              </div>
              <div className="mt-1 text-xs text-paper/50">{s.label}</div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <QuickAction
          to="/resume"
          title="Build or refine a resume"
          copy="Get a scored AI critique with concrete improvements."
        />
        <QuickAction
          to="/resume-analyzer"
          title="Check your ATS score"
          copy="Upload a resume file and see how it'll parse in applicant tracking systems."
        />
        <QuickAction
          to="/jobs"
          title="Log a job you're eyeing"
          copy="Check your AI fit score before you apply."
        />
        <QuickAction
          to="/interview"
          title="Run interview practice"
          copy="Answer role-specific questions and get scored after each one."
        />
      </div>
    </Page>
  );
}

function QuickAction({ to, title, copy }) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-white/10 bg-ink-light/20 p-5 transition-colors hover:border-white/25"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-paper">{title}</h3>
        <ArrowUpRight
          size={16}
          className="text-paper/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-boost"
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-paper/50">{copy}</p>
    </Link>
  );
}
