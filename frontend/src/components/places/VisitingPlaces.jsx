import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getPlaces, deletePlace } from '../../services/placeService';
import { getErrorMessage } from '../../services/api';
import PlaceCard from './PlaceCard';
import PlaceForm from './PlaceForm';

// Lists a district's visiting places. Admins can also add and delete places.
function VisitingPlaces({ country, province, district }) {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const queryKey = `${country}|${province}|${district}`;

  const [result, setResult] = useState({ key: null, places: [], error: '' });
  const [reloadCount, setReloadCount] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // place being edited
  const formRef = useRef(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getPlaces({ country, province, district })
      .then((places) => !cancelled && setResult({ key: queryKey, places, error: '' }))
      .catch(
        (err) =>
          !cancelled &&
          setResult({ key: queryKey, places: [], error: getErrorMessage(err, 'Could not load places') })
      );
    return () => {
      cancelled = true;
    };
  }, [country, province, district, queryKey, reloadCount]);

  const loading = result.key !== queryKey;
  const { places, error } = result;

  const handleAdded = (place) => {
    setResult((r) => ({ ...r, places: [place, ...r.places] }));
    setShowForm(false);
  };

  const startEdit = (place) => {
    setShowForm(false);
    setEditing(place);
    // Bring the edit form into view (it appears above the list).
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  };

  const handleUpdated = (updated) => {
    setResult((r) => ({
      ...r,
      places: r.places.map((p) => (p._id === updated._id ? updated : p)),
    }));
    setEditing(null);
  };

  const handleDelete = async (place) => {
    if (!window.confirm(`Delete "${place.name}"? This cannot be undone.`)) return;
    setActionError('');
    setDeletingId(place._id);
    try {
      await deletePlace(place._id);
      setResult((r) => ({ ...r, places: r.places.filter((p) => p._id !== place._id) }));
      setEditing((e) => (e?._id === place._id ? null : e));
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not delete the place'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-4 space-y-4">
      <div ref={formRef} className="scroll-mt-4" />
      {isAdmin ? (
        editing ? (
          <PlaceForm
            key={editing._id}
            place={editing}
            onSaved={handleUpdated}
            onCancel={() => setEditing(null)}
          />
        ) : showForm ? (
          <PlaceForm
            country={country}
            province={province}
            district={district}
            onSaved={handleAdded}
            onCancel={() => setShowForm(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Plus size={16} /> Add visiting place
          </button>
        )
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Are you an admin?{' '}
          <Link
            to="/login"
            state={{ from: location.pathname + location.search }}
            className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            Sign in
          </Link>{' '}
          to add places.
        </p>
      )}

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {actionError}
        </p>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400">Loading places…</p>
      ) : error ? (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300">
          {error}{' '}
          <button
            type="button"
            onClick={() => setReloadCount((n) => n + 1)}
            className="font-medium underline hover:text-red-900"
          >
            Try again
          </button>
        </div>
      ) : places.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No visiting places have been added for {district} yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((place) => (
            <PlaceCard
              key={place._id}
              place={place}
              canManage={isAdmin}
              deleting={deletingId === place._id}
              onEdit={startEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default VisitingPlaces;
