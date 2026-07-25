import { TILE, VIEW_H, VIEW_W } from './constants';
import { OBJECTS, tileAt } from './map';
import { Character, CHAR_H, CHAR_W } from './characters';
import { TileLayer } from './TileLayer';
import { Vehicles } from './Vehicles';
import type { PlayerState } from './types';
import styles from './Overworld.module.scss';

/** One tile of slack around the screen so nothing pops in at the edge. */
const MARGIN = 1;
const COLS = VIEW_W / TILE + MARGIN * 2;
const ROWS = VIEW_H / TILE + MARGIN * 2;

interface OverworldProps {
  player: PlayerState;
  /** Shown briefly when entering the map, like Emerald's location sign. */
  banner?: string;
  /** Chunk-store version — forces the tile window to redraw as chunks land. */
  version: number;
}

export function Overworld({ player, banner, version }: OverworldProps) {
  const px = player.x * TILE + player.offsetX;
  const py = player.y * TILE + player.offsetY;

  // The world has no edges to clamp against any more, so the camera simply
  // stays centred on the player.
  const camX = px + TILE / 2 - VIEW_W / 2;
  const camY = py + TILE / 2 - VIEW_H / 2;

  const originX = Math.floor(camX / TILE) - MARGIN;
  const originY = Math.floor(camY / TILE) - MARGIN;

  const inTallGrass = tileAt(player.x, player.y) === ',' && !player.moving;

  return (
    <div className={styles.world}>
      <div className={styles.camera} style={{ transform: `translate3d(${-camX}px, ${-camY}px, 0)` }}>
        <TileLayer originX={originX} originY={originY} cols={COLS} rows={ROWS} version={version} />

        <Vehicles originX={originX} originY={originY} cols={COLS} rows={ROWS} />

        {OBJECTS.filter(
          (obj) =>
            obj.npc &&
            obj.x >= originX &&
            obj.x < originX + COLS &&
            obj.y >= originY &&
            obj.y < originY + ROWS,
        ).map((obj) => (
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
          <Character
            id="hero"
            dir={player.dir}
            frame={player.frame}
            shadow={!player.hopping && !player.swimming}
            className={player.swimming ? styles.wading : undefined}
          />
          {inTallGrass && <span className={styles.grassTuft} />}
          {player.swimming && <span className={styles.ripple} />}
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
