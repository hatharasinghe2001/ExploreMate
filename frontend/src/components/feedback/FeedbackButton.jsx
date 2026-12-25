import { useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import Modal from '../common/Modal';
import FeedbackForm from './FeedbackForm';

// Floating "Feedback" button shown on every page.
function FeedbackButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="fixed bottom-4 right-4 z-[1500] inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-300 dark:focus:ring-emerald-800 sm:bottom-6 sm:right-6"
      >
        <MessageSquarePlus size={18} />
        <span className="hidden sm:inline">Feedback</span>
        <span className="sr-only sm:hidden">Give feedback</span>
      </button>

      {open && (
        <Modal title="Send feedback" onClose={() => setOpen(false)} className="max-w-lg">
          <FeedbackForm onDone={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}

export default FeedbackButton;
