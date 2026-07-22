import { RevealSection } from './RevealSection';
import { LinkCard } from './LinkCard';
import { aboutLinks } from '../data/links';
import styles from './AboutSection.module.scss';

export function AboutSection() {
  return (
    <RevealSection id="about" className={styles.section}>
      <span className={styles.kicker}>
        <span className={styles.dot} />
        About &amp; links
      </span>
      <h2 className={styles.heading}>Let&apos;s build, ride, or make something loud.</h2>
      <p className={styles.body}>
        Always up for a good engineering problem, a powder day, or a late set. If any of the above sounds like
        your kind of thing, reach out.
      </p>
      <div className={styles.linkGrid}>
        {aboutLinks.map((link) => (
          <LinkCard key={link.href} {...link} />
        ))}
      </div>
    </RevealSection>
  );
}
