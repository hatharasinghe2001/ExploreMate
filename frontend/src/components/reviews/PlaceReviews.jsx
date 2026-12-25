import { useEffect, useState } from 'react';
import { Star, EyeOff, Eye, Trash2, MessageSquareText, CheckCircle2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getReviews, postReview, setReviewStatus, deleteReview } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import StarRating from './StarRating';

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

const EMPTY = { rating: 0, comment: '', name: '', website: '' };
const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// Public reviews for a place: summary, list and a form anyone can use.
// Admins can hide/show and delete reviews. Calls onSummaryChange after changes.
function PlaceReviews({ placeId, placeName, onSummaryChange }) {
  const { isAdmin } = useAuth();
  const [reloadCount, setReloadCount] = useState(0);
  const queryKey = `${placeId}#${reloadCount}`;
  const [result, setResult] = useState({ key: null, reviews: [], summary: null, error: '' });

  const [form, setForm] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [thanks, setThanks] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getReviews(placeId)
      .then(({ reviews, summary }) => {
        if (cancelled) return;
        setResult({ key: queryKey, reviews, summary, error: '' });
        onSummaryChange?.({ average: summary.average, count: summary.count });
      })
      .catch(
        (err) =>
          !cancelled &&
          setResult({ key: queryKey, reviews: [], summary: null, error: getErrorMessage(err, 'Could not load reviews') })
      );
    return () => {
      cancelled = true;
    };
  }, [placeId, queryKey, onSummaryChange]);

  const loading = result.key !== queryKey;
  const { reviews, summary, error } = result;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) {
      setFormError('Please choose a star rating.');
      return;
    }
    setFormError('');
    setSending(true);
    try {
      await postReview(placeId, form);
      setForm(EMPTY);
      setThanks(true);
      setReloadCount((n) => n + 1);
    } catch (err) {
      setFormError(getErrorMessage(err, 'Could not post your review. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  const moderate = async (review, action) => {
    if (action === 'delete' && !window.confirm('Delete this review? This cannot be undone.')) return;
    setActionError('');
    setBusyId(review._id);
    try {
      if (action === 'delete') await deleteReview(review._id);
      else await setReviewStatus(review._id, action);
      setReloadCount((n) => n + 1);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not update the review'));
    } finally {
      setBusyId(null);
    }
  };

  const shown = hover || form.rating;

  return (
    <section className="rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-emerald-800 dark:text-emerald-300">
        <MessageSquareText size={20} /> Reviews
      </h2>

      {/* Summary */}
      {summary && summary.count > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <div className="text-center">
            <p className="text-4xl font-bold text-gray-800 dark:text-gray-100">{summary.average.toFixed(1)}</p>
            <StarRating value={summary.average} size={18} />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {summary.count} review{summary.count === 1 ? '' : 's'}
            </p>
          </div>
          <div className="min-w-48 flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map((stars) => {
              const n = summary.breakdown[stars] ?? 0;
              const pct = summary.count ? (n / summary.count) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
                  <span className="w-3 text-right">{stars}</span>
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Write a review */}
      <div className="mt-6 rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50/50 dark:bg-slate-900/50 p-4">
        {thanks ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 size={18} /> Thank you! Your review has been posted.
            </p>
            <button
              type="button"
              onClick={() => setThanks(false)}
              className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Write another
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">Share your experience of {placeName}</h3>

            <div>
              <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, rating: n }))}
                    onMouseEnter={() => setHover(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    aria-pressed={form.rating === n}
                    className="p-0.5"
                  >
                    <Star
                      size={28}
                      className={n <= shown ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-slate-600'}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                  {shown ? RATING_WORDS[shown] : 'Choose a rating *'}
                </span>
              </div>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
              Your review *
              <textarea
                required
                minLength={5}
                maxLength={1000}
                rows={3}
                value={form.comment}
                onChange={update('comment')}
                placeholder="What did you like? Any tips for other visitors?"
                className={inputClass}
              />
            </label>

            <div className="flex flex-wrap items-end gap-3">
              <label className="block min-w-48 flex-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                Your name <span className="font-normal text-gray-400">(optional — shown publicly)</span>
                <input maxLength={60} value={form.name} onChange={update('name')} autoComplete="name" className={inputClass} />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {sending ? 'Posting…' : 'Post review'}
              </button>
            </div>

            {/* Honeypot for spam bots. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
              </label>
            </div>

            {formError && (
              <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                {formError}
              </p>
            )}
          </form>
        )}
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {actionError}
        </p>
      )}

      {/* List */}
      <div className="mt-6">
        {loading && !summary ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading reviews…</p>
        ) : error ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {error}{' '}
            <button type="button" onClick={() => setReloadCount((n) => n + 1)} className="font-medium underline">
              Try again
            </button>
          </p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No reviews yet. Be the first to share your experience!</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-slate-700">
            {reviews.map((r) => (
              <li key={r._id} className={`py-4 ${r.status === 'hidden' ? 'opacity-60' : ''}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    {(r.name || 'A').charAt(0).toUpperCase()}
                  </span>
                  <span className="font-medium text-gray-800 dark:text-gray-100">{r.name || 'Anonymous visitor'}</span>
                  <StarRating value={r.rating} size={14} />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(r.createdAt)}</span>
                  {r.status === 'hidden' && (
                    <span className="rounded-full bg-gray-200 dark:bg-slate-700 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-200">
                      Hidden from public
                    </span>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-gray-700 dark:text-gray-200">{r.comment}</p>
                {isAdmin && (
                  <div className="mt-2 flex gap-3 text-xs">
                    {r.status === 'visible' ? (
                      <button
                        type="button"
                        disabled={busyId === r._id}
                        onClick={() => moderate(r, 'hidden')}
                        className="inline-flex items-center gap-1 text-gray-600 dark:text-gray-300 hover:underline disabled:opacity-50"
                      >
                        <EyeOff size={12} /> Hide
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === r._id}
                        onClick={() => moderate(r, 'visible')}
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-50"
                      >
                        <Eye size={12} /> Show
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === r._id}
                      onClick={() => moderate(r, 'delete')}
                      className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default PlaceReviews;
