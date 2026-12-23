import { useCallback, useEffect, useRef, useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { PLACE_CATEGORIES, DISTRICT_COORDINATES } from '../../utils/constants';
import { createPlace, updatePlace } from '../../services/placeService';
import { getErrorMessage } from '../../services/api';
import InteractiveMap from '../maps/InteractiveMap';
import ImageManager from './ImageManager';
import LocationFinder from './LocationFinder';
import { searchLocation, reverseLocation } from '../../services/geocodeService';

const SRI_LANKA_CENTER = { lat: 7.8731, lon: 80.7718 };

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

// Builds the form state from an existing place (edit) or blank (add).
function initialForm(place) {
  return {
    name: place?.name ?? '',
    category: place?.category ?? PLACE_CATEGORIES[0],
    description: place?.description ?? '',
    address: place?.address ?? '',
    images: place?.images ?? [],
    lat: place?.location?.lat != null ? String(place.location.lat) : '',
    lon: place?.location?.lon != null ? String(place.location.lon) : '',
  };
}

// Admin form to add a visiting place to a district, or edit an existing one
// (pass `place`).
function PlaceForm({ place, country, province, district, onSaved, onCancel }) {
  const isEdit = Boolean(place);
  const [form, setForm] = useState(() => initialForm(place));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [finder, setFinder] = useState({ results: [], searching: false, error: '', note: '' });
  // Address lookup status: 'idle' | 'loading' | 'auto' (filled automatically) | error text.
  const [addressStatus, setAddressStatus] = useState('idle');

  // Where the place is (for edits, its own district/country).
  const placeCountry = place?.country ?? country;
  const placeDistrict = place?.district ?? district;

  // True while the address was filled in by us (not typed by the admin),
  // so it may be replaced when the pin moves.
  const addressIsAuto = useRef(!place?.address);
  const reverseRequest = useRef(0);
  const lastAutoSearch = useRef('');

  const update = (field) => (e) => {
    if (field === 'address') {
      addressIsAuto.current = false;
      setAddressStatus('idle');
    }
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  // Fill the address from a map position. Skipped if the admin typed their
  // own address, unless `force` (the "Find address" button).
  const fillAddressFrom = useCallback(async (pinLat, pinLon, { force = false } = {}) => {
    if (force) addressIsAuto.current = true;
    if (!addressIsAuto.current) return;
    const request = ++reverseRequest.current;
    setAddressStatus('loading');
    try {
      const result = await reverseLocation(pinLat, pinLon);
      if (request !== reverseRequest.current || !addressIsAuto.current) return;
      if (result?.address) {
        setForm((f) => ({ ...f, address: result.address.slice(0, 200) }));
        setAddressStatus('auto');
      } else {
        setAddressStatus('No address found for this spot. Type it in, or move the pin.');
      }
    } catch (err) {
      if (request === reverseRequest.current) {
        setAddressStatus(getErrorMessage(err, 'Address lookup failed'));
      }
    }
  }, []);

  const applyLocation = useCallback(
    (result, note = '') => {
      reverseRequest.current += 1; // cancel any pending pin-based lookup
      setForm((f) => ({
        ...f,
        lat: String(result.lat),
        lon: String(result.lon),
        address: addressIsAuto.current ? result.address.slice(0, 200) : f.address,
      }));
      if (addressIsAuto.current) setAddressStatus('auto');
      setFinder({ results: [], searching: false, error: '', note });
    },
    []
  );

  // Search by name. With `auto`, an in-district match is applied directly.
  const findLocation = useCallback(
    async (q, { auto = false } = {}) => {
      setFinder((s) => ({ ...s, searching: true, error: '', note: '' }));
      try {
        const results = await searchLocation(q, { country: placeCountry, district: placeDistrict });
        if (auto && results[0]?.inDistrict) {
          applyLocation(
            results[0],
            `Location found automatically: ${results[0].displayName}. Not right? Search again or click the map.`
          );
          return;
        }
        setFinder({
          results,
          searching: false,
          error: results.length ? '' : `No match for “${q}”. Try another name, or click the map.`,
          note: results.length && auto ? 'Pick the correct location below:' : '',
        });
      } catch (err) {
        setFinder({ results: [], searching: false, error: getErrorMessage(err, 'Location search failed'), note: '' });
      }
    },
    [placeCountry, placeDistrict, applyLocation]
  );

  // When the name is entered and there is no pin yet, look it up automatically.
  const handleNameBlur = () => {
    const name = form.name.trim();
    if (name.length < 2 || pickedLocation || name === lastAutoSearch.current) return;
    lastAutoSearch.current = name;
    findLocation(name, { auto: true });
  };

  // A valid lat/lon pair from the inputs, shown as the pin on the map.
  const lat = parseFloat(form.lat);
  const lon = parseFloat(form.lon);
  const pickedLocation =
    Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
      ? { lat, lon }
      : null;

  // "Find address": from the pin if there is one, otherwise find the place by name.
  const handleFindAddress = () => {
    if (pickedLocation) {
      fillAddressFrom(pickedLocation.lat, pickedLocation.lon, { force: true });
    } else if (form.name.trim().length >= 2) {
      addressIsAuto.current = true;
      findLocation(form.name.trim(), { auto: true });
    } else {
      setAddressStatus('Enter the place name or drop a pin on the map first.');
    }
  };

  // Typed coordinates: look up the address once both fields are valid.
  const handleCoordinateBlur = () => {
    if (pickedLocation) fillAddressFrom(pickedLocation.lat, pickedLocation.lon);
  };

  // Editing a place that has a pin but no address: fill it in on open.
  const initialPin = useRef(pickedLocation);
  useEffect(() => {
    const pin = initialPin.current;
    if (isEdit && pin && !place?.address) fillAddressFrom(pin.lat, pin.lon);
  }, [isEdit, place?.address, fillAddressFrom]);

  const handleMapPick = useCallback(
    ({ lat: pickedLat, lon: pickedLon }) => {
      setForm((f) => ({ ...f, lat: String(pickedLat), lon: String(pickedLon) }));
      setFinder((s) => ({ ...s, results: [], note: '' }));
      fillAddressFrom(pickedLat, pickedLon);
    },
    [fillAddressFrom]
  );

  // Categories may include a legacy value not in the current list.
  const categories = PLACE_CATEGORIES.includes(form.category)
    ? PLACE_CATEGORIES
    : [form.category, ...PLACE_CATEGORIES];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const saved = isEdit
        ? await updatePlace(place._id, form)
        : await createPlace({ ...form, country, province, district });
      if (!isEdit) setForm(initialForm(null));
      onSaved(saved);
    } catch (err) {
      setError(getErrorMessage(err, isEdit ? 'Could not save changes' : 'Could not add the place'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-emerald-200 dark:border-slate-600 bg-emerald-50/50 dark:bg-slate-900/50 p-4 space-y-4"
    >
      <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">
        {isEdit ? `Edit “${place.name}”` : `Add a visiting place in ${district}`}
      </h3>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Name *
          <input
            required
            maxLength={120}
            value={form.name}
            onChange={update('name')}
            onBlur={handleNameBlur}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Category *
          <select value={form.category} onChange={update('category')} className={inputClass}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        Description
        <textarea
          rows={3}
          maxLength={2000}
          value={form.description}
          onChange={update('description')}
          className={inputClass}
        />
      </label>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="place-address" className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Address
          </label>
          <button
            type="button"
            onClick={handleFindAddress}
            disabled={addressStatus === 'loading' || finder.searching}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-50"
          >
            <LocateFixed size={14} />
            {addressStatus === 'loading' || finder.searching ? 'Finding address…' : 'Find address'}
          </button>
        </div>
        <input
          id="place-address"
          maxLength={200}
          value={form.address}
          onChange={update('address')}
          placeholder="Filled in automatically from the location"
          className={inputClass}
        />
        {addressStatus === 'auto' && form.address && (
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
            Filled in automatically from the location — edit it if needed.
          </p>
        )}
        {!['idle', 'loading', 'auto'].includes(addressStatus) && (
          <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {addressStatus}
          </p>
        )}
      </div>

      <ImageManager
        images={form.images}
        onChange={(images) => setForm((f) => ({ ...f, images }))}
        onBusyChange={setUploading}
      />

      {/* Map picker */}
      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Location on map</p>
          {pickedLocation && (
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, lat: '', lon: '' }))}
              className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-red-600"
            >
              Remove pin
            </button>
          )}
        </div>
        <div className="mb-2">
          <LocationFinder
            defaultQuery={form.name}
            district={placeDistrict}
            results={finder.results}
            searching={finder.searching}
            error={finder.error}
            note={finder.note}
            onSearch={(q) => findLocation(q)}
            onSelect={(r) => applyLocation(r, `Location set: ${r.displayName}`)}
          />
        </div>
        <InteractiveMap
          key={place?._id ?? district}
          value={pickedLocation}
          onChange={handleMapPick}
          center={DISTRICT_COORDINATES[place?.district ?? district] ?? SRI_LANKA_CENTER}
        />
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          The location is looked up automatically from the place name. You can also click the
          map to drop a pin, drag it to adjust, or type the coordinates below — the address fills
          in automatically.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Latitude
          <input
            type="number"
            step="any"
            min={-90}
            max={90}
            value={form.lat}
            onChange={update('lat')}
            onBlur={handleCoordinateBlur}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Longitude
          <input
            type="number"
            step="any"
            min={-180}
            max={180}
            value={form.lon}
            onChange={update('lon')}
            onBlur={handleCoordinateBlur}
            className={inputClass}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? 'Saving…' : uploading ? 'Uploading images…' : isEdit ? 'Save changes' : 'Add place'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default PlaceForm;
