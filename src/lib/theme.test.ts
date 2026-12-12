import { describe, expect, it } from 'vitest';
// The page itself, as text (Vite's ?raw), so the test reads the real start-up script.
import html from '../../index.html?raw';
import { parseTheme, resolveTheme, THEME_COLOUR, THEME_KEY } from './theme';

describe('parseTheme', () => {
  it('keeps light and dark', () => {
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('dark')).toBe('dark');
  });

  it('reads anything else as match the phone', () => {
    expect(parseTheme(null)).toBe('auto');
    expect(parseTheme('auto')).toBe('auto');
    expect(parseTheme('Dark')).toBe('auto');
    expect(parseTheme('')).toBe('auto');
    expect(parseTheme(42)).toBe('auto');
  });
});

describe('resolveTheme', () => {
  it('follows the phone only when the choice is auto', () => {
    expect(resolveTheme('auto', true)).toBe('dark');
    expect(resolveTheme('auto', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

/**
 * index.html has its own copy of the logic, run before the app loads. Run
 * that copy here against a pretend page and check it gives the same theme
 * and bar colour as theme.ts for every saved value and phone setting.
 */
describe('the start-up script in index.html', () => {
  const script = /<script id="theme-boot">([\s\S]*?)<\/script>/.exec(html)?.[1];

  function runBoot(saved: string | null, phoneDark: boolean, storageBlocked = false) {
    const attrs: Record<string, string> = {};
    const bar: Record<string, string> = {};
    const page = {
      localStorage: {
        getItem: (key: string) => {
          if (storageBlocked) throw new Error('blocked');
          return key === THEME_KEY ? saved : null;
        },
      },
      window: { matchMedia: (q: string) => ({ matches: q === '(prefers-color-scheme: dark)' && phoneDark }) },
      document: {
        documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) },
        querySelector: () => ({ setAttribute: (k: string, v: string) => (bar[k] = v) }),
      },
    };
    new Function('localStorage', 'window', 'document', script!)(page.localStorage, page.window, page.document);
    return { theme: attrs['data-theme'], colour: bar.content };
  }

  it('is there', () => {
    expect(script).toBeTruthy();
  });

  for (const saved of [null, 'light', 'dark', 'auto', 'rubbish']) {
    for (const phoneDark of [false, true]) {
      it(`agrees with theme.ts: saved ${saved}, phone ${phoneDark ? 'dark' : 'light'}`, () => {
        const expected = resolveTheme(parseTheme(saved), phoneDark);
        expect(runBoot(saved, phoneDark)).toEqual({ theme: expected, colour: THEME_COLOUR[expected] });
      });
    }
  }

  it('matches the phone when storage is blocked', () => {
    expect(runBoot('light', true, true).theme).toBe('dark');
  });

  it('starts with the light bar colour in the page itself', () => {
    expect(html).toContain(`<meta name="theme-color" content="${THEME_COLOUR.light}" />`);
  });
});
