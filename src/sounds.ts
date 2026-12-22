// Sounds and vibration for timers, made in the page with Web Audio (no sound
// files to download).

import { alarmOf, gainOf } from './lib/alarm';

let audio: AudioContext | undefined;

/** The sound system, started if it can be. Undefined when the browser has none. */
function ctx(): AudioContext | undefined {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    return audio;
  } catch {
    return undefined;
  }
}

/** How loud every sound here is (`VOLUMES` in src/lib/alarm.ts). */
let loudness = 1;
let master: GainNode | undefined;

/** Set how loud timer sounds are. The phone's own volume still decides the rest. */
export function setVolume(volume: string | undefined): void {
  loudness = gainOf(volume);
  if (master) master.gain.value = loudness;
}

/** Where every sound goes: the volume, then a limiter so that Loud does not crackle. */
function output(c: AudioContext): AudioNode {
  if (!master) {
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -2;
    limit.knee.value = 0;
    limit.ratio.value = 20;
    limit.attack.value = 0.001;
    limit.release.value = 0.05;
    master = c.createGain();
    master.gain.value = loudness;
    master.connect(limit).connect(c.destination);
  }
  return master;
}

/**
 * One note: `freq` in hertz, `ms` long, starting `when` seconds from now.
 * `wave` is its colour: a sine is soft, a triangle carries further without
 * being harsh. `peak` is its loudness, 0 to 1.
 */
export function tone(freq: number, ms: number, when = 0, wave: OscillatorType = 'sine', peak = 0.35): void {
  const c = ctx();
  if (!c) return; // No audio: the vibration and display still work.
  try {
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    osc.connect(gain).connect(output(c));
    osc.start(t);
    osc.stop(t + ms / 1000 + 0.05);
  } catch {
    /* no audio */
  }
}

/** A short soft sine note (the timer's start and halfway beeps). */
export function beep(freq: number, ms: number, when = 0): void {
  tone(freq, ms, when);
}

export const buzz = (pattern: number | number[]): void => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
};

/**
 * The 3-2-1 pips before a phase ends: lower than the alarm and a triangle
 * rather than a sine, so they are heard without being mistaken for it.
 */
export function pip(): void {
  tone(494, 120, 0, 'triangle', 0.5);
}

/**
 * A new phase begins (work or rest in an interval timer): one clear note, so
 * the change is heard even when the spoken "Round 3" is missed. Higher for work.
 */
export function phaseCue(work: boolean): void {
  tone(work ? 1047 : 660, 320, 0, 'triangle', 0.55);
}

/** The alarm now sounding, so another tap on a choice replaces it rather than playing over it. */
let sounding: AudioNode | undefined;

/** The end-of-timer alarm, for every timer's finish: the one chosen (`src/lib/alarm.ts`). */
export function finishChime(sound: boolean, vibrate: boolean, alarm?: string): void {
  const c = sound ? ctx() : undefined;
  if (c) {
    try {
      sounding?.disconnect();
      const { filter: above, notes } = alarmOf(alarm);
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = above;
      filter.connect(output(c));
      sounding = filter;
      for (const n of notes) {
        const t = c.currentTime + n.at;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = n.wave;
        osc.frequency.value = n.freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(n.peak, t + 0.015);
        if (n.hold) gain.gain.setValueAtTime(n.peak, t + 0.015 + n.hold);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.length);
        osc.connect(gain).connect(filter);
        osc.start(t);
        osc.stop(t + n.length + 0.02);
      }
    } catch {
      /* no audio */
    }
  }
  if (vibrate) buzz([400, 150, 400, 150, 800]);
}
