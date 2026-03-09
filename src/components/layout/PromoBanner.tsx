import styles from './PromoBanner.module.css';

interface PromoBannerProps {
  onDismiss: () => void;
}

export function PromoBanner({ onDismiss }: PromoBannerProps) {
  return (
    <div className={styles.banner}>
      <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>

      <span className={styles.text}>
        Want professional scheduling in your app?{' '}
        <span className={styles.textBold}>Try our Scheduler SDK</span>
        {' '}&mdash; build, manage, and optimize!
      </span>

      <div className={styles.spacer} />

      <a
        className={styles.ctaButton}
        href="https://www.syncfusion.com/react-components/react-scheduler"
        target="_blank"
        rel="noopener noreferrer"
      >
        Start Free Trial &rarr;
      </a>

      <a
        className={styles.linkButton}
        href="https://ej2.syncfusion.com/react/demos/#/material3/schedule/overview"
        target="_blank"
        rel="noopener noreferrer"
      >
        View Demos
      </a>

      <button className={styles.dismissButton} onClick={onDismiss} title="Dismiss">
        &times;
      </button>
    </div>
  );
}
