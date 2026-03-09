export interface Location {
  id: string;
  name: string;
  address?: string;
  operatingHours?: { start: string; end: string };
  isActive: boolean;
}
