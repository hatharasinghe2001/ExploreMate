import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Mail, Trash2, Check, RotateCcw, Inbox } from 'lucide-react';
import { getFeedback, setFeedbackStatus, deleteFeedback } from '../../services/feedbackService';
import { getErrorMessage } from '../../services/api';
import { FEEDBACK_TYPE_LABELS } from '../../utils/constants';

const FILTERS = [
  { id: '', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'read', label: 'Read' },
];

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

// Admin view of feedback sent by visitors.
function FeedbackTab() {
  const [filter, setFilter] = useState('new');
  const [result, setResult] = useState({ key: null, items: [], counts: { new: 0, total: 0 }, error: '' });
  const [reloadCount, setReloadCount] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const queryKey = `${filter}#${reloadCount}`;

  useEffect(() => {
    let cancelled = false;
    getFeedback(filter)
      .then(({ feedback, counts }) => !cancelled && setResult({ key: queryKey, items: feedback, counts, error: '' }))
      .catch(
        (err) =>
          !cancelled &&
          setResult((r) => ({ ...r, key: queryKey, items: [], error: getErrorMessage(err, 'Could not load feedback') }))
      );
    return () => {
      cancelled = true;
    };
  }, [filter, queryKey]);

  const loading = result.key !== queryKey;
  const { items, counts, error } = result;

  const changeStatus = async (item, status) => {
    setActionError('');
    setBusyId(item._id);
    try {
      await setFeedbackStatus(item._id, status);
      setReloadCount((n) => n + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not update feedback'));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this feedback? This cannot be undone.')) return;
    setActionError('');
    setBusyId(item._id);
    try {
      await deleteFeedback(item._id);
      setReloadCount((n) => n + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete feedback'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id || 'all'}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.id
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:border-emerald-400'
              }`}
            >
              {f.label}
              {f.id === 'new' && counts.new > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-400 px-1.5 text-xs font-bold text-amber-950">
                  {counts.new}
                </span>
              )}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{counts.total} feedback in total</p>
      </div>

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {actionError}
        </p>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Loading feedback…</p>
      ) : error ? (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300">
          {error}{' '}
          <button type="button" onClick={() => setReloadCount((n) => n + 1)} className="font-medium underline">
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 dark:border-slate-600 p-8 text-gray-500 dark:text-gray-400">
          <Inbox size={32} />
          {filter === 'new' ? 'No new feedback.' : 'No feedback yet.'}
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item._id}
              className={`rounded-xl border p-4 ${
                item.status === 'new'
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20'
                  : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {item.status === 'new' && (
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-semibold text-white">New</span>
                )}
                <span className="rounded-full bg-gray-100 dark:bg-slate-700 px-2 py-0.5 font-medium text-gray-700 dark:text-gray-200">
                  {FEEDBACK_TYPE_LABELS[item.type] ?? item.type}
                </span>
                {item.rating && (
                  <span className="inline-flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        className={n <= item.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-slate-600'}
                      />
                    ))}
                  </span>
                )}
                <span className="text-gray-500 dark:text-gray-400">{formatDateTime(item.createdAt)}</span>
              </div>

              <p className="mt-2 whitespace-pre-line text-gray-800 dark:text-gray-100">{item.message}</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex flex-wrap items-center gap-3 text-gray-600 dark:text-gray-300">
                  <span>{item.name || 'Anonymous'}</span>
                  {item.email && (
                    <a
                      href={`mailto:${item.email}?subject=${encodeURIComponent('Your ExploreMate feedback')}`}
                      className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <Mail size={14} /> {item.email}
                    </a>
                  )}
                  {item.page && (
                    <Link to={item.page} className="text-xs text-gray-500 dark:text-gray-400 hover:underline">
                      Sent from {item.page}
                    </Link>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {item.status === 'new' ? (
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => changeStatus(item, 'read')}
                      className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-50"
                    >
                      <Check size={14} /> Mark as read
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => changeStatus(item, 'new')}
                      className="inline-flex items-center gap-1 font-medium text-gray-600 dark:text-gray-300 hover:underline disabled:opacity-50"
                    >
                      <RotateCcw size={14} /> Mark as new
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === item._id}
                    onClick={() => remove(item)}
                    className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FeedbackTab;
