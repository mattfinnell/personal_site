import styles from './Hero.module.scss';
import { RevealSection } from './RevealSection';

const RIDGE_POINTS = '0,80 90,58 170,66 250,30 330,44 420,12 500,40 600,26 700,58 800,44 900,72';

export function Hero() {
  return (
    <RevealSection id="top-hero" className={styles.hero}>
      <span className={styles.kicker}>
        <span className={styles.kickerTri} />
        Pacific Northwest · Elev 1,235 m
      </span>
      <h1 className={styles.heading}>Building Apps, Chasing Pow, Bumping Beats.</h1>
      <svg className={styles.ridgeline} viewBox="0 0 900 90" preserveAspectRatio="none">
        <polyline
          className={styles.dash}
          points={RIDGE_POINTS}
          fill="none"
          stroke="var(--rust)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeDasharray="6 7"
        />
        <polyline points={RIDGE_POINTS} fill="none" stroke="var(--line-2)" strokeWidth={1} />
        <circle cx={420} cy={12} r={4.5} fill="var(--rust)" />
      </svg>
      <div className={styles.ctaRow}>
        <a href="#work" className={`${styles.btn} ${styles.btnPrimary}`}>
          See my work <i className="ph ph-arrow-down" />
        </a>
        <a
          href="https://github.com/mattfinnell"
          target="_blank"
          rel="noopener"
          className={`${styles.btn} ${styles.btnOutline}`}
        >
          <i className="ph ph-github-logo" /> GitHub
        </a>
      </div>
    </RevealSection>
  );
}
