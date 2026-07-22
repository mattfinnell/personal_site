import styles from './Footer.module.scss';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <i className="ph-fill ph-mountains" />
        PNW Local
      </div>
      <div className={styles.meta}>Matt Finnell — engineer · snowboarder · musician</div>
    </footer>
  );
}
