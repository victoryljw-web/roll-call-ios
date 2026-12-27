export type AttendanceStatus =
  | 'present'
  | 'personal_leave'
  | 'sick_leave'
  | 'absent'
  | 'truant';

export interface Student {
  id: string;
  name: string;
  status: AttendanceStatus | null;
}

export interface StatusOption {
  key: AttendanceStatus;
  label: string;
  activeBg: string;
  cardBg: string;
  cardText: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { key: 'present', label: '已到', activeBg: '#16a34a', cardBg: '#f0fdf4', cardText: '#15803d' },
  { key: 'personal_leave', label: '事假', activeBg: '#f59e0b', cardBg: '#fffbeb', cardText: '#b45309' },
  { key: 'sick_leave', label: '病假', activeBg: '#0284c7', cardBg: '#f0f9ff', cardText: '#0369a1' },
  { key: 'absent', label: '未到', activeBg: '#dc2626', cardBg: '#fef2f2', cardText: '#b91c1c' },
  { key: 'truant', label: '旷课', activeBg: '#7c3aed', cardBg: '#f5f3ff', cardText: '#6d28d9' },
];
