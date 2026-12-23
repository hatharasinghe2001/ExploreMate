import { useEffect, useState } from 'react';
import { ExternalLink, FileText, Plus, Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getAnnexes, createAnnex, deleteAnnex } from '../../services/annexService';
import { getErrorMessage } from '../../services/api';

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

const EMPTY = { title: '', url: '', description: '' };

// Lists a district's annexes (documents / links). Admins can add and delete.
function Annexes({ country, province, district }) {
  const { isAdmin } = useAuth();
  const queryKey = `${country}|${province}|${district}`;

  const [result, setResult] = useState({ key: null, annexes: [], error: '' });
  const [reloadCount, setReloadCount] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getAnnexes({ country, province, district })
      .then((annexes) => !cancelled && setResult({ key: queryKey, annexes, error: '' }))
      .catch(
        (err) =>
          !cancelled &&
          setResult({ key: queryKey, annexes: [], error: getErrorMessage(err, 'Could not load annexes') })
      );
    return () => {
      cancelled = true;
    };
  }, [country, province, district, queryKey, reloadCount]);

  const loading = result.key !== queryKey;
  const { annexes, error } = result;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const annex = await createAnnex({ ...form, country, province, district });
      setResult((r) => ({ ...r, annexes: [annex, ...r.annexes] }));
      setForm(EMPTY);
      setShowForm(false);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not add the annex'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (annex) => {
    if (!window.confirm(`Delete "${annex.title}"? This cannot be undone.`)) return;
    setActionError('');
    setDeletingId(annex._id);
    try {
      await deleteAnnex(annex._id);
      setResult((r) => ({ ...r, annexes: r.annexes.filter((a) => a._id !== annex._id) }));
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete the annex'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-4 space-y-4">
      {isAdmin &&
        (showForm ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-emerald-200 dark:border-slate-600 bg-emerald-50/50 dark:bg-slate-900/50 p-4"
          >
            <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">
              Add an annex for {district}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Title *
                <input required maxLength={150} value={form.title} onChange={update('title')} className={inputClass} />
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                Link (document / file URL) *
                <input
                  required
                  type="url"
                  placeholder="https://…"
                  value={form.url}
                  onChange={update('url')}
                  className={inputClass}
                />
              </label>
            </div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Description
              <textarea
                rows={2}
                maxLength={1000}
                value={form.description}
                onChange={update('description')}
                className={inputClass}
              />
            </label>
            {formError && (
              <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                {formError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Add annex'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Plus size={16} /> Add annex
          </button>
        ))}

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {actionError}
        </p>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Loading annexes…</p>
      ) : error ? (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300">
          {error}{' '}
          <button
            type="button"
            onClick={() => setReloadCount((n) => n + 1)}
            className="font-medium underline"
          >
            Try again
          </button>
        </div>
      ) : annexes.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No annexes have been added for {district} yet.</p>
      ) : (
        <ul className="divide-y divide-emerald-100 dark:divide-slate-700 rounded-xl border border-emerald-100 dark:border-slate-700">
          {annexes.map((annex) => (
            <li key={annex._id} className="flex items-start gap-3 p-4">
              <FileText size={20} className="mt-0.5 shrink-0 text-emerald-600" />
              <div className="min-w-0 flex-1">
                <a
                  href={annex.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                >
                  {annex.title} <ExternalLink size={14} />
                </a>
                {annex.description && (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{annex.description}</p>
                )}
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleDelete(annex)}
                  disabled={deletingId === annex._id}
                  className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800 dark:text-red-400 disabled:opacity-50"
                >
                  <Trash2 size={14} /> {deletingId === annex._id ? 'Deleting…' : 'Delete'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Annexes;
