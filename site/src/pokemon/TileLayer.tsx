import { memo } from 'react';
import { TILE } from './constants';
import { MAP, MAP_H, MAP_W } from './map';
import type { TileCode } from './types';
import styles from './TileLayer.module.scss';

const TILE_CLASS: Record<TileCode, string> = {
  '#': styles.tree,
  '.': styles.grass,
  ',': styles.tallGrass,
  f: styles.flower,
  '=': styles.path,
  n: styles.snow,
  L: styles.ledge,
  '~': styles.water,
  w: styles.wall,
  r: styles.roof,
  R: styles.roofRidge,
  d: styles.door,
  S: styles.sign,
  p: styles.pc,
  u: styles.pavement,
  t: styles.city,
  M: styles.mountain,
  b: styles.bridge,
  D: styles.pier,
  q: styles.beach,
  y: styles.sage,
};

/** The map never changes, so this renders once and the camera moves it. */
export const TileLayer = memo(function TileLayer() {
  const tiles = [];
  for (let y = 0; y < MAP_H; y += 1) {
    for (let x = 0; x < MAP_W; x += 1) {
      const code = MAP[y][x];
      tiles.push(
        <div
          key={`${x}-${y}`}
          className={`${styles.tile} ${TILE_CLASS[code]}`}
          style={{ left: x * TILE, top: y * TILE }}
        />,
      );
    }
  }

  return (
    <div className={styles.layer} style={{ width: MAP_W * TILE, height: MAP_H * TILE }}>
      {tiles}
    </div>
  );
});
