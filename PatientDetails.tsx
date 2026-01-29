
import React, { useState, useEffect, useMemo } from 'react';
import { Patient, AlarmLevel, UserRole } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine, Legend } from 'recharts';
import { ALARM_COLORS, THRESHOLDS } from '../constants';
import { calculateNEWS2 } from '../services/DataService';

interface Props {
  patient: Patient;
  role: UserRole;
  onUpdateNotes: (id: string, notes: string) => void;
  onToggleTask: (taskId: string) => void;
  onToggleSignOff: () => void;
  onClose: () => void;
}

const PatientDetails: React.FC<Props> = ({ patient, role, onUpdateNotes, onToggleTask, onToggleSignOff, onClose }) => {
  const [localNotes, setLocalNotes] = useState(patient.notes || "");

  useEffect(() => {
    setLocalNotes(patient.notes || "");
  }, [patient.id, patient.notes]);

  const chartData = useMemo(() => {
    return patient.history.map(h => ({
      time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      hr: Math.round(h.heartRate),
      spo2: Math.round(h.spo2),
      sys: Math.round(h.bloodPressure.systolic),
      dia: Math.round(h.bloodPressure.diastolic),
      news2: calculateNEWS2(h)
    }));
  }, [patient.history]);

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalNotes(e.target.value);
    onUpdateNotes(patient.id, e.target.value);
  };

  // Determine the NEWS2 line color based on current value
  const getNews2Color = (score: number) => {
    if (score >= 7) return '#f43f5e'; // Critical
    if (score >= 5) return '#f59e0b'; // Warning
    if (score >= 1) return '#0ea5e9'; // Monitoring
    return '#10b981'; // Normal
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4">
      <div className="bg-slate-900 w-full sm:max-w-6xl h-full sm:h-auto sm:max-h-[90vh] sm:rounded-3xl border-0 sm:border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Detail Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto">
            <button 
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors shrink-0"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <h2 className="text-xl sm:text-3xl font-bold text-white truncate">{patient.name}</h2>
                <div className="flex gap-2">
                  <span className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase ${patient.alarmLevel === AlarmLevel.CRITICAL ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    {patient.alarmLevel}
                  </span>
                  {patient.isPhysicianSignedOff && (
                     <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest">Signed Off</span>
                  )}
                </div>
              </div>
              <p className="text-[11px] sm:text-sm text-slate-500 font-medium mt-0.5">
                {patient.age}Y • {patient.gender} • {patient.diagnosis} • Bed: {patient.bed}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between w-full sm:w-auto sm:text-right border-t sm:border-t-0 border-slate-800/50 pt-3 sm:pt-0">
            <div className="sm:hidden text-xs text-slate-500 font-bold uppercase tracking-widest">NEWS2 Risk Score</div>
            <div>
              <div className={`text-3xl sm:text-5xl font-black mono leading-none ${ALARM_COLORS[patient.alarmLevel]}`}>
                  {patient.news2Score}
              </div>
              <div className="hidden sm:block text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">Aggregate Risk (NEWS2)</div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Left: Role Specific Control Panel */}
            <div className="space-y-6">
               <h4 className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2">
                 {role === UserRole.NURSE ? 'Bedside Care Plan' : 'Clinical Directives'}
               </h4>

               {/* Tasks / Orders Section */}
               <div className="bg-slate-950/50 p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-800/50">
                  <div className="space-y-2 sm:space-y-3">
                    {patient.tasks.map(task => (
                      <div 
                        key={task.id} 
                        onClick={() => onToggleTask(task.id)}
                        className={`flex items-center gap-3 p-2.5 sm:p-3 rounded-xl border cursor-pointer transition-all ${task.completed ? 'bg-slate-900 border-slate-800 opacity-50' : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'}`}
                      >
                         <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-md border flex items-center justify-center shrink-0 ${task.completed ? 'bg-indigo-600 border-indigo-600' : 'border-slate-600'}`}>
                           {task.completed && (
                             <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                             </svg>
                           )}
                         </div>
                         <div className="flex-1 min-w-0">
                           <p className={`text-[11px] sm:text-xs font-bold uppercase tracking-tight truncate ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                             {task.label}
                           </p>
                           <span className="text-[8px] sm:text-[9px] text-slate-600 font-black uppercase tracking-widest">{task.assignedTo} TASK</span>
                         </div>
                      </div>
                    ))}
                  </div>

                  {role === UserRole.DOCTOR && (
                    <button 
                      onClick={onToggleSignOff}
                      className={`w-full mt-4 sm:mt-6 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all ${patient.isPhysicianSignedOff ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-900/20'}`}
                    >
                      {patient.isPhysicianSignedOff ? 'Signed Off' : 'Sign Off Plan'}
                    </button>
                  )}
               </div>

               {/* Vitals Summary Refined */}
               <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-3">
                 {[
                   { label: 'Heart Rate', val: patient.currentVitals.heartRate, unit: 'BPM', color: '#f43f5e' },
                   { label: 'SpO2', val: patient.currentVitals.spo2, unit: '%', color: '#06b6d4' },
                   { label: 'BP', val: `${Math.round(patient.currentVitals.bloodPressure.systolic)}/${Math.round(patient.currentVitals.bloodPressure.diastolic)}`, unit: 'mmHg', color: '#10b981' },
                 ].map((item, i) => (
                   <div key={i} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-2 sm:p-3 border-b border-slate-800/50 bg-slate-900/30 sm:bg-transparent rounded sm:rounded-none">
                      <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold uppercase mb-1 sm:mb-0">{item.label}</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg sm:text-xl font-black mono" style={{ color: item.color }}>{typeof item.val === 'number' ? Math.round(item.val) : item.val}</span>
                        <span className="text-[8px] sm:text-[9px] text-slate-600 font-bold">{item.unit}</span>
                      </div>
                   </div>
                 ))}
               </div>
            </div>

            {/* Right: Charts and Notes */}
            <div className="lg:col-span-2 space-y-6 sm:space-y-8">
              {/* Primary Vitals Chart */}
              <div className="bg-slate-950/50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-800/50 h-[220px] sm:h-[300px]">
                <h4 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 sm:mb-6">Patient Physiological Profile</h4>
                <div className="h-[140px] sm:h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} minTickGap={30} />
                      <YAxis stroke="#475569" fontSize={8} domain={['dataMin - 10', 'dataMax + 10']} />
                      <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '10px' }}
                          itemStyle={{ color: '#f8fafc' }}
                      />
                      <Area type="monotone" dataKey="hr" stroke="#f43f5e" fillOpacity={1} fill="url(#colorHr)" strokeWidth={2} name="Heart Rate" />
                      <Area type="monotone" dataKey="sys" stroke="#10b981" fillOpacity={0} strokeWidth={2} name="Systolic BP" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* NEWS2 Trend Chart */}
              <div className="bg-slate-950/50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-800/50 h-[180px] sm:h-[220px]">
                <div className="flex justify-between items-center mb-4 sm:mb-6">
                  <h4 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-widest">Deterioration Trend (NEWS2 Index)</h4>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      <span className="text-[8px] text-slate-500 font-bold uppercase">Critical (7+)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <span className="text-[8px] text-slate-500 font-bold uppercase">Urgent (5-6)</span>
                    </div>
                  </div>
                </div>
                <div className="h-[100px] sm:h-[130px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} minTickGap={30} />
                      <YAxis stroke="#475569" fontSize={8} domain={[0, 15]} />
                      <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '10px' }}
                          itemStyle={{ color: '#f8fafc' }}
                      />
                      <ReferenceLine y={5} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'right', value: 'URGENT', fill: '#f59e0b', fontSize: 8 }} />
                      <ReferenceLine y={7} stroke="#f43f5e" strokeDasharray="3 3" label={{ position: 'right', value: 'CRITICAL', fill: '#f43f5e', fontSize: 8 }} />
                      <Line 
                        type="stepAfter" 
                        dataKey="news2" 
                        stroke={getNews2Color(patient.news2Score)} 
                        strokeWidth={3} 
                        dot={false}
                        name="NEWS2 Score" 
                        animationDuration={500}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Vital Sign Stability (HR & SpO2 Trend) */}
              <div className="bg-slate-950/50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-800/50 h-[220px] sm:h-[260px]">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-widest">Telemetry Stability (HR & SpO2)</h4>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-0.5 bg-rose-500" />
                      <span className="text-[8px] text-slate-500 font-bold uppercase">HR</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-0.5 bg-cyan-400" />
                      <span className="text-[8px] text-slate-500 font-bold uppercase">SpO2</span>
                    </div>
                  </div>
                </div>
                <div className="h-[140px] sm:h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={8} minTickGap={30} />
                      <YAxis yAxisId="left" stroke="#f43f5e" fontSize={8} domain={[30, 180]} />
                      <YAxis yAxisId="right" orientation="right" stroke="#06b6d4" fontSize={8} domain={[80, 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '10px' }}
                        itemStyle={{ color: '#f8fafc' }}
                      />
                      <ReferenceLine yAxisId="left" y={THRESHOLDS.HEART_RATE.max} stroke="#f43f5e" strokeDasharray="5 5" opacity={0.3} />
                      <ReferenceLine yAxisId="right" y={THRESHOLDS.SPO2.min} stroke="#06b6d4" strokeDasharray="5 5" opacity={0.3} />
                      <Line 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="hr" 
                        stroke="#f43f5e" 
                        strokeWidth={2} 
                        dot={false}
                        name="HR (BPM)" 
                      />
                      <Line 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="spo2" 
                        stroke="#06b6d4" 
                        strokeWidth={2} 
                        dot={false}
                        name="SpO2 (%)" 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Observation Notes */}
              <div className="bg-slate-900 p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-800">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                  <h4 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-widest">
                    {role === UserRole.NURSE ? 'Bedside Observation Log' : 'Clinical Treatment Directives'}
                  </h4>
                  <span className="text-[8px] sm:text-[10px] text-slate-500 font-bold uppercase bg-slate-800 px-2 py-1 rounded">
                    Role: {role}
                  </span>
                </div>
                <div className="space-y-4">
                  <textarea
                    value={localNotes}
                    onChange={handleNotesChange}
                    placeholder={role === UserRole.NURSE ? "Log patient status, skin assessment, and care provided..." : "Enter treatment adjustments, diagnostic conclusions, and sign-off notes..."}
                    className="w-full h-32 sm:h-40 bg-slate-950/50 border border-slate-800 rounded-xl p-3 sm:p-4 text-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none font-sans"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                     <button className="w-full sm:flex-1 py-2 sm:py-2.5 bg-slate-800 text-slate-400 text-[9px] sm:text-[10px] font-black uppercase rounded-lg hover:bg-slate-700 transition-all border border-slate-700/50">Export To EMR</button>
                     <button className="w-full sm:flex-1 py-2 sm:py-2.5 bg-slate-800 text-slate-400 text-[9px] sm:text-[10px] font-black uppercase rounded-lg hover:bg-slate-700 transition-all border border-slate-700/50">Flag For Review</button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;
