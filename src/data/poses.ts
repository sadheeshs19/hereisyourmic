import outlines from './outlines.json';

export type Category = 'selfie' | 'full' | 'sitting' | 'mirror';
export type Vibe = 'soft' | 'bold' | 'playful' | 'polished';
export type Focus = 'hands' | 'face' | 'legs';

export type Outline = { line: string; guide: string; fill: string; prop: string; box: number[] };
export type Pose = {
  id: string;
  no: number;
  name: string;
  cat: Category;
  free: boolean;
  vibes: Vibe[];
  focus: Focus;
  steps: string[];
  camera: string;
};

export const CATEGORIES: { id: Category; name: string }[] = [
  { id: 'selfie', name: 'Selfie' },
  { id: 'full', name: 'Full body' },
  { id: 'sitting', name: 'Sitting' },
  { id: 'mirror', name: 'Mirror' },
];

type Row = [id: string, name: string, free: 0 | 1, vibes: Vibe[], focus: Focus, steps: string[], camera: string];

// steps are said from the person's point of view and never use left/right, because the outline can be flipped.
const ROWS: Record<Category, Row[]> = {
  selfie: [
    ['s-soft-tilt', 'Soft tilt', 1, ['soft'], 'face', ['Tip your head toward one shoulder.', 'Drop both shoulders and breathe out.', 'Look just above the lens.'], 'Hold the phone at eye height.'],
    ['s-over-shoulder', 'Over the shoulder', 1, ['polished', 'bold'], 'face', ['Turn your body away from the phone.', 'Bring your chin back over your shoulder.', 'Keep a little space between chin and shoulder.'], 'Hold the phone slightly to the side.'],
    ['s-chin-rest', 'Chin on hand', 1, ['soft', 'polished'], 'hands', ['Rest your chin lightly on your fingers.', 'Let the hand touch, without pushing your face up.', 'Keep your wrist long.'], 'Prop the phone up and use the 3 second timer.'],
    ['s-high-angle', 'High angle', 0, ['playful'], 'face', ['Reach the phone up and out.', 'Lift your eyes, not your whole head.', 'Relax the shoulder of the raised arm.'], 'Hold the phone a hand above your hairline.'],
    ['s-hand-hair', 'Hand in hair', 0, ['bold', 'playful'], 'hands', ['Slide your fingers into your hair at the crown.', 'Point the elbow out to the side.', 'Tip your head into the hand.'], 'Leave room at the side for your elbow.'],
    ['s-cheek-touch', 'Fingertips to cheek', 0, ['soft'], 'hands', ['Bring your fingertips to your cheekbone.', 'Keep the fingers loose and slightly apart.', 'Show the side of the hand, not the palm.'], 'Prop the phone up and use the timer.'],
    ['s-profile', 'Side profile', 0, ['polished'], 'face', ['Turn until the phone sees one ear.', 'Lengthen the back of your neck.', 'Pick a spot on the wall and look at it.'], 'Keep the phone level with your nose.'],
    ['s-two-hands', 'Framed by hands', 0, ['playful', 'soft'], 'hands', ['Bring both hands to the sides of your jaw.', 'Tuck your elbows in.', 'Soften your fingers.'], 'Prop the phone up and use the timer.'],
    ['s-lean-in', 'Lean in', 0, ['playful', 'bold'], 'face', ['Lean from the waist toward one side.', 'Let the head follow last.', 'Keep your eyes on the lens.'], 'Tilt your body and keep the phone straight.'],
    ['s-chin-up', 'Chin up', 0, ['bold'], 'face', ['Lift your chin a little.', 'Look down the lens under relaxed eyelids.', 'Roll your shoulders back.'], 'Hold the phone just below your chin.'],
  ],
  full: [
    ['f-weight-shift', 'Weight on one leg', 1, ['polished', 'soft'], 'legs', ['Put your weight on one leg.', 'Let the other knee soften and turn out.', 'Rest one hand on your hip.'], 'Set the phone at waist height.'],
    ['f-crossed-ankle', 'Crossed ankles', 1, ['polished'], 'legs', ['Cross one ankle in front of the other.', 'Put both hands on your waist, elbows out.', 'Grow tall through the top of your head.'], 'Leave a little floor under your feet.'],
    ['f-walking', 'Walking', 1, ['playful', 'bold'], 'legs', ['Take a slow, long step.', 'Let your arms swing on their own.', 'Look where you are going.'], 'Start the timer, then walk through the outline.'],
    ['f-hand-hair', 'Hand to hair', 0, ['soft', 'playful'], 'hands', ['Bring one hand to the top of your head.', 'Let the other arm hang.', 'Push one hip out gently.'], 'Leave space above your raised elbow.'],
    ['f-knee-pop', 'Bent knee', 0, ['playful'], 'legs', ['Stand on one leg and bend the other knee in.', 'Rest on the toes of the bent leg.', 'Keep one hand on your hip.'], 'Set the phone at hip height.'],
    ['f-over-shoulder', 'Look back', 0, ['bold', 'polished'], 'face', ['Turn your back three quarters to the phone.', 'Look back over your shoulder.', 'Let both arms fall.'], 'Good for the back of an outfit.'],
    ['f-wall-lean', 'Wall lean', 0, ['bold'], 'legs', ['Lean your shoulders on a wall.', 'Bend one knee and cross it over.', 'Walk your feet away from the wall.'], 'Line the wall up with the straight line.'],
    ['f-arms-up', 'Arms overhead', 0, ['playful', 'bold'], 'hands', ['Lift both arms and round them overhead.', 'Keep your fingertips soft.', 'Put your weight on one leg.'], 'Step back so your hands stay in frame.'],
    ['f-wide-stance', 'Wide stance', 0, ['bold'], 'legs', ['Step your feet wide.', 'Put both hands on your waist.', 'Square your shoulders to the phone.'], 'Set the phone at knee height, pointing straight.'],
    ['f-coat-hold', 'Hold your collar', 0, ['polished', 'soft'], 'hands', ['Hold your collar, scarf or lapels with both hands.', 'Keep your elbows close.', 'Drop your shoulders.'], 'Good for coats, blazers and scarves.'],
    ['f-look-down', 'Glance down', 0, ['soft'], 'face', ['Look at the floor a step ahead of you.', 'Bring one hand across your waist.', 'Let one knee bend.'], 'Set the phone at chest height.'],
    ['f-twirl', 'Twirl', 0, ['playful'], 'legs', ['Balance on one leg, foot to calf.', 'Open your arms.', 'Turn slowly as the timer ends.'], 'Good for skirts and dresses. Clear the floor first.'],
  ],
  sitting: [
    ['t-stool-cross', 'Crossed on a stool', 1, ['polished'], 'legs', ['Sit on the front edge of the seat.', 'Cross one leg over and point both feet the same way.', 'Rest your hands on your thigh.'], 'Set the phone at seat height.'],
    ['t-cross-legged', 'Cross-legged', 1, ['soft', 'playful'], 'legs', ['Sit on the floor and fold your legs.', 'Rest your hands on your knees.', 'Sit up tall, then relax a little.'], 'Put the phone low, near the floor.'],
    ['t-cafe-table', 'At the table', 1, ['soft', 'polished'], 'hands', ['Lean your forearms on the table.', 'Rest your chin on one hand.', 'Lean in from the hips.'], 'Prop the phone across the table.'],
    ['t-floor-side', 'Side sit', 0, ['soft'], 'legs', ['Sit on one hip and stretch your legs to the side.', 'Lean on one straight arm.', 'Rest the other hand on your knee.'], 'Put the phone on the floor.'],
    ['t-knees-up', 'Knees up', 0, ['soft', 'playful'], 'legs', ['Sit side on and bring your knees up.', 'Rest one arm along your knee.', 'Turn your face to the phone.'], 'Put the phone low and side on.'],
    ['t-lean-back', 'Lean back', 0, ['bold', 'playful'], 'legs', ['Lean back on both hands.', 'Stretch one leg and bend the other.', 'Open your chest.'], 'Good for beach, grass or bed.'],
    ['t-chair-lean', 'Thinking', 0, ['bold'], 'hands', ['Sit with your feet wide and flat.', 'Bring one hand to your chin.', 'Rest the other on your thigh.'], 'Set the phone at chest height.'],
    ['t-steps', 'On the steps', 0, ['playful', 'polished'], 'legs', ['Sit on a step with your feet lower down.', 'Turn one knee out.', 'Let your hands meet between your knees.'], 'Stand the phone a few steps down.'],
    ['t-side-chair', 'Side on the chair', 0, ['polished'], 'legs', ['Sit side on with a long back.', 'Slide one foot slightly ahead.', 'Rest a hand on your knee and look over.'], 'Keep the phone level with your chest.'],
    ['t-one-knee', 'One knee up', 0, ['soft', 'bold'], 'legs', ['Fold one leg on the floor and lift the other knee.', 'Drape an arm over the raised knee.', 'Lean on the other hand.'], 'Put the phone on the floor.'],
  ],
  mirror: [
    ['m-classic', 'Hand on hip', 1, ['bold', 'polished'], 'hands', ['Hold the phone beside your face.', 'Put your free hand on your hip.', 'Shift your weight to one leg.'], 'Look at the phone screen, not at the mirror.'],
    ['m-outfit-full', 'Whole outfit', 1, ['polished'], 'legs', ['Step back until the mirror shows your shoes.', 'Hold the phone at shoulder height.', 'Turn one foot out.'], 'Keep the phone straight, so lines stay straight.'],
    ['m-face-cover', 'Phone over face', 1, ['bold', 'playful'], 'hands', ['Hold the phone in front of your face.', 'Let your other arm hang.', 'Push one hip out.'], 'Good when the outfit is the point.'],
    ['m-side-line', 'Side on', 0, ['polished'], 'legs', ['Turn your body side on to the mirror.', 'Hold the phone out in front of you.', 'Turn only your face to the mirror.'], 'Good for showing the shape of an outfit.'],
    ['m-low-hold', 'Low hold', 0, ['soft'], 'hands', ['Hold the phone at your ribs.', 'Look down at the screen.', 'Bend one knee.'], 'Good for a quiet, candid feel.'],
    ['m-hand-hair', 'Hand in hair', 0, ['playful', 'bold'], 'hands', ['Bring your free hand to the top of your head.', 'Hold the phone out to the other side.', 'Tip your head toward the raised arm.'], 'Leave room for your elbow.'],
    ['m-floor-sit', 'On the floor', 0, ['soft', 'playful'], 'legs', ['Sit in front of the mirror with one knee up.', 'Lean on your free hand.', 'Rest your phone arm on the knee.'], 'Wipe the lower part of the mirror first.'],
    ['m-close-up', 'Close up', 0, ['soft', 'polished'], 'face', ['Step close to the mirror.', 'Hold the phone beside your cheek.', 'Tip your head away from the phone.'], 'Turn the flash off to avoid a white spot.'],
  ],
};

let n = 0;
export const POSES: Pose[] = CATEGORIES.flatMap(c =>
  ROWS[c.id].map(([id, name, free, vibes, focus, steps, camera]) => ({ id, no: ++n, name, cat: c.id, free: !!free, vibes, focus, steps, camera })),
);
const BY_ID = new Map(POSES.map(p => [p.id, p]));
export const getPose = (id?: string | null) => (id ? BY_ID.get(id) : undefined);
export const outlineOf = (id: string) => (outlines as unknown as Record<string, Outline>)[id];
export const FREE_COUNT = POSES.filter(p => p.free).length;
export const PRO_COUNT = POSES.length - FREE_COUNT;

export type Quiz = { shoot?: Category; helper?: 'hand' | 'tripod' | 'friend' | 'mirror'; vibe?: Vibe; tricky?: Focus | 'ideas' };

/** Orders the library from the quiz answers. Free poses come first so the first row always works. */
export function forYou(q: Quiz): Pose[] {
  const score = (p: Pose) => (p.cat === q.shoot ? 4 : 0) + (q.vibe && p.vibes.includes(q.vibe) ? 2 : 0) + (p.focus === q.tricky ? 1 : 0);
  return [...POSES].sort((a, b) => Number(b.free) - Number(a.free) || score(b) - score(a) || a.no - b.no);
}
