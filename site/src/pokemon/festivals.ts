/**
 * The Elite Four: the big festivals. THE GORGE is home region and sits on the
 * map itself; the rest are out of region, reached from SEA-TAC in Seattle.
 *
 * Add more slots freely — the panel and the map both read this list.
 */

export interface Festival {
  id: string;
  name: string;
  where: string;
  when: string;
  note: string;
  /** True when the festival has an actual location on the region map. */
  onMap?: boolean;
}

export const FESTIVALS: Festival[] = [
  {
    id: 'gorge',
    name: 'THE GORGE',
    where: 'GEORGE, WA',
    when: 'ALL SUMMER',
    note: 'Home region. Columbia at your back, the amphitheatre in front of you.',
    onMap: true,
  },
  {
    id: 'electric-forest',
    name: 'ELECTRIC FOREST',
    where: 'ROTHBURY, MI',
    when: 'LATE JUNE',
    note: 'Trees strung with lights. The forest does not close until sunrise.',
  },
  {
    id: 'hulaween',
    name: 'HULAWEEN',
    where: 'LIVE OAK, FL',
    when: 'HALLOWEEN',
    note: 'Spanish moss, costumes, and Suwannee running all weekend.',
  },
  {
    id: 'edc',
    name: 'EDC',
    where: 'LAS VEGAS, NV',
    when: 'MAY',
    note: 'Dusk till dawn at the Speedway, under the owl.',
  },
  {
    id: 'ultra',
    name: 'ULTRA',
    where: 'MIAMI, FL',
    when: 'MARCH',
    note: 'Bayfront Park, with Miami Music Week wall to wall around it.',
  },
  {
    id: 'tbd',
    name: '- ADD FEST -',
    where: '???',
    when: '???',
    note: 'Reserved slot. Drop the next one into src/pokemon/festivals.ts.',
  },
];
