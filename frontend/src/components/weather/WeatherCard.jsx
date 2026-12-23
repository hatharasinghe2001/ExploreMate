import { Droplets, Wind, Thermometer, Sunrise, Sunset, Umbrella, SunDim } from 'lucide-react';
import { getWeatherInfo } from '../../utils/weatherCodes';
import { formatHour, formatLongDate, formatTime } from '../../utils/formatters';

// Today's weather: current conditions, today's stats and the next 24 hours.
function WeatherCard({ data }) {
  const { current, daily, hourly } = data;
  const { label, icon: Icon } = getWeatherInfo(current.weather_code);

  // Hourly entries starting from the current hour.
  const currentHour = `${current.time.slice(0, 13)}:00`;
  const startIndex = Math.max(0, hourly.time.indexOf(currentHour));
  const next24 = hourly.time.slice(startIndex, startIndex + 24).map((time, i) => ({
    time,
    temp: hourly.temperature_2m[startIndex + i],
    code: hourly.weather_code[startIndex + i],
    rain: hourly.precipitation_probability[startIndex + i],
  }));

  const stats = [
    { icon: Thermometer, label: 'Feels like', value: `${Math.round(current.apparent_temperature)}°C` },
    { icon: Droplets, label: 'Humidity', value: `${current.relative_humidity_2m}%` },
    { icon: Wind, label: 'Wind', value: `${Math.round(current.wind_speed_10m)} km/h` },
    { icon: Umbrella, label: 'Chance of rain', value: `${daily.precipitation_probability_max[0] ?? 0}%` },
    { icon: SunDim, label: 'UV index', value: Math.round(daily.uv_index_max[0] ?? 0) },
    { icon: Sunrise, label: 'Sunrise', value: formatTime(daily.sunrise[0]) },
    { icon: Sunset, label: 'Sunset', value: formatTime(daily.sunset[0]) },
    { icon: Droplets, label: 'Rain today', value: `${daily.precipitation_sum[0] ?? 0} mm` },
  ];

  return (
    <div className="space-y-6">
      {/* Current conditions */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white">
        <p className="text-sm opacity-90">{formatLongDate(current.time)}</p>
        <div className="mt-2 flex items-center gap-4">
          <Icon size={64} strokeWidth={1.5} />
          <div>
            <p className="text-5xl font-bold">{Math.round(current.temperature_2m)}°C</p>
            <p className="text-lg">{label}</p>
          </div>
        </div>
        <p className="mt-3 text-sm opacity-90">
          High {Math.round(daily.temperature_2m_max[0])}° · Low{' '}
          {Math.round(daily.temperature_2m_min[0])}° · Updated {formatTime(current.time)} local time
        </p>
      </div>

      {/* Today's stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ icon: StatIcon, label: statLabel, value }) => (
          <div key={statLabel} className="rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50 dark:bg-slate-900 p-3">
            <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
              <StatIcon size={14} /> {statLabel}
            </p>
            <p className="mt-1 text-lg font-semibold text-emerald-800 dark:text-emerald-300">{value}</p>
          </div>
        ))}
      </div>

      {/* Next 24 hours */}
      <div>
        <h3 className="mb-2 font-semibold text-emerald-800 dark:text-emerald-300">Next 24 hours</h3>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {next24.map((h, i) => {
            const { icon: HourIcon, label: hourLabel } = getWeatherInfo(h.code);
            return (
              <div
                key={h.time}
                className="flex min-w-16 flex-col items-center gap-1 rounded-xl border border-emerald-100 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-3 text-sm"
              >
                <span className="text-xs text-gray-500 dark:text-gray-400">{i === 0 ? 'Now' : formatHour(h.time)}</span>
                <HourIcon size={22} className="text-emerald-600" aria-label={hourLabel} />
                <span className="font-semibold text-gray-800 dark:text-gray-100">{Math.round(h.temp)}°</span>
                <span className="flex items-center gap-0.5 text-xs text-sky-600 dark:text-sky-400">
                  <Droplets size={10} />
                  {h.rain ?? 0}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default WeatherCard;
