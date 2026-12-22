import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { shouldCheck } from './lib/updateCheck';
import { useTimer } from './timerContext';
import { useTrack } from './trackContext';

/**
 * Look for a new version of the app when it comes back on screen, or changes screen
 * (src/lib/updateCheck.ts says when). If there is one, the page reloads with it by itself.
 */
export function useUpdateCheck(): void {
  const { pathname } = useLocation();
  const { active } = useTimer();
  const { recording } = useTrack();
  const going = active || !!recording;
  const last = useRef(Date.now()); // opening the app has just looked

  useEffect(() => {
    const look = () => {
      if (document.visibilityState !== 'visible' || !shouldCheck(pathname, Date.now(), last.current, going)) return;
      last.current = Date.now();
      // Offline this simply fails, and a later look tries again.
      void navigator.serviceWorker
        ?.getRegistration()
        .then((r) => r?.update())
        .catch(() => undefined);
    };
    look();
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [pathname, going]);
}
