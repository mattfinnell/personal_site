import { GYM_BY_ID } from '../gyms';
import type { PanelId } from '../types';
import type { Press } from '../useInput';
import { FestivalPanel } from './FestivalPanel';
import { GymListPanel } from './GymListPanel';
import { GymPanel } from './GymPanel';
import { LinksPanel } from './LinksPanel';
import { MapPanel } from './MapPanel';
import { MusicPanel } from './MusicPanel';
import { SnowPanel } from './SnowPanel';
import { TrainerPanel } from './TrainerPanel';
import { TransitPanel } from './TransitPanel';
import { WorkPanel } from './WorkPanel';

export interface PanelState {
  id: PanelId;
  /** Set when `id` is 'gym' — which town's page to show. */
  gymId?: string;
  /** Set when `id` is 'transit' — which station's page to show. */
  stationId?: string;
}

interface RenderArgs {
  panel: PanelState;
  press: Press;
  steps: number;
  visited: string[];
  /** Current player tile, for the "you are here" marker on the map. */
  player: { x: number; y: number };
  onClose: () => void;
  /** Boards a ferry/train/gondola/flight — teleports the player and closes the panel. */
  onTravel: (dest: { x: number; y: number }, label: string) => void;
}

export function renderPanel({ panel, press, steps, visited, player, onClose, onTravel }: RenderArgs) {
  switch (panel.id) {
    case 'gym': {
      const gym = panel.gymId ? GYM_BY_ID.get(panel.gymId) : undefined;
      return gym ? <GymPanel gym={gym} press={press} onClose={onClose} /> : null;
    }
    case 'transit': {
      const stationId = panel.stationId ?? 'seatac';
      return <TransitPanel stationId={stationId} press={press} onTravel={onTravel} onClose={onClose} />;
    }
    case 'festivals':
      return <FestivalPanel press={press} onClose={onClose} />;
    case 'map':
      return <MapPanel press={press} visited={visited} player={player} onClose={onClose} />;
    case 'gymList':
      return <GymListPanel press={press} visited={visited} onClose={onClose} />;
    case 'work':
      return <WorkPanel press={press} onClose={onClose} />;
    case 'snow':
      return <SnowPanel press={press} onClose={onClose} />;
    case 'music':
      return <MusicPanel press={press} onClose={onClose} />;
    case 'links':
      return <LinksPanel press={press} onClose={onClose} />;
    case 'trainer':
      return <TrainerPanel press={press} onClose={onClose} steps={steps} visited={visited} />;
    default:
      return null;
  }
}
