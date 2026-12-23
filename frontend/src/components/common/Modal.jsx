import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

// Full-screen overlay dialog. Closes on Esc, the close button or a click on
// the dark backdrop. Locks page scrolling while open.
// z-index sits above Leaflet's map panes/controls (up to 1000).
function Modal({ title, onClose, children, className = '', dark = false }) {
  const dialogRef = useRef(null);
  // Latest onClose without re-running the setup effect when it changes.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 p-2 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative flex max-h-full w-full flex-col overflow-hidden rounded-2xl outline-none ${
          dark ? 'bg-black text-white' : 'bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100'
        } ${className}`}
      >
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 ${
            dark ? 'bg-black/60' : 'border-b border-gray-200 dark:border-slate-700'
          }`}
        >
          <h2 className="truncate text-base font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`rounded-full p-1.5 ${
              dark ? 'hover:bg-white/20' : 'hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
