import { useMemo } from 'react';
import { PALETTE, SPRITE_H, SPRITE_W } from './sprites';

interface PixelSpriteProps {
  rows: string[];
  flip?: boolean;
  className?: string;
}

interface Run {
  x: number;
  y: number;
  w: number;
  fill: string;
}

/** Merges runs of same-colour pixels per row so we emit a handful of rects. */
function toRuns(rows: string[]): Run[] {
  const runs: Run[] = [];
  rows.forEach((raw, y) => {
    const row = raw.padEnd(SPRITE_W, '.').slice(0, SPRITE_W);
    let x = 0;
    while (x < SPRITE_W) {
      const fill = PALETTE[row[x]];
      if (!fill) {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < SPRITE_W && row[x + w] === row[x]) w += 1;
      runs.push({ x, y, w, fill });
      x += w;
    }
  });
  return runs;
}

export function PixelSprite({ rows, flip, className }: PixelSpriteProps) {
  const runs = useMemo(() => toRuns(rows), [rows]);

  return (
    <svg
      className={className}
      viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`}
      width={SPRITE_W}
      height={SPRITE_H}
      shapeRendering="crispEdges"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {runs.map((run) => (
        <rect key={`${run.x}-${run.y}`} x={run.x} y={run.y} width={run.w} height={1} fill={run.fill} />
      ))}
    </svg>
  );
}
