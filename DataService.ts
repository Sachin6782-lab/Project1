
import { Patient, Vitals, AlarmLevel, VitalHistoryPoint, UserRole, ICUTask } from '../types';
import { THRESHOLDS } from '../constants';

const PATIENT_NAMES = [
  "James Miller", "Sarah Chen", "Robert Wilson", "Maria Garcia", 
  "John Doe", "Emma Thompson", "David Brown", "Elena Petrov",
  "Michael Scott", "Aisha Khan", "Chris Evans", "Lucy Liu",
  "Thomas Wright", "Sophia Martinez", "William Taylor", "Isabella Rossi",
  "Oliver Smith", "Amelia Jones", "Lucas Müller", "Mia Dubois",
  "Ethan Hunt", "Charlotte Brontë", "Benjamin Franklin", "Grace Hopper",
  "Samuel Jackson", "Diana Prince", "Arthur Curry", "Victor Stone"
];

const DIAGNOSES = [
  "Septic Shock", "Post-CABG Recovery", "ARDS", "Acute Renal Failure",
  "Traumatic Brain Injury", "Decompensated Heart Failure", "Post-Op Liver Transplant",
  "Severe Pancreatitis", "Pulmonary Embolism", "Pneumonia / COVID-19",
  "Multi-Organ Failure", "Anaphylactic Shock", "Status Epilepticus", "Aortic Dissection",
  "Acute Myocardial Infarction", "Gastrointestinal Bleeding", "Hypertensive Emergency"
];

const MOCK_TASKS: ICUTask[] = [
  { id: '1', label: 'Administer IV Antibiotics', completed: false, assignedTo: UserRole.NURSE },
  { id: '2', label: 'Hourly Urine Output Check', completed: false, assignedTo: UserRole.NURSE },
  { id: '3', label: 'Review Imaging (CT Brain)', completed: false, assignedTo: UserRole.DOCTOR },
  { id: '4', label: 'Update Family', completed: false, assignedTo: UserRole.DOCTOR },
];

export const calculateNEWS2 = (vitals: Vitals): number => {
  let score = 0;
  
  if (vitals.respiratoryRate <= 8 || vitals.respiratoryRate >= 25) score += 3;
  else if (vitals.respiratoryRate >= 21) score += 2;
  else if (vitals.respiratoryRate <= 11) score += 1;

  if (vitals.spo2 <= 91) score += 3;
  else if (vitals.spo2 <= 93) score += 2;
  else if (vitals.spo2 <= 95) score += 1;

  if (vitals.bloodPressure.systolic <= 90 || vitals.bloodPressure.systolic >= 220) score += 3;
  else if (vitals.bloodPressure.systolic <= 100) score += 2;
  else if (vitals.bloodPressure.systolic <= 110) score += 1;

  if (vitals.heartRate <= 40 || vitals.heartRate >= 131) score += 3;
  else if (vitals.heartRate >= 111) score += 2;
  else if (vitals.heartRate <= 50 || vitals.heartRate >= 91) score += 1;

  if (vitals.temperature <= 35.0) score += 3;
  else if (vitals.temperature >= 39.1) score += 2;
  else if (vitals.temperature <= 36.0 || vitals.temperature >= 38.1) score += 1;

  return score;
};

/**
 * Checks if a specific vital parameter is currently in a critical state.
 */
const isCriticalState = (vitals: Vitals): boolean => {
  return (
    vitals.spo2 < THRESHOLDS.SPO2.criticalMin ||
    vitals.heartRate > THRESHOLDS.HEART_RATE.criticalMax ||
    vitals.heartRate < THRESHOLDS.HEART_RATE.criticalMin ||
    vitals.bloodPressure.systolic < THRESHOLDS.SYSTOLIC_BP.criticalMin ||
    vitals.bloodPressure.systolic > THRESHOLDS.SYSTOLIC_BP.criticalMax
  );
};

export const getAlarmLevel = (
  score: number, 
  vitals: Vitals, 
  history: VitalHistoryPoint[]
): { level: AlarmLevel, reasons: string[] } => {
  const reasons: string[] = [];
  let level: AlarmLevel = AlarmLevel.NORMAL;

  // Immediate critical checks
  if (vitals.spo2 < THRESHOLDS.SPO2.criticalMin) reasons.push("CRITICAL HYPOXIA");
  if (vitals.heartRate > THRESHOLDS.HEART_RATE.criticalMax) reasons.push("EXTREME TACHYCARDIA");
  if (vitals.heartRate < THRESHOLDS.HEART_RATE.criticalMin) reasons.push("EXTREME BRADYCARDIA");
  if (vitals.bloodPressure.systolic < THRESHOLDS.SYSTOLIC_BP.criticalMin) reasons.push("SEVERE HYPOTENSION");
  if (vitals.bloodPressure.systolic > THRESHOLDS.SYSTOLIC_BP.criticalMax) reasons.push("SEVERE HYPERTENSION");

  // Trend and duration logic
  if (history.length > 0) {
    // 1. Rapid decline check (last 10 seconds / 5 points)
    const recentHistory = history.slice(-5);
    if (recentHistory.length >= 5) {
      const spo2Diff = recentHistory[0].spo2 - vitals.spo2;
      if (spo2Diff >= 3) {
        reasons.push("RAPID SpO2 DECLINE");
      }
      const allHighHR = recentHistory.every(h => h.heartRate > 110);
      if (allHighHR) {
        reasons.push("SUSTAINED TACHYCARDIA");
      }
      const newsHistory = recentHistory.map(h => calculateNEWS2(h));
      if (score > newsHistory[0] && score >= 5) {
        reasons.push("DETERIORATING TREND");
      }
    }

    // 2. Sustained Critical Breach Check
    // Define "sustained" as being in a critical state for more than 1 minute (30 samples at 2s interval)
    // We check the current state, and if it's critical, we see how many previous consecutive samples were also critical.
    if (isCriticalState(vitals)) {
      let sustainedCount = 0;
      for (let i = history.length - 1; i >= 0; i--) {
        if (isCriticalState(history[i])) {
          sustainedCount++;
        } else {
          break; // Streak broken
        }
        // If it's been critical for ~1 minute (30 samples), flag it
        if (sustainedCount >= 30) {
          reasons.push("SUSTAINED CRITICAL BREACH (>1m)");
          break;
        }
      }
      
      // If it's been critical for ~2 minutes (60 samples), escalate
      if (sustainedCount >= 60) {
        reasons.push("PROLONGED PHYSIOLOGICAL INSTABILITY (>2m)");
      }
    }
  }

  // Determine final alarm level based on reasons and NEWS2 score
  const hasCriticalReason = reasons.some(r => 
    r.includes("CRITICAL") || 
    r.includes("SEVERE") || 
    r.includes("EXTREME") || 
    r.includes("PROLONGED")
  );

  if (hasCriticalReason || score >= 7) {
    level = AlarmLevel.CRITICAL;
  } else if (reasons.length > 0 || score >= 5) {
    level = AlarmLevel.WARNING;
  } else if (score >= 1 || (vitals.heartRate > 100 || vitals.spo2 < 95)) {
    level = AlarmLevel.MONITORING;
    if (score >= 3 && reasons.length === 0) reasons.push("ELEVATED RISK");
  }

  return { level, reasons: [...new Set(reasons)] };
};

export const generateInitialPatients = (count: number): Patient[] => {
  return Array.from({ length: count }, (_, i) => {
    const id = `PAT-${100 + i}`;
    const initialVitals: Vitals = {
      heartRate: 70 + Math.random() * 20,
      bloodPressure: { systolic: 120 + Math.random() * 20, diastolic: 80 + Math.random() * 10 },
      spo2: 96 + Math.random() * 3,
      respiratoryRate: 14 + Math.random() * 4,
      temperature: 36.5 + Math.random() * 0.8
    };
    
    return {
      id,
      bed: `BED-${String(i + 1).padStart(2, '0')}`,
      name: PATIENT_NAMES[i % PATIENT_NAMES.length],
      age: 45 + Math.floor(Math.random() * 40),
      gender: Math.random() > 0.5 ? 'Male' : 'Female',
      diagnosis: DIAGNOSES[i % DIAGNOSES.length],
      admissionDate: new Date(Date.now() - Math.random() * 1000000000).toLocaleDateString(),
      currentVitals: initialVitals,
      history: [],
      news2Score: 0,
      alarmLevel: AlarmLevel.NORMAL,
      activeAlarms: [],
      notes: "",
      tasks: MOCK_TASKS.map(t => ({...t, id: `${id}-${t.id}`})),
      isPhysicianSignedOff: false
    };
  });
};

export const updateVitals = (vitals: Vitals): Vitals => {
  const drift = (val: number, range: number) => val + (Math.random() - 0.5) * range;
  const isCrisis = Math.random() < 0.01;
  const factor = isCrisis ? 3.5 : 1;

  return {
    heartRate: drift(vitals.heartRate, 2 * factor),
    bloodPressure: {
      systolic: drift(vitals.bloodPressure.systolic, 3 * factor),
      diastolic: drift(vitals.bloodPressure.diastolic, 2 * factor)
    },
    spo2: Math.min(100, Math.max(85, drift(vitals.spo2, 0.5 * factor))),
    respiratoryRate: drift(vitals.respiratoryRate, 1 * factor),
    temperature: drift(vitals.temperature, 0.1)
  };
};
