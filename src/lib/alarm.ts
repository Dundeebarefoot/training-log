// The alarms to choose from when a timer or rest ends, and how loud timer sounds are.
// This file only says what each alarm is; src/sounds.ts plays it. No sound files.

/** One note of an alarm. */
export interface Note {
  /** Pitch, in hertz. */
  freq: number;
  /** When it starts and how long it lasts, in seconds. */
  at: number;
  length: number;
  /** Its colour: a sine is soft, a triangle carries further, a square is harsh. */
  wave: 'sine' | 'triangle' | 'square';
  /** Its loudness at medium volume, 0 to 1. */
  peak: number;
  /** How long it stays at full loudness before fading, in seconds. Left out, it fades at once. */
  hold?: number;
}

export interface Alarm {
  label: string;
  /** Pitches above this are softened, in hertz. */
  filter: number;
  notes: Note[];
}

/** The same three rising notes, played twice, in each of the given colours. */
const rising = (layers: Pick<Note, 'wave' | 'peak'>[]): Note[] =>
  [0, 0.95].flatMap((start) =>
    [880, 1175, 1568].flatMap((freq, i) => layers.map((layer) => ({ ...layer, freq, at: start + i * 0.25, length: 0.2, hold: 0.12 }))),
  );

/** A struck bell: a clear note with two quieter ones above it that fade sooner. */
const strike = (at: number): Note[] => [
  { freq: 988, at, length: 1.3, wave: 'sine', peak: 0.55 },
  { freq: 1976, at, length: 0.8, wave: 'sine', peak: 0.2 },
  { freq: 2964, at, length: 0.4, wave: 'sine', peak: 0.1 },
];

export const ALARMS = {
  soft: {
    label: 'Soft',
    filter: 8000,
    notes: [0, 1.1].flatMap((start) =>
      [880, 880, 1175].map((freq, i): Note => ({ freq, at: start + i * 0.25, length: i === 2 ? 0.42 : 0.18, wave: 'sine', peak: 0.4 })),
    ),
  },
  bell: { label: 'Bell', filter: 8000, notes: [0, 0.7, 1.4].flatMap(strike) },
  // The alarm every timer had before there was a choice.
  rising: { label: 'Rising', filter: 2500, notes: rising([{ wave: 'triangle', peak: 0.6 }, { wave: 'square', peak: 0.15 }]) },
  buzzer: { label: 'Buzzer', filter: 3000, notes: rising([{ wave: 'square', peak: 0.8 }]) },
} satisfies Record<string, Alarm>;

export type AlarmKey = keyof typeof ALARMS;
export const ALARM_KEYS = Object.keys(ALARMS) as AlarmKey[];

/** The alarm with this key; one this version does not know (from a newer backup) is the usual one. */
export const alarmOf = (key: string | undefined): Alarm => (key && Object.hasOwn(ALARMS, key) ? ALARMS[key as AlarmKey] : ALARMS.rising);

/** How much each volume multiplies every timer sound by. Medium is how loud they always were. */
export const VOLUMES = { quiet: 0.35, medium: 1, loud: 2 } as const;
export type Volume = keyof typeof VOLUMES;
export const VOLUME_KEYS = Object.keys(VOLUMES) as Volume[];
export const VOLUME_LABEL: Record<Volume, string> = { quiet: 'Quiet', medium: 'Medium', loud: 'Loud' };

export const gainOf = (volume: string | undefined): number => (volume && Object.hasOwn(VOLUMES, volume) ? VOLUMES[volume as Volume] : VOLUMES.medium);
