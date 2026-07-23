import styles from './ReadmeWindow.module.scss';

export function ReadmeWindow() {
  return (
    <div className={styles.readme}>
      <p>
        so...why does my portfolio look like a computer from 1998? I saw Glass Animals&apos; old &quot;Open
        Source&quot; site and couldn&apos;t stop thinking about how much better a desktop-as-a-website feels than
        another scroll of div soup.
      </p>
      <p>this is an experiment branch — poking at windows, dragging them around, stacking them up. nothing here is final.</p>
      <p>double-click the icons on the left to open stuff. drag windows by the title bar. close with the x.</p>
    </div>
  );
}
