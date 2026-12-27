import AsyncStorage from '@react-native-async-storage/async-storage';
import { Student } from '../types';

export const STORAGE_KEY = 'roll_call_students_mobile_v1';

export function parseNames(raw: string): string[] {
  return raw
    .split(/[\n,，、;\t\s]+/)
    .map(s => s.trim())
    .filter(Boolean);
}

export async function loadStudents(): Promise<Student[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveStudents(students: Student[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch {
    // ignore persistence errors
  }
}

export function getStats(students: Student[]) {
  const by = (k: Student['status']) => students.filter(s => s.status === k);
  return {
    total: students.length,
    marked: students.filter(s => s.status !== null).length,
    present: by('present'),
    personalLeave: by('personal_leave'),
    sickLeave: by('sick_leave'),
    absent: by('absent'),
    truant: by('truant'),
  };
}

export function formatSummaryText(students: Student[]): string {
  const st = getStats(students);
  const join = (arr: Student[]) => (arr.length ? arr.map(s => s.name).join('、') : '无');
  return (
    `点名统计：总人数 ${st.total}，已到 ${st.present.length}，事假 ${st.personalLeave.length}，病假 ${st.sickLeave.length}，未到 ${st.absent.length}，旷课 ${st.truant.length}` +
    `\n事假：${join(st.personalLeave)}` +
    `\n病假：${join(st.sickLeave)}` +
    `\n未到：${join(st.absent)}` +
    `\n旷课：${join(st.truant)}`
  );
}
