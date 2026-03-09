import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { View } from '@syncfusion/ej2-react-schedule';
import { TitleBar } from '../components/layout/TitleBar';
import { Ribbon } from '../components/layout/Ribbon';
import { MainCanvas } from '../components/layout/MainCanvas';
import { StatusBar } from '../components/layout/StatusBar';
import { PromoBanner } from '../components/layout/PromoBanner';
import { SchedulerCanvas } from '../components/scheduler/SchedulerCanvas';
import { ToastNotifications } from '../components/reminders/ToastNotifications';
import { OnboardingGuide } from '../components/onboarding/OnboardingGuide';
import { useSettingsStore, useShiftStore, useEmployeeStore, useUiStore, useRoleStore, useLocationStore } from '../store';
import { reminderService } from '../services/ReminderService';
import {
  exportToJSON,
  exportToCSV,
  exportToICS,
  downloadFile,
} from '../services/DataTransformer';
import { googleCalendarService } from '../services/GoogleCalendarService';
import { detectConflicts } from '../services/ConflictDetector';
import { calculateCosts } from '../services/CostCalculator';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import styles from './EditorPage.module.css';

export function EditorPage() {
  const navigate = useNavigate();
  const scheduleName = useSettingsStore((s) => s.scheduleName);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const promoDismissed = useSettingsStore((s) => s.promoBannerDismissed);
  const defaultView = useSettingsStore((s) => s.defaultView);
  const shifts = useShiftStore((s) => s.shifts);
  const employees = useEmployeeStore((s) => s.employees);
  const roles = useRoleStore((s) => s.roles);
  const locations = useLocationStore((s) => s.locations);

  const [currentView, setCurrentView] = useState<View>(defaultView);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [locationFilter, setLocationFilter] = useState('');

  // Start reminder service
  useEffect(() => {
    reminderService.start();
    return () => reminderService.stop();
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onViewChange: setCurrentView,
    onDateChange: setSelectedDate,
    selectedDate,
  });

  // Handle Google OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      googleCalendarService.handleCallback(code).then((success) => {
        if (success) {
          updateSettings({ googleConnected: true });
        }
        // Clean URL
        window.history.replaceState({}, '', window.location.pathname);
      });
    }
  }, []);

  const costSummary = calculateCosts(shifts, employees);
  const totalShifts = costSummary.totalShifts;
  const totalHours = costSummary.totalHours;
  const totalCost = costSummary.totalCost;

  const conflicts = detectConflicts(shifts, employees);
  const conflictCount = conflicts.filter((c) => c.type === 'overlap').length;

  const handleNewShift = useCallback(() => {
    // Users can double-click on the scheduler to create shifts
  }, []);

  const handleSelectedDateChange = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const handleExport = useCallback(() => {
    const json = exportToJSON(shifts, employees, roles, locations, {
      scheduleName,
    });
    const name = scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(json, `${name}.json`, 'application/json');
  }, [shifts, employees, roles, locations, scheduleName]);

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV(shifts, employees, roles, locations);
    const name = scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(csv, `${name}.csv`, 'text/csv');
  }, [shifts, employees, roles, locations, scheduleName]);

  const handleExportICS = useCallback(() => {
    const ics = exportToICS(shifts, employees, roles);
    const name = scheduleName.replace(/[^a-zA-Z0-9]/g, '-') || 'schedule';
    downloadFile(ics, `${name}.ics`, 'text/calendar');
  }, [shifts, employees, roles, scheduleName]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className={styles.editorPage}>
      <TitleBar
        name={scheduleName}
        onNameChange={(name) => updateSettings({ scheduleName: name })}
        onBack={() => navigate('/')}
        onImport={() => {
          useUiStore.getState().setActiveTab('file');
        }}
        onExport={handleExport}
        onExportCSV={handleExportCSV}
        onExportICS={handleExportICS}
        onPrint={handlePrint}
      />

      <Ribbon
        currentView={currentView}
        selectedDate={selectedDate}
        onViewChange={setCurrentView}
        onDateChange={setSelectedDate}
        onNewShift={handleNewShift}
        locationFilter={locationFilter}
        onLocationFilterChange={setLocationFilter}
      />

      <MainCanvas>
        {employees.length > 0 ? (
          <SchedulerCanvas
            currentView={currentView}
            selectedDate={selectedDate}
            onSelectedDateChange={handleSelectedDateChange}
          />
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            color: '#999',
            gap: 12,
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
            </svg>
            <div style={{ fontSize: 16, fontWeight: 500, color: '#666' }}>No employees yet</div>
            <div style={{ fontSize: 14 }}>Switch to the Employees tab to add your team members, or use File &gt; Load Test Data.</div>
          </div>
        )}
      </MainCanvas>

      <StatusBar
        shifts={totalShifts}
        hours={totalHours}
        cost={totalCost}
        conflicts={conflictCount}
      />

      <ToastNotifications />
      <OnboardingGuide />

      {!promoDismissed && (
        <PromoBanner onDismiss={() => updateSettings({ promoBannerDismissed: true })} />
      )}
    </div>
  );
}
