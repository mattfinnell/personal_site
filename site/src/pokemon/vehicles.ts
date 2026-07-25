/**
 * Decorative transportation: a handful of vehicles looping fixed routes
 * through the region, in world tile coordinates. Purely visual — nothing
 * about them is simulated beyond "where are you along this polyline right
 * now" — but a car crossing I-90, a ferry working the Sound and a plane
 * climbing out of SEA-TAC are what make the highways and piers read as
 * infrastructure instead of paint.
 */

import { GYM_BY_ID } from './gyms';
import { toWorld } from './world/anchor';

export type VehicleKind = 'car' | 'ferry' | 'plane' | 'train';

export interface Vehicle {
  id: string;
  kind: VehicleKind;
  /** World-tile waypoints the vehicle ping-pongs between. */
  waypoints: Array<{ x: number; y: number }>;
  /** Tiles per second. */
  speed: number;
}

function local(x: number, y: number) {
  return toWorld(x, y);
}

const seattle = GYM_BY_ID.get('seattle')!.door;
const bellevue = GYM_BY_ID.get('bellevue')!.door;
const snoqualmie = GYM_BY_ID.get('snoqualmie')!.door;
const gorge = GYM_BY_ID.get('gorge')!.door;
const bellingham = GYM_BY_ID.get('bellingham')!.door;

export const VEHICLES: Vehicle[] = [
  {
    id: 'ferry-sound',
    kind: 'ferry',
    waypoints: [local(seattle.x - 9, seattle.y - 15), local(seattle.x - 9, seattle.y + 4)],
    speed: 1.4,
  },
  {
    id: 'plane-seatac',
    kind: 'plane',
    waypoints: [local(seattle.x - 2, seattle.y - 6), local(seattle.x + 14, seattle.y - 30)],
    speed: 5,
  },
  {
    id: 'car-i90',
    kind: 'car',
    waypoints: [local(seattle.x, seattle.y), local(bellevue.x, bellevue.y), local(snoqualmie.x, snoqualmie.y), local(gorge.x, gorge.y)],
    speed: 3.5,
  },
  {
    id: 'train-cascades',
    kind: 'train',
    waypoints: [local(bellingham.x + 2, bellingham.y), local(seattle.x + 2, seattle.y)],
    speed: 2.5,
  },
];

/** Position (and heading) of a vehicle at a moment in time, ping-ponging along its route. */
export function vehiclePosition(vehicle: Vehicle, t: number): { x: number; y: number; heading: number } {
  const { waypoints, speed } = vehicle;
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    segLengths.push(d);
    total += d;
  }
  if (total === 0) return { ...waypoints[0], heading: 0 };

  const duration = total / speed;
  const cycle = (t % (duration * 2) + duration * 2) % (duration * 2);
  const forward = cycle <= duration;
  const along = (forward ? cycle : duration * 2 - cycle) * speed;

  let remaining = along;
  for (let i = 0; i < segLengths.length; i += 1) {
    const len = segLengths[i];
    if (remaining <= len || i === segLengths.length - 1) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const p = len === 0 ? 0 : Math.min(1, remaining / len);
      const heading = Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI) + (forward ? 0 : 180);
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, heading };
    }
    remaining -= len;
  }
  return { ...waypoints[waypoints.length - 1], heading: 0 };
}
