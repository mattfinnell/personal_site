import { memo } from 'react';
import { TILE } from './constants';
import { tileAt } from './map';
import type { TileCode } from './types';
import styles from './TileLayer.module.scss';

const TILE_CLASS: Record<TileCode, string> = {
  '#': styles.tree,
  '.': styles.grass,
  ',': styles.tallGrass,
  f: styles.flower,
  '=': styles.path,
  H: styles.rail,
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
  P: styles.peak,
  b: styles.bridge,
  D: styles.pier,
  q: styles.beach,
  y: styles.sage,
};

interface TileLayerProps {
  /** Top-left world tile of the window to draw. */
  originX: number;
  originY: number;
  cols: number;
  rows: number;
  /** Bumped when a chunk lands, so the window redraws with real tiles. */
  version: number;
}

/**
 * Draws only the tiles under the camera. The world is 4096 tiles across, so
 * the old "render the whole map once" trick is long gone — this is ~200 nodes
 * that get rebuilt as the window slides.
 *
 * Tiles are positioned in world space, so the camera transform still just
 * translates the parent.
 */
export const TileLayer = memo(function TileLayer({ originX, originY, cols, rows }: TileLayerProps) {
  const tiles = [];

  for (let row = 0; row < rows; row += 1) {
    const y = originY + row;
    for (let col = 0; col < cols; col += 1) {
      const x = originX + col;
      const code = tileAt(x, y);
      tiles.push(
        <div
          key={`${x}-${y}`}
          className={code ? `${styles.tile} ${TILE_CLASS[code]}` : `${styles.tile} ${styles.unloaded}`}
          style={{ left: x * TILE, top: y * TILE }}
        />,
      );
    }
  }

  return <div className={styles.layer}>{tiles}</div>;
});
