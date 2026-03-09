import { useState, useRef, useEffect } from 'react';
import styles from './TitleBar.module.css';

interface TitleBarProps {
  name: string;
  onNameChange: (name: string) => void;
  onBack: () => void;
  onImport?: () => void;
  onExport?: () => void;
  onExportCSV?: () => void;
  onExportICS?: () => void;
  onPrint?: () => void;
}

export function TitleBar({ name, onNameChange, onBack, onImport, onExport, onExportCSV, onExportICS, onPrint }: TitleBarProps) {
  const [editName, setEditName] = useState(name);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEditName(name);
  }, [name]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBlur = () => {
    const trimmed = editName.trim();
    if (trimmed && trimmed !== name) {
      onNameChange(trimmed);
    } else {
      setEditName(name);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setEditName(name);
      inputRef.current?.blur();
    }
  };

  return (
    <div className={styles.titleBar}>
      <button className={styles.backButton} onClick={onBack} title="Back to home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>

      <input
        ref={inputRef}
        className={styles.scheduleName}
        value={editName}
        onChange={(e) => setEditName(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        title="Click to rename schedule"
      />

      <div className={styles.spacer} />

      <div className={styles.actions}>
        {onImport && (
          <button className={styles.actionButton} onClick={onImport} title="Import schedule">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            Import
          </button>
        )}

        <div className={styles.exportWrapper} ref={exportRef}>
          <button
            className={styles.actionButton}
            onClick={() => setShowExportMenu(!showExportMenu)}
            title="Export schedule"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />
            </svg>
            Export
            <svg className={styles.chevron} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showExportMenu && (
            <div className={styles.exportMenu}>
              {onExport && (
                <button className={styles.exportMenuItem} onClick={() => { onExport(); setShowExportMenu(false); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  Export as JSON
                </button>
              )}
              {onExportCSV && (
                <button className={styles.exportMenuItem} onClick={() => { onExportCSV(); setShowExportMenu(false); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <line x1="3" y1="9" x2="21" y2="9" />
                    <line x1="3" y1="15" x2="21" y2="15" />
                    <line x1="9" y1="3" x2="9" y2="21" />
                  </svg>
                  Export as Excel/CSV
                </button>
              )}
              {onExportICS && (
                <button className={styles.exportMenuItem} onClick={() => { onExportICS(); setShowExportMenu(false); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Export as ICS/iCal
                </button>
              )}
              {onPrint && (
                <button className={styles.exportMenuItem} onClick={() => { onPrint(); setShowExportMenu(false); }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9" />
                    <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  Print
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
