import { ALARM_KEYS, ALARMS, VOLUME_KEYS, VOLUME_LABEL } from '../lib/alarm';
import { finishChime, setVolume } from '../sounds';
import { useTimerPrefs } from '../timerContext';
import { Chips } from '../ui';

/** Pick the alarm and how loud timer sounds are. A tap picks it and plays it, so you choose by ear. */
export function AlarmChoice() {
  const [prefs, setPrefs] = useTimerPrefs();
  const pick = (changes: Partial<Pick<typeof prefs, 'alarm' | 'volume'>>) => {
    const next = { ...prefs, ...changes };
    setVolume(next.volume); // at once: the saved choice comes back a moment later
    finishChime(true, prefs.vibrate, next.alarm);
    // Choosing an alarm means wanting to hear it, so it turns sound back on.
    setPrefs({ ...changes, sound: true });
  };
  return (
    <>
      <div className="field">
        <span>Alarm</span>
        {/* Tapping the one already picked plays it again. */}
        <Chips options={ALARM_KEYS} value={prefs.alarm} onChange={(alarm) => pick({ alarm: alarm ?? prefs.alarm })} label={(k) => ALARMS[k].label} />
      </div>
      <div className="field">
        <span>Volume</span>
        <Chips options={VOLUME_KEYS} value={prefs.volume} onChange={(volume) => pick({ volume: volume ?? prefs.volume })} label={(k) => VOLUME_LABEL[k]} />
      </div>
    </>
  );
}
