import { useState } from 'react';
import { Search, MapPin, Check } from 'lucide-react';

const inputClass =
  'w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 pl-8 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

// Search box + result list for finding a place's location by name.
// The parent owns the search state so it can also trigger searches itself
// (e.g. automatically when the place name is entered).
function LocationFinder({
  defaultQuery,
  district,
  results,
  searching,
  error,
  note,
  onSearch,
  onSelect,
}) {
  const [query, setQuery] = useState('');
  const effectiveQuery = query.trim() || defaultQuery.trim();

  const submit = () => {
    if (effectiveQuery.length >= 2) onSearch(effectiveQuery);
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            placeholder={defaultQuery ? `Search: ${defaultQuery}` : 'Search for the place, e.g. Galle Fort'}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                submit();
              }
            }}
            className={inputClass}
          />
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={searching || effectiveQuery.length < 2}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          <MapPin size={14} /> {searching ? 'Searching…' : 'Find location'}
        </button>
      </div>

      {note && (
        <p className="flex items-start gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-sm text-emerald-800 dark:text-emerald-300">
          <Check size={16} className="mt-0.5 shrink-0" /> {note}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/50 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      {results.length > 0 && (
        <ul className="max-h-60 divide-y divide-gray-100 dark:divide-slate-700 overflow-y-auto rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          {results.map((r) => (
            <li key={`${r.lat},${r.lon},${r.displayName}`}>
              <button
                type="button"
                onClick={() => onSelect(r)}
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-emerald-50 dark:hover:bg-slate-700"
              >
                <MapPin size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                <span className="min-w-0 flex-1">
                  <span className="font-medium text-gray-800 dark:text-gray-100">{r.name}</span>
                  {r.inDistrict && (
                    <span className="ml-2 rounded bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      In {district}
                    </span>
                  )}
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{r.displayName}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationFinder;
