import React, { useState } from 'react';
import { ArrowLeft, Edit3, Phone, MapPin, Calendar, BookOpen, CreditCard, User, Download } from 'lucide-react';
import { Student, Payment, SubjectFee, InstituteSettings } from '../types';
import { formatDate, formatCurrency, getMonthForOffset } from '../utils/dateUtils';
import { generateReceiptPDF, generateInvoicePDF } from '../utils/ReceiptGenerator';

interface StudentProfileProps {
  student: Student;
  onEdit: (student: Student) => void;
  onAddPayment: (studentId: string, payment: Omit<Payment, 'id' | 'studentId'>) => void;
  onUpdateAttendance: (studentId: string, date: string, status: string) => void;
  subjectFees: SubjectFee[];
  instituteSettings: InstituteSettings | null;
}

export default function StudentProfile({ student, onEdit, onAddPayment, subjectFees, instituteSettings }: StudentProfileProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentSubjects, setPaymentSubjects] = useState<string[]>([]);
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [paymentMonthFor, setPaymentMonthFor] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  const payments = student.payments || [];
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

  const pendingMonths = React.useMemo(() => {
    if (!student.admissionDate) return [];
    const start = new Date(student.admissionDate);
    const now = new Date();
    const pending = [];
    const paidMonths = new Set(payments.map(p => p.monthFor));

    let current = new Date(start.getFullYear(), start.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 1);

    while (current <= end) {
      const monthStr = current.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!paidMonths.has(monthStr)) {
        pending.push(monthStr);
      }
      current.setMonth(current.getMonth() + 1);
    }
    return pending;
  }, [student.admissionDate, payments]);

  const openPaymentModal = (month?: string) => {
    const defaultMonth = month || pendingMonths[0] || new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    setPaymentMonthFor(defaultMonth);
    setPaymentSubjects(student.subjects);
    
    const initialTotal = student.subjects.reduce((total, subjectName) => {
      let feeConfig = subjectFees.find(f => f.name.toLowerCase() === subjectName.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
      if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === subjectName.toLowerCase());
      
      return total + (feeConfig?.baseFee || 0);
    }, 0);
    
    setPaymentAmount(initialTotal > 0 ? initialTotal.toString() : '');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('Cash');
    setPaymentRef('');
    setPaymentError(null);
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentSubjects.length === 0 || !paymentMonthFor) return;

    const existingPaymentsForMonth = payments.filter(p => p.monthFor.toLowerCase() === paymentMonthFor.toLowerCase());
    const duplicateSubjects = paymentSubjects.filter(sub => existingPaymentsForMonth.some(ep => ep.subjects.includes(sub)));
    if (duplicateSubjects.length > 0) {
      setPaymentError(`Payment already recorded for ${paymentMonthFor} for subjects: ${duplicateSubjects.join(', ')}`);
      return;
    }

    const newPayment: Omit<Payment, 'id' | 'studentId'> = {
      amount: Number(paymentAmount),
      date: paymentDate,
      monthFor: paymentMonthFor,
      method: paymentMethod,
      subjects: paymentSubjects,
      referenceId: paymentRef || undefined,
    };

    onAddPayment(student.id, newPayment);
    setShowPaymentModal(false);
    
    // Auto-generate receipt
    generateReceiptPDF(newPayment as Payment, student, instituteSettings, subjectFees);
  };

  const toggleSubject = (sub: string) => {
    const newSubjects = paymentSubjects.includes(sub) ? paymentSubjects.filter(s => s !== sub) : [...paymentSubjects, sub];
    setPaymentSubjects(newSubjects);
    
    const newTotal = newSubjects.reduce((total, subjectName) => {
      let feeConfig = subjectFees.find(f => f.name.toLowerCase() === subjectName.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
      if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === subjectName.toLowerCase());
      
      return total + (feeConfig?.baseFee || 0);
    }, 0);
    setPaymentAmount(newTotal > 0 ? newTotal.toString() : '');
  };

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-5 mb-4">
        <div className="flex items-start gap-4">
          {student.photoUrl ? (
            <img src={student.photoUrl} alt={student.name} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-xl flex-shrink-0">
              {student.name[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  <span className="text-blue-600 dark:text-blue-400 mr-3 text-lg font-mono">[{student.studentId}]</span>
                  {student.name}
                </h2>
              </div>
              <button onClick={() => onEdit(student)} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
                <Edit3 size={14} /> Edit
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="bg-blue-100 text-blue-700 dark:text-blue-400 text-xs font-medium px-2 py-1 rounded-full">{student.class}</span>
              {student.subjects.map(s => (
                <span key={s} className="bg-slate-100 text-slate-600 dark:text-slate-300 text-xs px-2 py-1 rounded-full">{s}</span>
              ))}
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                student.enrollmentStatus === 'Left' ? 'bg-slate-100 text-slate-600' :
                student.enrollmentStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                'bg-emerald-100 text-emerald-700'
              }`}>{student.enrollmentStatus || 'Active'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Academic Details */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2"><BookOpen size={16} /> Academic Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex gap-2"><span className="text-slate-400 w-28">Class</span><span className="text-slate-700 dark:text-slate-200 font-medium">{student.class}</span></div>
            <div className="flex flex-col gap-1">
              <span className="text-slate-400">Subjects & Batches</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {student.subjects.map(sub => (
                  <span key={sub} className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs px-2.5 py-1 rounded">
                    {sub} {student.subjectBatches?.[sub] ? `(${student.subjectBatches[sub]})` : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Overview (Current Month) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2"><Calendar size={16} /> Attendance (Current Month)</h3>
          {(() => {
            const today = new Date();
            const year = today.getFullYear();
            const month = today.getMonth();
            let present = 0, absent = 0, late = 0, holiday = 0;
            const dates = [];
            const d = new Date(year, month, 1);
            while (d.getMonth() === month) {
              dates.push(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0]);
              d.setDate(d.getDate() + 1);
            }
            dates.forEach(date => {
               const st = student.attendance?.[date];
               if (st === 'present') present++;
               else if (st === 'absent') absent++;
               else if (st === 'late') late++;
               else if (st === 'holiday') holiday++;
            });
            const total = present + absent + late;
            const percent = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">Attendance Rate</span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{percent}%</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                    <div className="font-bold text-green-700 dark:text-green-400 text-base">{present}</div>
                    <div className="text-green-600/80 mt-1">Present</div>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">
                    <div className="font-bold text-red-700 dark:text-red-400 text-base">{absent}</div>
                    <div className="text-red-600/80 mt-1">Absent</div>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg">
                    <div className="font-bold text-amber-700 dark:text-amber-400 text-base">{late}</div>
                    <div className="text-amber-600/80 mt-1">Late</div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
                    <div className="font-bold text-blue-700 dark:text-blue-400 text-base">{holiday}</div>
                    <div className="text-blue-600/80 mt-1">Holiday</div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Personal Info */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2"><User size={16} /> Personal Info</h3>
          <div className="space-y-2 text-sm">
            {student.gender && <div className="flex gap-2"><span className="text-slate-400 w-28">Gender</span><span className="text-slate-700 dark:text-slate-200">{student.gender}</span></div>}
            {student.dob && <div className="flex gap-2"><span className="text-slate-400 w-28">Date of Birth</span><span className="text-slate-700 dark:text-slate-200">{formatDate(student.dob)}</span></div>}
            {student.mobile && <div className="flex gap-2"><span className="text-slate-400 w-28">Mobile</span><span className="text-slate-700 dark:text-slate-200">{student.mobile}</span></div>}
            {student.parentName && <div className="flex gap-2"><span className="text-slate-400 w-28">Parent</span><span className="text-slate-700 dark:text-slate-200">{student.parentName}</span></div>}
            {student.parentMobile && <div className="flex gap-2"><span className="text-slate-400 w-28">Parent Mobile</span><span className="text-slate-700 dark:text-slate-200">{student.parentMobile}</span></div>}
            {student.address && <div className="flex gap-2"><span className="text-slate-400 w-28">Address</span><span className="text-slate-700 dark:text-slate-200">{student.address}</span></div>}
            <div className="flex gap-2"><span className="text-slate-400 w-28">Admission</span><span className="text-slate-700 dark:text-slate-200">{formatDate(student.admissionDate)}</span></div>
          </div>
        </div>

        {/* Fee Summary */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2"><CreditCard size={16} /> Fee Summary</h3>
          <div className="mb-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Monthly Fee</span><span className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(student.monthlyFee)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Total Paid</span><span className="font-semibold text-green-700">{formatCurrency(totalPaid)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">Payments</span><span className="text-slate-700 dark:text-slate-200">{payments.length}</span></div>
          </div>
          <button onClick={() => openPaymentModal()} className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            + Record Payment
          </button>
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">Payment History</h3>
        </div>
        {payments.length === 0 && pendingMonths.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No payments recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {pendingMonths.map(month => (
              <div key={`pending-${month}`} className="flex items-center justify-between px-5 py-3 text-sm bg-red-50/50 dark:bg-red-950/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">!</div>
                  <div>
                    <div className="font-semibold text-red-700 dark:text-red-400">Pending: {month}</div>
                    <div className="text-xs text-red-500/80 dark:text-red-400/60">Payment overdue for this cycle</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => generateInvoicePDF(month, student, instituteSettings, subjectFees)} className="p-1.5 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg transition-colors" title="Download Invoice">
                    <Download size={16} />
                  </button>
                  <button onClick={() => openPaymentModal(month)} className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg shadow-sm transition-colors">
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
            {[...payments].reverse().map((p, idx) => (
              <div key={(p as any)._id || p.id || idx} className="flex items-center justify-between px-5 py-3 text-sm group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div>
                  <div className="font-medium text-slate-800 dark:text-slate-100">{p.monthFor}</div>
                  <div className="text-xs text-slate-400">{p.subjects.join(', ')} • {p.method} • {formatDate(p.date)}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-green-700">{formatCurrency(p.amount)}</span>
                  <button onClick={() => generateReceiptPDF(p, student, instituteSettings, subjectFees)} className="text-blue-600 hover:text-blue-800 p-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 opacity-0 group-hover:opacity-100 transition-opacity" title="Download Receipt">
                    <Download size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Record Payment</h3>
            </div>
            {paymentError && (
              <div className="mx-6 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 rounded-lg text-sm font-medium text-red-600 dark:text-red-400">
                {paymentError}
              </div>
            )}
            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Payment For (Billing Cycle)</label>
                <input type="text" required value={paymentMonthFor} onChange={e => setPaymentMonthFor(e.target.value)}
                  className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold" placeholder="e.g. March 2026" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Subjects Covered</label>
                <div className="flex flex-wrap gap-2">
                  {student.subjects.map(sub => (
                    <button key={sub} type="button" onClick={() => toggleSubject(sub)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${paymentSubjects.includes(sub) ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 text-slate-600 hover:border-blue-400'}`}>
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Amount (₹)</label>
                <input type="number" required value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)}
                  className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Payment Date</label>
                <input type="date" required value={paymentDate} onChange={e => setPaymentDate(e.target.value)}
                  className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {['Cash', 'UPI', 'Bank Transfer', 'Cheque'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Reference ID (optional)</label>
                <input type="text" value={paymentRef} onChange={e => setPaymentRef(e.target.value)}
                  className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="UPI ref / cheque no." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPaymentModal(false)} className="flex-1 px-4 py-2 border border-slate-300 dark:border-white/20 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">Cancel</button>
                <button type="submit" disabled={paymentSubjects.length === 0 || !paymentAmount} className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors">Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
