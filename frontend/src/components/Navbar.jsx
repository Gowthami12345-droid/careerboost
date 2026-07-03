import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/resume', label: 'Resume Builder' },
  { to: '/resume-analyzer', label: 'Resume Analyzer' },
  { to: '/jobs', label: 'Jobs' },
  { to: '/job-search', label: 'Find Jobs' },
  { to: '/interview', label: 'Interview Practice' },
  { to: '/practice-test', label: 'Practice Test' },
  { to: '/roadmap', label: 'Roadmap' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <button
          onClick={() => navigate(user ? '/dashboard' : '/')}
          className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-paper"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-boost text-ink">
            <TrendingUp size={18} strokeWidth={2.5} />
          </span>
          CareerBoost
        </button>

        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-paper/40 sm:block">{user.email}</span>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-sm text-paper/70 transition-colors hover:border-white/20 hover:text-paper"
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <NavLink to="/login" className="text-sm text-paper/70 hover:text-paper">
              Log in
            </NavLink>
            <NavLink
              to="/signup"
              className="rounded-md bg-boost px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-[1.03]"
            >
              Get started
            </NavLink>
          </div>
        )}
      </div>

      {user && (
        <div className="border-t border-white/5 px-6">
          <nav className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `relative whitespace-nowrap px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive ? 'text-paper' : 'text-paper/50 hover:text-paper/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-boost"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
