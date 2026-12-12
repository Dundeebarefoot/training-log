// Light, dark, or match the phone (docs/plans/timer-and-theme.md, step 1).
//
// The choice belongs to this device, not to the log: it is kept in
// localStorage, never in the database, so sync never carries it and a phone
// and a computer can differ. The stylesheets read one attribute on <html>,
// data-theme="light" or "dark"; nothing else decides the colours.
//
// index.html sets that attribute before the app loads, with a few lines of
// its own that repeat readTheme and resolveTheme (it cannot import this
// file). theme.test.ts checks the two agree on the key and the colours.

export type ThemeChoice = 'auto' | 'light' | 'dark';
export type Theme = 'light' | 'dark';

/** The localStorage key. index.html reads the same one. */
export const THEME_KEY = 'theme';

/** The browser bar's colour for each theme: the paper ground (--bg in styles.css). */
export const THEME_COLOUR: Record<Theme, string> = { light: '#f6f1e7', dark: '#14110d' };

/** The phone's own setting, as a media query. */
const PHONE_DARK = '(prefers-color-scheme: dark)';

/** Anything other than 'light' or 'dark' (nothing saved, an old value) means match the phone. */
export function parseTheme(raw: unknown): ThemeChoice {
  return raw === 'light' || raw === 'dark' ? raw : 'auto';
}

/** The theme to show: the choice, or the phone's when the choice is auto. */
export function resolveTheme(choice: ThemeChoice, phoneDark: boolean): Theme {
  if (choice === 'auto') return phoneDark ? 'dark' : 'light';
  return choice;
}

/** The saved choice. A browser that blocks storage gets auto. */
export function readTheme(): ThemeChoice {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return 'auto';
  }
}

function phoneIsDark(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(PHONE_DARK).matches;
}

/** Put a theme on the page: the attribute the stylesheets read, and the browser bar's colour. */
function show(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOUR[theme]);
}

/** Save a choice and show it at once. Auto is saved by removing the key. */
export function saveTheme(choice: ThemeChoice) {
  try {
    if (choice === 'auto') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Storage blocked: the choice lasts until the app closes.
  }
  show(resolveTheme(choice, phoneIsDark()));
}

/**
 * Called once when the app starts (main.tsx). While the choice is auto, the
 * app follows the phone live, for example when its evening dark mode starts.
 */
export function followPhone() {
  show(resolveTheme(readTheme(), phoneIsDark()));
  window.matchMedia?.(PHONE_DARK).addEventListener?.('change', () => {
    if (readTheme() === 'auto') show(resolveTheme('auto', phoneIsDark()));
  });
}
