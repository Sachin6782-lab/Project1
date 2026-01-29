
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import ResourcePanel from './components/ResourcePanel';
import PatientCard from './components/PatientCard';
import PatientDetails from './components/PatientDetails';
import { Patient, ICUResources, UserRole, AlarmLevel } from './types';
import { generateInitialPatients, updateVitals, calculateNEWS2, getAlarmLevel } from './services/DataService';

const App: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [resources, setResources] = useState<ICUResources>({
    totalBeds: 48,
    occupiedBeds: 24,
    availableVentilators: 12,
    totalVentilators: 32,
    nursesOnDuty: 14,
    doctorsOnDuty: 6
  });
  const [role, setRole] = useState<UserRole>(UserRole.DOCTOR);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('icu_patients');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length < 24) {
        setPatients(generateInitialPatients(24));
      } else {
        setPatients(parsed);
      }
    } else {
      setPatients(generateInitialPatients(24));
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => {
        const next = prev.map(p => {
          const newVitals = updateVitals(p.currentVitals);
          const news2 = calculateNEWS2(newVitals);
          const { level, reasons } = getAlarmLevel(news2, newVitals, p.history);
          const historyPoint = { ...newVitals, timestamp: Date.now() };
          const newHistory = [...p.history, historyPoint].slice(-100); 
          
          return {
            ...p,
            currentVitals: newVitals,
            news2Score: news2,
            alarmLevel: level,
            activeAlarms: reasons,
            history: newHistory
          };
        });
        if (Math.random() < 0.1) {
          localStorage.setItem('icu_patients', JSON.stringify(next));
        }
        return next;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateNotes = useCallback((id: string, notes: string) => {
    setPatients(prev => {
      const next = prev.map(p => p.id === id ? { ...p, notes } : p);
      localStorage.setItem('icu_patients', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleToggleTask = useCallback((patientId: string, taskId: string) => {
    setPatients(prev => {
      const next = prev.map(p => {
        if (p.id !== patientId) return p;
        return {
          ...p,
          tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
        };
      });
      localStorage.setItem('icu_patients', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleToggleSignOff = useCallback((patientId: string) => {
    setPatients(prev => {
      const next = prev.map(p => p.id === patientId ? { ...p, isPhysicianSignedOff: !p.isPhysicianSignedOff } : p);
      localStorage.setItem('icu_patients', JSON.stringify(next));
      return next;
    });
  }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.bed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diagnosis.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [patients, searchQuery]);

  const selectedPatient = useMemo(() => 
    patients.find(p => p.id === selectedPatientId), 
    [patients, selectedPatientId]
  );

  const criticalCount = patients.filter(p => p.alarmLevel === AlarmLevel.CRITICAL).length;
  const warningCount = patients.filter(p => p.alarmLevel === AlarmLevel.WARNING).length;
  const monitoringCount = patients.filter(p => p.alarmLevel === AlarmLevel.MONITORING).length;

  return (
    <div className="min-h-screen flex flex-col overflow-hidden">
      <Header role={role} setRole={setRole} />
      
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto">
          
          <div className="flex items-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
              <span className="text-sm font-bold text-rose-500 uppercase tracking-widest">{criticalCount} CRITICAL</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-sm font-bold text-amber-500 uppercase tracking-widest">{warningCount} WARNINGS</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-sky-500" />
              <span className="text-sm font-bold text-sky-500 uppercase tracking-widest">{monitoringCount} MONITORING</span>
            </div>
            <div className="h-4 w-[1px] bg-slate-800 ml-auto" />
            <div className={`px-3 py-1 rounded border text-xs font-bold uppercase tracking-widest ${role === UserRole.DOCTOR ? 'border-indigo-500/50 text-indigo-400' : 'border-emerald-500/50 text-emerald-400'}`}>
              Mode: {role === UserRole.DOCTOR ? 'Physician Review' : 'Nursing Care'}
            </div>
          </div>

          <ResourcePanel resources={resources} />

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-white uppercase tracking-widest">Active Bed Monitoring</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Displaying {filteredPatients.length} of {patients.length} total cases</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {/* Search Bar */}
              <div className="relative flex-1 md:flex-none md:w-64 group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input 
                  type="text"
                  placeholder="SEARCH NAME, BED, OR DX..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all uppercase tracking-widest"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={() => setPatients([...patients].sort((a, b) => b.news2Score - a.news2Score))}
                  className="flex-1 md:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded uppercase transition-colors border border-slate-700/50"
                >
                  Sort by Risk
                </button>
                <button 
                  onClick={() => {
                    localStorage.removeItem('icu_patients');
                    setPatients(generateInitialPatients(24));
                    setSearchQuery('');
                  }}
                  className="flex-1 md:flex-none px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded uppercase transition-colors border border-slate-700/50"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {filteredPatients.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPatients.map(patient => (
                <PatientCard 
                  key={patient.id} 
                  patient={patient} 
                  role={role}
                  onToggleTask={(taskId) => handleToggleTask(patient.id, taskId)}
                  onClick={() => setSelectedPatientId(patient.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800 rounded-3xl">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-slate-400 font-bold uppercase tracking-widest text-sm">No matching patients found</h3>
              <p className="text-slate-600 text-xs mt-1 uppercase font-semibold">Try adjusting your search criteria</p>
              <button 
                onClick={() => setSearchQuery('')}
                className="mt-6 px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 text-[10px] font-bold rounded uppercase border border-indigo-500/20 transition-all"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>

      {selectedPatient && (
        <PatientDetails 
          patient={selectedPatient} 
          role={role}
          onUpdateNotes={handleUpdateNotes}
          onToggleTask={(taskId) => handleToggleTask(selectedPatient.id, taskId)}
          onToggleSignOff={() => handleToggleSignOff(selectedPatient.id)}
          onClose={() => setSelectedPatientId(null)} 
        />
      )}

      <footer className="px-6 py-2 bg-slate-950 border-t border-slate-900 text-[10px] text-slate-600 flex justify-between uppercase font-bold tracking-widest">
        <span>ICU Sentinel • Biomedical Systems Div.</span>
        <span>Secure HL7 Data Stream Active</span>
      </footer>
    </div>
  );
};

export default App;
