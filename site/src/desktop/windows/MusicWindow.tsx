import styles from './MusicWindow.module.scss';

export function MusicWindow() {
  return (
    <div className={styles.player}>
      <p className={styles.blurb}>
        Producer &amp; DJ after hours. I host events with the White Rabbit Group and keep a steady stream of new
        material on SoundCloud.
      </p>
      <iframe
        title="SoundCloud player"
        width="100%"
        height="220"
        scrolling="no"
        frameBorder="no"
        src="https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/mattfinnell&color=%23bb552b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false"
      />
    </div>
  );
}
