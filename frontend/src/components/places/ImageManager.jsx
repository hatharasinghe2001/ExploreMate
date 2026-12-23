import { useRef, useState } from 'react';
import { ImagePlus, Link2, Star, X } from 'lucide-react';
import { uploadPlaceImages } from '../../services/placeService';
import { getErrorMessage, resolveImageUrl } from '../../services/api';

const MAX_IMAGES = 20;
const MAX_FILE_MB = 5;

const inputClass =
  'w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

// Manage a list of image URLs: upload files, add links, remove, choose cover.
// The first image is the cover shown on the place card.
function ImageManager({ images, onChange, onBusyChange }) {
  const fileInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [linkValue, setLinkValue] = useState('');

  const remaining = MAX_IMAGES - images.length;

  const setBusy = (busy) => {
    setUploading(busy);
    onBusyChange?.(busy);
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ''; // allow choosing the same file again later
    if (files.length === 0) return;
    setError('');

    if (files.length > remaining) {
      setError(`You can add ${remaining} more image(s) (max ${MAX_IMAGES}).`);
      return;
    }
    const tooBig = files.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than ${MAX_FILE_MB} MB.`);
      return;
    }

    setBusy(true);
    try {
      // The server accepts up to 10 files per request.
      const urls = [];
      for (let i = 0; i < files.length; i += 10) {
        urls.push(...(await uploadPlaceImages(files.slice(i, i + 10))));
      }
      onChange([...images, ...urls]);
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed'));
    } finally {
      setBusy(false);
    }
  };

  const addLink = () => {
    const value = linkValue.trim();
    setError('');
    if (!/^https?:\/\/\S+$/i.test(value)) {
      setError('Image link must start with http:// or https://');
      return;
    }
    if (remaining <= 0) {
      setError(`A place can have at most ${MAX_IMAGES} images.`);
      return;
    }
    if (!images.includes(value)) onChange([...images, value]);
    setLinkValue('');
  };

  const remove = (url) => onChange(images.filter((u) => u !== url));
  const makeCover = (url) => onChange([url, ...images.filter((u) => u !== url)]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Images <span className="font-normal text-gray-500 dark:text-gray-400">({images.length}/{MAX_IMAGES})</span>
        </p>
      </div>

      {images.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {images.map((url, i) => (
            <li
              key={url}
              className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-900"
            >
              <img src={resolveImageUrl(url)} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 ? (
                <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Cover
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeCover(url)}
                  title="Make cover image"
                  className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white hover:bg-emerald-600"
                >
                  <Star size={10} /> Cover
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(url)}
                aria-label={`Remove image ${i + 1}`}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading || remaining <= 0}
          onClick={() => fileInput.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          <ImagePlus size={16} /> {uploading ? 'Uploading…' : 'Upload images'}
        </button>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          JPG, PNG, WebP or GIF · up to {MAX_FILE_MB} MB each · select several at once
        </span>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="url"
            placeholder="…or paste an image link (https://…)"
            value={linkValue}
            onChange={(e) => setLinkValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addLink();
              }
            }}
            className={`${inputClass} pl-8`}
          />
        </div>
        <button
          type="button"
          onClick={addLink}
          disabled={!linkValue.trim()}
          className="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 disabled:opacity-50"
        >
          Add
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export default ImageManager;
