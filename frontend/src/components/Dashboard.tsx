import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, AlertCircle, CheckCircle, Clock, X, ChevronRight, ChevronDown } from 'lucide-react';
import { Student, SubjectFee } from '../types';
import { getStudentFeeStatus, calculateStudentPendingRevenue, formatCurrency } from '../utils/dateUtils';

interface DashboardProps {
  students: Student[];
  subjectFees: SubjectFee[];
  searchQuery: string;
}

export default function Dashboard({ students, subjectFees, searchQuery }: DashboardProps) {
  const navigate = useNavigate();
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  const activeStudents = students.filter(s => !s.enrollmentStatus || s.enrollmentStatus === 'Active');

  let overdueCount = 0, pendingCount = 0, paidCount = 0;
  
  const classRevenueBreakdown = useMemo(() => {
    const breakdown: Record<string, { paid: number, pending: number, students: any[] }> = {};
    activeStudents.forEach(s => {
      const status = getStudentFeeStatus(s);
      if (status === 'overdue') overdueCount++;
      else if (status === 'upcoming') pendingCount++;
      else if (status === 'paid') paidCount++;

      if (!breakdown[s.class]) breakdown[s.class] = { paid: 0, pending: 0, students: [] };
      const studentPaid = (s.payments || []).reduce((sum, p) => sum + p.amount, 0);
      const studentPending = calculateStudentPendingRevenue(s, subjectFees);
      
      breakdown[s.class].paid += studentPaid;
      breakdown[s.class].pending += studentPending;
      breakdown[s.class].students.push({ id: s.id, name: s.name, paid: studentPaid, pending: studentPending });
    });
    return Object.entries(breakdown).map(([className, data]) => ({ className, ...data })).sort((a,b) => b.paid - a.paid);
  }, [activeStudents, subjectFees]);

  const totalRevenue = classRevenueBreakdown.reduce((sum, cls) => sum + cls.paid, 0);
  const maxClassRevenue = Math.max(...classRevenueBreakdown.map(c => Math.max(c.paid, c.pending)), 1);

  const stats = [
    { label: 'Total Students', value: students.length, icon: Users, color: 'bg-blue-500', textColor: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Students', value: activeStudents.length, icon: CheckCircle, color: 'bg-green-500', textColor: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Overdue Fees', value: overdueCount, icon: AlertCircle, color: 'bg-red-500', textColor: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'bg-purple-500', textColor: 'text-purple-600', bg: 'bg-purple-50', onClick: () => setShowRevenueModal(true) },
  ];

  const searchedStudents = searchQuery 
    ? students.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.studentId.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10)
    : [...students].reverse().slice(0, 5);

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div 
            key={stat.label} 
            onClick={stat.onClick}
            className={`bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 p-4 shadow-sm transition-all ${stat.onClick ? 'cursor-pointer hover:ring-2 hover:ring-purple-500 hover:scale-[1.02]' : ''}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</span>
              <div className={`${stat.bg} p-2 rounded-lg`}>
                <stat.icon size={18} className={stat.textColor} />
              </div>
            </div>
            <div className={`text-2xl font-bold ${stat.onClick ? 'text-purple-700 dark:text-purple-400' : 'text-slate-800 dark:text-slate-100'}`}>{stat.value}</div>
            {stat.onClick && <div className="text-[10px] text-purple-600/60 font-medium uppercase tracking-wider mt-1 flex items-center gap-1">Click for insights <ChevronRight size={10} /></div>}
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 p-5 shadow-sm">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Fee Status Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-700 dark:text-green-400">{paidCount}</div>
            <div className="text-sm text-green-600 dark:text-green-500 mt-1">Up to date</div>
          </div>
          <div className="text-center p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <div className="text-2xl font-bold text-amber-700 dark:text-amber-400">{pendingCount}</div>
            <div className="text-sm text-amber-600 dark:text-amber-500 mt-1">Due this month</div>
          </div>
          <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="text-2xl font-bold text-red-700 dark:text-red-400">{overdueCount}</div>
            <div className="text-sm text-red-600 dark:text-red-500 mt-1">Overdue</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">{searchQuery ? 'Search Results' : 'Recent Students'}</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {searchedStudents.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-8">{searchQuery ? 'No matching students found.' : 'No students yet. Add your first student!'}</p>
          )}
          {searchedStudents.map(student => {
            const status = getStudentFeeStatus(student);
            const lbl = status === 'overdue' ? 'Overdue' : status === 'upcoming' ? 'Due' : status === 'paid' ? 'Paid' : 'Unassigned';
            const cls = status === 'overdue' ? 'bg-red-100 text-red-700' : status === 'upcoming' ? 'bg-amber-100 text-amber-700' : status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600';
            
            return (
              <div 
                key={student.id} 
                onClick={() => navigate(`/admin/students/${student.id}`)}
                className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors group"
              >
                {student.photoUrl ? (
                  <img src={student.photoUrl} alt={student.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 dark:text-blue-400 font-semibold text-sm flex-shrink-0">
                    {student.name[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-slate-800 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    <span className="text-blue-600 dark:text-blue-400 mr-2 font-mono text-xs">[{student.studentId}]</span>
                    {student.name}
                  </div>
                  <div className="text-xs text-slate-400">{student.class} • {student.subjects.join(', ')}</div>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${cls}`}>{lbl}</span>
              </div>
            );
          })}
        </div>
      </div>

      {showRevenueModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 dark:border-white/10 zoom-in-95 animate-in">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg text-purple-600 dark:text-purple-400"><TrendingUp size={20} /></div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Revenue Insights Dashboard</h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Collected: <span className="text-purple-700 dark:text-purple-400">{formatCurrency(totalRevenue)}</span></p>
                </div>
              </div>
              <button onClick={() => setShowRevenueModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50">
              <div className="space-y-6">
                {classRevenueBreakdown.map(cls => (
                  <div key={cls.className} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                    <div 
                      onClick={() => setExpandedClass(expandedClass === cls.className ? null : cls.className)}
                      className="p-5 flex flex-col md:flex-row gap-4 md:items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <div className="w-32 flex items-center gap-2">
                        {expandedClass === cls.className ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                        <span className="font-bold text-slate-800 dark:text-slate-100">{cls.className}</span>
                      </div>
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-green-600 dark:text-green-400">Paid: {formatCurrency(cls.paid)}</span>
                          <span className="text-amber-600 dark:text-amber-400">Pending: {formatCurrency(cls.pending)}</span>
                        </div>
                        <div className="h-4 bg-slate-100 dark:bg-slate-900 rounded-full flex overflow-hidden">
                          <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${(cls.paid / maxClassRevenue) * 100}%` }} title={`Paid: ${formatCurrency(cls.paid)}`} />
                          <div className="bg-amber-400 h-full transition-all duration-500 opacity-60" style={{ width: `${(cls.pending / maxClassRevenue) * 100}%` }} title={`Pending: ${formatCurrency(cls.pending)}`} />
                        </div>
                      </div>
                    </div>

                    {expandedClass === cls.className && (
                      <div className="bg-slate-50 dark:bg-slate-900/50 p-4 border-t border-slate-100 dark:border-white/5">
                        <h4 className="text-xs font-bold uppercase text-slate-400 mb-3 px-2">Student Breakdown</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {cls.students.sort((a,b) => b.pending - a.pending).map(s => (
                            <div key={s.id} onClick={() => { setShowRevenueModal(false); navigate(`/admin/students/${s.id}`); }} className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-white/10 cursor-pointer hover:border-blue-300 dark:hover:border-blue-500 transition-colors shadow-sm">
                              <div className="font-medium text-sm text-slate-800 dark:text-slate-100 truncate mb-2">{s.name}</div>
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Paid: <span className="text-green-600 font-semibold">{formatCurrency(s.paid)}</span></span>
                                <span className="text-slate-500">Owes: <span className={s.pending > 0 ? 'text-amber-600 font-bold' : 'text-slate-400 font-medium'}>{formatCurrency(s.pending)}</span></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                
                {classRevenueBreakdown.length === 0 && (
                  <div className="text-center py-10">
                    <TrendingUp size={40} className="mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-500 font-medium">No revenue data available yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
