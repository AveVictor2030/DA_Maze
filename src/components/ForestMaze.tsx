import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import {
  CELL,
  COLS,
  GUIDE_AFTER_HITS,
  GUIDE_PATH,
  MAZE,
  MAX_HEARTS,
  ROWS,
  findCell,
  isWalkable,
} from '../data/maze';
import { MOBS, type MobDef } from '../data/mobs';

export type HitRecord = { emoji: string; label: string; tip: string };

export type MazeResult = {
  outcome: 'won' | 'lost' | 'guided';
  heartsLeft: number;
  hits: HitRecord[];
  usedGuide: boolean;
};

type Props = {
  onFinished: (result: MazeResult) => void;
};

type MobState = {
  def: MobDef;
  x: number;
  y: number;
  seg: number;
  t: number;
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function ForestMaze({ onFinished }: Props) {
  const start = findCell(2);
  const goal = findCell(3);

  const [px, setPx] = useState(start.x);
  const [py, setPy] = useState(start.y);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [hits, setHits] = useState<HitRecord[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [invuln, setInvuln] = useState(false);
  const [guiding, setGuiding] = useState(false);
  const [mobs, setMobs] = useState<MobState[]>(() =>
    MOBS.map((def) => ({
      def,
      x: def.path[0].x,
      y: def.path[0].y,
      seg: 0,
      t: 0,
    }))
  );

  const keys = useRef<Record<string, boolean>>({});
  const pxRef = useRef(px);
  const pyRef = useRef(py);
  const heartsRef = useRef(hearts);
  const hitsRef = useRef(hits);
  const invulnRef = useRef(invuln);
  const guidingRef = useRef(guiding);
  const guideProgressRef = useRef(0);
  const doneRef = useRef(false);
  const onFinishedRef = useRef(onFinished);

  pxRef.current = px;
  pyRef.current = py;
  heartsRef.current = hearts;
  hitsRef.current = hits;
  invulnRef.current = invuln;
  guidingRef.current = guiding;
  onFinishedRef.current = onFinished;

  const showGuide = hits.length >= GUIDE_AFTER_HITS && !guiding;

  const finish = useCallback((outcome: MazeResult['outcome'], usedGuide: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    onFinishedRef.current({
      outcome,
      heartsLeft: heartsRef.current,
      hits: hitsRef.current,
      usedGuide,
    });
  }, []);

  const takeHit = useCallback((mob: MobDef) => {
    if (invulnRef.current || guidingRef.current || doneRef.current) return;
    const nextHearts = heartsRef.current - 1;
    const record: HitRecord = { emoji: mob.emoji, label: mob.label, tip: mob.tip };
    const nextHits = [...hitsRef.current, record];
    heartsRef.current = nextHearts;
    hitsRef.current = nextHits;
    setHearts(nextHearts);
    setHits(nextHits);
    setToast(`${mob.emoji} ${mob.label}`);
    window.setTimeout(() => setToast(null), 900);
    setInvuln(true);
    invulnRef.current = true;
    window.setTimeout(() => {
      setInvuln(false);
      invulnRef.current = false;
    }, 1200);

    if (nextHearts <= 0) {
      window.setTimeout(() => finish('lost', false), 500);
    }
  }, [finish]);

  const startGuide = () => {
    if (doneRef.current) return;
    setGuiding(true);
    guidingRef.current = true;
    guideProgressRef.current = 0;
    // Snap to nearest guide point
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < GUIDE_PATH.length; i++) {
      const d = Math.hypot(pxRef.current - GUIDE_PATH[i].x, pyRef.current - GUIDE_PATH[i].y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    guideProgressRef.current = best;
    setToast('Dream Aspect is guiding you…');
    window.setTimeout(() => setToast(null), 1200);
  };

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keys.current[e.key] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.key] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Game loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!doneRef.current) {
        // Mobs patrol
        setMobs((prev) =>
          prev.map((m) => {
            const path = m.def.path;
            const a = path[m.seg];
            const b = path[(m.seg + 1) % path.length];
            const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            let t = m.t + (m.def.speed * dt) / dist;
            let seg = m.seg;
            while (t >= 1) {
              t -= 1;
              seg = (seg + 1) % path.length;
            }
            const na = path[seg];
            const nb = path[(seg + 1) % path.length];
            return {
              ...m,
              seg,
              t,
              x: lerp(na.x, nb.x, t),
              y: lerp(na.y, nb.y, t),
            };
          })
        );

        if (guidingRef.current) {
          const next = Math.min(
            GUIDE_PATH.length - 1,
            guideProgressRef.current + dt * 3.2
          );
          guideProgressRef.current = next;
          const i0 = Math.floor(next);
          const i1 = Math.min(GUIDE_PATH.length - 1, i0 + 1);
          const ft = next - i0;
          const a = GUIDE_PATH[i0];
          const b = GUIDE_PATH[i1];
          const x = lerp(a.x, b.x, ft);
          const y = lerp(a.y, b.y, ft);
          setPx(x);
          setPy(y);
          pxRef.current = x;
          pyRef.current = y;
          if (next >= GUIDE_PATH.length - 1 && !doneRef.current) {
            doneRef.current = true;
            window.setTimeout(() => {
              onFinishedRef.current({
                outcome: 'guided',
                heartsLeft: heartsRef.current,
                hits: hitsRef.current,
                usedGuide: true,
              });
            }, 400);
          }
        } else {
            // Continuous move for precision corridors
            let dx = 0;
            let dy = 0;
            if (keys.current['ArrowLeft'] || keys.current['a'] || keys.current['A']) dx -= 1;
            if (keys.current['ArrowRight'] || keys.current['d'] || keys.current['D']) dx += 1;
            if (keys.current['ArrowUp'] || keys.current['w'] || keys.current['W']) dy -= 1;
            if (keys.current['ArrowDown'] || keys.current['s'] || keys.current['S']) dy += 1;
            if (dx || dy) {
              const len = Math.hypot(dx, dy) || 1;
              const speed = 3.2;
              const stepX = (dx / len) * speed * dt;
              const stepY = (dy / len) * speed * dt;
              let fx = pxRef.current;
              let fy = pyRef.current;

              const canStand = (x: number, y: number) => {
                const samples = [
                  [x, y],
                  [x + 0.28, y],
                  [x - 0.28, y],
                  [x, y + 0.28],
                  [x, y - 0.28],
                ];
                return samples.every(([sx, sy]) => isWalkable(Math.round(sx), Math.round(sy)));
              };

              if (canStand(fx + stepX, fy)) fx += stepX;
              if (canStand(fx, fy + stepY)) fy += stepY;

              setPx(fx);
              setPy(fy);
              pxRef.current = fx;
              pyRef.current = fy;
            }
          }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finish]);

  // Collisions + goal (separate effect reading mobs)
  useEffect(() => {
    if (doneRef.current || guiding) return;

    // Goal
    if (Math.hypot(px - goal.x, py - goal.y) < 0.55) {
      finish('won', false);
      return;
    }

    for (const m of mobs) {
      if (Math.hypot(px - m.x, py - m.y) < 0.55) {
        takeHit(m.def);
        break;
      }
    }
  }, [px, py, mobs, guiding, goal.x, goal.y, finish, takeHit]);

  const nudge = (dx: number, dy: number) => {
    if (guiding || doneRef.current) return;
    const nx = Math.round(px) + dx;
    const ny = Math.round(py) + dy;
    if (isWalkable(nx, ny)) {
      setPx(nx);
      setPy(ny);
      pxRef.current = nx;
      pyRef.current = ny;
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-3 gap-3">
        <div className="flex items-center gap-1">
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <Heart
              key={i}
              size={22}
              className={i < hearts ? 'fill-rose-500 text-rose-500' : 'text-slate-300'}
            />
          ))}
        </div>
        <p className="font-display text-sm font-semibold text-moss">
          {guiding ? 'Guided path' : 'Find the clearing'}
        </p>
        <p className="font-mono text-[10px] text-moss/60 tabular-nums">~45s focus</p>
      </div>

      <div
        className="relative mx-auto rounded-3xl overflow-hidden border-4 border-moss/30 shadow-xl bg-[#2f5a3d]"
        style={{ width: COLS * CELL, height: ROWS * CELL }}
      >
        {/* Tiles */}
        {MAZE.map((row, y) =>
          row.map((cell, x) => {
            const walk = cell !== 0;
            const narrow = cell === 4;
            const isGoal = cell === 3;
            const isStart = cell === 2;
            return (
              <div
                key={`${x}-${y}`}
                className={`absolute ${
                  walk
                    ? narrow
                      ? 'bg-[#e8d4a8]'
                      : isGoal
                        ? 'bg-amber-200'
                        : isStart
                          ? 'bg-[#f7eccf]'
                          : 'bg-[#f3e6c8]'
                    : 'bg-[#3d6b4f]'
                }`}
                style={{
                  left: x * CELL,
                  top: y * CELL,
                  width: CELL,
                  height: CELL,
                }}
              >
                {!walk && (
                  <span className="absolute inset-0 flex items-center justify-center text-[15px] leading-none select-none opacity-90">
                    {((x + y) % 3 === 0 && '🌲') || ((x + y) % 3 === 1 && '🌳') || '🌿'}
                  </span>
                )}
                {isGoal && (
                  <span className="absolute inset-0 flex items-center justify-center text-base">🏁</span>
                )}
                {narrow && !isGoal && (
                  <span className="absolute inset-x-1 bottom-0.5 h-0.5 bg-amber-700/40 rounded-full" />
                )}
              </div>
            );
          })
        )}

        {/* Guide trail ghost */}
        {guiding &&
          GUIDE_PATH.map((p, i) => (
            <div
              key={`g-${i}`}
              className="absolute rounded-full bg-emerald-300/50"
              style={{
                left: p.x * CELL + CELL / 2 - 3,
                top: p.y * CELL + CELL / 2 - 3,
                width: 6,
                height: 6,
              }}
            />
          ))}

        {/* Mobs */}
        {mobs.map((m) => (
          <div
            key={m.def.id}
            className="absolute z-10 flex items-center justify-center text-lg transition-none drop-shadow"
            style={{
              left: m.x * CELL,
              top: m.y * CELL,
              width: CELL,
              height: CELL,
            }}
            title={m.def.label}
          >
            {m.def.emoji}
          </div>
        ))}

        {/* Player */}
        <div
          className={`absolute z-20 flex items-center justify-center text-lg transition-none ${
            invuln ? 'opacity-50 animate-pulse' : ''
          }`}
          style={{
            left: px * CELL,
            top: py * CELL,
            width: CELL,
            height: CELL,
          }}
        >
          🦊
        </div>

        {toast && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 font-display text-xs font-bold text-white bg-moss/90 px-3 py-1.5 rounded-full shadow">
            {toast}
          </div>
        )}
      </div>

      {/* Mobile + focus controls */}
      <div className="mt-3 grid grid-cols-3 gap-2 max-w-[200px] mx-auto">
        <div />
        <button
          type="button"
          onClick={() => nudge(0, -1)}
          className="py-2 rounded-xl bg-white border border-moss/20 font-display font-bold text-moss cursor-pointer"
        >
          ↑
        </button>
        <div />
        <button
          type="button"
          onClick={() => nudge(-1, 0)}
          className="py-2 rounded-xl bg-white border border-moss/20 font-display font-bold text-moss cursor-pointer"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => nudge(0, 1)}
          className="py-2 rounded-xl bg-white border border-moss/20 font-display font-bold text-moss cursor-pointer"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => nudge(1, 0)}
          className="py-2 rounded-xl bg-white border border-moss/20 font-display font-bold text-moss cursor-pointer"
        >
          →
        </button>
      </div>

      {showGuide && (
        <button
          type="button"
          onClick={startGuide}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 font-display font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 cursor-pointer"
        >
          <Sparkles size={16} />
          Let Dream Aspect lead through the forest
        </button>
      )}

      <p className="mt-3 text-center text-[11px] text-moss/70">
        Arrows / WASD · narrow path near the flag needs focus · 3 hearts
      </p>
    </div>
  );
}
