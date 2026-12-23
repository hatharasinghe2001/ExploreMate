import { useState } from 'react';
import { ShieldCheck, User } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { changePassword } from '../../services/authService';
import { getErrorMessage } from '../../services/api';

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

function ProfileTab() {
  const { user } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.next !== form.confirm) {
      setStatus({ type: 'error', message: 'New passwords do not match' });
      return;
    }
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      await changePassword(form.current, form.next);
      setForm({ current: '', next: '', confirm: '' });
      setStatus({ type: 'success', message: 'Password changed.' });
    } catch (err) {
      setStatus({ type: 'error', message: getErrorMessage(err, 'Could not change password') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 space-y-6">
      <div className="flex items-center gap-4 rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50 dark:bg-slate-900 p-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white">
          <User size={28} />
        </div>
        <div>
          <p className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">{user.username}</p>
          <p className="inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
            <ShieldCheck size={14} className="text-emerald-600" />
            {user.role === 'admin' ? 'Administrator' : 'User'}
          </p>
          {user.createdAt && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-md space-y-3">
        <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">Change password</h3>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Current password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={form.current}
            onChange={update('current')}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          New password (at least 8 characters)
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.next}
            onChange={update('next')}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Confirm new password
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.confirm}
            onChange={update('confirm')}
            className={inputClass}
          />
        </label>

        {status.message && (
          <p
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`rounded-lg px-3 py-2 text-sm ${
              status.type === 'error'
                ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {status.message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Change password'}
        </button>
      </form>
    </div>
  );
}

export default ProfileTab;
