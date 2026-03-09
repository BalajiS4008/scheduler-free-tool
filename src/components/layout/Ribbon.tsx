import { useRef, useEffect, useCallback } from 'react';
import { TabComponent, TabItemDirective, TabItemsDirective } from '@syncfusion/ej2-react-navigations';
import type { SelectEventArgs } from '@syncfusion/ej2-react-navigations';
import type { View } from '@syncfusion/ej2-react-schedule';
import { useUiStore, type RibbonTab } from '../../store';
import { EmployeesTab } from '../ribbon-tabs/EmployeesTab';
import { RolesTab } from '../ribbon-tabs/RolesTab';
import { LocationsTab } from '../ribbon-tabs/LocationsTab';
import { ScheduleTab } from '../ribbon-tabs/ScheduleTab';
import { ViewTab } from '../ribbon-tabs/ViewTab';
import { FileTab } from '../ribbon-tabs/FileTab';
import { SettingsTab } from '../ribbon-tabs/SettingsTab';
import styles from './Ribbon.module.css';

const TAB_IDS: RibbonTab[] = ['file', 'schedule', 'employees', 'roles', 'locations', 'view', 'settings'];
const TAB_LABELS = ['File', 'Schedule', 'Employees', 'Roles', 'Locations', 'View', 'Settings'];

export interface RibbonScheduleProps {
  currentView: View;
  selectedDate: Date;
  onViewChange: (view: View) => void;
  onDateChange: (date: Date) => void;
  onNewShift: () => void;
  locationFilter: string;
  onLocationFilterChange: (locationId: string) => void;
}

function TabContent({ tab, scheduleProps }: { tab: RibbonTab; scheduleProps: RibbonScheduleProps }) {
  switch (tab) {
    case 'schedule':
      return <ScheduleTab {...scheduleProps} />;
    case 'employees':
      return <EmployeesTab />;
    case 'roles':
      return <RolesTab />;
    case 'locations':
      return <LocationsTab />;
    case 'view':
      return <ViewTab />;
    case 'file':
      return <FileTab />;
    case 'settings':
      return <SettingsTab />;
    default:
      return null;
  }
}

export function Ribbon(props: RibbonScheduleProps) {
  const activeTab = useUiStore((s) => s.activeTab);
  const setActiveTab = useUiStore((s) => s.setActiveTab);
  const isCollapsed = useUiStore((s) => s.isRibbonCollapsed);
  const tabRef = useRef<TabComponent>(null);
  const initializedRef = useRef(false);

  const selectedIndex = TAB_IDS.indexOf(activeTab);

  // Sync external store changes to the tab component
  useEffect(() => {
    if (tabRef.current && tabRef.current.selectedItem !== selectedIndex) {
      tabRef.current.selectedItem = selectedIndex;
    }
  }, [selectedIndex]);

  const handleSelected = useCallback((args: SelectEventArgs) => {
    // Ignore the initial selected event fired by Syncfusion on mount —
    // it defaults to index 0 which would override our store default
    if (!initializedRef.current) {
      initializedRef.current = true;
      const storeTab = useUiStore.getState().activeTab;
      const storeIndex = TAB_IDS.indexOf(storeTab);
      if (args.selectedIndex !== storeIndex && tabRef.current) {
        tabRef.current.selectedItem = storeIndex;
      }
      return;
    }
    const tabId = TAB_IDS[args.selectedIndex];
    if (tabId) {
      setActiveTab(tabId);
    }
  }, [setActiveTab]);

  return (
    <div className={`${styles.ribbon} ${isCollapsed ? styles.ribbonCollapsed : ''}`}>
      <div className={styles.tabHeader}>
        <TabComponent
          ref={tabRef}
          selectedItem={selectedIndex}
          selected={handleSelected}
          headerPlacement="Top"
          cssClass="sf-ribbon-tabs"
        >
          <TabItemsDirective>
            {TAB_LABELS.map((label, i) => (
              <TabItemDirective key={TAB_IDS[i]} header={{ text: label }} content={' '} />
            ))}
          </TabItemsDirective>
        </TabComponent>
      </div>

      {!isCollapsed && (
        <div className={styles.toolStrip}>
          <TabContent tab={activeTab} scheduleProps={props} />
        </div>
      )}
    </div>
  );
}
