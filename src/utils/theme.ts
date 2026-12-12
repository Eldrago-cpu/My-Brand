export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theaipro-theme';

export const THEME_META_COLORS: Record<Theme, string> = {
  light: '#f6fafe',
  dark: '#08111c',
};

export function parseStoredTheme(value: string | null | undefined): Theme | null {
  if (value === 'light' || value === 'dark') {
    return value;
  }
  return null;
}

export function resolveInitialTheme(storedValue: string | null | undefined): Theme {
  return parseStoredTheme(storedValue) ?? 'light';
}

export function getOppositeTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : 'light';
}

export function readStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'light';
  }
}

export function applyThemeToDocument(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', THEME_META_COLORS[theme]);
  }
}

export function persistTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage failures in restricted browsing contexts
  }
}
