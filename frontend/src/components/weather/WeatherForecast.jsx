import { useState } from 'react';
import { Droplets, Wind, Umbrella, Info, X } from 'lucide-react';
import { getWeatherInfo } from '../../utils/weatherCodes';
import { formatShortDate, formatWeekday } from '../../utils/formatters';

const PRESETS = [7, 14, 30];

const dateInputClass =
  'mt-1 block rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

const round = (n) => (typeof n === 'number' ? Math.round(n) : '–');
const mm = (n) => (typeof n === 'number' ? `${Math.round(n * 10) / 10} mm` : '–');

function DayRow({ day, label }) {
  const { icon: Icon, label: conditions } = getWeatherInfo(day.code);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
      <div className="w-24">
        <p className="font-semibold text-gray-800 dark:text-gray-100">{label}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{formatShortDate(day.date)}</p>
      </div>

      <div className="flex flex-1 min-w-40 items-center gap-3">
        <Icon size={32} className="text-emerald-600" />
        <span className="text-gray-700 dark:text-gray-200">{conditions}</span>
      </div>

      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
        {day.rainChance != null && (
          <span className="flex items-center gap-1" title="Chance of rain">
            <Umbrella size={14} className="text-sky-600 dark:text-sky-400" /> {day.rainChance}%
          </span>
        )}
        <span className="flex items-center gap-1" title="Rainfall">
          <Droplets size={14} className="text-sky-600 dark:text-sky-400" /> {mm(day.rainSum)}
        </span>
        {day.wind != null && (
          <span className="flex items-center gap-1" title="Max wind">
            <Wind size={14} /> {round(day.wind)} km/h
          </span>
        )}
      </div>

      <p className="w-24 text-right">
        <span className="text-lg font-semibold text-gray-800 dark:text-gray-100">{round(day.max)}°</span>
        <span className="ml-1 text-gray-400 dark:text-gray-500">{round(day.min)}°</span>
      </p>
    </li>
  );
}

// Upcoming days: detailed forecast after today (up to 15 days), followed by
// the long-range outlook up to 30 days ahead when available.
function WeatherForecast({ data }) {
  const { daily, extended } = data;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const detailed = daily.time.slice(1).map((date, idx) => {
    const i = idx + 1;
    return {
      date,
      code: daily.weather_code[i],
      max: daily.temperature_2m_max[i],
      min: daily.temperature_2m_min[i],
      rainChance: daily.precipitation_probability_max[i] ?? 0,
      rainSum: daily.precipitation_sum[i],
      wind: daily.wind_speed_10m_max[i],
    };
  });

  const longRange = (extended?.time ?? []).map((date, i) => ({
    date,
    code: extended.weather_code[i],
    max: extended.temperature_2m_max[i],
    min: extended.temperature_2m_min[i],
    rainSum: extended.precipitation_sum[i],
  }));

  const allDates = [...detailed, ...longRange].map((d) => d.date);
  const firstDate = allDates[0];
  const lastDate = allDates.at(-1);
  const tomorrow = detailed[0]?.date;

  // Dates are "YYYY-MM-DD" strings, so string comparison orders them correctly.
  const inRange = (d) => (!from || d.date >= from) && (!to || d.date <= to);
  const shownDetailed = detailed.filter(inRange);
  const shownLongRange = longRange.filter(inRange);
  const filtered = Boolean(from || to);

  const applyPreset = (days) => {
    setFrom(firstDate);
    setTo(allDates[Math.min(days, allDates.length) - 1]);
  };

  const presetActive = (days) =>
    from === firstDate && to === allDates[Math.min(days, allDates.length) - 1];

  return (
    <div className="space-y-6">
      {/* Date filter */}
      <div className="rounded-xl border border-emerald-100 dark:border-slate-700 bg-emerald-50 dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            From
            <input
              type="date"
              value={from}
              min={firstDate}
              max={to || lastDate}
              onChange={(e) => setFrom(e.target.value)}
              className={dateInputClass}
            />
          </label>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            To
            <input
              type="date"
              value={to}
              min={from || firstDate}
              max={lastDate}
              onChange={(e) => setTo(e.target.value)}
              className={dateInputClass}
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {PRESETS.filter((p) => p <= allDates.length || p === PRESETS[0]).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => applyPreset(days)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  presetActive(days)
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:border-emerald-400'
                }`}
              >
                Next {days} days
              </button>
            ))}
            {filtered && (
              <button
                type="button"
                onClick={() => {
                  setFrom('');
                  setTo('');
                }}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-red-600"
              >
                <X size={14} /> Clear
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Forecast available from {formatShortDate(firstDate)} to {formatShortDate(lastDate)}.
          {filtered && ` Showing ${shownDetailed.length + shownLongRange.length} day(s).`}
        </p>
      </div>

      {shownDetailed.length === 0 && shownLongRange.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400">No forecast days in the selected range.</p>
      )}

      {shownDetailed.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold text-emerald-800 dark:text-emerald-300">
            {filtered ? 'Forecast' : `Next ${detailed.length} days`}
          </h3>
          <ul className="divide-y divide-emerald-100 dark:divide-slate-700 rounded-2xl border border-emerald-100 dark:border-slate-700">
            {shownDetailed.map((d) => (
              <DayRow
                key={d.date}
                day={d}
                label={d.date === tomorrow ? 'Tomorrow' : formatWeekday(d.date)}
              />
            ))}
          </ul>
        </section>
      )}

      {shownLongRange.length > 0 && (
        <section>
          <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">
            Long-range outlook (days {detailed.length + 1}–{detailed.length + longRange.length})
          </h3>
          <p className="mb-2 mt-1 flex items-start gap-1 text-sm text-amber-700 dark:text-amber-300">
            <Info size={16} className="mt-0.5 shrink-0" />
            Estimates from a seasonal model — less accurate than the forecast above. Use as a
            general trend only.
          </p>
          <ul className="divide-y divide-emerald-100 dark:divide-slate-700 rounded-2xl border border-dashed border-emerald-200 dark:border-slate-600">
            {shownLongRange.map((d) => (
              <DayRow key={d.date} day={d} label={formatWeekday(d.date)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default WeatherForecast;
