import { describe, expect, it } from 'vitest';
import { ALARM_KEYS, ALARMS, alarmOf, gainOf } from './alarm';

describe('alarms', () => {
  it('are each a few seconds at most, and never too loud to play cleanly at medium', () => {
    for (const key of ALARM_KEYS) {
      const { notes } = ALARMS[key];
      const end = Math.max(...notes.map((n) => n.at + n.length));
      expect(end, key).toBeGreaterThan(1);
      expect(end, key).toBeLessThan(3);
      for (const { at } of notes) {
        const together = notes.filter((n) => n.at === at).reduce((sum, n) => sum + n.peak, 0);
        expect(together, key).toBeLessThanOrEqual(1);
      }
    }
  });

  it('fall back to the usual alarm and volume when none, or an unknown one, is saved', () => {
    expect(alarmOf(undefined)).toBe(ALARMS.rising);
    expect(alarmOf('toString')).toBe(ALARMS.rising);
    expect(alarmOf('bell')).toBe(ALARMS.bell);
    expect([gainOf(undefined), gainOf('new'), gainOf('medium')]).toEqual([1, 1, 1]);
    expect(gainOf('quiet')).toBeLessThan(1);
    expect(gainOf('loud')).toBeGreaterThan(1);
  });
});
