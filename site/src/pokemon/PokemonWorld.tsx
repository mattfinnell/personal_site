import { useCallback, useEffect, useRef, useState } from 'react';
import { DialogBox } from './DialogBox';
import { ENCOUNTER_CHANCE, VIEW_H, VIEW_W } from './constants';
import { objectAt, PLAYER_START, regionAt, tileAt } from './map';
import { chunkOf, prefetch } from './world/chunkStore';
import { RING, useWorld } from './world/useWorld';
import { Overworld } from './Overworld';
import { Character } from './characters';
import { renderPanel, type PanelState } from './panels/panelRegistry';
import { StartMenu } from './StartMenu';
import { TitleScreen } from './TitleScreen';
import { TouchControls } from './TouchControls';
import { useInput, type Button, type Press } from './useInput';
import { usePlayer } from './usePlayer';
import styles from './PokemonWorld.module.scss';

type Mode = 'title' | 'world' | 'dialog' | 'menu' | 'panel' | 'encounter';

const GRASS_ENCOUNTERS: Array<{ name: string; move: string }> = [
  { name: 'RACE CONDITION', move: 'IDEMPOTENCY' },
  { name: 'FLAKY TEST', move: 'DETERMINISM' },
  { name: 'LEGACY CRON', move: 'REWRITE' },
  { name: 'N+1 QUERY', move: 'EAGER LOAD' },
  { name: 'SCOPE CREEP', move: 'SAYING NO' },
];

/** Up in the passes you run into weather instead. */
const SNOW_ENCOUNTERS: Array<{ name: string; move: string }> = [
  { name: 'WHITEOUT', move: 'TREE RUN' },
  { name: 'CASCADE CONCRETE', move: 'BASE GRIND' },
  { name: 'LIFT LINE', move: 'SINGLES LANE' },
  { name: 'BOOTPACK', move: 'ONE MORE LAP' },
];

/** Out past the shore, swimming — five tiles of open water and back. */
const WATER_ENCOUNTERS: Array<{ name: string; move: string }> = [
  { name: 'MERGE CONFLICT', move: 'REBASE' },
  { name: 'RIP CURRENT', move: 'DEPLOY FREEZE' },
  { name: 'FERRY WAKE', move: 'TREAD WATER' },
  { name: 'DEADLOCK', move: 'RETRY WITH BACKOFF' },
];

const BOOT_BANNER = 'SEATTLE';

export function PokemonWorld() {
  const [mode, setMode] = useState<Mode>('title');
  const [press, setPress] = useState<Press>({ button: 'a', seq: 0 });
  const [advance, setAdvance] = useState(0);
  const [pages, setPages] = useState<string[]>([]);
  const [panel, setPanel] = useState<PanelState | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [panelOrigin, setPanelOrigin] = useState<Mode>('world');
  const [banner, setBanner] = useState<string | undefined>();
  const [battle, setBattle] = useState(false);
  const [steps, setSteps] = useState(0);
  const [scale, setScale] = useState(3);
  /** Set while a boarded trip is in flight — the destination's chunks stream in behind the wipe. */
  const [traveling, setTraveling] = useState<string | null>(null);

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const travelingRef = useRef(traveling);
  travelingRef.current = traveling;

  const regionRef = useRef(regionAt(PLAYER_START.x, PLAYER_START.y));

  // Read inside the input handler, which is not re-created per state change.
  const panelRef = useRef<PanelState | null>(null);
  const panelOriginRef = useRef<Mode>('world');

  // Filled in once useInput runs below; the walk loop only reads it per frame.
  const inputRef = useRef<ReturnType<typeof useInput> | null>(null);

  const openPanel = useCallback((next: PanelState, origin: Mode) => {
    setPanel(next);
    panelRef.current = next;
    setPanelOrigin(origin);
    panelOriginRef.current = origin;
    setMode('panel');
    // Walking through a gym door is what earns its badge.
    if (next.id === 'gym' && next.gymId) {
      setVisited((prev) => (prev.includes(next.gymId!) ? prev : [...prev, next.gymId!]));
    }
  }, []);

  const speak = useCallback((next: string[]) => {
    setPages(next);
    setMode('dialog');
  }, []);

  const onLand = useCallback(
    (x: number, y: number) => {
      setSteps((s) => s + 1);

      // Only sign-post a region the first time you cross into it.
      const region = regionAt(x, y);
      if (region !== regionRef.current) {
        regionRef.current = region;
        if (region) setBanner(region);
      }

      const obj = objectAt(x, y);
      if (obj?.trigger === 'enter' && obj.panel) {
        openPanel({ id: obj.panel, gymId: obj.gymId, stationId: obj.stationId }, 'world');
        return;
      }

      const tile = tileAt(x, y);
      const table =
        tile === ',' ? GRASS_ENCOUNTERS : tile === 'n' ? SNOW_ENCOUNTERS : tile === '~' ? WATER_ENCOUNTERS : undefined;
      if (table && Math.random() < ENCOUNTER_CHANCE) {
        const wild = table[Math.floor(Math.random() * table.length)];
        setMode('encounter');
        setBattle(true);
        setTimeout(() => {
          speak([
            `A wild ${wild.name} appeared!`,
            `MATT used ${wild.move}!\nIt's super effective!`,
            `The wild ${wild.name} fled.`,
          ]);
        }, 700);
      }
    },
    [openPanel, speak],
  );

  const player = usePlayer({
    canWalk: () => modeRef.current === 'world' && !travelingRef.current,
    heldDir: () => inputRef.current?.heldDir(),
    onLand,
  });

  // Streams the chunks around the player and keeps the events DB warm.
  const world = useWorld({ x: player.state.x, y: player.state.y });

  const interact = useCallback(() => {
    const front = player.facingTile();
    const obj = objectAt(front.x, front.y);
    if (obj?.pages) speak(obj.pages);
    else if (obj?.panel) openPanel({ id: obj.panel, gymId: obj.gymId, stationId: obj.stationId }, 'world');
  }, [player, speak, openPanel]);

  /**
   * Boards whatever was picked in the transit panel. A flight or a long
   * ferry ride can land somewhere the client has never streamed a single
   * chunk for, so the destination's chunks are kicked off loading the
   * instant the trip is chosen — under a brief wipe, same idea as walking
   * up to a chunk seam, just given a head start instead of a stall.
   */
  const onTravel = useCallback(
    (dest: { x: number; y: number }, label: string) => {
      const { cx, cy } = chunkOf(dest.x, dest.y);
      prefetch(cx, cy, RING);

      setPanel(null);
      panelRef.current = null;
      setMode('world');
      setTraveling(label);

      window.setTimeout(() => {
        player.teleportTo(dest.x, dest.y, 'up');
        regionRef.current = regionAt(dest.x, dest.y);
        setBanner(label);
        setTraveling(null);
      }, 550);
    },
    [player],
  );

  const handleButton = useCallback(
    (button: Button) => {
      if (travelingRef.current) return;
      setPress((prev) => ({ button, seq: prev.seq + 1 }));

      const current = modeRef.current;

      // M is a global toggle: open the region map, or close it again.
      if (button === 'map') {
        if (current === 'panel' && panelRef.current?.id === 'map') {
          setPanel(null);
          panelRef.current = null;
          setMode(panelOriginRef.current === 'menu' ? 'menu' : 'world');
        } else if (current === 'world' || current === 'menu') {
          openPanel({ id: 'map' }, current);
        }
        return;
      }

      if (current === 'world') {
        if (button === 'a') interact();
        else if (button === 'start') setMode('menu');
      } else if (current === 'dialog' && button === 'a') {
        setAdvance((a) => a + 1);
      }
    },
    [interact, openPanel],
  );

  const input = useInput(handleButton);
  inputRef.current = input;

  useEffect(() => {
    const resize = () => {
      const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
      const padHeight = coarse ? 176 : 56;
      const fit = Math.min(window.innerWidth / VIEW_W, (window.innerHeight - padHeight) / VIEW_H);
      setScale(Math.max(1, Math.floor(fit * 2) / 2));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (mode !== 'world' || !banner) return;
    const timer = setTimeout(() => setBanner(undefined), 3200);
    return () => clearTimeout(timer);
  }, [mode, banner]);

  const start = () => {
    setMode('world');
    setBanner(BOOT_BANNER);
  };

  const closePanel = () => {
    setPanel(null);
    panelRef.current = null;
    setMode(panelOrigin === 'menu' ? 'menu' : 'world');
  };

  return (
    <div className={styles.shell}>
      <div className={styles.stage} style={{ width: VIEW_W * scale, height: VIEW_H * scale }}>
        <div className={styles.screen} style={{ transform: `scale(${scale})` }}>
          <Overworld
            player={player.state}
            banner={mode === 'world' ? banner : undefined}
            version={world.version}
          />

          {/* Diorama framing — darkens the edges the way the tilt-shift does. */}
          <div className={styles.vignette} />

          {mode === 'encounter' && <div className={styles.flash} />}

          {traveling && (
            <div className={styles.travelWipe}>
              <span>{traveling}</span>
            </div>
          )}

          {/* The battle backdrop stays up for the whole encounter exchange. */}
          {battle && mode === 'dialog' && (
            <div className={styles.battle}>
              <div className={styles.battleHero}>
                <Character id="hero" dir="up" />
              </div>
            </div>
          )}

          {mode === 'dialog' && (
            <DialogBox
              pages={pages}
              advanceSignal={advance}
              onDone={() => {
                setBattle(false);
                setMode('world');
              }}
            />
          )}

          {mode === 'menu' && (
            <StartMenu
              press={press}
              onOpen={(id, stationId) => openPanel({ id, stationId }, 'menu')}
              onClose={() => setMode('world')}
            />
          )}

          {mode === 'panel' &&
            panel &&
            renderPanel({
              panel,
              press,
              steps,
              visited,
              player: { x: player.state.x, y: player.state.y },
              onClose: closePanel,
              onTravel,
            })}

          {mode === 'title' && <TitleScreen press={press} onStart={start} />}
        </div>
      </div>

      <p className={styles.legend}>
        ARROWS / WASD move &middot; Z / ENTER = A &middot; X = B &middot; ESC = MENU &middot; M = MAP
      </p>

      <TouchControls onPress={input.press} onRelease={input.release} />
    </div>
  );
}
