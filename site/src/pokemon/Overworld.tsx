import { TILE, VIEW_H, VIEW_W } from './constants';
import { MAP_H, MAP_W, OBJECTS, tileAt } from './map';
import { Character, CHAR_H, CHAR_W } from './characters';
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

  const inTallGrass = tileAt(player.x, player.y) === ',' && !player.moving;

  return (
    <div className={styles.world}>
      <div className={styles.camera} style={{ transform: `translate3d(${-camX}px, ${-camY}px, 0)` }}>
        <TileLayer />

        {OBJECTS.filter((obj) => obj.npc).map((obj) => (
          <div
            key={obj.id}
            className={styles.actor}
            style={{ left: obj.x * TILE + (TILE - CHAR_W) / 2, top: obj.y * TILE + TILE - CHAR_H + 1 }}
          >
            <Character id={obj.npc!.sprite} dir={obj.npc!.facing} />
          </div>
        ))}

        <div
          className={styles.actor}
          style={{
            left: px + (TILE - CHAR_W) / 2,
            top: py + TILE - CHAR_H + 1,
            zIndex: 10,
          }}
        >
          {player.hopping && (
            <span className={styles.shadow} style={{ transform: `translateY(${-player.arc}px)` }} />
          )}
          <Character id="hero" dir={player.dir} frame={player.frame} shadow={!player.hopping} />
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
