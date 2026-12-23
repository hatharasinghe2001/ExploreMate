import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  LayoutGrid,
  Settings,
  Paperclip,
  CloudSun,
  CalendarDays,
} from 'lucide-react';
import { COUNTRIES, DISTRICT_COORDINATES } from '../utils/constants';
import Flag from '../components/common/Flag';
import Sidebar from '../components/layout/Sidebar';
import WeatherCard from '../components/weather/WeatherCard';
import WeatherForecast from '../components/weather/WeatherForecast';
import useWeather from '../hooks/useWeather';
import AuthButton from '../components/common/AuthButton';
import VisitingPlaces from '../components/places/VisitingPlaces';
import Annexes from '../components/annexes/Annexes';

const TABS = [
  { id: 'places', label: 'Visiting Places', icon: MapPin },
  { id: 'weather-today', label: "Today's Weather", icon: CloudSun },
  { id: 'weather-upcoming', label: 'Upcoming Days', icon: CalendarDays },
  { id: 'categories', label: 'Categories', icon: LayoutGrid },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'annexes', label: 'Annexes', icon: Paperclip },
];

function District() {
  const { countryCode, provinceName, districtName } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const country = COUNTRIES.find((c) => c.code === countryCode);
  const province = country?.provinces?.find((p) => p.name === provinceName);
  const districtExists = province?.districts.includes(districtName);

  const requestedTab = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === requestedTab) ? requestedTab : TABS[0].id;
  const activeLabel = TABS.find((t) => t.id === activeTab).label;
  const isWeatherTab = activeTab.startsWith('weather');

  // Fetch weather only once a weather tab is opened; the data is kept while
  // switching between the two weather tabs.
  const coords = districtExists ? DISTRICT_COORDINATES[districtName] : null;
  const weather = useWeather(isWeatherTab ? coords : null);

  if (!country || !province || !districtExists) {
    return (
      <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-lg text-gray-700 dark:text-gray-200">District not found.</p>
        <Link to="/" className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  const backUrl = `/?country=${country.code}&province=${encodeURIComponent(province.name)}`;

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 px-4 py-6 md:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={backUrl}
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
          >
            <ArrowLeft size={16} /> Back to {province.name} Province
          </Link>
          <AuthButton />
        </div>

        <div className="mt-3 mb-6 flex items-center gap-3">
          <Flag code={country.code} name={country.name} className="h-7 w-10" />
          <div>
            <h1 className="text-3xl font-bold text-emerald-800 dark:text-emerald-300">{districtName} District</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {province.name} Province · {country.name}
            </p>
          </div>
        </div>

        {/* Sidebar + content */}
        <div className="flex flex-col md:flex-row gap-6">
          <aside className="md:w-60 md:shrink-0">
            <Sidebar
              label="District menu"
              tabs={TABS}
              activeTab={activeTab}
              onTabChange={(id) => setSearchParams({ tab: id }, { replace: true })}
            />
          </aside>

          <section
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="flex-1 min-h-80 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-emerald-100 dark:border-slate-700"
          >
            <h2 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300">
              {isWeatherTab ? `${activeLabel} in ${districtName}` : activeLabel}
            </h2>

            {activeTab === 'annexes' ? (
              <Annexes country={country.code} province={province.name} district={districtName} />
            ) : activeTab === 'places' ? (
              <VisitingPlaces
                country={country.code}
                province={province.name}
                district={districtName}
              />
            ) : isWeatherTab ? (
              <div className="mt-4">
                {weather.error ? (
                  <div className="rounded-xl bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-700 dark:text-red-300">
                    Couldn't load the weather. Check your internet connection.{' '}
                    <button
                      type="button"
                      onClick={weather.reload}
                      className="font-medium underline hover:text-red-900"
                    >
                      Try again
                    </button>
                  </div>
                ) : weather.loading || !weather.data ? (
                  <p className="text-gray-500 dark:text-gray-400">Loading weather…</p>
                ) : activeTab === 'weather-today' ? (
                  <WeatherCard data={weather.data} />
                ) : (
                  <WeatherForecast data={weather.data} />
                )}
              </div>
            ) : (
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                {activeLabel} for {districtName} will appear here.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default District;
