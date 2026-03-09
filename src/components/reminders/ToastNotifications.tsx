import { useEffect, useState, useCallback } from 'react';
import { useNotificationStore } from '../../store';
import styles from './ToastNotifications.module.css';

interface Toast {
  id: string;
  type: string;
  message: string;
  visible: boolean;
}

export function ToastNotifications() {
  const notifications = useNotificationStore((s) => s.notifications);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastCount, setLastCount] = useState(notifications.length);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (notifications.length > lastCount) {
      const newOnes = notifications.slice(0, notifications.length - lastCount);
      const newToasts: Toast[] = newOnes.map((n) => ({
        id: n.id,
        type: n.type,
        message: n.message,
        visible: true,
      }));

      setToasts((prev) => [...newToasts, ...prev].slice(0, 5));

      for (const t of newToasts) {
        setTimeout(() => {
          setToasts((prev) =>
            prev.map((p) => (p.id === t.id ? { ...p, visible: false } : p))
          );
          setTimeout(() => removeToast(t.id), 300);
        }, 8000);
      }
    }
    setLastCount(notifications.length);
  }, [notifications.length]);

  if (toasts.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'reminder': return '\uD83D\uDD14';
      case 'overtime': return '\u23F1';
      case 'conflict': return '\u26A0\uFE0F';
      default: return '\u2139\uFE0F';
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'reminder': return 'var(--sf-title-bar-bg)';
      case 'overtime': return '#f59e0b';
      case 'conflict': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${styles.toast} ${toast.visible ? styles.toastVisible : styles.toastHidden}`}
          style={{ borderLeftColor: getColor(toast.type) }}
        >
          <span className={styles.icon}>{getIcon(toast.type)}</span>
          <span className={styles.message}>{toast.message}</span>
          <button className={styles.close} onClick={() => removeToast(toast.id)}>
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
