import { useNavigate } from 'react-router-dom';
import styles from './LandingPage.module.css';

const STEPS = [
  { title: 'Add Employees & Roles', desc: 'Set up your team members and their roles using the ribbon tabs.' },
  { title: 'Create and Assign Shifts', desc: 'Drag and drop shifts onto the calendar with conflict detection.' },
  { title: 'Export or Sync', desc: 'Export to Excel, ICS, PDF, or sync with Google Calendar.' },
];

const FEATURES = [
  'Multiple calendar views (Day, Week, Month, Timeline, Agenda, Year)',
  'Drag & drop shift management',
  'Google Calendar integration',
  'Reminders & notifications',
  'Recurring shifts',
  'Excel, ICS, PDF export',
  'Labor cost tracking',
  'Conflict detection',
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className={styles.landing}>
      <div className={styles.header}>
        <svg className={styles.headerIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Free Online Employee Scheduler
      </div>

      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>Free Online Employee Scheduler</h1>
        <p className={styles.heroSubtitle}>
          Create, manage, and share employee schedules for free.
          Drag-and-drop shifts, track costs, sync with Google Calendar.
        </p>

        <div className={styles.heroActions}>
          <div className={styles.uploadArea} onClick={() => { /* TODO: file upload */ }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2382F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            <span className={styles.uploadLabel}>Upload Schedule File</span>
            <span className={styles.uploadHint}>or drop JSON / ICS file here</span>
          </div>

          <span className={styles.orText}>or</span>

          <button className={styles.createButton} onClick={() => navigate('/editor')}>
            Create New Schedule
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>How It Works</h2>
        <div className={styles.steps}>
          {STEPS.map((step, i) => (
            <div key={i} className={styles.step}>
              <div className={styles.stepNumber}>{i + 1}</div>
              <div className={styles.stepTitle}>{step.title}</div>
              <div className={styles.stepDesc}>{step.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Key Features</h2>
        <div className={styles.features}>
          {FEATURES.map((feature, i) => (
            <div key={i} className={styles.feature}>
              <svg className={styles.featureIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span className={styles.featureText}>{feature}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.footerPromo}>
        <span className={styles.footerText}>Want professional scheduling in your app?</span>
        <a className={styles.footerCta} href="https://www.syncfusion.com/react-components/react-scheduler" target="_blank" rel="noopener noreferrer">
          Start Free Trial &rarr;
        </a>
        <a className={styles.footerLink} href="https://ej2.syncfusion.com/react/demos/#/material3/schedule/overview" target="_blank" rel="noopener noreferrer">
          View Demos
        </a>
      </div>
    </div>
  );
}
