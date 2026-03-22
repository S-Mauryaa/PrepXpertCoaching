import React, { useState } from 'react';
import { Student, SubjectFee, Payment } from '../types';
import { formatCurrency, formatDate } from '../utils/dateUtils';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface FeesProps {
  students: Student[];
  subjectFees: SubjectFee[];
  onAddPayment: (studentId: string, payment: Omit<Payment, 'id' | 'studentId'>) => void;
  onViewStudent: (student: Student) => void;
  searchQuery: string;
}

export default function Fees({ students, subjectFees, onAddPayment, onViewStudent, searchQuery }: FeesProps) {
  const [filter, setFilter] = useState<'all' | 'overdue' | 'upcoming'>('all');
  const [selectedClass, setSelectedClass] = useState<string>('All');

  const rows: Array<{ 
    student: Student; 
    subjectsLabel: string; 
    status: 'overdue' | 'upcoming' | 'none'; 
    earliestPendingMonth: string;
    totalAmountDue: number;
  }> = [];

  students.forEach(student => {
    if (student.enrollmentStatus && student.enrollmentStatus !== 'Active') return;
    if (!student.subjects || student.subjects.length === 0) return;

    let studentHasOverdue = false;
    let studentHasUpcoming = false;
    let studentEarliestPendingMonth = '';
    let totalStudentPending = 0;

    student.subjects.forEach(subject => {
      let subjectPendingAmount = 0;
      let feeConfig = subjectFees.find(f => f.name.toLowerCase() === subject.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
      if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === subject.toLowerCase());
      const feeAmount = feeConfig?.baseFee || 0;

      if (student.admissionDate) {
        const subjectPayments = (student.payments || []).filter(p => p.subjects.includes(subject));
        const paidMonths = new Set(subjectPayments.map(p => p.monthFor));
        
        const start = new Date(student.admissionDate);
        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        let d = new Date(start.getFullYear(), start.getMonth(), 1);
        while (d <= currentMonthStart) {
          const monthStr = d.toLocaleString('default', { month: 'long', year: 'numeric' });
          if (!paidMonths.has(monthStr)) {
            if (!studentEarliestPendingMonth) studentEarliestPendingMonth = monthStr;
            if (d < currentMonthStart) studentHasOverdue = true;
            else studentHasUpcoming = true;
            subjectPendingAmount += feeAmount;
          }
          d.setMonth(d.getMonth() + 1);
        }
      }
      totalStudentPending += subjectPendingAmount;
    });

    const status = studentHasOverdue ? 'overdue' : studentHasUpcoming ? 'upcoming' : 'none';
    const subjectsLabel = student.subjects.length > 2 
      ? `${student.subjects.slice(0, 2).join(', ')} +${student.subjects.length - 2}` 
      : student.subjects.join(', ');

    rows.push({ 
      student, 
      subjectsLabel, 
      status, 
      earliestPendingMonth: studentEarliestPendingMonth,
      totalAmountDue: totalStudentPending
    });
  });

  const filtered = rows.filter(r => {
    const q = searchQuery.toLowerCase();
    const matchSearch = r.student.name.toLowerCase().includes(q) || r.subjectsLabel.toLowerCase().includes(q);
    const matchFilter = filter === 'all' || r.status === filter;
    const matchClass = selectedClass === 'All' || r.student.class === selectedClass;
    return matchSearch && matchFilter && matchClass;
  });

  const uniqueClasses = Array.from(new Set(students.map(s => s.class))).sort();

  const statusConfig = {
    overdue: { label: 'Overdue', icon: AlertCircle, color: 'text-red-600 bg-red-50', badge: 'bg-red-100 text-red-700' },
    upcoming: { label: 'Due', icon: Clock, color: 'text-amber-600 bg-amber-50', badge: 'bg-amber-100 text-amber-700' },
    none: { label: 'Paid', icon: CheckCircle, color: 'text-green-600 bg-green-50', badge: 'bg-green-100 text-green-700' },
  };

  return (
    <div className="p-4 lg:p-6">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="flex gap-2">
          {(['all', 'overdue', 'upcoming'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${filter === f ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              {f}
            </button>
          ))}
        </div>
        <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="border border-slate-300 dark:border-white/20 bg-white dark:bg-slate-900 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none min-w-[140px]">
          <option value="All">All Classes</option>
          {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Fee Tracker <span className="text-slate-400 font-normal text-sm ml-1">({filtered.length} students)</span></h2>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">No records found.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {filtered.map((row, i) => {
              const cfg = statusConfig[row.status];
              return (
                <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onViewStudent(row.student)}>
                    <div className="font-medium text-slate-800 dark:text-slate-100 text-sm">
                      {row.student.name} <span className="text-xs font-normal text-slate-400 ml-1">({row.student.class})</span>
                    </div>
                    <div className="text-xs text-slate-400">{row.subjectsLabel} • {row.status !== 'none' && row.earliestPendingMonth ? `Owes since: ${row.earliestPendingMonth}` : 'Up to date'}</div>
                  </div>
                  {row.totalAmountDue > 0 && (
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 hidden sm:inline mr-4">
                      {formatCurrency(row.totalAmountDue)}
                    </span>
                  )}
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${cfg.badge}`}>{cfg.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
