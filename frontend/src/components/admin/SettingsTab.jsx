import { useState } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { getThemePreference, setThemePreference } from '../../utils/theme';

const OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor, hint: 'Follow device setting' },
];

function SettingsTab() {
  const [theme, setTheme] = useState(getThemePreference);

  const choose = (id) => {
    setTheme(id);
    setThemePreference(id);
  };

  return (
    <div className="mt-4 space-y-3">
      <h3 className="font-semibold text-emerald-800 dark:text-emerald-300">Appearance</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Choose light or dark mode. Applies to the whole site on this browser.
      </p>
      <div role="radiogroup" aria-label="Theme" className="grid max-w-lg grid-cols-3 gap-3">
        {OPTIONS.map(({ id, label, icon: Icon, hint }) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => choose(id)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition-colors ${
                active
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:border-emerald-300 dark:hover:border-emerald-700'
              }`}
            >
              <Icon size={24} />
              {label}
              {hint && <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{hint}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default SettingsTab;
