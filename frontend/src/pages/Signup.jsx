import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Page from '../components/Page';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page className="flex min-h-[80vh] items-center justify-center px-6">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm rounded-xl border border-white/10 bg-ink-light/40 p-8"
      >
        <h1 className="font-display text-2xl font-semibold text-paper">Create your account</h1>
        <p className="mt-1 text-sm text-paper/50">Set up your resume, pipeline, and coach.</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/60"
              placeholder="Jordan Lee"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/60"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-paper/60">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-ink px-3 py-2.5 text-sm text-paper outline-none focus:border-boost/60"
              placeholder="At least 6 characters"
            />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-md bg-boost py-2.5 font-semibold text-ink transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="mt-5 text-center text-sm text-paper/50">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-boost">
            Log in
          </Link>
        </p>
      </motion.form>
    </Page>
  );
}
