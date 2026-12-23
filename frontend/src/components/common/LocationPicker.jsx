import { COUNTRIES } from '../../utils/constants';

const COUNTRIES_WITH_DATA = COUNTRIES.filter((c) => c.provinces?.length);

const selectClass =
  'mt-1 w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-gray-800 dark:text-gray-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800';

// Country → province → district dropdowns.
// `value` is { country, province, district } (names; country is the code).
function LocationPicker({ value, onChange }) {
  const country = COUNTRIES_WITH_DATA.find((c) => c.code === value.country);
  const province = country?.provinces.find((p) => p.name === value.province);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        Country
        <select
          value={value.country}
          onChange={(e) => onChange({ country: e.target.value, province: '', district: '' })}
          className={selectClass}
        >
          <option value="">Select country</option>
          {COUNTRIES_WITH_DATA.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        Province
        <select
          value={value.province}
          disabled={!country}
          onChange={(e) => onChange({ ...value, province: e.target.value, district: '' })}
          className={selectClass}
        >
          <option value="">Select province</option>
          {country?.provinces.map((p) => (
            <option key={p.name} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        District
        <select
          value={value.district}
          disabled={!province}
          onChange={(e) => onChange({ ...value, district: e.target.value })}
          className={selectClass}
        >
          <option value="">Select district</option>
          {province?.districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export default LocationPicker;
