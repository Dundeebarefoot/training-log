/** The parts of the body an exercise can work, top to bottom. */
export const MUSCLES = [
  { key: 'neck', label: 'Neck' },
  { key: 'traps', label: 'Traps' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'chest', label: 'Chest' },
  { key: 'upback', label: 'Upper back' },
  { key: 'lats', label: 'Lats' },
  { key: 'lowback', label: 'Lower back' },
  { key: 'biceps', label: 'Biceps' },
  { key: 'triceps', label: 'Triceps' },
  { key: 'forearms', label: 'Forearms and grip' },
  { key: 'abs', label: 'Abs' },
  { key: 'obliques', label: 'Obliques' },
  { key: 'hipflex', label: 'Hip flexors' },
  { key: 'glutes', label: 'Glutes' },
  { key: 'outer', label: 'Outer hips' },
  { key: 'inner', label: 'Inner thighs' },
  { key: 'quads', label: 'Quads' },
  { key: 'hams', label: 'Hamstrings' },
  { key: 'calves', label: 'Calves' },
  { key: 'shins', label: 'Shins' },
  { key: 'cardio', label: 'Cardio' },
] as const;

export type Muscle = (typeof MUSCLES)[number]['key'];

export const MUSCLE_KEYS: readonly Muscle[] = MUSCLES.map((m) => m.key);

const LABEL = new Map<string, string>(MUSCLES.map((m) => [m.key, m.label]));

export const muscleLabel = (key: string): string => LABEL.get(key) ?? key;

/** "Traps, upper back". */
export const muscleList = (keys: readonly string[]): string =>
  keys.map((k, i) => (i ? muscleLabel(k).toLowerCase() : muscleLabel(k))).join(', ');

export interface Works {
  main: Muscle[];
  also: Muscle[];
}

/**
 * A rough guess from the name, for an exercise of your own that matches nothing built in. First
 * match wins, so "leg curl" comes before "curl". Changeable on the exercise's edit screen.
 */
const RULES: [RegExp, Muscle[], Muscle[]][] = [
  [/shrug|\btraps?\b/, ['traps'], ['forearms']],
  [/leg curl|hamstring|nordic/, ['hams'], []],
  [/leg extension|\bquads?\b|wall sit/, ['quads'], []],
  [/calf|calves|soleus/, ['calves'], []],
  [/\btib|shin/, ['shins'], []],
  [/squat|lunge|leg press|step-?ups?/, ['quads', 'glutes'], ['hams']],
  [/deadlift|\brdls?\b|good morning|swings?\b/, ['glutes', 'hams'], ['lowback']],
  [/hip thrust|glute|bridge/, ['glutes'], ['hams']],
  [/adductor|groin|inner thigh/, ['inner'], []],
  [/abductor|clamshell/, ['outer'], ['glutes']],
  [/snatch|\bcleans?\b|thruster|get-?ups?\b/, ['glutes', 'shoulders'], ['hams', 'traps']],
  [/carry|carries|farmer/, ['forearms', 'traps'], ['abs']],
  [/pull-?ups?|chin-?ups?|pull-?down|pullover/, ['lats'], ['biceps', 'upback']],
  [/face pull|rear delt|reverse fl(y|ies)|pull-?apart/, ['shoulders', 'upback'], ['traps']],
  [/upright row|high pull/, ['traps', 'shoulders'], ['biceps']],
  [/rowing|\berg\b/, ['cardio'], ['upback', 'quads']],
  [/\brows?\b/, ['upback', 'lats'], ['biceps']],
  [/wrist|forearm|grip/, ['forearms'], []],
  [/curl|biceps?/, ['biceps'], ['forearms']],
  [/triceps?|push-?down|skull ?crusher|\bdips?\b/, ['triceps'], ['chest']],
  [/bench|chest|push-?ups?|press-?ups?|\bfl(y|ies|yes)\b|pec/, ['chest'], ['triceps', 'shoulders']],
  [/press\b|raise|jerk|shoulder|halo/, ['shoulders'], ['triceps']],
  [/twist|side bend|oblique|chop|side plank|pallof/, ['obliques'], ['abs']],
  [/plank|crunch|sit-?ups?|\babs?\b|hollow|dead ?bug|core/, ['abs'], ['obliques']],
  [/back extension|hyperextension|lower back/, ['lowback'], ['glutes']],
  [/neck/, ['neck'], []],
  [/\brun|jog|sprint|walk|cycl|bike|swim|skip|burpee/, ['cardio'], []],
];

export function guessWorks(name: string): Works {
  const text = name.toLowerCase();
  for (const [pattern, main, also] of RULES) if (pattern.test(text)) return { main, also };
  return { main: [], also: [] };
}
