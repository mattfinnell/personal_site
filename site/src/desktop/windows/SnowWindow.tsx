import { photos } from '../../data/photos';
import type { WindowManager } from '../useWindowManager';
import styles from './SnowWindow.module.scss';

export function SnowWindow({ manager }: { manager: WindowManager }) {
  return (
    <div className={styles.grid}>
      {photos.map((photo) => (
        <button
          key={photo.id}
          type="button"
          className={styles.tile}
          onDoubleClick={() =>
            manager.open({
              kind: 'photo',
              title: `${photo.mtn}.jpg`,
              icon: 'ph ph-image',
              width: 320,
              height: 260,
              payload: { mtn: photo.mtn },
            })
          }
        >
          <span className={styles.thumb}>
            <i className="ph ph-image" />
          </span>
          <span className={styles.caption}>{photo.mtn}</span>
        </button>
      ))}
    </div>
  );
}
