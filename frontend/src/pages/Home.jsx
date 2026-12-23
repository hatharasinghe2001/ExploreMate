import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Globe, CloudSun, Landmark, ArrowLeft, Building2 } from 'lucide-react';
import AuthButton from '../components/common/AuthButton';
import { COUNTRIES, DEFAULT_COUNTRY_CODE } from '../utils/constants';
import Flag from '../components/common/Flag';

function Home() {
  // Initial selection can come from the URL (used by the district page's Back link).
  const [searchParams] = useSearchParams();
  const [selectedCode, setSelectedCode] = useState(
    searchParams.get('country') ?? DEFAULT_COUNTRY_CODE
  );
  const [selectedProvinceName, setSelectedProvinceName] = useState(
    searchParams.get('province')
  );
  const selected = COUNTRIES.find((c) => c.code === selectedCode) ?? COUNTRIES[0];
  const selectedProvince =
    selected.provinces?.find((p) => p.name === selectedProvinceName) ?? null;

  const handleCountrySelect = (code) => {
    setSelectedCode(code);
    setSelectedProvinceName(null);
  };

  return (
    <div className="relative min-h-screen bg-emerald-50 dark:bg-slate-900 flex items-center justify-center px-4 pt-20 pb-10">
      {/* Top-right sign in / signed-in user */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <AuthButton />
      </div>

      <div className="w-full max-w-3xl text-center">
        <Globe size={65} className="mx-auto text-emerald-600 mb-5" />

        <h1 className="text-5xl font-bold text-emerald-800 dark:text-emerald-300">ExploreMate</h1>

        <p className="text-gray-600 dark:text-gray-300 mt-4 text-lg">
          Discover beautiful places around the world
        </p>

        {/* Country tabs */}
        <div className="mt-8">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Select a country</p>

          <div
            role="tablist"
            aria-label="Select a country"
            className="flex gap-2 overflow-x-auto pb-2 justify-start sm:justify-center"
          >
            {COUNTRIES.map((country) => {
              const isActive = country.code === selected.code;
              return (
                <button
                  key={country.code}
                  type="button"
                  role="tab"
                  id={`country-tab-${country.code}`}
                  aria-selected={isActive}
                  aria-controls="country-panel"
                  onClick={() => handleCountrySelect(country.code)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                    isActive
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                      : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300'
                  }`}
                >
                  <Flag code={country.code} name={country.name} />
                  {country.name}
                </button>
              );
            })}
          </div>

          {/* Selected country panel */}
          <div
            id="country-panel"
            role="tabpanel"
            aria-labelledby={`country-tab-${selected.code}`}
            className="mt-4 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-emerald-100 dark:border-slate-700 text-left"
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <h2 className="text-2xl font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Flag code={selected.code} name={selected.name} className="h-6 w-9" />
                {selected.name}
              </h2>
              {!selected.available && (
                <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                  Coming soon
                </span>
              )}
            </div>

            <p className="mt-2 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <Landmark size={16} /> Capital: {selected.capital}
            </p>

            <p className="mt-3 text-gray-600 dark:text-gray-300">{selected.description}</p>

            {selectedProvince ? (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setSelectedProvinceName(null)}
                  className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
                >
                  <ArrowLeft size={16} /> Back to provinces
                </button>
                <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300 mb-3">
                  Districts in {selectedProvince.name} Province
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedProvince.districts.map((district) => (
                    <Link
                      key={district}
                      to={`/countries/${selected.code}/provinces/${encodeURIComponent(
                        selectedProvince.name
                      )}/districts/${encodeURIComponent(district)}`}
                      className="rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50 dark:bg-slate-900 p-4 text-center hover:border-emerald-400 hover:shadow-sm transition"
                    >
                      <Building2 size={20} className="mx-auto mb-2 text-emerald-600" />
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">{district}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : selected.provinces?.length ? (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-300 mb-3">
                  Provinces in {selected.name}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selected.provinces.map((province) => (
                    <button
                      type="button"
                      key={province.name}
                      onClick={() => setSelectedProvinceName(province.name)}
                      className="rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50 dark:bg-slate-900 p-4 text-center hover:border-emerald-400 hover:shadow-sm transition cursor-pointer"
                    >
                      <MapPin size={20} className="mx-auto mb-2 text-emerald-600" />
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">{province.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Capital: {province.capital} · {province.districts.length} districts
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-6 text-sm text-gray-500 dark:text-gray-400 italic">
                Provinces for {selected.name} are coming soon.
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-center gap-8 mt-8">
          <div>
            <MapPin className="mx-auto text-emerald-600" />
            <p>Explore Places</p>
          </div>
          <div>
            <CloudSun className="mx-auto text-emerald-600" />
            <p>Live Weather</p>
          </div>
          <div>
            <Globe className="mx-auto text-emerald-600" />
            <p>Discover Countries</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
