import { useEffect } from 'react';
import type { View } from '@syncfusion/ej2-react-schedule';
import { useUiStore, type RibbonTab } from '../store';

interface KeyboardShortcutOptions {
  onViewChange: (view: View) => void;
  onDateChange: (date: Date) => void;
  selectedDate: Date;
}

export function useKeyboardShortcuts({
  onViewChange,
  onDateChange,
  selectedDate,
}: KeyboardShortcutOptions) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const isContentEditable = (e.target as HTMLElement)?.isContentEditable;
      if (isContentEditable) return;

      // View shortcuts (without modifiers)
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        switch (e.key.toLowerCase()) {
          case 'd':
            e.preventDefault();
            onViewChange('TimelineDay');
            return;
          case 'w':
            e.preventDefault();
            onViewChange('TimelineWeek');
            return;
          case 'm':
            e.preventDefault();
            onViewChange('TimelineMonth');
            return;
          case 't':
            e.preventDefault();
            onDateChange(new Date());
            return;
          case 'a':
            e.preventDefault();
            onViewChange('Agenda');
            return;
        }
      }

      // Alt + number keys for ribbon tabs
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const tabMap: Record<string, RibbonTab> = {
          '1': 'file',
          '2': 'schedule',
          '3': 'employees',
          '4': 'roles',
          '5': 'locations',
          '6': 'view',
          '7': 'settings',
        };
        if (tabMap[e.key]) {
          e.preventDefault();
          useUiStore.getState().setActiveTab(tabMap[e.key]);
          return;
        }
      }

      // Navigation with Alt + arrow keys
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = new Date(selectedDate);
          prev.setDate(prev.getDate() - 1);
          onDateChange(prev);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = new Date(selectedDate);
          next.setDate(next.getDate() + 1);
          onDateChange(next);
          return;
        }
      }

      // Ctrl/Cmd + arrow for week navigation
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = new Date(selectedDate);
          prev.setDate(prev.getDate() - 7);
          onDateChange(prev);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = new Date(selectedDate);
          next.setDate(next.getDate() + 7);
          onDateChange(next);
          return;
        }
      }

      // Escape to collapse ribbon
      if (e.key === 'Escape') {
        useUiStore.getState().toggleRibbon();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onViewChange, onDateChange, selectedDate]);
}
