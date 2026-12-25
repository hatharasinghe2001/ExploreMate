import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Trash2, Tag, Map as MapIcon, Pencil, ExternalLink, ArrowRight } from 'lucide-react';
import PlaceMap from '../maps/PlaceMap';
import Modal from '../common/Modal';
import ImageGallery from './ImageGallery';
import StarRating from '../reviews/StarRating';

function PlaceCard({ place, canManage, onEdit, onDelete, deleting }) {
  const [showMap, setShowMap] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const images = place.images ?? [];

  // Details page, opened on the clicked image; remembers where we came from.
  const detailsUrl = `/places/${place._id}`;
  const linkState = { from: location.pathname + location.search };
  const openDetails = (imageIndex = 0) =>
    navigate(imageIndex ? `${detailsUrl}?image=${imageIndex}` : detailsUrl, { state: linkState });
  const { lat, lon } = place.location ?? {};
  const hasLocation = typeof lat === 'number' && typeof lon === 'number';

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
      <ImageGallery images={images} alt={place.name} className="h-48" onOpen={openDetails} />

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">
          <Link to={detailsUrl} state={linkState} className="hover:underline">
            {place.name}
          </Link>
        </h3>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
          <Tag size={12} /> {place.category}
        </p>
        {place.rating?.count > 0 && (
          <Link
            to={`${detailsUrl}#reviews`}
            state={linkState}
            className="mt-1 inline-flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300 hover:underline"
          >
            <StarRating value={place.rating.average} size={12} />
            <span className="font-semibold">{place.rating.average.toFixed(1)}</span>
            <span>({place.rating.count})</span>
          </Link>
        )}
        {place.description && (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-3">{place.description}</p>
        )}
        {place.address && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{place.address}</p>}
        <Link
          to={detailsUrl}
          state={linkState}
          className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          View details <ArrowRight size={14} />
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {hasLocation ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowMap(true)}
                aria-haspopup="dialog"
                className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                <MapIcon size={14} /> Show map
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gray-500 dark:text-gray-400 hover:underline"
              >
                Google Maps ↗
              </a>
            </div>
          ) : (
            <span />
          )}
          {canManage && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onEdit(place)}
                className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
              >
                <Pencil size={14} /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(place)}
                disabled={deleting}
                className="inline-flex items-center gap-1 text-sm text-red-600 dark:text-red-400 hover:text-red-800 disabled:opacity-50"
              >
                <Trash2 size={14} /> {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      </div>


      {showMap && hasLocation && (
        <Modal title={place.name} onClose={() => setShowMap(false)} className="h-full max-w-6xl">
          <PlaceMap
            lat={lat}
            lon={lon}
            name={place.name}
            zoom={15}
            scrollWheelZoom
            className="min-h-0 flex-1 rounded-none border-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-slate-700 px-4 py-3 text-sm">
            <span className="text-gray-600 dark:text-gray-300">
              {place.address || `${lat.toFixed(5)}, ${lon.toFixed(5)}`}
            </span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              Open in Google Maps <ExternalLink size={14} />
            </a>
          </div>
        </Modal>
      )}
    </article>
  );
}

export default PlaceCard;
