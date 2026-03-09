export type NotificationType = 'conflict' | 'overtime' | 'understaffing' | 'reminder' | 'info';

export interface AppNotification {
  id: string;
  type: NotificationType;
  message: string;
  timestamp: string;
  read: boolean;
  shiftId?: string;
  employeeId?: string;
}
