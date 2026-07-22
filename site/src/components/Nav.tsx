import styles from './Nav.module.scss';

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#snow', label: 'Snow' },
  { href: '#music', label: 'Music' },
  { href: '#about', label: 'About' },
];

export function Nav() {
  return (
    <nav className={styles.nav}>
      <a href="#top" className={styles.brand}>
        <span className={styles.brandIcon}>
          <i className="ph-fill ph-mountains" />
        </span>
        Matt Finnell
      </a>
      {NAV_LINKS.map((link) => (
        <a key={link.href} href={link.href} className={styles.navLink}>
          {link.label}
        </a>
      ))}
      <span className={styles.coords}>47.75°N · 121.09°W</span>
    </nav>
  );
}
