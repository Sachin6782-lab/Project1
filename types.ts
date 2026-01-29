
export enum AlarmLevel {
  NORMAL = 'NORMAL',
  MONITORING = 'MONITORING',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL'
}

export enum UserRole {
  DOCTOR = 'DOCTOR',
  NURSE = 'NURSE'
}

export interface ICUTask {
  id: string;
  label: string;
  completed: boolean;
  assignedTo: UserRole;
}

export interface Vitals {
  heartRate: number;      // bpm
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };
  spo2: number;          // %
  respiratoryRate: number; // breaths/min
  temperature: number;    // °C
}

export interface VitalHistoryPoint extends Vitals {
  timestamp: number;
}

export interface Patient {
  id: string;
  bed: string;
  name: string;
  age: number;
  gender: string;
  diagnosis: string;
  admissionDate: string;
  currentVitals: Vitals;
  history: VitalHistoryPoint[];
  news2Score: number;
  alarmLevel: AlarmLevel;
  activeAlarms: string[];
  notes: string;
  tasks: ICUTask[];
  isPhysicianSignedOff: boolean;
}

export interface ICUResources {
  totalBeds: number;
  occupiedBeds: number;
  availableVentilators: number;
  totalVentilators: number;
  nursesOnDuty: number;
  doctorsOnDuty: number;
}
