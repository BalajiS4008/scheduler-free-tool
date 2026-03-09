export interface Shift {
  Id: string;
  Subject: string;
  StartTime: Date;
  EndTime: Date;
  IsAllDay: boolean;
  RecurrenceRule?: string;
  RecurrenceException?: string;
  RecurrenceID?: string;

  EmployeeId: string;
  RoleId: string;
  LocationId: string;
  BreakMinutes: number;
  Notes?: string;
  CostEstimate: number;
  ReminderMinutes?: number | null;

  IsGoogleEvent: boolean;
  GoogleEventId?: string;
  IsReadonly: boolean;
  Color?: string;
}
