import { useRef, useCallback, useMemo } from 'react';
import {
  ScheduleComponent,
  ViewsDirective,
  ViewDirective,
  ResourcesDirective,
  ResourceDirective,
  Inject,
  Agenda,
  TimelineViews,
  TimelineMonth,
  DragAndDrop,
  Resize,
  type ActionEventArgs,
  type EventRenderedArgs,
  type PopupOpenEventArgs,
  type View,
} from '@syncfusion/ej2-react-schedule';
import { useShiftStore, useEmployeeStore, useRoleStore, useSettingsStore, useBlockEventStore } from '../../store';
import { QuickInfoHeaderTemplate, QuickInfoContentTemplate, QuickInfoFooterTemplate } from './QuickInfoTemplate';
import { EventTemplate } from './EventTemplate';
import { ResourceHeaderTemplate } from './ResourceHeaderTemplate';
import styles from './SchedulerCanvas.module.css';

interface SchedulerCanvasProps {
  currentView: View;
  selectedDate: Date;
  onSelectedDateChange: (date: Date) => void;
}

export function SchedulerCanvas({ currentView, selectedDate, onSelectedDateChange }: SchedulerCanvasProps) {
  const scheduleRef = useRef<ScheduleComponent>(null);
  const shifts = useShiftStore((s) => s.shifts);
  const addShift = useShiftStore((s) => s.addShift);
  const updateShift = useShiftStore((s) => s.updateShift);
  const deleteShift = useShiftStore((s) => s.deleteShift);
  const employees = useEmployeeStore((s) => s.employees);
  const roles = useRoleStore((s) => s.roles);
  const settings = useSettingsStore();
  const blockEvents = useBlockEventStore((s) => s.blockEvents);

  const activeEmployees = employees.filter((e) => e.isActive);

  const resourceData = useMemo(() =>
    activeEmployees.map((emp) => ({
      Id: emp.id,
      Text: emp.name,
      Color: emp.color,
      ImageUrl: emp.imageUrl,
    })),
    [activeEmployees]
  );

  const eventData = useMemo(() =>
    shifts.map((s) => ({
      ...s,
      StartTime: new Date(s.StartTime),
      EndTime: new Date(s.EndTime),
    })),
    [shifts]
  );

  const blockData = useMemo(() =>
    blockEvents.map((b) => ({
      Id: b.id,
      Subject: b.title,
      StartTime: new Date(b.startTime),
      EndTime: new Date(b.endTime),
      IsAllDay: b.isAllDay,
      IsBlock: true,
      EmployeeId: b.employeeId || undefined,
    })),
    [blockEvents]
  );

  const eventSettings = {
    dataSource: [...eventData, ...blockData],
    fields: {
      id: 'Id',
      subject: { name: 'Subject' },
      startTime: { name: 'StartTime' },
      endTime: { name: 'EndTime' },
      isAllDay: { name: 'IsAllDay' },
      recurrenceRule: { name: 'RecurrenceRule' },
      recurrenceException: { name: 'RecurrenceException' },
      recurrenceID: { name: 'RecurrenceID' },
    },
    template: (props: { data: Record<string, unknown> }) => <EventTemplate data={props.data} />,
  };

  const getEmployeeName = (empId: string) => employees.find((e) => e.id === empId)?.name || '';
  const getRoleName = (roleId: string) => roles.find((r) => r.id === roleId)?.name || '';
  const getEmployeeWage = (empId: string) => employees.find((e) => e.id === empId)?.hourlyWage || 0;

  const onActionComplete = useCallback((args: ActionEventArgs) => {
    if (!args.requestType) return;

    if (args.requestType === 'eventCreated' && args.addedRecords) {
      for (const record of args.addedRecords) {
        const data = record as Record<string, unknown>;
        const empId = (data.EmployeeId as string) || activeEmployees[0]?.id || '';
        const roleId = (data.RoleId as string) || '';
        const startTime = data.StartTime as Date;
        const endTime = data.EndTime as Date;
        const breakMin = (data.BreakMinutes as number) || 0;
        const hours = (endTime.getTime() - startTime.getTime()) / 3600000;
        const wage = getEmployeeWage(empId);
        const cost = Math.max(0, hours - breakMin / 60) * wage;

        addShift({
          Subject: (data.Subject as string) || `${getRoleName(roleId)} - ${getEmployeeName(empId)}`,
          StartTime: startTime,
          EndTime: endTime,
          IsAllDay: (data.IsAllDay as boolean) || false,
          RecurrenceRule: data.RecurrenceRule as string | undefined,
          EmployeeId: empId,
          RoleId: roleId,
          LocationId: (data.LocationId as string) || '',
          BreakMinutes: breakMin,
          Notes: data.Notes as string | undefined,
          CostEstimate: cost,
          ReminderMinutes: (data.ReminderMinutes as number) || null,
          IsGoogleEvent: false,
          IsReadonly: false,
        });
      }
    }

    if (args.requestType === 'eventChanged' && args.changedRecords) {
      for (const record of args.changedRecords) {
        const data = record as Record<string, unknown>;
        const id = data.Id as string;
        const startTime = data.StartTime as Date;
        const endTime = data.EndTime as Date;
        const empId = (data.EmployeeId as string) || '';
        const breakMin = (data.BreakMinutes as number) || 0;
        const hours = (endTime.getTime() - startTime.getTime()) / 3600000;
        const wage = getEmployeeWage(empId);
        const cost = Math.max(0, hours - breakMin / 60) * wage;

        updateShift(id, {
          Subject: data.Subject as string,
          StartTime: startTime,
          EndTime: endTime,
          IsAllDay: data.IsAllDay as boolean,
          RecurrenceRule: data.RecurrenceRule as string | undefined,
          EmployeeId: empId,
          RoleId: data.RoleId as string,
          LocationId: data.LocationId as string,
          BreakMinutes: breakMin,
          Notes: data.Notes as string | undefined,
          CostEstimate: cost,
        });
      }
    }

    if (args.requestType === 'eventRemoved' && args.deletedRecords) {
      for (const record of args.deletedRecords) {
        const data = record as Record<string, unknown>;
        deleteShift(data.Id as string);
      }
    }
  }, [addShift, updateShift, deleteShift, activeEmployees, employees, roles]);

  const onEventRendered = useCallback((args: EventRenderedArgs) => {
    const data = args.data as Record<string, unknown>;

    // Block events get striped pattern
    if (data.IsBlock) {
      if (args.element) {
        args.element.style.backgroundColor = '#f3f4f6';
        args.element.style.backgroundImage = 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.04) 5px, rgba(0,0,0,0.04) 10px)';
        args.element.style.borderColor = '#d1d5db';
        args.element.style.color = '#6b7280';
        args.element.style.pointerEvents = 'none';
      }
      return;
    }

    // Google Calendar events get distinct styling
    if (data.IsGoogleEvent) {
      if (args.element) {
        args.element.style.backgroundColor = '#E5E7EB';
        args.element.style.borderColor = '#9CA3AF';
        args.element.style.borderStyle = 'dashed';
        args.element.style.color = '#374151';
        args.element.style.opacity = '0.85';
      }
      return;
    }

    const empId = data.EmployeeId as string;
    const employee = employees.find((e) => e.id === empId);
    if (employee && args.element) {
      args.element.style.backgroundColor = employee.color;
      args.element.style.borderColor = employee.color;
    }
  }, [employees]);

  const onCellDoubleClick = useCallback((args: { cancel?: boolean; element?: HTMLElement; startTime?: Date; endTime?: Date; groupIndex?: number }) => {
    // Prevent default double-click (triggers broken getColumnName in timeline+resource views)
    args.cancel = true;

    // Open editor manually with correct resource data
    const data: Record<string, unknown> = {
      StartTime: args.startTime,
      EndTime: args.endTime,
    };

    // Resolve the employee from the group index (row index in timeline views)
    if (args.groupIndex != null && activeEmployees[args.groupIndex]) {
      data.EmployeeId = activeEmployees[args.groupIndex].id;
    } else if (activeEmployees.length > 0) {
      data.EmployeeId = activeEmployees[0].id;
    }

    scheduleRef.current?.openEditor(data, 'Add');
  }, [activeEmployees]);

  const onPopupOpen = useCallback((args: PopupOpenEventArgs) => {
    if (args.type === 'Editor') {
      const data = args.data as Record<string, unknown>;
      // Block editing for Google events and block events
      if (data.IsGoogleEvent || data.IsBlock || data.IsReadonly) {
        args.cancel = true;
        return;
      }
      if (!data.EmployeeId && activeEmployees.length > 0) {
        data.EmployeeId = activeEmployees[0].id;
      }
    }
    if (args.type === 'QuickInfo') {
      const data = args.data as Record<string, unknown>;
      if (data.IsBlock) {
        args.cancel = true;
      }
    }
  }, [activeEmployees]);

  const onNavigating = useCallback((args: { currentDate?: Date }) => {
    if (args.currentDate) {
      onSelectedDateChange(args.currentDate);
    }
  }, [onSelectedDateChange]);

  const quickInfoTemplates = useMemo(() => ({
    header: (props: Record<string, unknown>) => <QuickInfoHeaderTemplate data={props} />,
    content: (props: Record<string, unknown>) => <QuickInfoContentTemplate data={props} />,
    footer: (props: Record<string, unknown>) => (
      <QuickInfoFooterTemplate
        data={props}
        onEdit={() => {
          scheduleRef.current?.closeQuickInfoPopup();
          scheduleRef.current?.openEditor(props, 'Save');
        }}
        onDelete={() => {
          scheduleRef.current?.closeQuickInfoPopup();
          scheduleRef.current?.deleteEvent(props.Id as string);
        }}
      />
    ),
  }), []);

  const timeScale = { enable: true, interval: 60, slotCount: 60 / settings.timeScaleInterval };

  return (
    <div className={styles.schedulerWrapper}>
      <ScheduleComponent
        ref={scheduleRef}
        height="100%"
        width="100%"
        currentView={currentView}
        selectedDate={selectedDate}
        eventSettings={eventSettings}
        firstDayOfWeek={settings.weekStartDay}
        workHours={{ highlight: true, start: settings.workingHoursStart, end: settings.workingHoursEnd }}
        timeScale={timeScale}
        showWeekend={settings.showWeekends}
        workDays={settings.workingDays}
        actionComplete={onActionComplete}
        eventRendered={onEventRendered}
        cellDoubleClick={onCellDoubleClick}
        popupOpen={onPopupOpen}
        navigating={onNavigating}
        allowDragAndDrop={true}
        allowResizing={true}
        rowAutoHeight={settings.rowHeight === 'comfortable'}
        group={{ resources: ['Employees'] }}
        resourceHeaderTemplate={(props: Record<string, unknown>) => <ResourceHeaderTemplate data={props} />}
        quickInfoTemplates={quickInfoTemplates}
      >
        <ResourcesDirective>
          <ResourceDirective
            field="EmployeeId"
            title="Employee"
            name="Employees"
            dataSource={resourceData}
            textField="Text"
            idField="Id"
            colorField="Color"
            allowMultiple={false}
          />
        </ResourcesDirective>
        <ViewsDirective>
          <ViewDirective option="TimelineDay" />
          <ViewDirective option="TimelineWeek" />
          <ViewDirective option="TimelineWorkWeek" />
          <ViewDirective option="TimelineMonth" />
          <ViewDirective option="Agenda" />
        </ViewsDirective>
        <Inject services={[Agenda, TimelineViews, TimelineMonth, DragAndDrop, Resize]} />
      </ScheduleComponent>
    </div>
  );
}
