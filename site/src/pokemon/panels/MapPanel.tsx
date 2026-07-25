import { useEffect, useMemo, useRef, useState } from 'react';
import { regionAt } from '../map';
import { haversineKm, toLatLon } from '../world/geo';
import { all, loadEvents, type EventRow } from '../world/eventsDb';
import { loadMinimap, peekMinimap, type Minimap } from '../world/minimap';
import type { TileCode } from '../types';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface MapPanelProps {
  press: Press;
  visited: string[];
  /** Where the player is standing right now, in world tiles. */
  player: { x: number; y: number };
  onClose: () => void;
}

/** Flat readable colours — the map screen is a diagram, not the world. */
const INK: Record<TileCode, string> = {
  '#': '#3f8a3c',
  '.': '#6bb350',
  ',': '#529544',
  f: '#7cc45e',
  y: '#c4b47c',
  '=': '#e6cd97',
  H: '#8a7d64',
  u: '#d8d2c3',
  t: '#6a7b98',
  n: '#eaf1fb',
  M: '#a79f90',
  P: '#8a8172',
  L: '#b08f57',
  '~': '#2a6dbc',
  b: '#b8894f',
  D: '#b8894f',
  q: '#eddfae',
  w: '#e2d0aa',
  r: '#c04a32',
  R: '#d8543a',
  d: '#8a5730',
  S: '#c79154',
  p: '#5a6883',
};

const MARKER: Record<EventRow['category'], string> = {
  festival: '#e8604a',
  sport: '#f4d06a',
  venue: '#7cc4ff',
  mountain: '#ffffff',
};

/** Paints the whole world in one pass — 65k pixels, no SVG nodes. */
function paint(canvas: HTMLCanvasElement, minimap: Minimap) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const image = ctx.createImageData(minimap.size, minimap.size);
  for (let i = 0; i < minimap.codes.length; i += 1) {
    const hex = INK[minimap.codes[i]] ?? INK['~'];
    image.data[i * 4] = parseInt(hex.slice(1, 3), 16);
    image.data[i * 4 + 1] = parseInt(hex.slice(3, 5), 16);
    image.data[i * 4 + 2] = parseInt(hex.slice(5, 7), 16);
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

export function MapPanel({ press, player, onClose }: MapPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [minimap, setMinimap] = useState<Minimap | null>(peekMinimap);
  const [dbReady, setDbReady] = useState(all().length > 0);

  useEffect(() => {
    loadMinimap().then(setMinimap);
    loadEvents().then(() => setDbReady(true));
  }, []);

  useEffect(() => {
    if (minimap && canvasRef.current) paint(canvasRef.current, minimap);
  }, [minimap]);

  const here = toLatLon(player.x, player.y);

  // Every row, nearest first. This is the whole-table view, so it sorts the
  // table directly — the chunk-bucketed `near()` index is for the local
  // "what's around me" queries the overworld makes.
  const rows = useMemo(() => {
    if (!dbReady) return [];
    return all()
      .map((row) => ({ ...row, km: haversineKm(here, row) }))
      .sort((a, b) => a.km - b.km);
  }, [dbReady, here.lat, here.lon]);

  const { index, setIndex, activeRef } = useListNav({
    length: Math.max(rows.length, 1),
    press,
    onCancel: onClose,
  });

  const selected = rows[Math.min(index, rows.length - 1)];
  const region = regionAt(player.x, player.y);

  const scale = minimap ? 1 / minimap.step : 0;
  const toMap = (x: number, y: number) => ({ x: x * scale, y: y * scale });
  const you = toMap(player.x, player.y);

  return (
    <PanelFrame title="WORLD MAP" hint="M / B: CLOSE" onClose={onClose}>
      <div className={styles.mapWrap}>
        <div className={styles.mapCanvasWrap}>
          <canvas
            ref={canvasRef}
            className={styles.mapCanvas}
            width={minimap?.size ?? 256}
            height={minimap?.size ?? 256}
          />

          {minimap && (
            <svg className={styles.mapMarkers} viewBox={`0 0 ${minimap.size} ${minimap.size}`}>
              {rows.map((row) => {
                const at = toMap(row.x, row.y);
                const active = selected?.id === row.id;
                return (
                  <g key={row.id}>
                    {active && (
                      <circle cx={at.x} cy={at.y} r="6" fill="none" stroke="#fff" strokeWidth="1.2" />
                    )}
                    <circle cx={at.x} cy={at.y} r={active ? 2.6 : 1.8} fill={MARKER[row.category]} />
                  </g>
                );
              })}

              <circle
                className={styles.mapYou}
                cx={you.x}
                cy={you.y}
                r="3.4"
                fill="#f4d06a"
                stroke="#2b2233"
                strokeWidth="1"
              />
            </svg>
          )}
        </div>

        <div className={styles.mapSide}>
          <p className={styles.mapHere}>
            {region ?? 'THE OPEN WORLD'}
            {'\n'}
            {here.lat.toFixed(1)}
            {here.lat >= 0 ? 'N' : 'S'} {Math.abs(here.lon).toFixed(1)}
            {here.lon >= 0 ? 'E' : 'W'}
          </p>

          <ul className={styles.mapList}>
            {rows.map((row, i) => (
              <li key={row.id}>
                <button
                  type="button"
                  ref={i === index ? (el) => (activeRef.current = el) : undefined}
                  className={i === index ? `${styles.mapTown} ${styles.mapTownActive}` : styles.mapTown}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => setIndex(i)}
                >
                  {row.name}
                </button>
              </li>
            ))}
            {!rows.length && (
              <li>
                <span className={styles.mapTown}>LOADING…</span>
              </li>
            )}
          </ul>

          {selected && (
            <div className={styles.detail}>
              <p className={styles.detailText}>{selected.name}</p>
              <p className={styles.hint}>
                {selected.where}
                {'\n'}
                {selected.when}
                {'\n'}
                {selected.km >= 1 ? `${Math.round(selected.km).toLocaleString()} KM AWAY` : 'YOU ARE HERE'}
              </p>
            </div>
          )}
        </div>
      </div>
    </PanelFrame>
  );
}
