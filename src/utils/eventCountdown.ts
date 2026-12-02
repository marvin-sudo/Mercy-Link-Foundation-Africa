import { EventItem } from '../types';

export interface CountdownState {
  phase: 'upcoming' | 'ongoing' | 'completed';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export const parseDateParts = (dateStr: string) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
};

export const getEventStartMs = (evt: EventItem): number => {
  const timeStr = evt.startTime && /^\d{2}:\d{2}$/.test(evt.startTime) ? evt.startTime : '09:00';
  // Parse strictly in East Africa Time (EAT, UTC+03:00)
  const parsed = Date.parse(`${evt.date}T${timeStr}:00+03:00`);
  if (!Number.isNaN(parsed)) return parsed;
  const { year, month, day } = parseDateParts(evt.date);
  return new Date(year, month - 1, day, 9, 0, 0).getTime();
};

export const getEventEndMs = (evt: EventItem): number => {
  const targetDate = evt.endDate || evt.date;
  const isFullDay = evt.time.toLowerCase().includes('full day');
  const endTimeStr = isFullDay ? '23:59' : '18:00';
  const parsed = Date.parse(`${targetDate}T${endTimeStr}:00+03:00`);
  if (!Number.isNaN(parsed)) return parsed;
  const { year, month, day } = parseDateParts(targetDate);
  return new Date(year, month - 1, day, 18, 0, 0).getTime();
};

export const computeCountdown = (evt: EventItem, nowMs: number): CountdownState => {
  const startMs = getEventStartMs(evt);
  const endMs = getEventEndMs(evt);

  if (nowMs >= startMs && nowMs <= endMs) {
    return { phase: 'ongoing', days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
  }

  if (nowMs > endMs || evt.status === 'completed' || evt.status === 'cancelled') {
    return { phase: 'completed', days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: -1 };
  }

  const diff = Math.max(0, startMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { phase: 'upcoming', days, hours, minutes, seconds, totalMs: diff };
};

export const pad2 = (n: number) => String(n).padStart(2, '0');
