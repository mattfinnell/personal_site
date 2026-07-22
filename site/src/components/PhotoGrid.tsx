import type { Photo } from '../types';
import { PhotoTile } from './PhotoTile';
import styles from './PhotoGrid.module.scss';

interface PhotoGridProps {
  photos: Photo[];
  onOpen: (index: number) => void;
}

export function PhotoGrid({ photos, onOpen }: PhotoGridProps) {
  return (
    <div className={styles.grid}>
      {photos.map((photo, i) => (
        <PhotoTile key={photo.id} photo={photo} onClick={() => onOpen(i)} />
      ))}
    </div>
  );
}
