import { describe, expect, it } from 'vitest';
import { CHECK_EVERY, shouldCheck } from './updateCheck';

describe('looking for a new version', () => {
  it('looks only on screens you just read', () => {
    for (const quiet of ['/', '/week', '/plan', '/more', '/settings']) expect(shouldCheck(quiet, CHECK_EVERY, 0, false)).toBe(true);
    for (const busy of ['/workout/w1', '/workout/w1/exercise/i1', '/day/2027-03-01/r1', '/routine/r1', '/timer', '/track/new'])
      expect(shouldCheck(busy, CHECK_EVERY, 0, false)).toBe(false);
  });

  it('leaves a timer or a recording alone, whatever screen is showing', () => {
    expect(shouldCheck('/settings', CHECK_EVERY, 0, true)).toBe(false);
  });

  it('waits between looks, except on Settings', () => {
    expect(shouldCheck('/', CHECK_EVERY - 1, 0, false)).toBe(false);
    expect(shouldCheck('/settings', 1, 0, false)).toBe(true);
  });
});
