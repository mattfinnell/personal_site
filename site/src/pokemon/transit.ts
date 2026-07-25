/**
 * Transportation: real PNW transit, as a small graph of stations you can
 * physically walk up to and board. Each station lists the other stations it
 * connects to; the panel that renders this (`panels/TransitPanel.tsx`) just
 * walks that list and lets you pick one.
 *
 * Positions are not authored here — `world/region.ts` places every local
 * station relative to the town doors it already knows about, and flight
 * destinations are pinned to the real coordinate of the festival they name
 * (borrowed from `data/events.ts`, so there is one source of truth for where
 * a festival actually is).
 */

import { EVENT_BY_ID } from '../data/events';
import { FESTIVALS } from './festivals';

export type TransitMode = 'ferry' | 'sounder' | 'lightrail' | 'gondola' | 'flight';

export interface StationMeta {
  id: string;
  name: string;
  mode: TransitMode;
  /** Other station ids reachable directly from here. */
  connects: string[];
  note: string;
  /**
   * Real-world coordinate, looked up against Google Maps / each transit
   * agency's own published stop data. Set on every local station; flight
   * destinations get theirs from `flightLatLon` instead, since that has to
   * stay in sync with `data/events.ts` rather than being copied here.
   */
  lat?: number;
  lon?: number;
}

export const MODE_LABEL: Record<TransitMode, string> = {
  ferry: 'FERRY',
  sounder: 'SOUNDER',
  lightrail: 'LINK LIGHT RAIL',
  gondola: 'GONDOLA',
  flight: 'FLIGHT',
};

const LOCAL_STATIONS: StationMeta[] = [
  {
    id: 'ferry-edmonds',
    name: 'EDMONDS FERRY',
    mode: 'ferry',
    connects: ['ferry-kingston'],
    note: 'Auto & passenger. About 30 minutes across the Sound.',
    lat: 47.8107,
    lon: -122.3826,
  },
  {
    id: 'ferry-kingston',
    name: 'KINGSTON FERRY',
    mode: 'ferry',
    connects: ['ferry-edmonds'],
    note: 'Kitsap side. A boat runs back whenever you are ready.',
    lat: 47.794,
    lon: -122.4954,
  },
  {
    id: 'sounder-everett',
    name: 'EVERETT STATION',
    mode: 'sounder',
    connects: ['sounder-seattle'],
    note: 'North line. Rolls south along the water into King Street.',
    lat: 47.9749,
    lon: -122.1973,
  },
  {
    id: 'sounder-seattle',
    name: 'KING STREET STATION',
    mode: 'sounder',
    connects: ['sounder-everett', 'sounder-tacoma'],
    note: 'Downtown, under the clock tower.',
    lat: 47.5985,
    lon: -122.3299,
  },
  {
    id: 'sounder-tacoma',
    name: 'TACOMA DOME STATION',
    mode: 'sounder',
    connects: ['sounder-seattle'],
    note: 'South line terminus.',
    lat: 47.2397,
    lon: -122.4278,
  },
  {
    id: 'link-westlake',
    name: 'WESTLAKE STATION',
    mode: 'lightrail',
    connects: ['link-seatac', 'link-bellevue'],
    note: 'Downtown Seattle, under Pine Street.',
    lat: 47.6114,
    lon: -122.3372,
  },
  {
    id: 'link-seatac',
    name: 'SEA-TAC AIRPORT STATION',
    mode: 'lightrail',
    connects: ['link-westlake'],
    note: 'One elevator up from the gates.',
    lat: 47.4453,
    lon: -122.2969,
  },
  {
    id: 'link-bellevue',
    name: 'BELLEVUE DOWNTOWN STATION',
    mode: 'lightrail',
    connects: ['link-westlake', 'link-redmond'],
    note: 'Eastside, under the towers.',
    lat: 47.6153,
    lon: -122.1919,
  },
  {
    id: 'link-redmond',
    name: 'REDMOND TECH STATION',
    mode: 'lightrail',
    connects: ['link-bellevue'],
    note: 'End of the 2 Line, for now.',
    lat: 47.6447,
    lon: -122.1336,
  },
  {
    id: 'gondola-whistler-base',
    name: 'WHISTLER VILLAGE GONDOLA',
    mode: 'gondola',
    connects: ['gondola-whistler-summit'],
    note: 'Base of the village gondola.',
    lat: 50.1149,
    lon: -122.9574,
  },
  {
    id: 'gondola-whistler-summit',
    name: 'ROUNDHOUSE LODGE',
    mode: 'gondola',
    connects: ['gondola-whistler-base'],
    note: 'Peak2Peak platform — both mountains from up here.',
    lat: 50.0796,
    lon: -122.9541,
  },
  {
    id: 'gondola-crystal-base',
    name: 'CRYSTAL MOUNTAIN GONDOLA',
    mode: 'gondola',
    connects: ['gondola-crystal-summit'],
    note: 'Base area, Rainier at your back.',
    lat: 46.9354,
    lon: -121.4748,
  },
  {
    id: 'gondola-crystal-summit',
    name: 'SUMMIT HOUSE',
    mode: 'gondola',
    connects: ['gondola-crystal-base'],
    note: 'Best lunch view on the mountain.',
    lat: 46.9275,
    lon: -121.4784,
  },
  {
    id: 'seatac',
    name: 'SEA-TAC INTERNATIONAL',
    mode: 'flight',
    connects: [], // filled in below once the flight list exists
    note: 'Gates to the festival circuit.',
    lat: 47.4489,
    lon: -122.3094,
  },
];

/** Every festival with real coordinates that is not already reachable by road. */
const FLIGHT_STATIONS: StationMeta[] = FESTIVALS
  .filter((f) => !f.onMap && EVENT_BY_ID.has(f.id))
  .map((f) => ({
    id: `flight-${f.id}`,
    name: f.name,
    mode: 'flight' as const,
    connects: ['seatac'],
    note: f.where,
  }));

LOCAL_STATIONS.find((s) => s.id === 'seatac')!.connects = FLIGHT_STATIONS.map((s) => s.id);

export const STATION_META: StationMeta[] = [...LOCAL_STATIONS, ...FLIGHT_STATIONS];
export const STATION_META_BY_ID = new Map(STATION_META.map((s) => [s.id, s]));

/**
 * Not a real place — the menu's fast-travel entry. Its `connects` list is
 * every station on the map, so it works as a "call it in from anywhere"
 * option regardless of where the player is currently standing.
 */
export const HUB_STATION_ID = 'hub';
STATION_META_BY_ID.set(HUB_STATION_ID, {
  id: HUB_STATION_ID,
  name: 'TRAVEL',
  mode: 'flight',
  connects: STATION_META.map((s) => s.id),
  note: 'Fast travel to anywhere on the transit map.',
});

/** The real coordinate a flight station is named for, for `world/region.ts` to project. */
export function flightLatLon(stationId: string): { lat: number; lon: number } | undefined {
  const event = EVENT_BY_ID.get(stationId.replace(/^flight-/, ''));
  return event ? { lat: event.lat, lon: event.lon } : undefined;
}

export function isLocalStation(id: string): boolean {
  return LOCAL_STATIONS.some((s) => s.id === id);
}
