import { aboutLinks } from '../../data/links';
import styles from './AboutWindow.module.scss';

export function AboutWindow() {
  return (
    <div className={styles.about}>
      <p>
        Hey, I&apos;m Matt — a fullstack engineer out of the PNW. I map problems into software, ride all-mountain
        freestyle when the snow&apos;s good, and produce &amp; DJ the rest of the time.
      </p>
      <p>Always up for a good engineering problem, a powder day, or a late set. Reach out:</p>
      <ul className={styles.links}>
        {aboutLinks.map((link) => (
          <li key={link.href}>
            <a href={link.href} target="_blank" rel="noopener">
              <i className={link.icon} /> {link.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
