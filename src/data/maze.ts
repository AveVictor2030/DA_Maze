/** 0 = wall/tree, 1 = path, 2 = start, 3 = goal, 4 = narrow (same walkable, visual cue) */
export type Cell = 0 | 1 | 2 | 3 | 4;

export const COLS = 17;
export const ROWS = 13;
export const CELL = 28;
export const MAX_HEARTS = 3;
/** Show DA guide after this many hits */
export const GUIDE_AFTER_HITS = 1;

/**
 * Hand-crafted ~45s maze.
 * Wide opening → mid patrol zone → narrow precision choke near the goal.
 */
export const MAZE: Cell[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0],
  [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0],
  [0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0],
  [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
  [0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 4, 4, 0],
  [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 4, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4, 3, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

export function findCell(kind: Cell): { x: number; y: number } {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (MAZE[y][x] === kind) return { x, y };
    }
  }
  return { x: 1, y: 1 };
}

export function isWalkable(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return false;
  const c = MAZE[y][x];
  return c === 1 || c === 2 || c === 3 || c === 4;
}

/** Precomputed DA auto-path (tile centers) — calm trail through the forest */
export const GUIDE_PATH: { x: number; y: number }[] = [
  { x: 1, y: 1 },
  { x: 2, y: 1 },
  { x: 3, y: 1 },
  { x: 4, y: 1 },
  { x: 4, y: 2 },
  { x: 4, y: 3 },
  { x: 5, y: 3 },
  { x: 6, y: 3 },
  { x: 6, y: 4 },
  { x: 6, y: 5 },
  { x: 7, y: 5 },
  { x: 8, y: 5 },
  { x: 8, y: 6 },
  { x: 8, y: 7 },
  { x: 9, y: 7 },
  { x: 10, y: 7 },
  { x: 10, y: 6 },
  { x: 10, y: 5 },
  { x: 11, y: 5 },
  { x: 12, y: 5 },
  { x: 13, y: 5 },
  { x: 14, y: 5 },
  { x: 15, y: 5 },
  { x: 15, y: 6 },
  { x: 15, y: 7 },
  { x: 14, y: 7 },
  { x: 13, y: 7 },
  { x: 12, y: 7 },
  { x: 12, y: 8 },
  { x: 12, y: 9 },
  { x: 13, y: 9 },
  { x: 14, y: 9 },
  { x: 15, y: 9 },
  { x: 15, y: 10 },
  { x: 15, y: 11 },
];
