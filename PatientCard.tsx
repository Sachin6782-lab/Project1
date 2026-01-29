
import React from 'react';
import { Patient, AlarmLevel, UserRole } from '../types';
import { BG_COLORS, ALARM_COLORS } from '../constants';
import VitalWaveform from './VitalWaveform';

interface Props {
  patient: Patient;
  role: UserRole;
  onToggleTask: (taskId: string) => void;
  onClick: () => void;
}

const PatientCard: React.FC<Props> = ({ patient, role, onToggleTask, onClick }) => {
  const pendingTasks = patient.tasks.filter(t => !t.completed && t.assignedTo === role).length;

  const getWaveformColor = () => {
    switch (patient.alarmLevel) {
      case AlarmLevel.CRITICAL: return '#f43f5e';
      case AlarmLevel.WARNING: return '#f59e0b';
      case AlarmLevel.MONITORING: return '#0ea5e9';
      default: return '#10b981';
    }
  };

  return (
    <div 
      className={`relative cursor-pointer transition-all duration-300 border-l-4 p-3 sm:p-4 rounded-r-xl shadow-lg border hover:scale-[1.01] sm:hover:scale-[1.02] active:scale-[0.98] ${BG_COLORS[patient.alarmLevel]}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        onClick();
      }}
    >
      <div className="flex justify-between items-start mb-2 sm:mb-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-slate-400 mono whitespace-nowrap">{patient.bed}</span>
            <h3 className="text-base sm:text-lg font-bold text-white truncate pr-2">{patient.name}</h3>
          </div>
          <p className="text-[9px] sm:text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate">{patient.diagnosis}</p>
        </div>
        <div className="flex flex-col items-end shrink-0">
          <div className={`text-xl sm:text-2xl font-black mono leading-none ${ALARM_COLORS[patient.alarmLevel]}`}>
            {patient.news2Score.toString().padStart(2, '0')}
          </div>
          <div className="text-[8px] sm:text-[10px] text-slate-500 font-bold uppercase">NEWS2</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-2 sm:gap-y-3 gap-x-3 sm:gap-x-4 mb-3 sm:mb-4">
        <div className="flex flex-col">
          <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-tighter">HR (BPM)</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl sm:text-2xl font-bold mono ${patient.currentVitals.heartRate > 120 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
              {Math.round(patient.currentVitals.heartRate)}
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-tighter">SpO2 (%)</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl sm:text-2xl font-bold mono ${patient.currentVitals.spo2 < 93 ? 'text-rose-500 animate-pulse' : 'text-cyan-400'}`}>
              {Math.round(patient.currentVitals.spo2)}
            </span>
          </div>
        </div>
      </div>

      <div className="h-8 sm:h-10 bg-slate-950/50 rounded-lg overflow-hidden border border-slate-800/50 mb-2 sm:mb-3">
        <VitalWaveform 
          color={getWaveformColor()} 
          speed={patient.currentVitals.heartRate / 60} 
        />
      </div>

      <div className="border-t border-slate-800/50 pt-2 sm:pt-3 mt-1 flex items-center justify-between">
        {role === UserRole.NURSE ? (
          <>
            <div className="flex items-center gap-1 sm:gap-1.5">
               <div className={`w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full ${pendingTasks > 0 ? 'bg-amber-500 animate-pulse' : 'bg-slate-700'}`} />
               <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                 {pendingTasks > 0 ? `${pendingTasks} TASKS` : 'COMPLETE'}
               </span>
            </div>
            <button 
              onClick={() => {
                const task = patient.tasks.find(t => t.assignedTo === UserRole.NURSE && !t.completed);
                if (task) onToggleTask(task.id);
              }}
              className="text-[8px] sm:text-[9px] font-black uppercase px-2 py-0.5 sm:py-1 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500/30 transition-colors"
            >
              Log
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1 sm:gap-1.5">
               <div className={`w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full ${patient.isPhysicianSignedOff ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-slate-700'}`} />
               <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                 {patient.isPhysicianSignedOff ? 'REVIEWED' : 'PENDING'}
               </span>
            </div>
            <span className="text-[8px] sm:text-[9px] text-slate-600 font-bold uppercase">SIGN-OFF</span>
          </>
        )}
      </div>

      {patient.activeAlarms.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {patient.activeAlarms.slice(0, 1).map((alarm, i) => (
            <span key={i} className="text-[7px] sm:text-[8px] bg-rose-500/20 text-rose-400 px-1 py-0.5 rounded font-bold uppercase truncate max-w-[80px]">
              {alarm}
            </span>
          ))}
          {patient.activeAlarms.length > 1 && (
             <span className="text-[7px] sm:text-[8px] text-slate-500 font-bold">+{patient.activeAlarms.length - 1}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientCard;
