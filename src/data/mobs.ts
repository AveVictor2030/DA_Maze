export const MOB_TYPES = [
  { emoji: '🔥', label: 'Time crunch', tip: 'Deadlines stack when you’re navigating alone.' },
  { emoji: '🫠', label: 'Scope creep', tip: 'Extra paths appear when the goal isn’t clear.' },
  { emoji: '🎭', label: 'Vanity metrics', tip: 'Pretty numbers that don’t move the launch.' },
  { emoji: '📢', label: 'Noise, no signal', tip: 'Content without a destination.' },
  { emoji: '🧊', label: 'Cold audience', tip: 'Posts that never warm up.' },
  { emoji: '😵‍💫', label: 'Decision fog', tip: 'Too many turns, no map.' },
] as const;

export type MobDef = {
  id: string;
  emoji: string;
  label: string;
  tip: string;
  /** Patrol waypoints in tile coords */
  path: { x: number; y: number }[];
  speed: number;
};

export const MOBS: MobDef[] = [
  {
    id: 'm1',
    ...MOB_TYPES[0],
    path: [
      { x: 6, y: 1 },
      { x: 10, y: 1 },
      { x: 10, y: 3 },
      { x: 6, y: 3 },
    ],
    speed: 1.6,
  },
  {
    id: 'm2',
    ...MOB_TYPES[1],
    path: [
      { x: 1, y: 5 },
      { x: 4, y: 5 },
      { x: 4, y: 7 },
      { x: 1, y: 7 },
    ],
    speed: 1.4,
  },
  {
    id: 'm3',
    ...MOB_TYPES[2],
    path: [
      { x: 12, y: 5 },
      { x: 15, y: 5 },
      { x: 15, y: 7 },
      { x: 12, y: 7 },
    ],
    speed: 1.5,
  },
  {
    id: 'm4',
    ...MOB_TYPES[3],
    path: [
      { x: 8, y: 9 },
      { x: 10, y: 9 },
      { x: 10, y: 11 },
      { x: 6, y: 11 },
      { x: 6, y: 9 },
    ],
    speed: 1.35,
  },
];
