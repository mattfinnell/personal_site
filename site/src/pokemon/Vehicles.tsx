import { useEffect, useState } from 'react';
import { TILE } from './constants';
import { VEHICLES, vehiclePosition, type VehicleKind } from './vehicles';
import styles from './Vehicles.module.scss';

const KIND_CLASS: Record<VehicleKind, string> = {
  car: styles.car,
  ferry: styles.ferry,
  plane: styles.plane,
  train: styles.train,
};

interface VehiclesProps {
  originX: number;
  originY: number;
  cols: number;
  rows: number;
}

/** Ticks a handful of times a second — plenty smooth for things this small on screen. */
function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, []);
  return now / 1000;
}

export function Vehicles({ originX, originY, cols, rows }: VehiclesProps) {
  const t = useClock();

  return (
    <>
      {VEHICLES.map((vehicle) => {
        const pos = vehiclePosition(vehicle, t);
        if (pos.x < originX - 2 || pos.x > originX + cols + 2 || pos.y < originY - 2 || pos.y > originY + rows + 2) {
          return null;
        }
        return (
          <div
            key={vehicle.id}
            className={`${styles.vehicle} ${KIND_CLASS[vehicle.kind]}`}
            style={{ left: pos.x * TILE, top: pos.y * TILE, transform: `rotate(${pos.heading}deg)` }}
          />
        );
      })}
    </>
  );
}
