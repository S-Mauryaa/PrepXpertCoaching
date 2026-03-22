import { Student, SubjectFee } from '../types';

/**
 * Given an admissionDate string and the number of payments already made,
 * returns the month label for the NEXT payment (the one corresponding to paymentCount).
 */
export function getMonthForOffset(admissionDate: string, paymentCount: number): string {
  if (!admissionDate) return 'Unknown';
  const base = new Date(admissionDate);
  const target = new Date(base.getFullYear(), base.getMonth() + paymentCount, 1);
  return target.toLocaleString('default', { month: 'long', year: 'numeric' });
}

/**
 * Scans a student's exact subject payments grouped by month strings and calculates their database-accurate status.
 */
export function getStudentFeeStatus(student: Student): 'overdue' | 'upcoming' | 'paid' | 'unassigned' {
  if (!student.admissionDate || student.subjects.length === 0) return 'unassigned';
  if (student.enrollmentStatus && student.enrollmentStatus !== 'Active') return 'unassigned';
  
  let hasOverdue = false;
  let hasUpcoming = false;

  const start = new Date(student.admissionDate);
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  student.subjects.forEach(sub => {
    const subjectPayments = (student.payments || []).filter(p => p.subjects.includes(sub));
    const paidMonths = new Set(subjectPayments.map(p => p.monthFor));
    
    let d = new Date(start.getFullYear(), start.getMonth(), 1);
    while (d <= currentMonthStart) {
      const monthStr = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!paidMonths.has(monthStr)) {
        if (d < currentMonthStart) hasOverdue = true;
        else hasUpcoming = true;
      }
      d.setMonth(d.getMonth() + 1);
    }
  });

  if (hasOverdue) return 'overdue';
  if (hasUpcoming) return 'upcoming';
  return 'paid';
}

/**
 * Calculates precisely how much revenue is pending/overdue for a specific student 
 * based on their enrolled subjects overriding the generic monthly default.
 */
export function calculateStudentPendingRevenue(student: Student, subjectFees: SubjectFee[]): number {
  if (!student.admissionDate || student.subjects.length === 0) return 0;
  if (student.enrollmentStatus && student.enrollmentStatus !== 'Active') return 0;
  
  const start = new Date(student.admissionDate);
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let totalPending = 0;

  student.subjects.forEach(sub => {
    const subjectPayments = (student.payments || []).filter(p => p.subjects.includes(sub));
    const paidMonths = new Set(subjectPayments.map(p => p.monthFor));
    
    let feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
    if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase());
    const feeAmount = feeConfig?.baseFee || 0;

    let d = new Date(start.getFullYear(), start.getMonth(), 1);
    while (d <= currentMonthStart) {
      const monthStr = d.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!paidMonths.has(monthStr)) {
        totalPending += feeAmount;
      }
      d.setMonth(d.getMonth() + 1);
    }
  });

  return totalPending;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function getCurrentMonthYear(): string {
  return new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
}
