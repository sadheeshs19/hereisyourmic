export type Focus = 'core' | 'glutes' | 'posture' | 'stretch' | 'wall';
export type Avoid = 'knees' | 'back' | 'wrists';
export type Spot = 'On your back' | 'On your side' | 'On your front' | 'On all fours' | 'Plank' | 'Seated' | 'Standing' | 'At a wall' | 'Kneeling';

export type Move = {
  id: string;
  name: string;
  spot: Spot;
  cues: string[];
  focus: Focus[];
  level: 1 | 2 | 3;
  sided?: boolean;
  hold?: boolean;
  avoid?: Avoid[];
  warm?: boolean;
  cool?: boolean;
  speed?: number; // seconds per full rep in the demo
};

export const MOVES: Move[] = [
  { id: 'pelvic_curl', name: 'Pelvic Curl', spot: 'On your back', focus: ['glutes', 'posture'], level: 1, warm: true,
    cues: ['Feet flat, hip-width apart.', 'Breathe out and peel your hips up, one bone at a time.', 'Breathe in at the top, then roll down slowly.'] },
  { id: 'hundred', name: 'The Hundred', spot: 'On your back', focus: ['core'], level: 2, speed: 1.2,
    cues: ['Lift head and shoulders, legs in tabletop.', 'Pump your arms small and fast.', 'Breathe in for five pumps, out for five.'] },
  { id: 'toe_taps', name: 'Toe Taps', spot: 'On your back', focus: ['core'], level: 1, sided: true,
    cues: ['Legs in tabletop, low back heavy on the mat.', 'Lower one foot to tap the floor.', 'Bring it back without arching.'] },
  { id: 'single_leg_stretch', name: 'Single Leg Stretch', spot: 'On your back', focus: ['core'], level: 2, speed: 2.2,
    cues: ['Curl head and shoulders up.', 'Pull one knee in, reach the other leg long.', 'Switch legs with control.'] },
  { id: 'dead_bug', name: 'Dead Bug', spot: 'On your back', focus: ['core'], level: 1, sided: true,
    cues: ['Arms up, knees over hips.', 'Reach one arm back and the opposite leg long.', 'Keep your ribs soft and your back down.'] },
  { id: 'roll_up', name: 'Roll Up', spot: 'On your back', focus: ['core', 'posture'], level: 3, avoid: ['back'], speed: 4.5,
    cues: ['Lie long, arms overhead.', 'Float arms up and curl through your spine to sit.', 'Roll back down one bone at a time.'] },
  { id: 'leg_lift', name: 'Single Leg Lift', spot: 'On your back', focus: ['core', 'glutes'], level: 1, sided: true,
    cues: ['One foot down, the other leg long to the ceiling.', 'Lower the long leg slowly.', 'Lift it back up without moving your hips.'] },
  { id: 'knee_hug', name: 'Knee Hug', spot: 'On your back', focus: ['stretch'], level: 1, cool: true, hold: true,
    cues: ['Hug both knees to your chest.', 'Rock gently side to side.', 'Let your low back melt into the mat.'] },
  { id: 'side_leg_lift', name: 'Side Leg Lift', spot: 'On your side', focus: ['glutes'], level: 1, sided: true,
    cues: ['Lie on your side, legs long.', 'Lift the top leg to hip height.', 'Lower slowly. Keep your hips stacked.'] },
  { id: 'swan', name: 'Swan Prep', spot: 'On your front', focus: ['posture'], level: 1, avoid: ['back'],
    cues: ['Hands under shoulders, legs long.', 'Lift your chest, keep your neck long.', 'Lower with control.'] },
  { id: 'swimming', name: 'Swimming', spot: 'On your front', focus: ['posture', 'glutes'], level: 2, avoid: ['back'], speed: 1.6,
    cues: ['Arms and legs long, lift slightly off the mat.', 'Flutter opposite arm and leg.', 'Breathe steadily, eyes down.'] },
  { id: 'cat_cow', name: 'Cat Cow', spot: 'On all fours', focus: ['posture', 'stretch'], level: 1, warm: true, avoid: ['wrists', 'knees'], speed: 4,
    cues: ['Hands under shoulders, knees under hips.', 'Breathe out and round your back.', 'Breathe in, lift your chest and tailbone.'] },
  { id: 'bird_dog', name: 'Bird Dog', spot: 'On all fours', focus: ['core', 'posture'], level: 1, sided: true, avoid: ['wrists', 'knees'],
    cues: ['Find a flat back.', 'Reach one arm forward and the opposite leg back.', 'Keep your hips level, then switch.'] },
  { id: 'donkey_kick', name: 'Donkey Kick', spot: 'On all fours', focus: ['glutes'], level: 1, sided: true, avoid: ['wrists', 'knees'],
    cues: ['Keep the knee bent at 90 degrees.', 'Press the foot up to the ceiling.', 'Squeeze your glute at the top.'] },
  { id: 'child_pose', name: "Child's Pose", spot: 'Kneeling', focus: ['stretch'], level: 1, cool: true, hold: true, avoid: ['knees'], speed: 6,
    cues: ['Sit back on your heels.', 'Reach your arms long in front.', 'Breathe into your back.'] },
  { id: 'plank', name: 'Forearm Plank', spot: 'Plank', focus: ['core'], level: 2, hold: true, speed: 5,
    cues: ['Elbows under shoulders.', 'One long line from head to heels.', 'Draw your belly button in and breathe.'] },
  { id: 'plank_leg_lift', name: 'Plank Leg Lift', spot: 'Plank', focus: ['core', 'glutes'], level: 3, sided: true,
    cues: ['Hold a strong forearm plank.', 'Lift one leg a few inches.', 'Keep your hips still.'] },
  { id: 'side_plank', name: 'Side Plank Reach', spot: 'Plank', focus: ['core'], level: 2, sided: true,
    cues: ['Forearm down, body in one line.', 'Reach the top arm over your head.', 'Return it to the ceiling.'] },
  { id: 'spine_stretch', name: 'Spine Stretch', spot: 'Seated', focus: ['posture', 'stretch'], level: 1, cool: true, speed: 5,
    cues: ['Sit tall, legs long.', 'Breathe out and round forward.', 'Stack back up to tall.'] },
  { id: 'teaser', name: 'Teaser Pulses', spot: 'Seated', focus: ['core'], level: 3, avoid: ['back'], speed: 2,
    cues: ['Balance in a V, legs and arms long.', 'Lower a little, then lift.', 'Keep your chest open.'] },
  { id: 'roll_down', name: 'Standing Roll Down', spot: 'Standing', focus: ['posture', 'stretch'], level: 1, warm: true, speed: 5,
    cues: ['Stand tall, soft knees.', 'Drop your chin and roll down slowly.', 'Roll up one bone at a time.'] },
  { id: 'squat', name: 'Pilates Squat', spot: 'Standing', focus: ['glutes'], level: 1, avoid: ['knees'],
    cues: ['Feet hip-width, arms forward.', 'Sit back like there is a chair behind you.', 'Press through your heels to stand.'] },
  { id: 'standing_leg_back', name: 'Standing Leg Press', spot: 'Standing', focus: ['glutes'], level: 1, sided: true,
    cues: ['Hold a chair or wall if you like.', 'Press one leg back, toe pointed.', 'Squeeze your glute and return.'] },
  { id: 'wall_sit', name: 'Wall Sit', spot: 'At a wall', focus: ['wall', 'glutes'], level: 2, hold: true, avoid: ['knees'],
    cues: ['Back flat on the wall.', 'Slide down until knees are over ankles.', 'Float your arms up and hold.'] },
  { id: 'wall_bridge', name: 'Wall Bridge', spot: 'At a wall', focus: ['wall', 'glutes'], level: 1,
    cues: ['Lie down with your feet flat on the wall.', 'Press into the wall and lift your hips.', 'Lower slowly.'] },
];

export const MOVE = Object.fromEntries(MOVES.map(m => [m.id, m])) as Record<string, Move>;

export const FOCUS_LABEL: Record<Focus, string> = {
  core: 'Core',
  glutes: 'Glutes & legs',
  posture: 'Posture & back',
  stretch: 'Stretch',
  wall: 'Wall Pilates',
};
