
import React from 'react';
import { ICUResources } from '../types';

interface Props {
  resources: ICUResources;
}

const ResourcePanel: React.FC<Props> = ({ resources }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="text-slate-500 text-xs font-semibold uppercase mb-1">Total Bed Occupancy</div>
        <div className="flex items-end justify-between">
          <div className="text-2xl font-bold text-white">{resources.occupiedBeds} / {resources.totalBeds}</div>
          <div className="text-xs text-emerald-400 font-medium">{(resources.occupiedBeds / resources.totalBeds * 100).toFixed(1)}%</div>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
          <div 
            className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
            style={{ width: `${(resources.occupiedBeds / resources.totalBeds * 100)}%` }}
          />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="text-slate-500 text-xs font-semibold uppercase mb-1">Ventilators Active</div>
        <div className="flex items-end justify-between">
          <div className="text-2xl font-bold text-white">{resources.totalVentilators - resources.availableVentilators} / {resources.totalVentilators}</div>
          <div className="text-xs text-amber-400 font-medium">Critical Resource</div>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
          <div 
            className="h-full bg-amber-500 rounded-full transition-all duration-1000"
            style={{ width: `${((resources.totalVentilators - resources.availableVentilators) / resources.totalVentilators * 100)}%` }}
          />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="text-slate-500 text-xs font-semibold uppercase mb-1">Staffing: Doctors</div>
        <div className="text-2xl font-bold text-white">{resources.doctorsOnDuty}</div>
        <div className="text-xs text-slate-500 mt-2">Active Shifts: Central Unit</div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="text-slate-500 text-xs font-semibold uppercase mb-1">Staffing: Nurses</div>
        <div className="text-2xl font-bold text-white">{resources.nursesOnDuty}</div>
        <div className="text-xs text-slate-500 mt-2">Current Ratio: 1:{(resources.occupiedBeds / resources.nursesOnDuty).toFixed(1)}</div>
      </div>
    </div>
  );
};

export default ResourcePanel;
