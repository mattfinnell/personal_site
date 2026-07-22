import type { ReactNode } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from './RevealSection.module.scss';

interface RevealSectionProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

export function RevealSection({ id, className, children }: RevealSectionProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const classes = [styles.section, isVisible ? styles.isVisible : '', className].filter(Boolean).join(' ');

  return (
    <section id={id} ref={ref} className={classes}>
      {children}
    </section>
  );
}
