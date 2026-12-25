import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MapPin,
  Tag,
  Pencil,
  Trash2,
  ExternalLink,
  CalendarDays,
  Navigation,
  ImageOff,
} from 'lucide-react';
import { COUNTRIES, DISTRICT_COORDINATES } from '../utils/constants';
import { getPlace, deletePlace } from '../services/placeService';
import { getErrorMessage, resolveImageUrl } from '../services/api';
import { getWeatherInfo } from '../utils/weatherCodes';
import useAuth from '../hooks/useAuth';
import useWeather from '../hooks/useWeather';
import AuthButton from '../components/common/AuthButton';
import Flag from '../components/common/Flag';
import Modal from '../components/common/Modal';
import PlaceMap from '../components/maps/PlaceMap';
import ImageLightbox from '../components/places/ImageLightbox';
import PlaceForm from '../components/places/PlaceForm';
import PlaceReviews from '../components/reviews/PlaceReviews';
import StarRating from '../components/reviews/StarRating';

const districtUrl = (p, tab = 'places') =>
  `/countries/${p.country}/provinces/${encodeURIComponent(p.province)}/districts/${encodeURIComponent(
    p.district
  )}?tab=${tab}`;

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

function PlaceDetails() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [result, setResult] = useState({ id: null, place: null, error: '' });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  // Latest rating summary from the reviews section (falls back to the place's own).
  const [ratingSummary, setRatingSummary] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getPlace(id)
      .then((place) => !cancelled && setResult({ id, place, error: '' }))
      .catch(
        (err) =>
          !cancelled &&
          setResult({
            id,
            place: null,
            error:
              err.response?.status === 404 || err.response?.status === 400
                ? 'This place could not be found. It may have been deleted.'
                : getErrorMessage(err, 'Could not load this place'),
          })
      );
    return () => {
      cancelled = true;
    };
  }, [id]);

  const loading = result.id !== id;
  const { place, error } = result;

  // Links like /places/…#reviews: scroll there once the page content exists.
  useEffect(() => {
    if (!loading && place && location.hash === '#reviews') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [loading, place, location.hash]);

  const images = place?.images ?? [];
  const requested = Number.parseInt(searchParams.get('image') ?? '0', 10);
  const imageIndex = Number.isInteger(requested) && requested >= 0 && requested < images.length ? requested : 0;
  const setImageIndex = (i) => setSearchParams(i ? { image: String(i) } : {}, { replace: true });

  const { lat, lon } = place?.location ?? {};
  const hasLocation = typeof lat === 'number' && typeof lon === 'number';
  const weatherCoords = hasLocation ? { lat, lon } : place ? DISTRICT_COORDINATES[place.district] : null;
  const weather = useWeather(weatherCoords ?? null);

  // Return to where the visitor came from (district page or dashboard).
  const backTo = location.state?.from ?? (place ? districtUrl(place) : '/');
  const backLabel = location.state?.from?.startsWith('/admin')
    ? 'Back to dashboard'
    : place
      ? `Back to ${place.district}`
      : 'Back';

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${place.name}"? This cannot be undone.`)) return;
    setActionError('');
    setDeleting(true);
    try {
      await deletePlace(place._id);
      navigate(districtUrl(place), { replace: true });
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete the place'));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 flex items-center justify-center text-gray-500 dark:text-gray-400">
        Loading place…
      </div>
    );
  }

  if (error || !place) {
    return (
      <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg text-gray-700 dark:text-gray-200">{error || 'Place not found.'}</p>
        <Link to="/" className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  const country = COUNTRIES.find((c) => c.code === place.country);
  const rating = ratingSummary ?? place.rating ?? { average: 0, count: 0 };
  const current = weather.data?.current;
  const currentInfo = current ? getWeatherInfo(current.weather_code) : null;

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 px-4 py-6 md:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
          >
            <ArrowLeft size={16} /> {backLabel}
          </Link>
          <AuthButton />
        </div>

        {/* Title */}
        <div className="mt-4 mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              {country && <Flag code={country.code} name={country.name} className="h-4 w-6" />}
              <Link to={districtUrl(place)} className="hover:underline">
                {place.district}
              </Link>
              · {place.province} Province · {country?.name ?? place.country}
            </p>
            <h1 className="mt-1 text-3xl font-bold text-emerald-800 dark:text-emerald-300 sm:text-4xl">
              {place.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 px-3 py-1 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                <Tag size={14} /> {place.category}
              </p>
              <a href="#reviews" className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:underline">
                {rating.count > 0 ? (
                  <>
                    <StarRating value={rating.average} size={16} />
                    <span className="font-semibold text-gray-800 dark:text-gray-100">{rating.average.toFixed(1)}</span>
                    <span>
                      ({rating.count} review{rating.count === 1 ? '' : 's'})
                    </span>
                  </>
                ) : (
                  'No reviews yet — be the first'
                )}
              </a>
            </div>
          </div>

          {isAdmin && !editing && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Pencil size={16} /> Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
              >
                <Trash2 size={16} /> {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          )}
        </div>

        {actionError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {actionError}
          </p>
        )}

        {editing && (
          <div className="mb-6">
            <PlaceForm
              key={place._id + place.updatedAt}
              place={place}
              onSaved={(updated) => {
                setResult({ id, place: updated, error: '' });
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: gallery + description */}
          <div className="space-y-6 lg:col-span-2">
            <section className="overflow-hidden rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm">
              {images.length === 0 ? (
                <div className="flex h-72 flex-col items-center justify-center gap-2 bg-emerald-50 dark:bg-slate-900 text-gray-400">
                  <ImageOff size={40} />
                  <span className="text-sm">No images yet</span>
                </div>
              ) : (
                <>
                  <div className="group relative bg-black">
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="View image full screen"
                      className="block w-full cursor-zoom-in"
                    >
                      <img
                        src={resolveImageUrl(images[imageIndex])}
                        alt={`${place.name} – image ${imageIndex + 1} of ${images.length}`}
                        className="mx-auto h-[45vh] max-h-[560px] min-h-64 w-full object-contain"
                      />
                    </button>
                    <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                      <Maximize2 size={12} /> Full screen
                    </span>
                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setImageIndex((imageIndex - 1 + images.length) % images.length)}
                          aria-label="Previous image"
                          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                        >
                          <ChevronLeft size={22} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageIndex((imageIndex + 1) % images.length)}
                          aria-label="Next image"
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                        >
                          <ChevronRight size={22} />
                        </button>
                        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                          {imageIndex + 1} / {images.length}
                        </span>
                      </>
                    )}
                  </div>
                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto p-3">
                      {images.map((url, i) => (
                        <button
                          key={url}
                          type="button"
                          onClick={() => setImageIndex(i)}
                          aria-label={`Show image ${i + 1}`}
                          aria-current={i === imageIndex}
                          className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                            i === imageIndex
                              ? 'border-emerald-500'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={resolveImageUrl(url)} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>

            <section className="rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">About</h2>
              {place.description ? (
                <p className="mt-2 whitespace-pre-line leading-relaxed text-gray-700 dark:text-gray-200">
                  {place.description}
                </p>
              ) : (
                <p className="mt-2 text-gray-500 dark:text-gray-400">No description has been added yet.</p>
              )}
            </section>

            <div id="reviews" className="scroll-mt-6">
              <PlaceReviews placeId={place._id} placeName={place.name} onSummaryChange={setRatingSummary} />
            </div>
          </div>

          {/* Right: details, weather, map */}
          <aside className="space-y-6">
            <section className="rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">Details</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Address</dt>
                  <dd className="text-gray-800 dark:text-gray-100">{place.address || '—'}</dd>
                </div>
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Location</dt>
                  <dd className="text-gray-800 dark:text-gray-100">
                    {place.district} District, {place.province} Province, {country?.name ?? place.country}
                  </dd>
                </div>
                {hasLocation && (
                  <div>
                    <dt className="text-gray-500 dark:text-gray-400">Coordinates</dt>
                    <dd className="font-mono text-gray-800 dark:text-gray-100">
                      {lat.toFixed(5)}, {lon.toFixed(5)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Photos</dt>
                  <dd className="text-gray-800 dark:text-gray-100">{images.length}</dd>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <CalendarDays size={12} /> Added {formatDate(place.createdAt)}
                  {place.updatedAt && place.updatedAt !== place.createdAt && ` · Updated ${formatDate(place.updatedAt)}`}
                </div>
              </dl>
              {hasLocation && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  <Navigation size={16} /> Get directions
                </a>
              )}
            </section>

            <section className="rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">Weather now</h2>
              {weather.error ? (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Weather is unavailable right now.</p>
              ) : !current ? (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Loading weather…</p>
              ) : (
                <div className="mt-2 flex items-center gap-3">
                  <currentInfo.icon size={40} className="text-emerald-600" />
                  <div>
                    <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                      {Math.round(current.temperature_2m)}°C
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {currentInfo.label} · Humidity {current.relative_humidity_2m}%
                    </p>
                  </div>
                </div>
              )}
              <Link
                to={districtUrl(place, 'weather-upcoming')}
                className="mt-3 inline-block text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Forecast for {place.district} →
              </Link>
            </section>

            <section className="rounded-2xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">Map</h2>
                {hasLocation && (
                  <button
                    type="button"
                    onClick={() => setMapOpen(true)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <Maximize2 size={14} /> Enlarge
                  </button>
                )}
              </div>
              {hasLocation ? (
                <PlaceMap lat={lat} lon={lon} name={place.name} className="mt-3 h-64" />
              ) : (
                <p className="mt-2 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  <MapPin size={14} /> No map location has been added.
                </p>
              )}
            </section>
          </aside>
        </div>
      </div>

      {lightboxOpen && images.length > 0 && (
        <ImageLightbox
          images={images}
          startIndex={imageIndex}
          title={place.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {mapOpen && hasLocation && (
        <Modal title={place.name} onClose={() => setMapOpen(false)} className="h-full max-w-6xl">
          <PlaceMap
            lat={lat}
            lon={lon}
            name={place.name}
            zoom={15}
            scrollWheelZoom
            className="min-h-0 flex-1 rounded-none border-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-slate-700 px-4 py-3 text-sm">
            <span className="text-gray-600 dark:text-gray-300">{place.address || `${lat.toFixed(5)}, ${lon.toFixed(5)}`}</span>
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
    </div>
  );
}

export default PlaceDetails;
