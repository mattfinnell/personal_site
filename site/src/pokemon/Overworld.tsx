import { TILE, VIEW_H, VIEW_W } from './constants';
import { MAP_H, MAP_W, OBJECTS, tileAt } from './map';
import { PixelSprite } from './PixelSprite';
import { HERO, NPC_SPRITES } from './sprites';
import { TileLayer } from './TileLayer';
import type { PlayerState } from './types';
import styles from './Overworld.module.scss';

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

interface OverworldProps {
  player: PlayerState;
  /** Shown briefly when entering the map, like Emerald's location sign. */
  banner?: string;
}

export function Overworld({ player, banner }: OverworldProps) {
  const px = player.x * TILE + player.offsetX;
  const py = player.y * TILE + player.offsetY;

  const camX = clamp(px + TILE / 2 - VIEW_W / 2, 0, MAP_W * TILE - VIEW_W);
  const camY = clamp(py + TILE / 2 - VIEW_H / 2, 0, MAP_H * TILE - VIEW_H);

  const rows = player.dir === 'up' ? HERO.up : player.dir === 'down' ? HERO.down : HERO.side;
  const inTallGrass = tileAt(player.x, player.y) === ',' && !player.moving;

  return (
    <div className={styles.world}>
      <div className={styles.camera} style={{ transform: `translate3d(${-camX}px, ${-camY}px, 0)` }}>
        <TileLayer />

        {OBJECTS.filter((obj) => obj.npc).map((obj) => (
          <div
            key={obj.id}
            className={styles.actor}
            style={{ left: obj.x * TILE + 1, top: obj.y * TILE - 3 }}
          >
            <PixelSprite rows={NPC_SPRITES[obj.npc!.sprite]} flip={obj.npc!.facing === 'right'} />
          </div>
        ))}

        <div
          className={styles.actor}
          style={{ left: px + 1, top: py - 3, zIndex: 10 }}
        >
          {player.hopping && <span className={styles.shadow} />}
          <PixelSprite rows={rows[player.frame]} flip={player.dir === 'left'} />
          {inTallGrass && <span className={styles.grassTuft} />}
        </div>
      </div>

      {banner && (
        <div className={styles.banner}>
          <span>{banner}</span>
        </div>
      )}
    </div>
  );
}
