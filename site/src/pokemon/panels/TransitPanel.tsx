import { STATION_POS } from '../map';
import { MODE_LABEL, STATION_META_BY_ID } from '../transit';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface TransitPanelProps {
  stationId: string;
  press: Press;
  onTravel: (dest: { x: number; y: number }, label: string) => void;
  onClose: () => void;
}

/** Wherever a station's own `connects` list leads — one board, one ride. */
export function TransitPanel({ stationId, press, onTravel, onClose }: TransitPanelProps) {
  const station = STATION_META_BY_ID.get(stationId);
  const destinations = (station?.connects ?? [])
    .map((id) => STATION_META_BY_ID.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const board = (i: number) => {
    const dest = destinations[i];
    const pos = dest && STATION_POS.get(dest.id);
    if (dest && pos) onTravel(pos, dest.name);
  };

  const { index, setIndex, activeRef } = useListNav({
    length: Math.max(destinations.length, 1),
    press,
    onCancel: onClose,
    onSelect: board,
  });

  if (!station) {
    return (
      <PanelFrame title="TRANSIT" onClose={onClose}>
        <p className={styles.detailText}>Nothing here.</p>
      </PanelFrame>
    );
  }

  return (
    <PanelFrame title={station.name} onClose={onClose}>
      <p className={styles.detailText}>{station.note}</p>

      {destinations.length === 0 ? (
        <p className={styles.hint}>No connections from here.</p>
      ) : (
        <>
          <p className={styles.sectionLabel}>DESTINATIONS</p>
          <ul className={styles.list}>
            {destinations.map((dest, i) => (
              <li key={dest.id}>
                <button
                  type="button"
                  ref={i === index ? (el) => (activeRef.current = el) : undefined}
                  className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => {
                    setIndex(i);
                    board(i);
                  }}
                >
                  {dest.name}
                  <span className={styles.rowMeta}>{MODE_LABEL[dest.mode]}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className={styles.detail}>
            <p className={styles.detailText}>{destinations[index]?.note}</p>
            <p className={styles.hint}>A: BOARD</p>
          </div>
        </>
      )}
    </PanelFrame>
  );
}
