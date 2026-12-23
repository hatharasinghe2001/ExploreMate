// Light / dark mode. The preference is 'light', 'dark' or 'system'
// and is stored in localStorage. The `dark` class on <html> switches
// Tailwind's dark: variants (see index.css). index.html applies the saved
// theme before first paint to avoid a flash of the wrong colours.

export const THEME_KEY = 'exploremate_theme';
export const THEME_OPTIONS = ['light', 'dark', 'system'];

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function getThemePreference() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return THEME_OPTIONS.includes(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

export function applyTheme(preference) {
  const dark = preference === 'dark' || (preference === 'system' && media().matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function setThemePreference(preference) {
  try {
    localStorage.setItem(THEME_KEY, preference);
  } catch {
    // Storage unavailable: theme applies for this visit only.
  }
  applyTheme(preference);
}

// Keep 'system' in sync when the OS theme changes. Call once at startup.
export function watchSystemTheme() {
  media().addEventListener('change', () => {
    if (getThemePreference() === 'system') applyTheme('system');
  });
}
