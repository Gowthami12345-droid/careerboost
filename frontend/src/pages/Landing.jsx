import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FileText, Briefcase, Mic, ArrowRight } from 'lucide-react';
import Page from '../components/Page';
import TrajectoryPath from '../components/TrajectoryPath';

const features = [
  {
    icon: FileText,
    title: 'Resume Builder',
    copy: 'Draft your resume section by section and get a scored, specific critique from an AI recruiter — not generic tips.',
    accent: 'text-boost',
  },
  {
    icon: Briefcase,
    title: 'Job Tracker',
    copy: 'Log every role you\'re chasing, move it through your pipeline, and get an AI fit score against your actual resume.',
    accent: 'text-signal',
  },
  {
    icon: Mic,
    title: 'Interview Coach',
    copy: 'Run a live mock interview for any role. Answer real questions, get scored feedback after every response.',
    accent: 'text-mint',
  },
];

export default function Landing() {
  return (
    <Page>
      <section className="relative overflow-hidden px-6 pt-20 pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <span className="inline-flex items-center rounded-full border border-boost/30 bg-boost/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-boost">
                Your career, plotted
              </span>
              <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-paper md:text-6xl">
                Plot the path from
                <br />
                <span className="text-boost">where you are</span> to
                <br />
                where you're going.
              </h1>
              <p className="mt-6 max-w-md text-lg text-paper/60">
                CareerBoost pairs an AI coach with the three things that actually move a job
                search: a sharper resume, a tracked pipeline, and real interview reps.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <Link
                  to="/signup"
                  className="group flex items-center gap-2 rounded-md bg-boost px-6 py-3 font-semibold text-ink transition-transform hover:scale-[1.03]"
                >
                  Start free
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link to="/login" className="text-sm font-medium text-paper/60 hover:text-paper">
                  I already have an account
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
              className="relative rounded-2xl border border-white/10 bg-ink-light/60 p-6"
            >
              <TrajectoryPath className="h-56 w-full" />
              <div className="mt-2 flex justify-between font-mono text-xs text-paper/40">
                <span>Application #1</span>
                <span>Interview loop</span>
                <span className="text-boost">Offer</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
                className="rounded-xl border border-white/10 bg-ink-light/40 p-6 transition-colors hover:border-white/20"
              >
                <f.icon className={`${f.accent} mb-4`} size={26} strokeWidth={1.75} />
                <h3 className="font-display text-lg font-semibold text-paper">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/55">{f.copy}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
