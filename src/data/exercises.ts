import type { EquipmentKey } from '../lib/equipment';
import type { Movement } from '../lib/movement';

/**
 * The exercises that come with the app. They are part of the package, not saved on the device:
 * one is copied into your own exercises only when you use it or change it (`ownExercise` in
 * `src/actions.ts`).
 *
 * Grouped by the kit needed and the kind of movement. One exercise a line:
 *
 *   Name | works mainly | also works | notes | other names
 *
 * Body parts are the keys in `src/lib/muscles.ts`. Notes, separated by spaces, any of:
 *   1        done one side at a time
 *   reps     counted in reps only        time      timed
 *   dist     measured by distance        bw        a body weight exercise that can take added weight
 *   +bench   also needs this kit (any key from `src/lib/equipment.ts`)
 * Without a note about measuring, it is weight × reps.
 *
 * Renaming one is safe for people already using it (they have their own copy), but add the old
 * name to "other names" so the two are still recognised as the same exercise.
 */
export interface Section {
  kit?: EquipmentKey;
  movement: Movement;
  list: string;
}

export const SECTIONS: Section[] = [
  /* ── Kettlebells ── */
  {
    kit: 'kettlebell',
    movement: 'push',
    list: `
Kettlebell press | shoulders | triceps, traps, abs | 1 | Kettlebell military press; Kettlebell overhead press; Single-arm kettlebell press
Double kettlebell press | shoulders | triceps, traps, abs | | Double kettlebell military press; Double kettlebell overhead press
Kettlebell push press | shoulders | triceps, quads, glutes | 1
Double kettlebell push press | shoulders | triceps, quads, glutes
Kettlebell jerk | shoulders | triceps, quads, glutes | 1
Double kettlebell jerk | shoulders | triceps, quads, glutes
Kettlebell see-saw press | shoulders | triceps, obliques
Half-kneeling kettlebell press | shoulders | triceps, abs, obliques | 1
Tall-kneeling kettlebell press | shoulders | triceps, abs | 1
Seated kettlebell press | shoulders | triceps, abs | 1 | Z press
Bottoms-up kettlebell press | shoulders | forearms, triceps | 1
Kettlebell Arnold press | shoulders | triceps | 1
Kettlebell bent press | obliques, shoulders | triceps, lats | 1
Kettlebell side press | shoulders | obliques, triceps | 1
Kettlebell floor press | chest | triceps, shoulders | 1
Double kettlebell floor press | chest | triceps, shoulders
Kettlebell bench press | chest | triceps, shoulders | +bench
Incline kettlebell press | chest | shoulders, triceps | +bench
Kettlebell squeeze press | chest | triceps, shoulders | | Crush-grip kettlebell press
Kettlebell fly | chest | shoulders | +bench
Kettlebell push-up | chest | triceps, shoulders, abs | reps | Push-up on kettlebells
Kettlebell lateral raise | shoulders | traps | 1
Kettlebell front raise | shoulders | chest
Kettlebell overhead triceps extension | triceps | | | Kettlebell French press
Kettlebell skull crusher | triceps | | +bench
`,
  },
  {
    kit: 'kettlebell',
    movement: 'pull',
    list: `
Kettlebell row | lats, upback | biceps, traps, shoulders | 1 | Single-arm kettlebell row; Kettlebell bent-over row
Double kettlebell row | lats, upback | biceps, traps, lowback | | Double kettlebell bent-over row
Kettlebell gorilla row | lats, upback | biceps, lowback, hams | 1 | Gorilla row
Kettlebell renegade row | upback, abs | lats, biceps, obliques | 1 | Renegade row
Kettlebell chest-supported row | upback | lats, biceps, traps | +bench | Kettlebell seal row
Kettlebell high pull | traps, upback | shoulders, glutes, hams | 1
Double kettlebell high pull | traps, upback | shoulders, glutes, hams
Kettlebell upright row | traps, shoulders | biceps
Kettlebell shrug | traps | forearms
Kettlebell pullover | lats | chest, triceps | +bench
Kettlebell curl | biceps | forearms | | Kettlebell biceps curl
Kettlebell hammer curl | biceps, forearms | | 1
Kettlebell crush curl | biceps | forearms, chest
Kettlebell rear delt fly | shoulders, upback | traps | | Kettlebell reverse fly
Kettlebell wrist curl | forearms
Kettlebell bottoms-up hold | forearms | shoulders | 1 time
`,
  },
  {
    kit: 'kettlebell',
    movement: 'legs',
    list: `
Goblet squat | quads, glutes | abs, inner, upback | | Kettlebell goblet squat
Kettlebell front squat | quads, glutes | abs, upback | 1 | Kettlebell rack squat; Single kettlebell front squat
Double kettlebell front squat | quads, glutes | abs, upback | | Double front squat; Double rack squat
Kettlebell sumo squat | inner, glutes | quads
Kettlebell overhead squat | quads, shoulders | glutes, abs | 1
Kettlebell pistol squat | quads, glutes | abs, hams | 1
Kettlebell box squat | glutes, quads | hams | +box
Kettlebell squat hold | quads | glutes, inner, abs | time | Goblet squat hold
Kettlebell deadlift | glutes, hams | lowback, forearms, traps
Double kettlebell deadlift | glutes, hams | lowback, forearms, traps
Kettlebell sumo deadlift | glutes, inner | hams, quads, lowback
Suitcase deadlift | glutes, hams | obliques, forearms | 1 | Kettlebell suitcase deadlift
Kettlebell Romanian deadlift | hams, glutes | lowback, forearms | | Kettlebell RDL
Single-leg kettlebell deadlift | hams, glutes | lowback, abs | 1 | Single-leg kettlebell RDL; Kettlebell single-leg Romanian deadlift
Kettlebell staggered-stance deadlift | hams, glutes | lowback | 1 | Kettlebell B-stance RDL
Kettlebell good morning | hams, lowback | glutes
Kettlebell lunge | quads, glutes | hams, abs | 1 | Kettlebell forward lunge; Goblet lunge
Kettlebell reverse lunge | glutes, quads | hams, abs | 1
Kettlebell walking lunge | quads, glutes | hams, abs
Kettlebell lateral lunge | inner, glutes | quads, outer | 1 | Kettlebell side lunge
Kettlebell curtsy lunge | glutes, outer | quads | 1
Kettlebell overhead lunge | quads, glutes | shoulders, abs | 1
Kettlebell split squat | quads, glutes | hams, inner | 1
Kettlebell Bulgarian split squat | quads, glutes | hams, inner | 1 +bench
Kettlebell step-up | quads, glutes | hams, calves | 1 +box
Kettlebell Cossack squat | inner, glutes | quads, hams | 1
Kettlebell hip thrust | glutes | hams | +bench
Kettlebell glute bridge | glutes | hams
Kettlebell calf raise | calves
Kettlebell tibialis raise | shins | | | Kettlebell tib raise
`,
  },
  {
    kit: 'kettlebell',
    movement: 'core',
    list: `
Kettlebell windmill | obliques, shoulders | hams, abs, glutes | 1
Low kettlebell windmill | obliques | hams, glutes | 1
Double kettlebell windmill | obliques, shoulders | hams, abs | 1
Kettlebell Russian twist | obliques | abs
Kettlebell sit-up | abs | hipflex, shoulders | | Kettlebell sit-up and press
Kettlebell side bend | obliques | | 1
Kettlebell plank pull-through | abs, obliques | shoulders, glutes | reps | Kettlebell plank drag
Kettlebell dead bug | abs | shoulders, hipflex
Kettlebell around the world | abs, obliques | forearms, shoulders | reps | Kettlebell slingshot
Kettlebell figure of eight | abs, obliques | forearms, hams, glutes | reps | Kettlebell figure 8
Kettlebell halo | shoulders, traps | abs, triceps | reps
`,
  },
  {
    kit: 'kettlebell',
    movement: 'other',
    list: `
Kettlebell swing | glutes, hams | lowback, traps, forearms, abs, cardio | | Two-handed kettlebell swing; Two-hand swing; Russian kettlebell swing; Zone 2 swings
Single-arm kettlebell swing | glutes, hams | lowback, traps, forearms, obliques, cardio | 1 | Single-arm swing; One-arm swing
Hand-to-hand kettlebell swing | glutes, hams | lowback, traps, forearms, cardio | | Alternating kettlebell swing
Double kettlebell swing | glutes, hams | lowback, traps, forearms, cardio
American kettlebell swing | glutes, hams | shoulders, traps, cardio | | Overhead kettlebell swing
Kettlebell dead-stop swing | glutes, hams | lowback, traps, cardio | | Dead swing
Kettlebell walking swing | glutes, hams | lowback, forearms, cardio
Kettlebell clean | glutes, hams | traps, biceps, forearms | 1
Double kettlebell clean | glutes, hams | traps, biceps, forearms | | Double clean
Dead kettlebell clean | glutes, hams | traps, quads, forearms | 1
Bottoms-up kettlebell clean | forearms, glutes | hams, shoulders | 1
Kettlebell clean and press | shoulders, glutes | triceps, hams, traps | 1
Double kettlebell clean and press | shoulders, glutes | triceps, hams, traps
Kettlebell clean and push press | shoulders, glutes | triceps, quads, traps | 1 | Clean + push press
Kettlebell clean and jerk | shoulders, glutes | quads, triceps, hams, cardio | 1
Double kettlebell clean and jerk | shoulders, glutes | quads, triceps, hams, cardio | | Kettlebell long cycle
Kettlebell clean and squat | quads, glutes | hams, abs, biceps
Kettlebell snatch | shoulders, glutes | hams, traps, upback, forearms, cardio | 1 | Kettlebell snatch (alternating hands)
Double kettlebell snatch | shoulders, glutes | hams, traps, upback
Half kettlebell snatch | shoulders, glutes | hams, traps | 1
Kettlebell thruster | quads, shoulders | glutes, triceps, cardio | 1
Double kettlebell thruster | quads, shoulders | glutes, triceps, cardio
Turkish get-up | shoulders, abs | glutes, obliques, quads | 1 | Kettlebell Turkish get-up; TGU
Half Turkish get-up | abs, shoulders | obliques | 1 | Half get-up
Kettlebell farmer's carry | forearms, traps | abs, glutes, upback | dist | Kettlebell farmer's walk
Suitcase carry | obliques, forearms | traps, abs | 1 dist | Kettlebell suitcase carry
Rack carry | abs, upback | biceps, glutes | 1 dist | Kettlebell rack carry
Double rack carry | abs, upback | biceps, glutes | dist | Double kettlebell rack carry
Overhead carry | shoulders, abs | traps, triceps | 1 dist | Kettlebell overhead carry; Waiter's walk
Bottoms-up carry | forearms, shoulders | abs | 1 dist | Bottoms-up kettlebell carry
Mixed kettlebell carry | abs, obliques | shoulders, forearms, traps | 1 dist | Cross-body carry
`,
  },

  /* ── Dumbbells ── */
  {
    kit: 'dumbbell',
    movement: 'push',
    list: `
Dumbbell bench press | chest | triceps, shoulders | +bench | Flat dumbbell press
Incline dumbbell press | chest | shoulders, triceps | +bench | Incline dumbbell bench press
Decline dumbbell press | chest | triceps, shoulders | +bench
Single-arm dumbbell bench press | chest | triceps, abs, obliques | 1 +bench
Neutral-grip dumbbell press | chest | triceps, shoulders | +bench | Hammer press
Dumbbell floor press | chest | triceps, shoulders
Dumbbell squeeze press | chest | triceps | +bench | Hex press
Dumbbell fly | chest | shoulders | +bench | Dumbbell chest fly
Incline dumbbell fly | chest | shoulders | +bench
Decline dumbbell fly | chest | shoulders | +bench
Dumbbell shoulder press | shoulders | triceps, traps | | Dumbbell overhead press; Standing dumbbell press
Seated dumbbell shoulder press | shoulders | triceps | +bench | Seated dumbbell press
Single-arm dumbbell press | shoulders | triceps, obliques | 1
Arnold press | shoulders | triceps | | Dumbbell Arnold press
Dumbbell push press | shoulders | triceps, quads, glutes
Dumbbell Z press | shoulders | triceps, abs
Dumbbell lateral raise | shoulders | traps | | Lateral raise; Side raise; Dumbbell side raise
Leaning dumbbell lateral raise | shoulders | traps | 1
Seated dumbbell lateral raise | shoulders | traps | +bench
Dumbbell front raise | shoulders | chest | | Front raise
Dumbbell Y raise | shoulders, traps | upback
Dumbbell scaption | shoulders | traps | | Scaption raise
Dumbbell Cuban press | shoulders | traps, upback | | Cuban press
Dumbbell overhead triceps extension | triceps | | | Dumbbell triceps extension; Overhead triceps extension
Single-arm dumbbell triceps extension | triceps | | 1
Dumbbell skull crusher | triceps | | +bench | Lying dumbbell triceps extension
Dumbbell Tate press | triceps | chest | +bench | Tate press
Dumbbell triceps kickback | triceps | shoulders | 1 | Triceps kickback
Close-grip dumbbell press | triceps, chest | shoulders | +bench
Dumbbell push-up | chest | triceps, shoulders, abs | reps
`,
  },
  {
    kit: 'dumbbell',
    movement: 'pull',
    list: `
Dumbbell row | lats, upback | biceps, traps, shoulders | 1 +bench | One-arm dumbbell row; Single-arm dumbbell row
Bent-over dumbbell row | lats, upback | biceps, traps, lowback
Chest-supported dumbbell row | upback, lats | biceps, traps, shoulders | +bench | Incline dumbbell row
Dumbbell seal row | upback, lats | biceps, traps | +bench
Meadows dumbbell row | lats | upback, biceps | 1
Dumbbell renegade row | upback, abs | lats, biceps, obliques | 1
Dumbbell pullover | lats, chest | triceps | +bench
Dumbbell reverse fly | shoulders, upback | traps | | Rear delt fly; Dumbbell rear delt fly; Bent-over rear delt raise
Incline dumbbell reverse fly | shoulders, upback | traps | +bench
Dumbbell shrug | traps | forearms
Incline dumbbell shrug | traps | upback | +bench | Kelso shrug
Dumbbell upright row | traps, shoulders | biceps
Dumbbell high pull | traps, shoulders | upback, glutes
Prone dumbbell Y-T-W raise | upback, traps | shoulders | +bench | YTW raise
Dumbbell curl | biceps | forearms | | Dumbbell biceps curl; Biceps curl
Alternating dumbbell curl | biceps | forearms
Seated dumbbell curl | biceps | forearms | +bench
Incline dumbbell curl | biceps | forearms | +bench | Incline dumbbell biceps curl
Dumbbell hammer curl | biceps, forearms | | | Hammer curl
Cross-body hammer curl | biceps, forearms | | 1
Dumbbell concentration curl | biceps | | 1 | Concentration curl
Dumbbell preacher curl | biceps | forearms | 1 +bench
Dumbbell spider curl | biceps | | +bench | Spider curl
Dumbbell Zottman curl | biceps, forearms | | | Zottman curl
Dumbbell reverse curl | forearms, biceps
Dumbbell wrist curl | forearms
Dumbbell reverse wrist curl | forearms
Dumbbell external rotation | shoulders | upback | 1 | Side-lying external rotation
`,
  },
  {
    kit: 'dumbbell',
    movement: 'legs',
    list: `
Dumbbell goblet squat | quads, glutes | abs, inner
Dumbbell squat | quads, glutes | hams, forearms
Dumbbell front squat | quads, glutes | abs, upback
Dumbbell sumo squat | inner, glutes | quads
Heel-elevated goblet squat | quads | glutes, abs | +plates | Dumbbell cyclist squat
Dumbbell split squat | quads, glutes | hams, inner | 1
Bulgarian split squat | quads, glutes | hams, inner | 1 +bench | Dumbbell Bulgarian split squat; Rear-foot-elevated split squat
Dumbbell lunge | quads, glutes | hams, calves | 1 | Dumbbell forward lunge
Dumbbell reverse lunge | glutes, quads | hams | 1
Dumbbell walking lunge | quads, glutes | hams, calves
Dumbbell lateral lunge | inner, glutes | quads, outer | 1 | Dumbbell side lunge
Dumbbell curtsy lunge | glutes, outer | quads | 1
Dumbbell step-up | quads, glutes | hams, calves | 1 +box
Dumbbell deadlift | glutes, hams | lowback, traps, forearms
Dumbbell Romanian deadlift | hams, glutes | lowback, forearms | | Dumbbell RDL
Single-leg dumbbell deadlift | hams, glutes | lowback, abs | 1 | Single-leg RDL; Single-leg Romanian deadlift; Dumbbell single-leg RDL
Dumbbell staggered-stance deadlift | hams, glutes | lowback | 1 | Dumbbell B-stance RDL
Dumbbell sumo deadlift | glutes, inner | hams, quads
Dumbbell hip thrust | glutes | hams | +bench
Dumbbell glute bridge | glutes | hams
Single-leg dumbbell hip thrust | glutes | hams | 1 +bench
Dumbbell frog pump | glutes | outer
Dumbbell leg curl | hams | calves | +bench
Dumbbell calf raise | calves
Single-leg dumbbell calf raise | calves | | 1
Seated dumbbell calf raise | calves | | +bench
Dumbbell tibialis raise | shins | | +bench
Dumbbell jump squat | quads, glutes | calves, cardio
`,
  },
  {
    kit: 'dumbbell',
    movement: 'core',
    list: `
Dumbbell side bend | obliques | | 1
Dumbbell Russian twist | obliques | abs
Dumbbell woodchop | obliques | abs, shoulders | 1
Dumbbell sit-up | abs | hipflex | | Weighted sit-up
Dumbbell crunch | abs | | | Weighted crunch
Dumbbell plank drag | abs, obliques | shoulders | reps
Dumbbell windmill | obliques, shoulders | hams | 1
Dumbbell dead bug | abs | hipflex, shoulders
`,
  },
  {
    kit: 'dumbbell',
    movement: 'other',
    list: `
Dumbbell thruster | quads, shoulders | glutes, triceps, cardio
Dumbbell snatch | shoulders, glutes | traps, hams, quads, cardio | 1
Dumbbell clean | glutes, traps | hams, quads, forearms
Dumbbell clean and press | shoulders, glutes | traps, triceps, hams
Dumbbell swing | glutes, hams | lowback, forearms, cardio
Dumbbell devil's press | shoulders, glutes | chest, hams, abs, cardio | | Devil press
Dumbbell man maker | shoulders, upback | chest, quads, abs, cardio | | Man maker
Dumbbell burpee | quads, chest | shoulders, abs, cardio
Dumbbell curl and press | shoulders, biceps | triceps
Dumbbell get-up | shoulders, abs | glutes, obliques | 1
Farmer's carry | forearms, traps | abs, glutes, upback | dist | Farmer's walk; Dumbbell farmer's carry
Dumbbell suitcase carry | obliques, forearms | traps, abs | 1 dist
Dumbbell overhead carry | shoulders, abs | traps, triceps | 1 dist
`,
  },

  /* ── Barbell ── */
  {
    kit: 'barbell',
    movement: 'push',
    list: `
Bench press | chest | triceps, shoulders | +bench | Barbell bench press; Flat bench press
Incline bench press | chest | shoulders, triceps | +bench | Incline barbell press; Incline barbell bench press
Decline bench press | chest | triceps, shoulders | +bench
Close-grip bench press | triceps | chest, shoulders | +bench
Wide-grip bench press | chest | shoulders, triceps | +bench
Paused bench press | chest | triceps, shoulders | +bench
Spoto press | chest | triceps, shoulders | +bench
Larsen press | chest | triceps, shoulders | +bench
Reverse-grip bench press | chest, triceps | shoulders | +bench
Board press | triceps | chest, shoulders | +bench
Bench pin press | triceps, chest | shoulders | +bench
Barbell floor press | triceps, chest | shoulders | | Floor press
Overhead press | shoulders | triceps, traps, abs | | Barbell overhead press; OHP; Military press; Shoulder press; Barbell shoulder press; Strict press
Seated barbell press | shoulders | triceps | +bench
Behind-the-neck press | shoulders | triceps, traps
Barbell Z press | shoulders | triceps, abs
Push press | shoulders | triceps, quads, glutes | | Barbell push press
Overhead pin press | shoulders, triceps | traps
Bradford press | shoulders | triceps
Barbell front raise | shoulders | chest
Barbell skull crusher | triceps | | +bench | Skull crusher; Lying triceps extension
JM press | triceps | chest | +bench
Barbell overhead triceps extension | triceps | | | French press
`,
  },
  {
    kit: 'barbell',
    movement: 'pull',
    list: `
Barbell row | lats, upback | biceps, traps, lowback | | Bent-over row; Bent-over barbell row
Pendlay row | upback, lats | biceps, traps, lowback
Yates row | upback, lats | biceps, traps
Underhand barbell row | lats, biceps | upback, lowback | | Reverse-grip barbell row
Barbell seal row | upback, lats | biceps, traps | +bench | Seal row
Barbell shrug | traps | forearms
Behind-the-back barbell shrug | traps | forearms
Snatch-grip shrug | traps, upback | forearms
Barbell overhead shrug | traps | shoulders
Barbell upright row | traps, shoulders | biceps | | Upright row
Snatch-grip high pull | traps, upback | shoulders, glutes, hams
Clean high pull | traps, glutes | upback, hams, quads
Rack pull | traps, lowback | glutes, hams, forearms, upback
Barbell pullover | lats, chest | triceps | +bench
Barbell curl | biceps | forearms | | Barbell biceps curl
Barbell drag curl | biceps | forearms | | Drag curl
Barbell preacher curl | biceps | forearms | +bench
Barbell reverse curl | forearms, biceps | | | Reverse curl
Barbell wrist curl | forearms | | | Wrist curl
Barbell reverse wrist curl | forearms
Behind-the-back wrist curl | forearms
Barbell static hold | forearms | traps | time | Barbell hold
`,
  },
  {
    kit: 'barbell',
    movement: 'legs',
    list: `
Back squat | quads, glutes | hams, lowback, inner | | Squat; Barbell squat; Barbell back squat; High-bar squat
Low-bar squat | glutes, quads | hams, lowback, inner | | Low-bar back squat
Front squat | quads | glutes, abs, upback | | Barbell front squat
Paused squat | quads, glutes | hams, lowback | | Pause squat
Box squat | glutes, hams | quads, lowback | +box | Barbell box squat
Pin squat | quads, glutes | lowback | | Anderson squat
Overhead squat | quads, shoulders | glutes, abs, upback
Zercher squat | quads, glutes | abs, upback, biceps
Barbell hack squat | quads | glutes, hams
Barbell cyclist squat | quads | glutes | +plates
Barbell jump squat | quads, glutes | calves
Deadlift | glutes, hams | lowback, traps, quads, forearms, upback | | Barbell deadlift; Conventional deadlift
Sumo deadlift | glutes, inner | quads, hams, lowback, traps
Romanian deadlift | hams, glutes | lowback, forearms | | Barbell Romanian deadlift; RDL; Barbell RDL
Stiff-leg deadlift | hams | glutes, lowback | | Straight-leg deadlift
Deficit deadlift | glutes, hams | lowback, quads, traps | +plates
Paused deadlift | glutes, hams | lowback, upback
Snatch-grip deadlift | glutes, hams, upback | traps, lowback
Single-leg barbell deadlift | hams, glutes | lowback, abs | 1
Good morning | hams, lowback | glutes | | Barbell good morning
Seated good morning | lowback | hams, inner | +bench
Barbell hip thrust | glutes | hams, quads | +bench | Hip thrust
Barbell glute bridge | glutes | hams
Barbell lunge | quads, glutes | hams | 1 | Barbell forward lunge
Barbell reverse lunge | glutes, quads | hams | 1
Barbell walking lunge | quads, glutes | hams, calves
Barbell lateral lunge | inner, glutes | quads | 1
Barbell split squat | quads, glutes | hams, inner | 1
Barbell Bulgarian split squat | quads, glutes | hams, inner | 1 +bench
Barbell step-up | quads, glutes | hams | 1 +box
Barbell calf raise | calves | | | Standing barbell calf raise
Seated barbell calf raise | calves | | +bench
`,
  },
  {
    kit: 'barbell',
    movement: 'core',
    list: `
Barbell rollout | abs | lats, shoulders | reps
Barbell side bend | obliques | | 1
Barbell Russian twist | obliques | abs
`,
  },
  {
    kit: 'barbell',
    movement: 'other',
    list: `
Power clean | glutes, traps | hams, quads, upback, forearms
Clean | glutes, quads | traps, hams, upback | | Squat clean; Barbell clean
Hang clean | glutes, traps | hams, quads, upback | | Hang power clean
Muscle clean | traps, shoulders | glutes, hams, biceps
Clean and jerk | glutes, shoulders | quads, traps, triceps, hams
Clean and press | shoulders, glutes | traps, triceps, hams | | Barbell clean and press
Power snatch | glutes, traps | shoulders, hams, upback
Snatch | glutes, quads | shoulders, traps, hams, upback | | Barbell snatch; Squat snatch
Hang snatch | glutes, traps | shoulders, hams, upback | | Hang power snatch
Muscle snatch | traps, shoulders | glutes, hams
Snatch balance | shoulders, quads | glutes, abs
Split jerk | shoulders | triceps, quads, glutes | | Barbell jerk
Push jerk | shoulders | triceps, quads, glutes | | Power jerk
Clean pull | glutes, traps | hams, quads, lowback
Snatch pull | glutes, traps | hams, upback, lowback
Barbell thruster | quads, shoulders | glutes, triceps, cardio | | Thruster
Barbell complex | glutes, upback | quads, shoulders, traps, cardio
Zercher carry | abs, upback | biceps, glutes, quads | dist
Barbell overhead carry | shoulders, abs | traps, triceps | dist
Yoke carry | traps, abs | glutes, quads, calves | dist | Yoke walk
`,
  },

  /* ── EZ bar and trap bar ── */
  {
    kit: 'ezbar',
    movement: 'pull',
    list: `
EZ bar curl | biceps | forearms
EZ bar preacher curl | biceps | forearms | +bench | Preacher curl
EZ bar spider curl | biceps | | +bench
EZ bar reverse curl | forearms, biceps
EZ bar upright row | traps, shoulders | biceps
`,
  },
  {
    kit: 'ezbar',
    movement: 'push',
    list: `
EZ bar skull crusher | triceps | | +bench
EZ bar overhead triceps extension | triceps
EZ bar close-grip press | triceps, chest | shoulders | +bench
EZ bar front raise | shoulders | chest
`,
  },
  {
    kit: 'trapbar',
    movement: 'legs',
    list: `
Trap bar deadlift | glutes, quads | hams, traps, lowback, forearms | | Hex bar deadlift
Trap bar Romanian deadlift | hams, glutes | lowback, forearms
Trap bar jump | glutes, quads | calves, traps | | Trap bar jump squat
Trap bar split squat | quads, glutes | hams | 1
Trap bar calf raise | calves | forearms
`,
  },
  {
    kit: 'trapbar',
    movement: 'pull',
    list: `
Trap bar shrug | traps | forearms
Trap bar row | upback, lats | biceps, traps, lowback
`,
  },
  {
    kit: 'trapbar',
    movement: 'push',
    list: `
Trap bar overhead press | shoulders | triceps
Trap bar floor press | chest, triceps | shoulders
`,
  },
  {
    kit: 'trapbar',
    movement: 'other',
    list: `
Trap bar carry | forearms, traps | abs, glutes, upback | dist | Trap bar farmer's carry
`,
  },

  /* ── Landmine ── */
  {
    kit: 'landmine',
    movement: 'push',
    list: `
Landmine press | shoulders, chest | triceps, abs | 1
Half-kneeling landmine press | shoulders, chest | triceps, abs | 1
Two-handed landmine press | chest, shoulders | triceps
Landmine chest squeeze press | chest | triceps, shoulders
Landmine lateral raise | shoulders | traps | 1
`,
  },
  {
    kit: 'landmine',
    movement: 'pull',
    list: `
Landmine row | lats, upback | biceps, traps | 1
T-bar row | upback, lats | biceps, traps, lowback | | Landmine T-bar row
Meadows row | lats, upback | biceps, traps | 1
`,
  },
  {
    kit: 'landmine',
    movement: 'legs',
    list: `
Landmine squat | quads, glutes | abs, upback | | Landmine goblet squat
Landmine hack squat | quads | glutes
Landmine Romanian deadlift | hams, glutes | lowback
Single-leg landmine deadlift | hams, glutes | lowback, abs | 1
Landmine reverse lunge | glutes, quads | hams | 1
Landmine lateral lunge | inner, glutes | quads | 1
`,
  },
  {
    kit: 'landmine',
    movement: 'core',
    list: `
Landmine rotation | obliques, abs | shoulders | | Landmine twist; Landmine 180
Landmine rollout | abs | shoulders, lats | reps
`,
  },
  {
    kit: 'landmine',
    movement: 'other',
    list: `
Landmine thruster | quads, shoulders | glutes, triceps, cardio
Landmine clean and press | shoulders, glutes | hams, triceps, traps | 1
`,
  },

  /* ── Weight plates ── */
  {
    kit: 'plates',
    movement: 'push',
    list: `
Plate front raise | shoulders | chest
Plate press-out | chest, shoulders | abs | | Svend press
Plate bus driver | shoulders | forearms
Plate halo | shoulders, traps | abs
`,
  },
  {
    kit: 'plates',
    movement: 'pull',
    list: `
Plate pinch hold | forearms | | time | Plate pinch
Plate shrug | traps | forearms
Plate curl | biceps, forearms
Plate neck curl | neck | | +bench | Neck curl; Neck flexion
Plate neck extension | neck | traps | +bench | Neck extension
`,
  },
  {
    kit: 'plates',
    movement: 'core',
    list: `
Plate Russian twist | obliques | abs
Plate sit-up | abs | hipflex
Plate overhead march | abs, shoulders | hipflex | time
Plate woodchop | obliques | abs, shoulders | 1
`,
  },
  {
    kit: 'plates',
    movement: 'legs',
    list: `
Plate ground-to-overhead | glutes, shoulders | hams, quads, cardio
Plate push | quads, glutes | calves, cardio | dist
Plate overhead lunge | quads, glutes | shoulders, abs | 1
Tib bar raise | shins | | | Tibialis bar raise
`,
  },

  /* ── Body weight, no kit ── */
  {
    movement: 'push',
    list: `
Push-up | chest | triceps, shoulders, abs | reps bw | Press-up
Knee push-up | chest | triceps, shoulders | reps bw | Kneeling push-up
Incline push-up | chest | triceps, shoulders | reps bw
Decline push-up | chest, shoulders | triceps, abs | reps bw
Wide push-up | chest | shoulders, triceps | reps bw
Diamond push-up | triceps | chest, shoulders | reps bw | Close-grip push-up
Pike push-up | shoulders | triceps, traps | reps bw
Elevated pike push-up | shoulders | triceps, traps | reps bw
Archer push-up | chest | triceps, shoulders | reps bw
One-arm push-up | chest, triceps | abs, shoulders | 1 reps bw
Pseudo planche push-up | chest, shoulders | triceps, abs | reps bw
Hindu push-up | shoulders, chest | triceps, lowback | reps bw
Dive-bomber push-up | shoulders, chest | triceps | reps bw
Spiderman push-up | chest, obliques | triceps, hipflex | reps bw
T push-up | chest, obliques | shoulders, triceps | reps bw | Rotational push-up
Clapping push-up | chest | triceps, shoulders | reps bw | Plyometric push-up
Hand-release push-up | chest | triceps, upback | reps bw
Tempo push-up | chest | triceps, shoulders | reps bw
Shoulder tap | shoulders, abs | obliques | reps | Plank shoulder tap
Scapular push-up | shoulders | chest, abs | reps | Scap push-up; Serratus push-up; Scapular push-ups / wall slides
Bodyweight triceps extension | triceps | abs | reps
Handstand push-up | shoulders | triceps, traps | reps bw | Wall handstand push-up
Handstand hold | shoulders | triceps, abs, traps | time | Wall handstand
Wall walk | shoulders | chest, abs, triceps | reps
Crow pose | shoulders, abs | forearms, triceps | time
Planche lean | shoulders | chest, abs, biceps | time
`,
  },
  {
    movement: 'pull',
    list: `
Table row | upback, lats | biceps | reps bw | Under-table row
Doorway row | upback, lats | biceps, forearms | reps
Towel row | upback, lats | biceps, forearms | reps
Prone Y-T-W raise | upback, traps | shoulders | reps | Floor YTW
Prone swimmer | upback, shoulders | lowback, lats | reps | Prone swimmers
Reverse snow angel | upback, shoulders | lowback, traps | reps
Superman pull | lats, upback | lowback, glutes | reps
`,
  },
  {
    movement: 'legs',
    list: `
Bodyweight squat | quads, glutes | hams | reps | Air squat
Paused bodyweight squat | quads, glutes | inner | reps
Squat pulse | quads | glutes | reps
Jump squat | quads, glutes | calves, cardio | reps | Squat jump
Prisoner squat | quads, glutes | upback | reps
Sumo squat | inner, glutes | quads | reps
Cossack squat | inner, glutes | quads, hams | 1 reps
Pistol squat | quads, glutes | hams, abs | 1 reps bw
Assisted pistol squat | quads, glutes | hams | 1 reps
Shrimp squat | quads, glutes | hams | 1 reps bw
Skater squat | quads, glutes | hams | 1 reps bw
Sissy squat | quads | hipflex, abs | reps bw
Wall sit | quads | glutes, calves | time
Single-leg wall sit | quads | glutes | 1 time
Bodyweight split squat | quads, glutes | hams | 1 reps | Split squat
Bodyweight lunge | quads, glutes | hams | 1 reps | Forward lunge
Bodyweight reverse lunge | glutes, quads | hams | 1 reps | Reverse lunge
Bodyweight walking lunge | quads, glutes | hams, calves | reps | Walking lunge
Lateral lunge | inner, glutes | quads, outer | 1 reps | Side lunge
Curtsy lunge | glutes, outer | quads | 1 reps
Jumping lunge | quads, glutes | calves, hams, cardio | reps | Split jump
Step-down | quads, glutes | hams | 1 reps
Glute bridge | glutes | hams | reps
Glute bridge hold | glutes | hams | time
Single-leg glute bridge | glutes | hams | 1 reps
Glute bridge march | glutes | hams, abs | reps
Frog pump | glutes | outer | reps
Hamstring walkout | hams | glutes | reps | Glute bridge walkout
Nordic curl | hams | glutes, calves | reps bw | Nordic hamstring curl
Reverse Nordic curl | quads | hipflex, abs | reps bw | Reverse nordic
Donkey kick | glutes | hams | 1 reps
Fire hydrant | outer, glutes | | 1 reps
Quadruped hip extension | glutes | hams, lowback | 1 reps
Clamshell | outer, glutes | | 1 reps
Side-lying leg raise | outer | glutes | 1 reps | Side-lying hip abduction
Side-lying inner thigh raise | inner | | 1 reps | Side-lying hip adduction
Standing leg lift | hipflex | quads, abs | 1 reps | Standing knee raise
Single-leg bodyweight deadlift | hams, glutes | lowback, calves | 1 reps
Calf raise | calves | | reps | Bodyweight calf raise; Standing calf raise
Single-leg calf raise | calves | | 1 reps bw
Bent-knee calf raise | calves | | reps | Soleus raise
Donkey calf raise | calves | | reps
Tibialis raise | shins | | reps | Tib raise; Wall tibialis raise
Broad jump | glutes, quads | hams, calves | reps | Standing long jump
Tuck jump | quads, glutes | abs, calves, cardio | reps
Lateral bound | glutes, outer | quads, inner, calves | 1 reps | Skater jump
Pogo hop | calves | shins, cardio | reps | Pogo jumps
Single-leg hop | calves, quads | glutes | 1 reps
`,
  },
  {
    movement: 'core',
    list: `
Plank | abs | obliques, shoulders, glutes | time | Front plank; Forearm plank
High plank | abs | shoulders, obliques | time | Straight-arm plank
Side plank | obliques | abs, outer, shoulders | 1 time
Side plank hip dip | obliques | outer | 1 reps | Side plank dip
Side plank with leg raise | obliques, outer | abs | 1 time | Star side plank
Copenhagen plank | inner, obliques | abs | 1 time | Copenhagen side plank
Long-lever plank | abs | shoulders, lats | time | RKC plank
Plank jack | abs | shoulders, outer, cardio | reps
Plank up-down | abs, triceps | shoulders | reps | Plank to push-up
Plank with leg lift | abs, glutes | shoulders | reps
Plank rock | abs | shoulders | reps | Body saw plank
Bear plank | abs | shoulders, quads | time | Bear hold
Reverse plank | glutes, lowback | hams, shoulders, triceps | time
Dead bug | abs | hipflex, obliques | reps
Bird dog | lowback, abs | glutes, shoulders | 1 reps
Hollow hold | abs | hipflex | time | Hollow body hold
Hollow rock | abs | hipflex | reps
Arch hold | lowback, glutes | hams, upback | time | Superman hold
Superman | lowback, glutes | hams, upback | reps
Crunch | abs | | reps | Curl-up; Modified curl-up
Reverse crunch | abs | hipflex | reps
Bicycle crunch | obliques, abs | hipflex | reps
Oblique crunch | obliques | abs | 1 reps | Side crunch
Heel tap | obliques | abs | reps | Heel touches
Sit-up | abs | hipflex | reps
Butterfly sit-up | abs | hipflex | reps
V-up | abs, hipflex | | reps | V-sit up
Tuck-up | abs, hipflex | | reps
Russian twist | obliques | abs | reps
Lying leg raise | abs, hipflex | | reps | Leg raise
Flutter kick | abs, hipflex | | time
Scissor kick | abs, hipflex | inner | time
Toe touch crunch | abs | | reps
L-sit | abs, hipflex | triceps, quads | time | L-sit / single-leg L-sit
Boat hold | abs, hipflex | | time | Boat pose; V-sit hold
Dragon flag | abs | lats, hipflex | reps
Windscreen wiper | obliques, abs | | reps | Windshield wiper
Stomach vacuum | abs | | time
`,
  },
  {
    movement: 'other',
    list: `
Burpee | quads, chest | shoulders, abs, glutes, cardio | reps
Half burpee | quads, abs | shoulders, cardio | reps | Squat thrust; Sprawl
Mountain climber | abs, hipflex | shoulders, quads, cardio | reps
Cross-body mountain climber | obliques, abs | shoulders, cardio | reps
Bear crawl | shoulders, abs | quads, cardio | dist
Crab walk | triceps, glutes | shoulders, abs | dist
Inchworm | abs, hams | shoulders | reps | Walkout
Duck walk | quads, glutes | calves | dist
Bodyweight get-up | abs, glutes | shoulders, obliques | 1 reps
Star jump | cardio | calves, outer, shoulders | reps | Jumping jack
High knees | cardio, hipflex | calves, abs | time
Butt kicks | cardio, hams | calves | time
Shadow boxing | cardio, shoulders | abs, obliques | time
Skater step | cardio, outer | glutes, quads | time
Running on the spot | cardio | calves, quads | time
`,
  },

  /* ── Pull-up bar ── */
  {
    kit: 'pullup',
    movement: 'pull',
    list: `
Pull-up | lats | biceps, upback, forearms | reps bw | Weighted pull-up
Chin-up | lats, biceps | upback, forearms | reps bw | Weighted chin-up
Neutral-grip pull-up | lats | biceps, upback, forearms | reps bw | Hammer-grip pull-up
Wide-grip pull-up | lats | upback, biceps | reps bw
Close-grip pull-up | lats, biceps | upback, forearms | reps bw
Negative pull-up | lats | biceps, upback, forearms | reps bw | Eccentric pull-up
Chest-to-bar pull-up | lats, upback | biceps | reps bw
Archer pull-up | lats | biceps, upback | reps bw
Commando pull-up | lats, biceps | upback, forearms | reps bw
Typewriter pull-up | lats | biceps, upback | reps bw
L-sit pull-up | lats, abs | biceps, hipflex | reps bw
Towel pull-up | forearms, lats | biceps, upback | reps bw
One-arm pull-up | lats, biceps | upback, forearms | 1 reps bw
Kipping pull-up | lats | shoulders, abs, cardio | reps
Muscle-up | lats, chest | triceps, biceps, abs | reps bw | Bar muscle-up
Scapular pull-up | upback, traps | lats, forearms | reps | Scap pull-up
Dead hang | forearms | lats, shoulders | time
One-arm hang | forearms | lats, shoulders | 1 time
Active hang | lats, forearms | traps, upback | time
Flexed-arm hang | biceps, lats | forearms, upback | time | Chin-over-bar hold
Front lever | lats, abs | upback | time | Front lever hold
Tuck front lever | lats, abs | upback | time
Front lever row | lats, upback | abs, biceps | reps
Back lever | lats, shoulders | chest, biceps, lowback | time
Skin the cat | shoulders, lats | abs | reps
Bar inverted row | upback, lats | biceps, abs | reps bw
`,
  },
  {
    kit: 'pullup',
    movement: 'core',
    list: `
Hanging knee raise | abs, hipflex | forearms | reps
Hanging leg raise | abs, hipflex | forearms | reps
Hanging oblique raise | obliques | abs, hipflex, forearms | reps
Toes-to-bar | abs, hipflex | lats, forearms | reps
Hanging windscreen wiper | obliques, abs | lats, forearms | reps
Hanging L-sit | abs, hipflex | forearms, quads | time
Around-the-world leg raise | obliques, abs | hipflex, forearms | reps
`,
  },

  /* ── Dip bars ── */
  {
    kit: 'dipbars',
    movement: 'push',
    list: `
Dip | chest, triceps | shoulders | reps bw | Bodyweight dip; Parallel bar dip; Weighted dip
Triceps dip | triceps | chest, shoulders | reps bw | Upright dip
Chest dip | chest | triceps, shoulders | reps bw
Negative dip | chest, triceps | shoulders | reps bw
Dip support hold | triceps, shoulders | chest | time
Scapular dip | traps, chest | shoulders | reps | Straight-arm dip
Korean dip | shoulders, triceps | lats | reps bw
Parallel bar push-up | chest | triceps, shoulders | reps bw | Parallette push-up
`,
  },
  {
    kit: 'dipbars',
    movement: 'core',
    list: `
Captain's chair knee raise | abs, hipflex | | reps
Captain's chair leg raise | abs, hipflex | | reps
Parallel bar L-sit | abs, hipflex | triceps, quads | time
`,
  },
  {
    kit: 'dipbars',
    movement: 'pull',
    list: `
Dip bar inverted row | upback, lats | biceps | reps bw
`,
  },

  /* ── Rings or straps ── */
  {
    kit: 'rings',
    movement: 'push',
    list: `
Ring push-up | chest | triceps, shoulders, abs | reps bw | Suspension push-up; TRX push-up
Ring dip | chest, triceps | shoulders, abs | reps bw
Ring support hold | triceps, shoulders | chest, abs | time
Ring fly | chest | shoulders, abs | reps | Suspension fly; TRX fly
Ring triceps extension | triceps | abs | reps | Suspension triceps extension; TRX triceps extension
Archer ring push-up | chest | triceps, shoulders | reps bw
Bulgarian ring dip | triceps, chest | shoulders | reps bw
`,
  },
  {
    kit: 'rings',
    movement: 'pull',
    list: `
Ring row | upback, lats | biceps, shoulders | reps bw | Inverted row; Suspension row; TRX row; Australian pull-up
Feet-elevated ring row | upback, lats | biceps, abs | reps bw
Single-arm ring row | upback, lats | biceps, obliques | 1 reps
Ring pull-up | lats | biceps, upback, forearms | reps bw
Ring chin-up | lats, biceps | upback | reps bw
Ring muscle-up | lats, chest | triceps, biceps, abs | reps bw
Ring face pull | upback, shoulders | traps | reps | Suspension face pull; TRX face pull
Ring Y raise | shoulders, upback | traps | reps | Suspension Y raise; TRX Y raise
Ring reverse fly | shoulders, upback | traps | reps | Suspension reverse fly
Ring curl | biceps | forearms | reps | Suspension curl; TRX curl
Ring front lever | lats, abs | upback | time
`,
  },
  {
    kit: 'rings',
    movement: 'legs',
    list: `
Suspension squat | quads, glutes | hams | reps | TRX squat
Suspension pistol squat | quads, glutes | hams | 1 reps | TRX pistol squat
Suspension lunge | quads, glutes | hams | 1 reps | TRX lunge
Suspension hamstring curl | hams | glutes, abs | reps | TRX hamstring curl; Ring hamstring curl
Suspension hip bridge | glutes, hams | abs | reps
`,
  },
  {
    kit: 'rings',
    movement: 'core',
    list: `
Ring rollout | abs | lats, shoulders | reps | Suspension fallout; TRX fallout
Suspension knee tuck | abs, hipflex | shoulders | reps | TRX knee tuck
Suspension pike | abs, hipflex | shoulders | reps | TRX pike
Suspension plank | abs | shoulders, obliques | time | TRX plank
Suspension side plank | obliques | abs, outer | 1 time
Suspension body saw | abs | shoulders, lats | reps
Ring L-sit | abs, hipflex | triceps | time
`,
  },

  /* ── Bands ── */
  {
    kit: 'bands',
    movement: 'push',
    list: `
Band chest press | chest | triceps, shoulders | reps
Band fly | chest | shoulders | reps
Banded push-up | chest | triceps, shoulders | reps bw
Band overhead press | shoulders | triceps | reps | Band shoulder press
Band lateral raise | shoulders | traps | reps
Band front raise | shoulders | chest | reps
Band triceps pushdown | triceps | | reps
Band overhead triceps extension | triceps | | reps
Band-assisted dip | chest, triceps | shoulders | reps +dipbars
`,
  },
  {
    kit: 'bands',
    movement: 'pull',
    list: `
Band pull-apart | upback, shoulders | traps | reps
Band face pull | upback, shoulders | traps | reps
Band row | upback, lats | biceps, traps | reps | Seated band row
Band lat pulldown | lats | biceps, upback | reps
Band straight-arm pulldown | lats | triceps, abs | reps
Band-assisted pull-up | lats | biceps, upback, forearms | reps +pullup | Assisted pull-up
Band-assisted chin-up | lats, biceps | upback, forearms | reps +pullup
Band curl | biceps | forearms | reps
Band hammer curl | biceps, forearms | | reps
Band shrug | traps | | reps
Band upright row | traps, shoulders | biceps | reps
Band reverse fly | shoulders, upback | traps | reps
Band external rotation | shoulders | upback | 1 reps
Band internal rotation | shoulders | chest | 1 reps
Band finger extension | forearms | | reps
Band neck flexion | neck | | reps
`,
  },
  {
    kit: 'bands',
    movement: 'legs',
    list: `
Band squat | quads, glutes | hams | reps
Band deadlift | glutes, hams | lowback | reps
Band Romanian deadlift | hams, glutes | lowback | reps
Band good morning | hams, lowback | glutes | reps
Band lateral walk | outer, glutes | quads | reps | Monster walk; Crab walk with band
Band clamshell | outer, glutes | | 1 reps
Band glute bridge | glutes, outer | hams | reps
Band hip thrust | glutes | hams | reps +bench
Band kickback | glutes | hams | 1 reps
Band pull-through | glutes, hams | lowback | reps
Band standing hip abduction | outer | glutes | 1 reps
Band standing hip adduction | inner | | 1 reps
Band leg curl | hams | calves | 1 reps
Band leg extension | quads | | 1 reps | Banded terminal knee extension; TKE
Band-assisted Nordic curl | hams | glutes | reps
Band hip flexor march | hipflex | abs | reps
Band calf press | calves | | reps
Band ankle dorsiflexion | shins | | 1 reps
`,
  },
  {
    kit: 'bands',
    movement: 'core',
    list: `
Band Pallof press | obliques, abs | shoulders | 1 reps
Band woodchop | obliques | abs, shoulders | 1 reps
Band dead bug | abs | lats, hipflex | reps
Band crunch | abs | | reps
Band rotation | obliques | abs | 1 reps
`,
  },
  {
    kit: 'bands',
    movement: 'other',
    list: `
Band thruster | quads, shoulders | glutes, triceps, cardio | reps
Banded swing | glutes, hams | lowback | reps
`,
  },

  /* ── Cable machine ── */
  {
    kit: 'cable',
    movement: 'push',
    list: `
Cable fly | chest | shoulders | | Cable crossover; Cable chest fly
High-to-low cable fly | chest | shoulders
Low-to-high cable fly | chest | shoulders
Single-arm cable fly | chest | shoulders, abs | 1
Cable chest press | chest | triceps, shoulders
Single-arm cable press | chest | triceps, abs, obliques | 1
Cable shoulder press | shoulders | triceps
Cable lateral raise | shoulders | traps | 1
Behind-the-back cable lateral raise | shoulders | traps | 1
Cable front raise | shoulders | chest
Cable Y raise | shoulders, traps | upback
Triceps pushdown | triceps | | | Cable pushdown; Bar pushdown; Cable triceps pushdown
Rope pushdown | triceps | | | Triceps rope pushdown
Single-arm cable pushdown | triceps | | 1
Reverse-grip pushdown | triceps | forearms
Cable overhead triceps extension | triceps | | | Overhead rope extension
Cross-body cable triceps extension | triceps | | 1
Cable triceps kickback | triceps | | 1
`,
  },
  {
    kit: 'cable',
    movement: 'pull',
    list: `
Lat pulldown | lats | biceps, upback | | Wide-grip lat pulldown; Cable pulldown
Close-grip lat pulldown | lats, biceps | upback | | V-bar pulldown
Neutral-grip lat pulldown | lats | biceps, upback
Underhand lat pulldown | lats, biceps | upback | | Reverse-grip pulldown
Single-arm lat pulldown | lats | biceps, upback | 1
Kneeling lat pulldown | lats | biceps, upback, abs
Straight-arm pulldown | lats | triceps, abs | | Cable pullover; Straight-arm cable pulldown
Seated cable row | upback, lats | biceps, traps | | Cable row; Close-grip cable row
Wide-grip cable row | upback | shoulders, traps, biceps
Single-arm cable row | lats, upback | biceps, obliques | 1
Standing cable row | upback, lats | biceps, abs
High cable row | upback | shoulders, lats, biceps
Face pull | shoulders, upback | traps | | Cable face pull; Rope face pull
Cable reverse fly | shoulders, upback | traps | | Cable rear delt fly
Cable shrug | traps
Cable upright row | traps, shoulders | biceps
Cable curl | biceps | forearms
Rope hammer curl | biceps, forearms | | | Cable hammer curl
Bayesian curl | biceps | forearms | 1 | Behind-the-back cable curl
Single-arm cable curl | biceps | forearms | 1
High cable curl | biceps | | | Overhead cable curl
Cable preacher curl | biceps | forearms | +bench
Cable reverse curl | forearms, biceps
Cable wrist curl | forearms
Cable external rotation | shoulders | upback | 1
Cable internal rotation | shoulders | chest | 1
`,
  },
  {
    kit: 'cable',
    movement: 'legs',
    list: `
Cable pull-through | glutes, hams | lowback
Cable squat | quads, glutes | abs, upback
Cable Romanian deadlift | hams, glutes | lowback
Single-leg cable deadlift | hams, glutes | abs, lowback | 1
Cable kickback | glutes | hams | 1 | Cable glute kickback
Cable hip abduction | outer | glutes | 1
Cable hip adduction | inner | | 1
Cable hip flexion | hipflex | abs | 1 | Cable knee raise
Cable leg curl | hams | calves | 1
Cable lunge | quads, glutes | hams | 1
Cable step-up | quads, glutes | hams | 1 +box
`,
  },
  {
    kit: 'cable',
    movement: 'core',
    list: `
Cable crunch | abs | obliques | | Kneeling cable crunch
Standing cable crunch | abs | obliques
Cable woodchop | obliques | abs, shoulders | 1 | High-to-low woodchop
Low-to-high cable woodchop | obliques | abs, shoulders | 1 | Reverse woodchop
Pallof press | obliques, abs | shoulders | 1 | Cable Pallof press
Cable side bend | obliques | | 1
Cable rotation | obliques | abs | 1
Cable lift | obliques, abs | shoulders | 1
`,
  },

  /* ── Weight machines ── */
  {
    kit: 'machine',
    movement: 'push',
    list: `
Machine chest press | chest | triceps, shoulders | | Chest press; Seated chest press
Incline machine press | chest | shoulders, triceps
Decline machine press | chest | triceps, shoulders
Pec deck | chest | shoulders | | Machine fly; Machine chest fly
Smith machine bench press | chest | triceps, shoulders | +bench | Chest press (Smith machine)
Smith machine incline press | chest | shoulders, triceps | +bench
Smith machine close-grip press | triceps, chest | shoulders | +bench
Smith machine shoulder press | shoulders | triceps | +bench
Machine shoulder press | shoulders | triceps
Viking press | shoulders | triceps, quads
Machine lateral raise | shoulders | traps
Assisted dip machine | chest, triceps | shoulders | | Machine-assisted dip
Seated dip machine | triceps, chest | shoulders
Machine triceps extension | triceps
`,
  },
  {
    kit: 'machine',
    movement: 'pull',
    list: `
Machine row | upback, lats | biceps, traps | | Seated machine row
Machine high row | lats, upback | biceps
Chest-supported T-bar row | upback, lats | biceps, traps | | T-bar row machine
Machine pulldown | lats | biceps, upback | | Plate-loaded pulldown
Machine pullover | lats | chest, triceps
Assisted pull-up machine | lats | biceps, upback | | Machine-assisted pull-up
Reverse pec deck | shoulders, upback | traps | | Machine reverse fly; Rear delt machine
Smith machine row | upback, lats | biceps, traps
Smith machine shrug | traps | forearms
Machine shrug | traps | forearms
Smith machine upright row | traps, shoulders | biceps
Machine curl | biceps | forearms | | Machine biceps curl
Machine preacher curl | biceps | forearms
Neck machine | neck | traps
`,
  },
  {
    kit: 'machine',
    movement: 'legs',
    list: `
Leg press | quads, glutes | hams, inner
Single-leg press | quads, glutes | hams | 1 | Single-leg leg press
Narrow-stance leg press | quads | glutes
High-foot leg press | glutes, hams | quads
Hack squat | quads | glutes | | Machine hack squat; Hack squat machine
Reverse hack squat | glutes, quads | hams
Pendulum squat | quads | glutes
Belt squat | quads, glutes | inner, hams | | Belt squat machine
Smith machine squat | quads, glutes | hams
Smith machine split squat | quads, glutes | hams | 1
Smith machine Bulgarian split squat | quads, glutes | hams | 1 +bench
Smith machine reverse lunge | glutes, quads | hams | 1
Smith machine Romanian deadlift | hams, glutes | lowback
Smith machine hip thrust | glutes | hams | +bench
Leg extension | quads | | | Machine leg extension
Single-leg extension | quads | | 1
Seated leg curl | hams | calves | | Leg curl
Lying leg curl | hams | calves
Standing leg curl | hams | calves | 1
Hip thrust machine | glutes | hams | | Machine hip thrust; Glute drive
Glute kickback machine | glutes | hams | 1 | Machine glute kickback
Hip abduction machine | outer | glutes | | Abductor machine
Hip adduction machine | inner | | | Adductor machine
Multi-hip machine | glutes, outer | inner, hipflex | 1
Standing calf raise machine | calves | | | Machine calf raise
Seated calf raise machine | calves | | | Seated calf raise
Leg press calf raise | calves | | | Calf press
Smith machine calf raise | calves | | | Calf raise (Smith machine)
Tibialis machine | shins
Glute-ham raise | hams, glutes | lowback, calves | reps bw | GHD raise; GHR
Reverse hyperextension | glutes, lowback | hams | | Reverse hyper
`,
  },
  {
    kit: 'machine',
    movement: 'core',
    list: `
Back extension | lowback | glutes, hams | reps bw | Hyperextension; 45-degree back extension
Single-leg back extension | lowback, glutes | hams | 1 reps
Machine back extension | lowback | glutes
Machine crunch | abs | obliques | | Ab crunch machine
Rotary torso machine | obliques | abs | 1 | Torso rotation machine
Decline sit-up | abs | hipflex | reps bw
Side bend on back extension bench | obliques | lowback | 1 reps
GHD sit-up | abs, hipflex | quads | reps
`,
  },

  /* ── Bench only ── */
  {
    kit: 'bench',
    movement: 'push',
    list: `
Bench dip | triceps | chest, shoulders | reps bw
Bench push-up | chest | triceps, shoulders | reps bw
`,
  },
  {
    kit: 'bench',
    movement: 'legs',
    list: `
Bodyweight Bulgarian split squat | quads, glutes | hams | 1 reps
Bodyweight hip thrust | glutes | hams | reps
Single-leg hip thrust | glutes | hams | 1 reps
Hamstring bridge | hams | glutes | reps | Feet-elevated glute bridge
Bench step-up | quads, glutes | hams | 1 reps
`,
  },
  {
    kit: 'bench',
    movement: 'core',
    list: `
Bench leg raise | abs, hipflex | | reps
Bench knee tuck | abs, hipflex | | reps | Seated knee tuck
Reverse hyperextension on a bench | glutes, lowback | hams | reps
`,
  },

  /* ── Box or step ── */
  {
    kit: 'box',
    movement: 'legs',
    list: `
Box jump | quads, glutes | calves, hams | reps
Lateral box jump | quads, outer | glutes, inner, calves | reps
Depth jump | quads, calves | glutes | reps
Step-up | quads, glutes | hams, calves | 1 reps | Bodyweight step-up
Lateral step-up | quads, outer | glutes | 1 reps
Box step-down | quads, glutes | hams | 1 reps | Heel tap step-down
Bodyweight box squat | glutes, quads | hams | reps | Sit to stand
Deficit calf raise | calves | | reps bw | Calf raise on a step
`,
  },
  {
    kit: 'box',
    movement: 'other',
    list: `
Box burpee | quads, chest | shoulders, glutes, cardio | reps | Burpee box jump
Box step-over | quads, glutes | calves, cardio | reps
`,
  },

  /* ── Smaller kit ── */
  {
    kit: 'abwheel',
    movement: 'core',
    list: `
Ab wheel rollout | abs | lats, shoulders | reps | Kneeling ab wheel rollout; Ab rollout
Standing ab wheel rollout | abs | lats, shoulders | reps
Oblique ab wheel rollout | obliques, abs | lats | reps
`,
  },
  {
    kit: 'swissball',
    movement: 'core',
    list: `
Swiss ball crunch | abs | obliques | reps | Stability ball crunch
Swiss ball rollout | abs | shoulders, lats | reps | Stability ball rollout
Swiss ball plank | abs | shoulders, obliques | time
Swiss ball circle plank | abs, obliques | shoulders | reps | Stir the pot
Swiss ball knee tuck | abs, hipflex | shoulders | reps | Jackknife
Swiss ball pike | abs, hipflex | shoulders | reps
Swiss ball dead bug | abs | hipflex | reps
Swiss ball back extension | lowback | glutes | reps
Swiss ball pass | abs, hipflex | inner | reps
`,
  },
  {
    kit: 'swissball',
    movement: 'legs',
    list: `
Swiss ball hamstring curl | hams | glutes | reps | Stability ball hamstring curl
Single-leg Swiss ball hamstring curl | hams | glutes | 1 reps
Swiss ball wall squat | quads, glutes | | reps
Swiss ball hip thrust | glutes | hams | reps
Swiss ball adductor squeeze | inner | | time
`,
  },
  {
    kit: 'swissball',
    movement: 'push',
    list: `
Swiss ball push-up | chest | triceps, abs | reps bw
`,
  },
  {
    kit: 'medball',
    movement: 'other',
    list: `
Medicine ball slam | lats, abs | shoulders, glutes, cardio | reps | Ball slam; Slam ball
Wall ball | quads, shoulders | glutes, triceps, cardio | reps
Medicine ball clean | glutes, quads | hams, traps, cardio | reps
Medicine ball overhead throw | glutes, shoulders | hams, lowback | reps | Backward overhead throw
Medicine ball carry | abs, biceps | upback | dist
`,
  },
  {
    kit: 'medball',
    movement: 'push',
    list: `
Medicine ball chest pass | chest | triceps, shoulders | reps
Medicine ball push-up | chest, triceps | shoulders, abs | reps bw
`,
  },
  {
    kit: 'medball',
    movement: 'core',
    list: `
Medicine ball rotational throw | obliques | abs, glutes | 1 reps | Rotational slam
Medicine ball Russian twist | obliques | abs | reps
Medicine ball sit-up throw | abs | shoulders, hipflex | reps
Medicine ball V-up | abs, hipflex | | reps
Medicine ball woodchop | obliques | abs, shoulders | 1 reps
`,
  },
  {
    kit: 'medball',
    movement: 'legs',
    list: `
Medicine ball squat | quads, glutes | abs | reps
Medicine ball lunge with twist | quads, glutes | obliques | reps
`,
  },
  {
    kit: 'sandbag',
    movement: 'legs',
    list: `
Sandbag squat | quads, glutes | abs, upback | | Sandbag bear-hug squat
Sandbag Zercher squat | quads, glutes | abs, biceps
Sandbag deadlift | glutes, hams | lowback, forearms
Sandbag Romanian deadlift | hams, glutes | lowback
Sandbag lunge | quads, glutes | abs, hams | 1
Sandbag good morning | hams, lowback | glutes
Sandbag hip thrust | glutes | hams | +bench
`,
  },
  {
    kit: 'sandbag',
    movement: 'pull',
    list: `
Sandbag row | upback, lats | biceps, lowback
Sandbag shrug | traps | forearms
Sandbag high pull | traps, upback | glutes, shoulders
`,
  },
  {
    kit: 'sandbag',
    movement: 'push',
    list: `
Sandbag overhead press | shoulders | triceps, abs
Sandbag floor press | chest | triceps, shoulders
`,
  },
  {
    kit: 'sandbag',
    movement: 'other',
    list: `
Sandbag clean | glutes, hams | traps, biceps, upback
Sandbag clean and press | glutes, shoulders | hams, triceps, traps, cardio
Sandbag over shoulder | glutes, upback | hams, lowback, biceps, cardio | | Sandbag shouldering
Sandbag bear-hug carry | abs, upback | biceps, glutes, quads | dist
Sandbag shoulder carry | abs, obliques | traps, glutes | 1 dist
Sandbag thruster | quads, shoulders | glutes, triceps, cardio
Sandbag get-up | abs, glutes | obliques, quads | 1
Sandbag drag plank | abs, obliques | lats, shoulders | reps
`,
  },
  {
    kit: 'sled',
    movement: 'other',
    list: `
Sled push | quads, glutes | calves, abs, cardio | dist | Prowler push
Sled sprint | quads, glutes | calves, hams, cardio | dist
Forward sled drag | glutes, hams | calves, cardio | dist
Backward sled drag | quads | calves, shins, cardio | dist | Reverse sled drag
Lateral sled drag | outer, inner | glutes, quads | 1 dist
`,
  },
  {
    kit: 'sled',
    movement: 'pull',
    list: `
Sled row | upback, lats | biceps, glutes | dist
Sled rope pull | lats, forearms | biceps, upback, cardio | dist | Hand-over-hand sled pull
Sled face pull | upback, shoulders | traps | dist
`,
  },
  {
    kit: 'sled',
    movement: 'push',
    list: `
Sled chest press | chest | triceps, glutes | dist
`,
  },
  {
    kit: 'battleropes',
    movement: 'other',
    list: `
Battle rope alternating waves | shoulders, cardio | forearms, abs | time | Battle ropes
Battle rope double waves | shoulders, cardio | forearms, lats, abs | time
Battle rope slams | shoulders, lats | abs, glutes, cardio | time
Battle rope outside circles | shoulders, cardio | upback, forearms | time
Battle rope side-to-side | obliques, shoulders | abs, cardio | time
Battle rope jumping jacks | cardio, shoulders | calves, outer | time
`,
  },
  {
    kit: 'sliders',
    movement: 'legs',
    list: `
Slider hamstring curl | hams | glutes | reps | Sliding leg curl
Slider reverse lunge | glutes, quads | hams | 1 reps
Slider lateral lunge | inner, glutes | quads | 1 reps
`,
  },
  {
    kit: 'sliders',
    movement: 'core',
    list: `
Slider body saw | abs | shoulders, lats | reps
Slider pike | abs, hipflex | shoulders | reps
Slider knee tuck | abs, hipflex | shoulders | reps
Slider mountain climber | abs, hipflex | shoulders, cardio | reps
`,
  },
  {
    kit: 'sliders',
    movement: 'push',
    list: `
Slider push-up reach | chest | triceps, shoulders, abs | reps
Slider fly | chest | shoulders, abs | reps
`,
  },

  /* ── Clubs and maces ── */
  {
    kit: 'clubs',
    movement: 'other',
    list: `
Two-handed club front swing | glutes, shoulders | hams, forearms, lats | | Two-handed club front swings; Club front swing
Club side swing | shoulders, obliques | forearms | 1
Club mill | shoulders, upback | forearms, lats, obliques | 1
Reverse club mill | shoulders, upback | forearms, lats, obliques | 1
Club inside circle | shoulders | forearms, upback | 1
Club outside circle | shoulders | forearms, upback | 1
Double club swing | shoulders, glutes | forearms, hams
Club gamma cast | shoulders, triceps | forearms, abs | 1 | Gamma cast
Mace 360 | shoulders, upback | forearms, abs, lats | | Steel mace 360
Mace 10-to-2 | shoulders, upback | forearms, abs
Mace grave digger | obliques, upback | glutes, forearms, quads | 1
Mace uppercut | obliques, shoulders | glutes, abs | 1
`,
  },
  {
    kit: 'clubs',
    movement: 'push',
    list: `
Shield cast | shoulders, triceps | forearms, upback, lats | 1 | Shield casts; Club shield cast
Two-handed shield cast | shoulders, triceps | forearms, upback, lats
Club pullover | lats, triceps | shoulders, forearms
Club order and press | shoulders | triceps, forearms | 1
Mace ballistic curl to press | shoulders, biceps | triceps | 1
`,
  },
  {
    kit: 'clubs',
    movement: 'legs',
    list: `
Club squat and press | quads, shoulders | glutes, triceps
Mace offset lunge | quads, glutes | obliques, abs | 1
Mace squat | quads, glutes | abs, obliques
`,
  },
  {
    kit: 'clubs',
    movement: 'core',
    list: `
Club torch press-out | abs, shoulders | forearms | 1
Mace barbarian squat | quads, abs | shoulders, glutes
`,
  },
  {
    kit: 'clubs',
    movement: 'pull',
    list: `
Mace row | lats, upback | biceps, obliques | 1
Club wrist lever | forearms | | 1
`,
  },

  /* ── Cardio machines ── */
  {
    kit: 'rower',
    movement: 'other',
    list: `
Rowing machine | cardio | upback, lats, quads, glutes, hams | dist | Rower; Indoor row; Row erg
Rowing sprint | cardio, quads | upback, lats, glutes | time | Rowing intervals
`,
  },
  {
    kit: 'bike',
    movement: 'other',
    list: `
Exercise bike | cardio, quads | glutes, calves | time | Stationary bike; Indoor cycling
Air bike | cardio, quads | shoulders, glutes, chest | time | Fan bike; Assault bike
Bike sprint | cardio, quads | glutes, hams, calves | time | Bike intervals
Cycling | cardio, quads | glutes, hams, calves | dist | Bike ride; Road cycling; Mountain biking
`,
  },
  {
    kit: 'treadmill',
    movement: 'other',
    list: `
Treadmill run | cardio | quads, hams, calves, glutes | dist
Treadmill walk | cardio | calves, glutes | dist
Incline treadmill walk | cardio, glutes | calves, hams | time
Treadmill sprint | cardio, hams | quads, glutes, calves | time | Treadmill intervals
`,
  },
  {
    kit: 'skierg',
    movement: 'other',
    list: `
Ski machine | cardio, lats | abs, triceps, shoulders | dist | Ski erg; SkiErg
Ski machine sprint | cardio, lats | abs, triceps | time
`,
  },
  {
    kit: 'elliptical',
    movement: 'other',
    list: `
Cross-trainer | cardio | quads, glutes, shoulders | time | Elliptical; Elliptical trainer
`,
  },
  {
    kit: 'stairs',
    movement: 'other',
    list: `
Stair machine | cardio, glutes | quads, calves | time | Stair climber; Stepper; Stairmaster
`,
  },
  {
    kit: 'rope',
    movement: 'other',
    list: `
Skipping | cardio, calves | shoulders, forearms | time | Skipping rope; Jump rope
Double-under | cardio, calves | shoulders, forearms | reps | Double unders
High-knee skipping | cardio, calves | hipflex, forearms | time
Single-leg skipping | cardio, calves | shins | 1 time
`,
  },
  {
    kit: 'pool',
    movement: 'other',
    list: `
Swimming | cardio | lats, shoulders, upback | dist | Swim; Front crawl; Freestyle swim
Breaststroke | cardio, chest | inner, lats, shoulders | dist
Backstroke | cardio, lats | upback, shoulders, glutes | dist
Butterfly | cardio, lats | shoulders, chest, abs, lowback | dist | Butterfly stroke
Pool kick set | cardio, hipflex | quads, glutes, abs | dist | Kickboard kick
Water running | cardio | quads, hams, calves | time | Aqua jogging
`,
  },
  {
    movement: 'other',
    list: `
Running | cardio | quads, hams, calves, glutes | dist | Run; Jog; Jogging; Easy run; Trail run
Sprint | cardio, hams | glutes, quads, calves | dist | Sprints; Sprint intervals
Hill sprint | cardio, glutes | hams, quads, calves | reps | Hill sprints
Shuttle run | cardio | quads, glutes, calves | reps
Stair run | cardio, glutes | quads, calves | reps | Stair climb
Walking | cardio | calves, glutes | dist | Walk
Hiking | cardio, glutes | quads, calves | dist | Hike
Rucking | cardio, traps | glutes, calves, abs | dist | Ruck; Weighted walk
Nordic walking | cardio | shoulders, lats, calves, glutes | dist
`,
  },

  /* ── Stretching and mobility ── */
  {
    movement: 'mobility',
    list: `
Upper trap stretch | traps, neck | | 1 time | Neck side stretch
Levator scapulae stretch | neck, traps | upback | 1 time
Chin tuck | neck | upback | reps
Neck rotation | neck | traps | reps | Neck rotations
Neck half circle | neck | traps | reps | Neck circles
Isometric neck hold | neck | | time
Shoulder circle | shoulders | traps | reps | Shoulder rolls; Arm circles
Cross-body shoulder stretch | shoulders | upback | 1 time
Overhead triceps stretch | triceps | lats, shoulders | 1 time
Sleeper stretch | shoulders | | 1 time
Doorway chest stretch | chest | shoulders, biceps | time | Pec stretch; Doorway stretch
Wall biceps stretch | biceps | chest, forearms | 1 time
Wrist flexor stretch | forearms | | time
Wrist extensor stretch | forearms | | time
Wrist circle | forearms | | reps | Wrist circles
Wall slide | shoulders, upback | traps | reps | Wall slides
Wall angel | shoulders, upback | traps | reps | Wall angels
Prayer stretch | lats | shoulders, triceps | time | Prayer/child's-pose lat stretch; Lat stretch; Bench lat stretch
Child's pose | lats, lowback | shoulders, glutes | time
Thread the needle | upback | shoulders, obliques | 1 reps
Open book | upback, chest | obliques, shoulders | 1 reps | Open books
Quadruped thoracic rotation | upback | obliques, shoulders | 1 reps | Thoracic rotation
Cat-cow | lowback, upback | abs | reps | Cat cow
Cobra stretch | abs | lowback, chest | time | Cobra; Press-up back extension; Upward dog
Sphinx stretch | abs, lowback | | time
Seated spinal twist | obliques, lowback | glutes | 1 time
Lying spinal twist | lowback, obliques | chest, glutes | 1 time | Supine twist
Knees-to-chest stretch | lowback | glutes | time | Knee to chest stretch
Standing side bend stretch | obliques, lats | | 1 time
Jefferson curl | lowback, hams | upback | reps
Downward dog | hams, calves | shoulders, lats | time
Standing forward fold | hams, lowback | calves | time | Toe touch stretch
Seated forward fold | hams, lowback | calves | time
Standing hamstring stretch | hams | calves | 1 time | Hamstring stretch
Lying hamstring stretch | hams | calves | 1 time
Split squat to hamstring shift | hams, hipflex | quads, glutes | 1 reps | Split squat → hamstring shift
Leg swing | hams, hipflex | glutes | 1 reps | Leg swings; Front-to-back leg swing
Lateral leg swing | inner, outer | | 1 reps
Kneeling hip flexor stretch | hipflex | quads | 1 time | Hip flexor stretch; Half-kneeling hip flexor stretch
Couch stretch | quads, hipflex | | 1 time
Standing quad stretch | quads | hipflex | 1 time | Quad stretch
World's greatest stretch | hipflex, hams | upback, glutes, inner | 1 reps | Spiderman lunge with rotation
Lizard stretch | hipflex, inner | hams, glutes | 1 time | Lizard pose
Pigeon stretch | glutes, outer | hipflex | 1 time | Pigeon pose
Figure-four stretch | glutes, outer | | 1 time | Piriformis stretch; Lying glute stretch
90/90 hip stretch | glutes, outer | inner | 1 time | 90/90 stretch
90/90 hip switch | outer, glutes | inner, obliques | reps | 90/90 rotations; Elevated 90/90 rotations
Hip circle | outer, hipflex | glutes, inner | 1 reps | Hip circles; Hip CARs
90/90 wall hip lift with breathing | hams, abs | lowback | reps | 90/90 wall hip lift + breathing
Butterfly stretch | inner | | time | Seated groin stretch
Frog stretch | inner | hipflex | time
Rock-back stretch | inner, glutes | lowback | reps | Adductor rock-back
Quadruped rocking | glutes, lowback | shoulders, neck | reps | Original Strength rocking + neck; Rocking
Deep squat hold | inner, glutes | calves, lowback | time | Asian squat; Malasana; Deep squat stretch
Squat to stand | hams, inner | calves, lowback | reps
Pancake stretch | inner, hams | | time
Side splits | inner | hams | time
Front splits | hams, hipflex | | 1 time
Standing calf stretch | calves | | 1 time | Calf stretch; Wall calf stretch
Bent-knee calf stretch | calves | | 1 time | Soleus stretch
Ankle rock | calves, shins | | 1 reps | Knee-to-wall; Ankle dorsiflexion rock/stand; Ankle mobility rock
Ankle circle | calves, shins | | 1 reps | Ankle circles
Kneeling shin stretch | shins | quads | time
Toe stretch | calves | shins | time | Toe sit / toe stretch; Toe sit
Diaphragmatic breathing | abs | | time | Belly breathing; Breathing
`,
  },
  {
    kit: 'pullup',
    movement: 'mobility',
    list: `
Passive hang | lats, shoulders | forearms, lowback | time
`,
  },
  {
    kit: 'bands',
    movement: 'mobility',
    list: `
Band shoulder dislocate | shoulders, chest | upback | reps | Band pass-through; Shoulder dislocates
Band lat stretch | lats | shoulders | 1 time
Band hamstring stretch | hams | calves | 1 time
Banded ankle mobility | calves, shins | | 1 reps
Band hip distraction | hipflex, glutes | | 1 time
`,
  },
  {
    kit: 'kettlebell',
    movement: 'mobility',
    list: `
Kettlebell prying goblet squat | inner, glutes | lowback | reps | Prying squat
Kettlebell arm bar | shoulders, chest | upback, abs | 1 time | Arm bar
`,
  },
  {
    kit: 'roller',
    movement: 'mobility',
    list: `
Foam roll upper back | upback | lats | time | Foam roller thoracic extension
Foam roll lats | lats | | 1 time
Foam roll glutes | glutes | outer | 1 time
Foam roll quads | quads | hipflex | time
Foam roll hamstrings | hams | | time
Foam roll calves | calves | | time
Foam roll inner thighs | inner | | 1 time
Foam roll outer thigh | outer | quads | 1 time | Foam roll IT band
Foam roller chest opener | chest | shoulders | time
`,
  },
];
