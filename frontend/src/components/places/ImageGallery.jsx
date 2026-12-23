import { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Maximize2 } from 'lucide-react';
import { resolveImageUrl } from '../../services/api';

// Image carousel for a place card: arrows, dots and an "n / total" counter.
// Clicking the image calls onOpen(index) (used to open the large viewer).
function ImageGallery({ images, alt, className = 'h-48', onOpen }) {
  const [index, setIndex] = useState(0);
  const count = images.length;

  if (count === 0) {
    return (
      <div className={`flex items-center justify-center bg-emerald-50 dark:bg-slate-900 ${className}`}>
        <MapPin size={36} className="text-emerald-300" />
      </div>
    );
  }

  // Keep the index valid if the image list shrinks (e.g. after an edit).
  const current = Math.min(index, count - 1);
  const go = (delta) => setIndex((current + delta + count) % count);

  return (
    <div className={`group relative bg-emerald-50 dark:bg-slate-900 ${className}`}>
      <button
        type="button"
        onClick={() => onOpen?.(current)}
        disabled={!onOpen}
        aria-label={`Open ${alt} details`}
        className="block h-full w-full cursor-pointer disabled:cursor-default"
      >
        <img
          src={resolveImageUrl(images[current])}
          alt={count > 1 ? `${alt} – image ${current + 1} of ${count}` : alt}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </button>
      {onOpen && (
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Maximize2 size={14} />
        </span>
      )}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-80 hover:bg-black/70 group-hover:opacity-100"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-80 hover:bg-black/70 group-hover:opacity-100"
          >
            <ChevronRight size={18} />
          </button>
          <span className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-xs text-white">
            {current + 1} / {count}
          </span>
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
            {images.slice(0, 10).map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === current ? 'w-4 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/90'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ImageGallery;
