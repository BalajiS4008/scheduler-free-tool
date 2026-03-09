export interface Employee {
  id: string;
  name: string;
  color: string;
  roleIds: string[];
  hourlyWage: number;
  maxHoursPerWeek: number;
  minHoursBetweenShifts: number;
  isActive: boolean;
  createdAt: string;
  imageUrl?: string;
  imageSize?: number; // bytes
}
