// When the installed app looks for a new version of itself.
//
// The browser only looks when the app is opened afresh. A phone usually keeps
// the app in the background and brings the same page back, so without this it
// can stay on an old version for days. When a new version is found the page
// reloads by itself (registerSW in src/main.tsx), so it only looks on screens
// where nothing is being typed, timed or recorded. The log is not touched:
// only the app's own files are replaced.

/** At most one look this often, in milliseconds: ten minutes. */
export const CHECK_EVERY = 10 * 60 * 1000;

/** The screens you only read. */
const QUIET = /^\/(week|more|settings|plan|review|history|calendar)?$/;

/**
 * Whether to look now. `path` is the screen being shown, `last` when it last looked, and `going`
 * whether a timer or a recording is on (they carry on behind any screen). Opening Settings, where
 * the version is shown, looks without the wait.
 */
export const shouldCheck = (path: string, now: number, last: number, going: boolean): boolean =>
  !going && QUIET.test(path) && (path === '/settings' || now - last >= CHECK_EVERY);
