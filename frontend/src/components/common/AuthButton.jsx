import { Link, useLocation } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck, LayoutDashboard } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

// "Sign in" button, or the signed-in user's name with a "Sign out" button.
function AuthButton() {
  const { user, isAdmin, checking, logout } = useAuth();
  const location = useLocation();

  if (checking) return null;

  if (!user) {
    return (
      <Link
        to="/login"
        state={{ from: location.pathname + location.search }}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-sm font-medium text-white shadow hover:bg-emerald-700 transition-colors"
      >
        <LogIn size={16} /> Sign in
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {isAdmin && location.pathname !== '/admin' && (
        <Link
          to="/admin"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-emerald-700 transition-colors"
        >
          <LayoutDashboard size={16} /> Dashboard
        </Link>
      )}
      <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-emerald-800 dark:text-emerald-300 shadow-sm border border-emerald-100 dark:border-slate-700">
        {isAdmin && <ShieldCheck size={16} className="text-emerald-600" />}
        {user.username}
        {isAdmin && <span className="text-xs text-gray-500 dark:text-gray-400">(admin)</span>}
      </span>
      <button
        type="button"
        onClick={logout}
        className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm border border-gray-200 dark:border-slate-700 hover:text-red-600 hover:border-red-200 transition-colors"
      >
        <LogOut size={16} /> Sign out
      </button>
    </div>
  );
}

export default AuthButton;
