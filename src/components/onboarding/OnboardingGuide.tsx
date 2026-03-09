import { useState, useEffect } from 'react';
import styles from './OnboardingGuide.module.css';

const STEPS = [
  {
    title: 'Welcome to Scheduler!',
    message: 'This quick guide will show you around. Click Next to continue.',
    target: null,
  },
  {
    title: 'Employees Tab',
    message: 'Start by adding your team members here. Each employee gets a color, role assignments, and wage settings.',
    target: 'employees',
  },
  {
    title: 'Roles Tab',
    message: 'Define job roles like Server, Kitchen, Manager. Each role has a default hourly rate and color.',
    target: 'roles',
  },
  {
    title: 'Locations Tab',
    message: 'Add your work locations with addresses and operating hours.',
    target: 'locations',
  },
  {
    title: 'Schedule Tab',
    message: 'Navigate dates, switch views, and create new shifts. Double-click on the calendar to quickly add shifts.',
    target: 'schedule',
  },
  {
    title: 'File Tab',
    message: 'Import/export schedules, print, or load test data to explore the app instantly.',
    target: 'file',
  },
  {
    title: 'You\'re all set!',
    message: 'Try File > Load Test Data to see the scheduler in action with sample employees and shifts.',
    target: null,
  },
];

const STORAGE_KEY = 'scheduler-onboarding-completed';

export function OnboardingGuide() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem(STORAGE_KEY);
    if (!completed) {
      // Small delay so the UI renders first
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!visible) return null;

  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem(STORAGE_KEY, 'true');
      setVisible(false);
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setVisible(false);
  };

  return (
    <>
      <div className={styles.overlay} onClick={handleSkip} />
      <div className={styles.tooltip}>
        <div className={styles.stepIndicator}>
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`${styles.dot} ${i === step ? styles.dotActive : ''} ${i < step ? styles.dotDone : ''}`}
            />
          ))}
        </div>
        <div className={styles.title}>{currentStep.title}</div>
        <div className={styles.message}>{currentStep.message}</div>
        <div className={styles.actions}>
          <button className={styles.skipBtn} onClick={handleSkip}>
            Skip Tour
          </button>
          <button className={styles.nextBtn} onClick={handleNext}>
            {isLast ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </>
  );
}
