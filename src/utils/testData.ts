/**
 * Test Data Generator
 * Creates realistic demo data for a restaurant/cafe scheduling scenario.
 * Includes employees, roles, locations, hand-crafted shifts, and block events.
 */

import type { Employee, Role, Location, Shift } from '../models';
import type { BlockEvent } from '../store/blockEventStore';

const EMPLOYEE_COLORS = [
  '#1E88E5', '#43A047', '#E53935', '#8E24AA',
  '#FB8C00', '#00ACC1', '#3949AB', '#D81B60',
];

export function generateTestEmployees(): Employee[] {
  return [
    { id: 'emp-1', name: 'Alice Morgan', color: EMPLOYEE_COLORS[0], roleIds: ['role-1', 'role-5'], hourlyWage: 20, maxHoursPerWeek: 40, minHoursBetweenShifts: 8, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-2', name: 'Nancy Rivera', color: EMPLOYEE_COLORS[1], roleIds: ['role-2'], hourlyWage: 18, maxHoursPerWeek: 40, minHoursBetweenShifts: 8, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-3', name: 'Robert Clark', color: EMPLOYEE_COLORS[2], roleIds: ['role-3', 'role-2'], hourlyWage: 22, maxHoursPerWeek: 40, minHoursBetweenShifts: 10, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-4', name: 'Robson Taylor', color: EMPLOYEE_COLORS[3], roleIds: ['role-4'], hourlyWage: 17, maxHoursPerWeek: 32, minHoursBetweenShifts: 8, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-5', name: 'Laura Chen', color: EMPLOYEE_COLORS[4], roleIds: ['role-1', 'role-3'], hourlyWage: 19, maxHoursPerWeek: 35, minHoursBetweenShifts: 8, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-6', name: 'Margaret Kim', color: EMPLOYEE_COLORS[5], roleIds: ['role-5', 'role-1'], hourlyWage: 21, maxHoursPerWeek: 40, minHoursBetweenShifts: 8, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-7', name: 'David Patel', color: EMPLOYEE_COLORS[6], roleIds: ['role-2', 'role-4'], hourlyWage: 16, maxHoursPerWeek: 24, minHoursBetweenShifts: 12, isActive: true, createdAt: new Date().toISOString() },
    { id: 'emp-8', name: 'Sofia Hernandez', color: EMPLOYEE_COLORS[7], roleIds: ['role-3'], hourlyWage: 15, maxHoursPerWeek: 20, minHoursBetweenShifts: 10, isActive: false, createdAt: new Date().toISOString() },
  ];
}

export function generateTestRoles(): Role[] {
  return [
    { id: 'role-1', name: 'Server', defaultHourlyRate: 18, color: '#42A5F5', isActive: true },
    { id: 'role-2', name: 'Kitchen', defaultHourlyRate: 16, color: '#66BB6A', isActive: true },
    { id: 'role-3', name: 'Host', defaultHourlyRate: 15, color: '#FFA726', isActive: true },
    { id: 'role-4', name: 'Support', defaultHourlyRate: 17, color: '#AB47BC', isActive: true },
    { id: 'role-5', name: 'Bartender', defaultHourlyRate: 20, color: '#EF5350', isActive: true },
  ];
}

export function generateTestLocations(): Location[] {
  return [
    { id: 'loc-1', name: 'Downtown', address: '123 Main St, Suite 100', operatingHours: { start: '06:00', end: '23:00' }, isActive: true },
    { id: 'loc-2', name: 'Uptown', address: '456 Oak Ave, Floor 2', operatingHours: { start: '07:00', end: '22:00' }, isActive: true },
  ];
}

function getMonday(date: Date): Date {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay() + 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function makeShift(
  dayDate: Date,
  startHour: number,
  endHour: number,
  empId: string,
  empName: string,
  roleId: string,
  roleName: string,
  locationId: string,
  breakMin: number,
  wage: number,
): Omit<Shift, 'Id'> {
  const startTime = new Date(dayDate);
  startTime.setHours(startHour, 0, 0, 0);
  const endTime = new Date(dayDate);
  endTime.setHours(endHour, 0, 0, 0);
  const hours = (endTime.getTime() - startTime.getTime()) / 3600000;
  const netHours = Math.max(0, hours - breakMin / 60);

  return {
    Subject: `${roleName} - ${empName}`,
    StartTime: startTime,
    EndTime: endTime,
    IsAllDay: false,
    EmployeeId: empId,
    RoleId: roleId,
    LocationId: locationId,
    BreakMinutes: breakMin,
    CostEstimate: netHours * wage,
    IsGoogleEvent: false,
    IsReadonly: false,
  };
}

export function generateTestShifts(): Omit<Shift, 'Id'>[] {
  const shifts: Omit<Shift, 'Id'>[] = [];
  const monday = getMonday(new Date());

  const day = (offset: number) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + offset);
    return d;
  };

  // Alice Morgan (emp-1) — Server/Bartender, full week worker
  shifts.push(makeShift(day(0), 9, 17, 'emp-1', 'Alice Morgan', 'role-1', 'Server', 'loc-1', 30, 20));
  shifts.push(makeShift(day(1), 10, 18, 'emp-1', 'Alice Morgan', 'role-1', 'Server', 'loc-1', 30, 20));
  shifts.push(makeShift(day(2), 9, 15, 'emp-1', 'Alice Morgan', 'role-5', 'Bartender', 'loc-2', 15, 20));
  shifts.push(makeShift(day(3), 14, 22, 'emp-1', 'Alice Morgan', 'role-5', 'Bartender', 'loc-1', 30, 20));
  shifts.push(makeShift(day(4), 8, 16, 'emp-1', 'Alice Morgan', 'role-1', 'Server', 'loc-1', 30, 20));

  // Nancy Rivera (emp-2) — Kitchen, steady schedule
  shifts.push(makeShift(day(0), 7, 15, 'emp-2', 'Nancy Rivera', 'role-2', 'Kitchen', 'loc-1', 30, 18));
  shifts.push(makeShift(day(1), 7, 15, 'emp-2', 'Nancy Rivera', 'role-2', 'Kitchen', 'loc-1', 30, 18));
  shifts.push(makeShift(day(2), 11, 19, 'emp-2', 'Nancy Rivera', 'role-2', 'Kitchen', 'loc-2', 30, 18));
  shifts.push(makeShift(day(4), 7, 15, 'emp-2', 'Nancy Rivera', 'role-2', 'Kitchen', 'loc-1', 30, 18));
  shifts.push(makeShift(day(5), 9, 14, 'emp-2', 'Nancy Rivera', 'role-2', 'Kitchen', 'loc-2', 0, 18));

  // Robert Clark (emp-3) — Host/Kitchen
  shifts.push(makeShift(day(0), 10, 18, 'emp-3', 'Robert Clark', 'role-3', 'Host', 'loc-1', 30, 22));
  shifts.push(makeShift(day(2), 10, 18, 'emp-3', 'Robert Clark', 'role-2', 'Kitchen', 'loc-1', 30, 22));
  shifts.push(makeShift(day(3), 10, 18, 'emp-3', 'Robert Clark', 'role-3', 'Host', 'loc-2', 30, 22));
  shifts.push(makeShift(day(4), 12, 20, 'emp-3', 'Robert Clark', 'role-2', 'Kitchen', 'loc-1', 30, 22));

  // Robson Taylor (emp-4) — Support, flexible hours
  shifts.push(makeShift(day(0), 9, 11, 'emp-4', 'Robson Taylor', 'role-4', 'Support', 'loc-1', 0, 17));
  shifts.push(makeShift(day(1), 13, 21, 'emp-4', 'Robson Taylor', 'role-4', 'Support', 'loc-2', 15, 17));
  shifts.push(makeShift(day(3), 9, 17, 'emp-4', 'Robson Taylor', 'role-4', 'Support', 'loc-1', 30, 17));
  shifts.push(makeShift(day(4), 14, 22, 'emp-4', 'Robson Taylor', 'role-4', 'Support', 'loc-2', 15, 17));

  // Laura Chen (emp-5) — Server/Host, mixed schedule
  shifts.push(makeShift(day(0), 10, 13, 'emp-5', 'Laura Chen', 'role-1', 'Server', 'loc-2', 0, 19));
  shifts.push(makeShift(day(1), 8, 16, 'emp-5', 'Laura Chen', 'role-3', 'Host', 'loc-1', 30, 19));
  shifts.push(makeShift(day(2), 10, 18, 'emp-5', 'Laura Chen', 'role-1', 'Server', 'loc-1', 30, 19));
  shifts.push(makeShift(day(3), 8, 14, 'emp-5', 'Laura Chen', 'role-3', 'Host', 'loc-2', 15, 19));
  shifts.push(makeShift(day(5), 10, 16, 'emp-5', 'Laura Chen', 'role-1', 'Server', 'loc-1', 15, 19));

  // Margaret Kim (emp-6) — Bartender/Server, evening specialist
  shifts.push(makeShift(day(0), 15, 23, 'emp-6', 'Margaret Kim', 'role-5', 'Bartender', 'loc-1', 15, 21));
  shifts.push(makeShift(day(1), 15, 23, 'emp-6', 'Margaret Kim', 'role-5', 'Bartender', 'loc-1', 15, 21));
  shifts.push(makeShift(day(3), 16, 23, 'emp-6', 'Margaret Kim', 'role-5', 'Bartender', 'loc-2', 15, 21));
  shifts.push(makeShift(day(4), 11, 19, 'emp-6', 'Margaret Kim', 'role-1', 'Server', 'loc-1', 30, 21));
  shifts.push(makeShift(day(5), 15, 22, 'emp-6', 'Margaret Kim', 'role-5', 'Bartender', 'loc-1', 0, 21));

  // David Patel (emp-7) — Kitchen/Support, part-time
  shifts.push(makeShift(day(1), 9, 14, 'emp-7', 'David Patel', 'role-2', 'Kitchen', 'loc-2', 0, 16));
  shifts.push(makeShift(day(3), 9, 14, 'emp-7', 'David Patel', 'role-4', 'Support', 'loc-1', 0, 16));
  shifts.push(makeShift(day(5), 10, 15, 'emp-7', 'David Patel', 'role-2', 'Kitchen', 'loc-2', 0, 16));

  return shifts;
}

export function generateTestBlockEvents(): Omit<BlockEvent, 'id'>[] {
  const monday = getMonday(new Date());

  const makeBlock = (
    dayOffset: number,
    startHour: number,
    endHour: number,
    empId: string,
    reason: BlockEvent['reason'] = 'unavailable',
  ): Omit<BlockEvent, 'id'> => {
    const start = new Date(monday);
    start.setDate(start.getDate() + dayOffset);
    start.setHours(startHour, 0, 0, 0);
    const end = new Date(monday);
    end.setDate(end.getDate() + dayOffset);
    end.setHours(endHour, 0, 0, 0);
    return { title: 'Not Available', startTime: start, endTime: end, isAllDay: endHour - startHour >= 23, employeeId: empId, reason };
  };

  return [
    // Nancy — day off Thursday
    makeBlock(3, 0, 23, 'emp-2', 'unavailable'),
    // Robert — not available Tuesday
    makeBlock(1, 8, 22, 'emp-3', 'unavailable'),
    // Margaret — not available Wednesday
    makeBlock(2, 0, 23, 'emp-6', 'unavailable'),
    // David — not available Mon/Wed/Fri (part-timer)
    makeBlock(0, 0, 23, 'emp-7', 'unavailable'),
    makeBlock(2, 0, 23, 'emp-7', 'unavailable'),
    makeBlock(4, 0, 23, 'emp-7', 'unavailable'),
  ];
}
