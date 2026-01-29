
import { AlarmLevel } from './types';

export const THRESHOLDS = {
  HEART_RATE: { min: 50, max: 120, criticalMin: 40, criticalMax: 140 },
  SPO2: { min: 94, max: 100, criticalMin: 90 },
  SYSTOLIC_BP: { min: 100, max: 150, criticalMin: 90, criticalMax: 180 },
  RESP_RATE: { min: 12, max: 20, criticalMin: 8, criticalMax: 25 },
  TEMP: { min: 36.0, max: 37.5, criticalMin: 35.0, criticalMax: 39.0 }
};

export const ALARM_COLORS = {
  [AlarmLevel.NORMAL]: 'text-emerald-400',
  [AlarmLevel.MONITORING]: 'text-sky-400',
  [AlarmLevel.WARNING]: 'text-amber-400',
  [AlarmLevel.CRITICAL]: 'text-rose-500'
};

export const BG_COLORS = {
  [AlarmLevel.NORMAL]: 'bg-emerald-500/10 border-emerald-500/30',
  [AlarmLevel.MONITORING]: 'bg-sky-500/10 border-sky-500/30',
  [AlarmLevel.WARNING]: 'bg-amber-500/10 border-amber-500/30',
  [AlarmLevel.CRITICAL]: 'bg-rose-500/10 border-rose-500/30 animate-pulse-critical'
};
