import { RevealSection } from './RevealSection';
import styles from './MusicSection.module.scss';

export function MusicSection() {
  return (
    <RevealSection id="music" className={styles.section}>
      <span className={styles.kicker}>
        <span className={styles.dot} />
        03 / Music
      </span>
      <div className={styles.grid}>
        <div>
          <h2 className={styles.heading}>Producer &amp; DJ after hours.</h2>
          <p className={styles.body}>
            Making tracks and playing them out. I host events with the{' '}
            <strong className={styles.strong}>White Rabbit Group</strong> and keep a steady stream of new
            material on SoundCloud.
          </p>
          <div className={styles.eqRow}>
            <span className={styles.eq}>
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className={styles.eqLabel}>White Rabbit Group · Event Host</span>
          </div>
          <div className={styles.ctaRow}>
            <a href="https://soundcloud.com/mattfinnell" target="_blank" rel="noopener" className={styles.btn}>
              <i className="ph ph-soundcloud-logo" /> SoundCloud
            </a>
          </div>
        </div>
        <div className={styles.playerFrame}>
          <iframe
            title="SoundCloud player"
            width="100%"
            height="360"
            scrolling="no"
            frameBorder="no"
            src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/mattfinnell&color=%23bb552b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false"
          />
        </div>
      </div>
    </RevealSection>
  );
}
