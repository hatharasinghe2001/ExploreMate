import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Return to the page that sent the user here (e.g. a district page), else home.
  // Admins coming from the home page go to their dashboard.
  const from = location.state?.from;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login(username.trim(), password);
      const goHome = !from || from === '/';
      navigate(goHome && signedIn.role === 'admin' ? '/admin' : from ?? '/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Sign in failed'));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>

        <div className="mt-3 rounded-2xl bg-white dark:bg-slate-800 p-8 shadow-sm border border-emerald-100 dark:border-slate-700">
          <Globe size={40} className="mx-auto text-emerald-600" />
          <h1 className="mt-3 text-center text-2xl font-bold text-emerald-800 dark:text-emerald-300">
            Sign in to ExploreMate
          </h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-emerald-600 py-2.5 font-medium text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
