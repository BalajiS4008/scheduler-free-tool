import { useState, useRef, useEffect } from 'react';
import { useSettingsStore, useNotificationStore } from '../../store';
import styles from './StatusBar.module.css';

interface StatusBarProps {
  shifts: number;
  hours: number;
  cost: number;
  conflicts: number;
}

export function StatusBar({ shifts, hours, cost, conflicts }: StatusBarProps) {
  const googleConnected = useSettingsStore((s) => s.googleConnected);
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.getUnreadCount)();
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const removeNotification = useNotificationStore((s) => s.removeNotification);

  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className={styles.statusBar}>
      <div className={styles.stats}>
        <span className={styles.stat}>Shifts: {shifts}</span>
        <div className={styles.divider} />
        <span className={styles.stat}>Total Hours: {hours.toFixed(1)}h</span>
        <div className={styles.divider} />
        <span className={styles.stat}>Labor Cost: ${cost.toLocaleString()}</span>
        <div className={styles.divider} />
        <span className={`${styles.stat} ${conflicts > 0 ? styles.conflictBadgeWarning : styles.conflictBadge}`}>
          Conflicts: {conflicts} {conflicts === 0 ? '\u2713' : '\u26A0'}
        </span>
      </div>

      <div className={styles.spacer} />

      <div className={styles.indicators}>
        {googleConnected && (
          <span className={styles.syncBadge}>
            <span className={styles.syncDot} />
            Google: Synced
          </span>
        )}

        <div className={styles.notificationWrapper} ref={dropdownRef}>
          <button
            className={styles.bellButton}
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span className={styles.bellBadge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notificationHeader}>
                <span className={styles.notificationTitle}>Notifications</span>
                {notifications.length > 0 && (
                  <button className={styles.markAllBtn} onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <div className={styles.notificationList}>
                {notifications.length === 0 ? (
                  <div className={styles.notificationEmpty}>No notifications</div>
                ) : (
                  notifications.slice(0, 20).map((n) => (
                    <div
                      key={n.id}
                      className={`${styles.notificationItem} ${!n.read ? styles.notificationUnread : ''}`}
                      onClick={() => markRead(n.id)}
                    >
                      <span className={styles.notificationIcon}>
                        {n.type === 'overtime' ? '\u23F1' : n.type === 'conflict' ? '\u26A0' : n.type === 'reminder' ? '\uD83D\uDD14' : '\u2139'}
                      </span>
                      <div className={styles.notificationContent}>
                        <div className={styles.notificationMsg}>{n.message}</div>
                        <div className={styles.notificationTime}>{formatTime(n.timestamp)}</div>
                      </div>
                      <button
                        className={styles.notificationDismiss}
                        onClick={(e) => { e.stopPropagation(); removeNotification(n.id); }}
                      >
                        &times;
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <span className={styles.indicator}>Zoom: 100%</span>
      </div>
    </div>
  );
}
