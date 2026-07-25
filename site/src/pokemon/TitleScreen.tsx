import { useEffect, useState } from 'react';
import { PixelSprite } from './PixelSprite';
import { HERO } from './sprites';
import { useButtonPress, type Press } from './useInput';
import styles from './TitleScreen.module.scss';

interface TitleScreenProps {
  press: Press;
  onStart: () => void;
}

export function TitleScreen({ press, onStart }: TitleScreenProps) {
  const [frame, setFrame] = useState(0);

  useButtonPress(press, () => onStart());

  useEffect(() => {
    const timer = setInterval(() => setFrame((f) => (f + 1) % 4), 240);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.title} onClick={onStart}>
      <div className={styles.sky}>
        <span className={styles.ridge} />
        <span className={styles.ridgeBack} />
      </div>

      <p className={styles.super}>MATT FINNELL</p>
      <h1 className={styles.logo}>
        <span className={styles.logoMain}>VERSION</span>
        <span className={styles.logoSub}>EMERALD PNW</span>
      </h1>

      <div className={styles.hero}>
        <PixelSprite rows={HERO.side[frame % 3]} />
      </div>

      <button type="button" className={styles.press} onClick={onStart}>
        PRESS START
      </button>
      <p className={styles.credits}>&copy; 2026 FINNELL &middot; ARROWS MOVE &middot; Z/ENTER = A</p>
    </div>
  );
}
