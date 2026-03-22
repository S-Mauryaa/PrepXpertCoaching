import React, { useState } from 'react';
import { Student } from '../types';
import { ChevronLeft, ChevronRight, Search, AlertTriangle } from 'lucide-react';

interface AttendanceProps {
  students: Student[];
  onUpdateAttendance: (studentId: string, date: string, status: string) => void;
  searchQuery: string;
}

const STATUS_ICONS: Record<string, string> = {
  present: 'P',
  absent: 'A',
  extra: 'E',
  holiday: 'H',
};

const STATUS_COLORS: Record<string, string> = {
  present: 'bg-green-100 text-green-700',
  absent: 'bg-red-100 text-red-700',
  extra: 'bg-amber-100 text-amber-700',
  holiday: 'bg-blue-100 text-blue-700',
};

function getDatesInMonth(year: number, month: number): string[] {
  const dates: string[] = [];
  const d = new Date(year, month, 1);
  while (d.getMonth() === month) {
    const dateStr = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
    dates.push(dateStr);
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

export default function Attendance({ students, onUpdateAttendance, searchQuery }: AttendanceProps) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedClass, setSelectedClass] = useState<string>('All');

  const targetDate = new Date();
  targetDate.setMonth(targetDate.getMonth() + monthOffset);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const monthName = targetDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  
  const datesInMonth = getDatesInMonth(year, month);
  const todayStr = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

  const filtered = students.filter(s => {
    if (s.enrollmentStatus && s.enrollmentStatus !== 'Active') return false;
    if (selectedClass !== 'All' && s.class !== selectedClass) return false;
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.class.toLowerCase().includes(q);
  });

  const uniqueClasses = Array.from(new Set(students.map(s => s.class))).sort();

  const [holidayConfirm, setHolidayConfirm] = useState<string | null>(null);

  const confirmHoliday = () => {
    if (holidayConfirm) {
      filtered.forEach(s => {
        onUpdateAttendance(s.id, holidayConfirm, 'holiday');
      });
      setHolidayConfirm(null);
    }
  };

  const getStatus = (student: Student, date: string) => {
    const isSunday = new Date(date).getDay() === 0;
    const st = student.attendance?.[date];
    if (st) return st;
    return isSunday ? 'holiday' : '';
  };

  const [activePopup, setActivePopup] = useState<{ studentId: string, date: string, currentStatus: string } | null>(null);

  const cycleStatus = (studentId: string, date: string, currentStatus: string) => {
    setActivePopup({ studentId, date, currentStatus });
  };
  
  const handlePopupSelection = (nextStatus: string) => {
    if (activePopup) {
      onUpdateAttendance(activePopup.studentId, activePopup.date, nextStatus);
      setActivePopup(null);
    }
  };

  return (
    <div className="p-4 lg:p-6 flex flex-col h-[calc(100vh-80px)]">
      {/* Header controls */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-4 mb-4 flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="border border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-1.5 text-sm font-medium focus:outline-none">
            <option value="All">All Classes</option>
            {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => setMonthOffset(prev => prev - 1)} className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors">
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 w-40 text-center">{monthName}</h2>
          <button onClick={() => setMonthOffset(prev => prev + 1)} disabled={monthOffset >= 0} 
            className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors disabled:opacity-30 disabled:hover:bg-transparent">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="flex items-center gap-1.5"><button className="w-5 h-5 rounded bg-green-100 text-green-700 font-bold text-xs flex items-center justify-center">P</button> Present</div>
          <div className="flex items-center gap-1.5"><button className="w-5 h-5 rounded bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center">A</button> Absent</div>
          <div className="flex items-center gap-1.5"><button className="w-5 h-5 rounded bg-amber-100 text-amber-700 font-bold text-xs flex items-center justify-center">E</button> Extra Class</div>
          <div className="flex items-center gap-1.5"><button className="w-5 h-5 rounded bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">H</button> Holiday</div>
        </div>
      </div>

      {/* Sheet view */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden flex-1 flex flex-col min-h-0 relative">
        <div className="overflow-auto flex-1 h-full custom-scrollbar">
          <table className="w-full text-left text-sm whitespace-nowrap border-collapse">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 z-20 shadow-sm">
              <tr>
                <th className="sticky left-0 bg-slate-50 dark:bg-slate-800 px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 z-30 border-b border-r border-slate-200 dark:border-white/10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                  Student Name
                </th>
                {datesInMonth.map(date => {
                  const dayNum = parseInt(date.split('-')[2], 10);
                  const isToday = date === todayStr;
                  const isSunday = new Date(date).getDay() === 0;
                  return (
                    <th key={date} className={`px-2 py-2 font-medium border-b border-r border-slate-200 dark:border-white/10 text-center min-w-[40px] ${isToday ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 shadow-inner' : isSunday ? 'bg-red-50/50 dark:bg-red-900/10 text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                      <div className="flex flex-col items-center justify-center gap-1">
                        <span>{dayNum}</span>
                        <button onClick={() => setHolidayConfirm(date)} title="Mark all Holiday" className="w-5 h-5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-[9px] font-bold text-blue-600 bg-white/30 border border-slate-200 dark:border-white/10">H</button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={datesInMonth.length + 1} className="py-10 text-center text-slate-400 font-medium">No active students found.</td>
                </tr>
              ) : (
                filtered.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <td className="sticky left-0 bg-white dark:bg-slate-900 px-4 py-2 border-r border-slate-200 dark:border-white/10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10 box-border h-12">
                      <div className="font-semibold text-slate-800 dark:text-slate-100 truncate w-40">{student.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{student.class}</div>
                    </td>
                    {datesInMonth.map(date => {
                      const status = getStatus(student, date);
                      const isFuture = date > todayStr;
                      const isToday = date === todayStr;
                      return (
                        <td key={date} className={`p-1 border-r border-slate-100 dark:border-white/5 text-center ${isToday ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                          <button
                            disabled={isFuture}
                            onClick={() => cycleStatus(student.id, date, status)}
                            className={`w-7 h-7 rounded text-[11px] font-bold transition-all ${
                              isFuture ? 'opacity-20 cursor-not-allowed bg-slate-50 dark:bg-slate-800/50' :
                              status ? STATUS_COLORS[status] : 'bg-slate-100 dark:bg-slate-800 text-transparent hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer'
                            }`}
                          >
                            {STATUS_ICONS[status] || '-'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-slate-400 mt-3 text-center flex-shrink-0">Click on any date cell to open the attendance popup. Darker columns represent today. Sundays default to Holiday.</p>

      {/* Attendance Modal */}
      {activePopup && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
               <h3 className="font-semibold text-slate-800 dark:text-slate-100">Select Status</h3>
               <span className="text-xs font-bold text-slate-500 bg-white dark:bg-slate-900 px-2 py-1 rounded">{activePopup.date}</span>
             </div>
             <div className="p-4 grid grid-cols-2 gap-3">
               <button onClick={() => handlePopupSelection('present')} className="py-3 rounded-lg border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-bold hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors">Present (P)</button>
               <button onClick={() => handlePopupSelection('absent')} className="py-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 font-bold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">Absent (A)</button>
               <button onClick={() => handlePopupSelection('extra')} className="py-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors">Extra Class (E)</button>
               <button onClick={() => handlePopupSelection('holiday')} className="py-3 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">Holiday (H)</button>
               <button onClick={() => handlePopupSelection('')} className="py-3 col-span-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Clear Status</button>
             </div>
             <div className="px-4 py-3 border-t border-slate-100 dark:border-white/5">
                <button onClick={() => setActivePopup(null)} className="w-full py-2 bg-slate-200 dark:bg-slate-800 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">Cancel</button>
             </div>
           </div>
         </div>
      )}

      {/* Holiday Confirmation Modal */}
      {holidayConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 zoom-in-95 animate-in duration-200">
            <div className="flex items-center gap-3 mb-4 text-amber-500">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Mark Bulk Holiday</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
              Are you sure you want to mark all <strong>{filtered.length}</strong> filtered students as "Holiday" on <strong>{holidayConfirm}</strong>?
            </p>
            <div className="flex justify-end gap-3 text-sm font-medium">
              <button 
                onClick={() => setHolidayConfirm(null)} 
                className="px-4 py-2 border border-slate-300 dark:border-white/20 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmHoliday} 
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg shadow-sm transition-colors"
              >
                Confirm Holiday
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
