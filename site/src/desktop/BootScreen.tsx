import { useEffect, useState } from 'react';
import styles from './BootScreen.module.scss';

const LINES = [
  "MATT-OS (c) 2026 Finnell Industries",
  '',
  'MFINNELL-DDR  0xA0002C12  0xF2C5AE0B',
  '',
  'Memory test        : 65535kb OK',
  "Device name        : Not My Computer",
  'NUMBER OF DRIVES   : ERR:NOT_ENOUGH',
  '',
  'Detecting PRIMARY drive (WORK)....... SUCCESS',
  'Detecting EXTERNAL drive (SNOW)...... SUCCESS',
  'Detecting EXTERNAL drive (MUSIC)...... SUCCESS',
  '...DEBUG: These actually loaded?!',
  '',
  'Loading render pipeline.............. OK',
  'Loading audio drivers................ SICK',
  '',
  'Initializing OS....................... SUCCESS',
];

const MIN_LINE_DELAY = 250;
const MAX_LINE_DELAY = 650;
const MAX_DOT_DELAY = 150;
const TITLE_TICK_DELAY = 200;
const TITLE_JITTER_ALPHA = 1;

function nextLineDelay(line: string) {
  if (line === '') return 60;
  return MIN_LINE_DELAY + Math.random() * (MAX_LINE_DELAY - MIN_LINE_DELAY);
}

interface ProgressLine {
  prefix: string;
  dotCount: number;
  suffix: string;
}

function parseProgressLine(line: string): ProgressLine | null {
  const match = line.match(/^(.*?)(\.{2,})(.*)$/);
  if (!match) return null;
  const [, prefix, dots, suffix] = match;
  return { prefix, dotCount: dots.length, suffix };
}

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [doneLines, setDoneLines] = useState(0);
  const [dotProgress, setDotProgress] = useState(0);
  const ready = doneLines >= LINES.length;

  useEffect(() => {
    if (ready) return;
    const line = LINES[doneLines];
    const progress = parseProgressLine(line);

    if (!progress) {
      const timeout = setTimeout(() => setDoneLines((d) => d + 1), nextLineDelay(line));
      return () => clearTimeout(timeout);
    }

    if (dotProgress < progress.dotCount) {
      const timeout = setTimeout(() => setDotProgress((d) => d + 1), Math.random() * MAX_DOT_DELAY);
      return () => clearTimeout(timeout);
    }

    const timeout = setTimeout(() => {
      setDoneLines((d) => d + 1);
      setDotProgress(0);
    }, nextLineDelay(line));
    return () => clearTimeout(timeout);
  }, [doneLines, dotProgress, ready]);

  useEffect(() => {
    if (!ready) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') onDone();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ready, onDone]);

  useEffect(() => {
    const originalTitle = document.title;
    const prefix = 'LOG: ';
    const word = 'booting';
    let count = 0;
    let timeout: ReturnType<typeof setTimeout>;
    document.title = prefix + word.slice(0, 1);
    const tick = () => {
      timeout = setTimeout(() => {
        count = (count % word.length) + 1;
        document.title = prefix + word.slice(0, count);
        tick();
      }, TITLE_TICK_DELAY * (1 + Math.random() * TITLE_JITTER_ALPHA));
    };
    tick();
    return () => {
      clearTimeout(timeout);
      document.title = originalTitle;
    };
  }, []);

  const currentLine = !ready ? LINES[doneLines] : undefined;
  const currentProgress = currentLine ? parseProgressLine(currentLine) : null;

  return (
    <div className={styles.boot}>
      <pre className={styles.text}>
        {LINES.slice(0, doneLines).map((line, i) => (
          <span key={i}>
            {line}
            {'\n'}
          </span>
        ))}
        {currentProgress && (
          <span>
            {currentProgress.prefix}
            {'.'.repeat(Math.min(dotProgress, currentProgress.dotCount))}
            {dotProgress >= currentProgress.dotCount ? currentProgress.suffix : ''}
          </span>
        )}
        {ready ? (
          <span className={styles.prompt}>
            {'\n'}
            Press ENTER to continue_
          </span>
        ) : (
          <span className={styles.cursor}>_</span>
        )}
      </pre>
      {ready && (
        <button type="button" className={styles.continueBtn} onClick={onDone} autoFocus>
          Continue to MATT-OS
        </button>
      )}
    </div>
  );
}
