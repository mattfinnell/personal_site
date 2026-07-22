import { RevealSection } from './RevealSection';
import { PhotoGrid } from './PhotoGrid';
import { photos } from '../data/photos';
import styles from './SnowSection.module.scss';

const HOME_HILLS = [
  { label: 'Stevens Pass', variant: 'fill-rust' as const },
  { label: 'Snoqualmie', variant: 'default' as const },
  { label: 'Baker', variant: 'default' as const },
  { label: 'Crystal', variant: 'default' as const },
  { label: 'Hood', variant: 'default' as const },
  { label: 'Whistler', variant: 'fill-pine' as const },
];

interface SnowSectionProps {
  onOpenPhoto: (index: number) => void;
}

export function SnowSection({ onOpenPhoto }: SnowSectionProps) {
  return (
    <RevealSection id="snow" className={styles.section}>
      <span className={styles.kicker}>
        <span className={styles.dot} />
        02 / Snow
      </span>
      <h2 className={styles.heading}>All-mountain freestyle, PNW born.</h2>
      <p className={styles.body}>
        Trees, park, and everything in between. If it snows in the Cascades — or a little further north —
        I&apos;m probably there. Home hills and regular haunts:
      </p>

      <div className={styles.chipRow}>
        {HOME_HILLS.map((hill) => (
          <span
            key={hill.label}
            className={
              hill.variant === 'fill-rust'
                ? `${styles.chip} ${styles.chipFillRust}`
                : hill.variant === 'fill-pine'
                  ? `${styles.chip} ${styles.chipFillPine}`
                  : styles.chip
            }
          >
            {hill.variant === 'fill-rust' && <i className="ph-fill ph-snowflake" />}
            {hill.variant === 'fill-pine' && <span className={styles.chipDiamond} />}
            {hill.label}
          </span>
        ))}
      </div>

      <PhotoGrid photos={photos} onOpen={onOpenPhoto} />
      <p className={styles.hint}>
        <i className="ph ph-image" />
        Drop your own shots into any tile — click to view full size.
      </p>
    </RevealSection>
  );
}
