import type { ReactNode } from 'react';
import styles from './MainCanvas.module.css';

interface MainCanvasProps {
  children?: ReactNode;
}

export function MainCanvas({ children }: MainCanvasProps) {
  return (
    <div className={styles.canvas}>
      <div className={styles.surface}>
        {children}
      </div>
    </div>
  );
}
