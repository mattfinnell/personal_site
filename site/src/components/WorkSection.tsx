import { workEntries } from '../data/links';
import { RevealSection } from './RevealSection';
import { WorkCard } from './WorkCard';
import { WorkGraph } from './WorkGraph';
import styles from './WorkSection.module.scss';

export function WorkSection() {
  return (
    <RevealSection id="work" className={styles.section}>
      <span className={styles.kicker}>
        <span className={styles.dot} />
        01 / Work
      </span>
      <h2 className={styles.heading}>I'm A Generalist. I bias towards Breadth Over Depth</h2>
      <WorkGraph />
      <div className={styles.cardGrid}>
        {workEntries.map((entry) => (
          <WorkCard key={entry.title} entry={entry} />
        ))}
      </div>
    </RevealSection>
  );
}
