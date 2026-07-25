import { useId } from 'react';
import type { Dir } from './types';

/**
 * Characters in the style of the Link's Awakening remake: little toy
 * figurines. Big rounded heads, soft vertical shading, a glossy highlight and
 * a contact shadow on the ground — vector shapes rather than a pixel grid, so
 * they stay smooth at any scale.
 */
export const CHAR_W = 16;
export const CHAR_H = 20;

export type CharacterId = 'hero' | 'rider' | 'dj';

interface Palette {
  skin: string;
  skinShade: string;
  hair: string;
  hairShade: string;
  top: string;
  topShade: string;
  bottom: string;
  bottomShade: string;
  boot: string;
  outline: string;
}

const PALETTES: Record<CharacterId, Palette> = {
  hero: {
    skin: '#f8d0a6',
    skinShade: '#dfa87c',
    hair: '#5a4029',
    hairShade: '#3d2a1a',
    top: '#e8604a',
    topShade: '#b03c2c',
    bottom: '#3d5896',
    bottomShade: '#263a66',
    boot: '#4a3524',
    outline: '#2b2233',
  },
  rider: {
    skin: '#f2c69c',
    skinShade: '#d69f72',
    hair: '#3a2c20',
    hairShade: '#271d14',
    top: '#3184d8',
    topShade: '#1f57a2',
    bottom: '#3b4150',
    bottomShade: '#262b36',
    boot: '#22262f',
    outline: '#241f2e',
  },
  dj: {
    skin: '#e8b98c',
    skinShade: '#c8946a',
    hair: '#2a2019',
    hairShade: '#181210',
    top: '#eeeeea',
    topShade: '#c2c2bc',
    bottom: '#2e2e34',
    bottomShade: '#1c1c21',
    boot: '#17171b',
    outline: '#221d2a',
  },
};

/** Stand, left step, right step — legs swing, body bobs a touch. */
const FRAMES = [
  { bob: 0, legL: 0, legR: 0, arm: 0 },
  { bob: -0.5, legL: -1.1, legR: 0.9, arm: 0.9 },
  { bob: -0.5, legL: 0.9, legR: -1.1, arm: -0.9 },
];

interface CharacterProps {
  id: CharacterId;
  dir: Dir;
  /** 0 = standing, 1/2 = walk cycle. */
  frame?: number;
  /** Hidden mid-hop, when the ground shadow is drawn separately. */
  shadow?: boolean;
  className?: string;
}

export function Character({ id, dir, frame = 0, shadow = true, className }: CharacterProps) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[id];
  const f = FRAMES[frame] ?? FRAMES[0];
  const side = dir === 'left' || dir === 'right';
  const back = dir === 'up';

  const legW = side ? 3.1 : 3.2;
  const legLX = side ? 5.6 : 4.2;
  const legRX = side ? 7.4 : 8.6;

  return (
    <svg
      className={className}
      viewBox={`0 0 ${CHAR_W} ${CHAR_H}`}
      width={CHAR_W}
      height={CHAR_H}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={p.topShade} />
        </linearGradient>
        <linearGradient id={`${uid}-bottom`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bottom} />
          <stop offset="1" stopColor={p.bottomShade} />
        </linearGradient>
        <linearGradient id={`${uid}-skin`} x1="0.2" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor={p.skin} />
          <stop offset="1" stopColor={p.skinShade} />
        </linearGradient>
        <linearGradient id={`${uid}-hair`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={p.hair} />
          <stop offset="1" stopColor={p.hairShade} />
        </linearGradient>
        <radialGradient id={`${uid}-shadow`}>
          <stop offset="0" stopColor="rgba(20,16,30,0.42)" />
          <stop offset="1" stopColor="rgba(20,16,30,0)" />
        </radialGradient>
      </defs>

      {/* left is just right, mirrored */}
      <g transform={dir === 'left' ? `translate(${CHAR_W} 0) scale(-1 1)` : undefined}>
        {shadow && <ellipse cx="8" cy="18.7" rx={side ? 4 : 4.8} ry="1.7" fill={`url(#${uid}-shadow)`} />}

        <g transform={`translate(0 ${f.bob})`}>
        {/* legs */}
        <g fill={`url(#${uid}-bottom)`}>
          <rect x={legLX} y={13.2 + f.legL} width={legW} height="5" rx="1.55" />
          <rect x={legRX} y={13.2 + f.legR} width={legW} height="5" rx="1.55" />
        </g>
        <g fill={p.boot}>
          <rect x={legLX} y={16.4 + f.legL} width={legW} height="1.9" rx="0.95" />
          <rect x={legRX} y={16.4 + f.legR} width={legW} height="1.9" rx="0.95" />
        </g>

        {/* arms behind the torso */}
        <g fill={`url(#${uid}-top)`} stroke={p.outline} strokeOpacity="0.22" strokeWidth="0.3">
          <rect x={side ? 5.5 : 2.5} y={10.4 + f.arm} width="2.3" height="4.3" rx="1.15" />
          <rect x={side ? 8.2 : 11.2} y={10.4 - f.arm} width="2.3" height="4.3" rx="1.15" />
        </g>

        {/* torso */}
        <rect
          x={side ? 4.4 : 3.3}
          y="9.6"
          width={side ? 7.2 : 9.4}
          height="5.6"
          rx="2.5"
          fill={`url(#${uid}-top)`}
          stroke={p.outline}
          strokeOpacity="0.25"
          strokeWidth="0.35"
        />
        <ellipse cx={side ? 6.4 : 5.6} cy="11" rx="1.6" ry="0.9" fill="#fff" opacity="0.16" />

        {/* head: hair mass, then the face laid over it */}
        <ellipse
          cx="8"
          cy="6.2"
          rx="5.5"
          ry="5.3"
          fill={`url(#${uid}-hair)`}
          stroke={p.outline}
          strokeOpacity="0.3"
          strokeWidth="0.35"
        />
        {!back && (
          <ellipse cx={side ? 8.6 : 8} cy="7.6" rx={side ? 4.3 : 4.7} ry="4.1" fill={`url(#${uid}-skin)`} />
        )}
        <ellipse cx="5.6" cy="3.4" rx="2.3" ry="1.5" fill="#fff" opacity="0.26" />

        {/* face */}
        {!back && (
          <g fill="#31283c">
            {side ? (
              <ellipse cx="10.2" cy="7.8" rx="0.62" ry="0.95" />
            ) : (
              <>
                <ellipse cx="6.1" cy="7.9" rx="0.62" ry="0.95" />
                <ellipse cx="9.9" cy="7.9" rx="0.62" ry="0.95" />
              </>
            )}
          </g>
        )}
        {!back && (
          <g fill="#e8806e" opacity="0.4">
            {side ? (
              <ellipse cx="11.5" cy="9.4" rx="0.9" ry="0.6" />
            ) : (
              <>
                <ellipse cx="4.9" cy="9.4" rx="0.9" ry="0.6" />
                <ellipse cx="11.1" cy="9.4" rx="0.9" ry="0.6" />
              </>
            )}
          </g>
        )}

          <Gear id={id} uid={uid} side={side} back={back} palette={p} />
        </g>
      </g>
    </svg>
  );
}

interface GearProps {
  id: CharacterId;
  uid: string;
  side: boolean;
  back: boolean;
  palette: Palette;
}

/** Headwear is what tells the three of them apart at this size. */
function Gear({ id, uid, side, palette }: GearProps) {
  if (id === 'hero') {
    return (
      <g>
        <path
          d="M2.6 5.2a5.4 5.4 0 0 1 10.8 0c0 .5-.3.8-.8.8H3.4c-.5 0-.8-.3-.8-.8z"
          fill="#f6f4ec"
          stroke={palette.outline}
          strokeOpacity="0.25"
          strokeWidth="0.35"
        />
        <path
          d={side ? 'M8.4 5.1h6.4c.5 0 .7.4.5.8l-.5.9H8.4z' : 'M2.7 5.1h10.6c.5 0 .7.4.5.8l-.4.9H2.6l-.4-.9c-.2-.4 0-.8.5-.8z'}
          fill="#3fa864"
        />
        <ellipse cx="6" cy="3" rx="1.8" ry="1" fill="#fff" opacity="0.5" />
      </g>
    );
  }

  if (id === 'rider') {
    return (
      <g>
        <path
          d="M2.7 5.6a5.3 5.3 0 0 1 10.6 0c0 .5-.3.9-.9.9H3.6c-.6 0-.9-.4-.9-.9z"
          fill="#f2f4f6"
          stroke={palette.outline}
          strokeOpacity="0.25"
          strokeWidth="0.35"
        />
        {/* goggles pushed up on the forehead */}
        <rect x="2.8" y="4.4" width="10.4" height="2.1" rx="1.05" fill="#2b3240" />
        <rect x={side ? 7.4 : 4.4} y="4.7" width={side ? 5.2 : 7.2} height="1.5" rx="0.75" fill="#f2c94c" />
        <ellipse cx="6" cy="2.6" rx="1.9" ry="1" fill="#fff" opacity="0.55" />
      </g>
    );
  }

  return (
    <g>
      {/* headphone band and cups */}
      <path
        d="M2.9 6.2a5.1 5.1 0 0 1 10.2 0"
        fill="none"
        stroke={`url(#${uid}-cans)`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id={`${uid}-cans`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#7c4ddd" />
        </linearGradient>
      </defs>
      {side ? (
        <rect x="6.4" y="5.6" width="2.6" height="3.4" rx="1.3" fill="#8b5cf6" />
      ) : (
        <>
          <rect x="1.9" y="5.6" width="2.4" height="3.4" rx="1.2" fill="#8b5cf6" />
          <rect x="11.7" y="5.6" width="2.4" height="3.4" rx="1.2" fill="#8b5cf6" />
        </>
      )}
      <ellipse cx="6.2" cy="3.2" rx="2" ry="1.1" fill="#fff" opacity="0.18" />
    </g>
  );
}
