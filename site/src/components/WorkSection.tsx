import { RevealSection } from './RevealSection';
import { WorkCard } from './WorkCard';
import { workEntries } from '../data/links';
import styles from './WorkSection.module.scss';

export function WorkSection() {
  return (
    <RevealSection id="work" className={styles.section}>
      <span className={styles.kicker}>
        <span className={styles.dot} />
        01 / Work
      </span>
      <h2 className={styles.heading}>I build fullstack products, end to end.</h2>
      <p className={styles.body}>
        From zero-to-one startups to systems at scale. I care about the whole route — data model, API, pixels,
        and the feeling of using it.
      </p>
      <div className={styles.cardGrid}>
        {workEntries.map((entry) => (
          <WorkCard key={entry.title} entry={entry} />
        ))}
      </div>
    </RevealSection>
  );
}
