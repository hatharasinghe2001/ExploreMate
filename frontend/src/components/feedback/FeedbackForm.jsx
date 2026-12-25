import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Star, CheckCircle2 } from 'lucide-react';
import { sendFeedback } from '../../services/feedbackService';
import { getErrorMessage } from '../../services/api';
import { FEEDBACK_TYPE_LABELS } from '../../utils/constants';

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

const EMPTY = { type: 'suggestion', rating: 0, message: '', name: '', email: '', website: '' };

// Feedback form anyone can fill in. Records the page it was sent from.
function FeedbackForm({ onDone }) {
  const location = useLocation();
  const [form, setForm] = useState(EMPTY);
  const [hoverRating, setHoverRating] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await sendFeedback({
        ...form,
        rating: form.rating || undefined,
        page: location.pathname + location.search,
      });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send your feedback. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <CheckCircle2 size={48} className="text-emerald-600" />
        <p className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">Thank you!</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Your feedback has been sent. It helps us make ExploreMate better.
        </p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setSent(false)}
            className="rounded-lg border border-gray-300 dark:border-slate-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700"
          >
            Send more
          </button>
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const shownRating = hoverRating || form.rating;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-5">
      <p className="text-sm text-gray-600 dark:text-gray-300">
        Tell us what you think — ideas, problems, or corrections to place details. No account needed.
      </p>

      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">How would you rate ExploreMate?</p>
        <div className="mt-1 flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setForm((f) => ({ ...f, rating: f.rating === n ? 0 : n }))}
              onMouseEnter={() => setHoverRating(n)}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              aria-pressed={form.rating === n}
              className="p-0.5"
            >
              <Star
                size={28}
                className={n <= shownRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-slate-600'}
              />
            </button>
          ))}
          <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
            {form.rating ? `${form.rating} / 5` : 'Optional'}
          </span>
        </div>
      </div>

      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        What is it about?
        <select value={form.type} onChange={update('type')} className={inputClass}>
          {Object.entries(FEEDBACK_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        Your feedback *
        <textarea
          required
          minLength={5}
          maxLength={2000}
          rows={5}
          value={form.message}
          onChange={update('message')}
          placeholder="Write your feedback here…"
          className={inputClass}
        />
        <span className="mt-1 block text-right text-xs font-normal text-gray-400">
          {form.message.length}/2000
        </span>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Name <span className="font-normal text-gray-400">(optional)</span>
          <input maxLength={80} value={form.name} onChange={update('name')} autoComplete="name" className={inputClass} />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Email <span className="font-normal text-gray-400">(optional, for a reply)</span>
          <input
            type="email"
            maxLength={120}
            value={form.email}
            onChange={update('email')}
            autoComplete="email"
            className={inputClass}
          />
        </label>
      </div>

      {/* Honeypot for spam bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg border border-gray-300 dark:border-slate-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {sending ? 'Sending…' : 'Send feedback'}
        </button>
      </div>
    </form>
  );
}

export default FeedbackForm;
