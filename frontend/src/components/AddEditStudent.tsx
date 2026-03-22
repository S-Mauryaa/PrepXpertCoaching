import React, { useState } from 'react';
import { Student, Batch, SubjectFee } from '../types';

interface AddEditStudentProps {
  student: Student | null;
  onSave: (data: Omit<Student, 'id' | 'studentId'> & { id?: string; studentId?: string }) => void;
  onCancel: () => void;
  batches: Batch[];
  subjectFees: SubjectFee[];
  key?: string | number;
}

const CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 
  'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'NEET'
];
const ENROLLMENT_STATUSES = ['Active', 'Left', 'Completed'];
const GENDERS = ['Male', 'Female', 'Other'];

export default function AddEditStudent({ student, onSave, onCancel, batches, subjectFees }: AddEditStudentProps) {
  const isEdit = Boolean(student);

  const [form, setForm] = useState({
    studentId: student?.studentId || '',
    name: student?.name || '',
    class: student?.class || 'Class 10',
    subjects: student?.subjects || [],
    subjectBatches: student?.subjectBatches || {},
    monthlyFee: student?.monthlyFee?.toString() || '',
    status: student?.status || 'Pending',
    enrollmentStatus: student?.enrollmentStatus || 'Active',
    dueDate: student?.dueDate || '',
    admissionDate: student?.admissionDate || new Date().toISOString().split('T')[0],
    gender: student?.gender || '',
    dob: student?.dob || '',
    mobile: student?.mobile || '',
    parentName: student?.parentName || '',
    parentMobile: student?.parentMobile || '',
    address: student?.address || '',
    photoUrl: student?.photoUrl || '',
    stream: student?.stream || '',
  });

  const availableSubjects = subjectFees
    .filter(f => !f.classes || f.classes.split(',').map(c => c.trim()).includes(form.class))
    .map(f => f.name);

  const set = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  const toggleSubject = (sub: string) => {
    const newSubjects = form.subjects.includes(sub) 
      ? form.subjects.filter(s => s !== sub) 
      : [...form.subjects, sub];
    
    const newTotalFee = newSubjects.reduce((total, subjectName) => {
      const feeConfig = subjectFees.find(f => 
        f.name === subjectName && (!f.classes || f.classes.split(',').map(c => c.trim()).includes(form.class))
      );
      return total + (feeConfig?.baseFee || 0);
    }, 0);

    const newSubjectBatches = { ...form.subjectBatches };
    if (!newSubjects.includes(sub)) {
      delete (newSubjectBatches as any)[sub];
    }

    setForm(prev => ({ 
      ...prev, 
      subjects: newSubjects, 
      subjectBatches: newSubjectBatches,
      monthlyFee: newTotalFee > 0 ? newTotalFee.toString() : '' 
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...(student || {}),
      ...form,
      monthlyFee: Number(form.monthlyFee) || 0,
    } as any);
  };

  const field = (label: string, key: string, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{label}</label>
      <input
        type={type}
        value={(form as any)[key]}
        onChange={e => set(key, e.target.value)}
        placeholder={placeholder}
        className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-white/10">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">{isEdit ? 'Edit Student' : 'Add New Student'}</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('Full Name *', 'name', 'text', 'e.g. Arjun Sharma')}
            {field('Student ID (Leave empty to auto-generate)', 'studentId', 'text', 'e.g. STU-2026-001')}
            {field('Photo URL', 'photoUrl', 'url', 'https://...')}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Class *</label>
              <input 
                list="student-class-options" 
                value={form.class} 
                onChange={e => setForm(prev => ({ ...prev, class: e.target.value, subjects: [], monthlyFee: '' }))}
                className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                placeholder="Select or type class..."
              />
              <datalist id="student-class-options">
                {CLASSES.map(c => <option key={c} value={c} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Gender</label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)}
                className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select...</option>
                {GENDERS.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>

            {field('Date of Birth', 'dob', 'date')}
            {field('Admission Date *', 'admissionDate', 'date')}
            {field('Monthly Fee (₹) *', 'monthlyFee', 'number', '0')}
            {field('Mobile', 'mobile', 'tel', '+91 98765 00000')}
            {field('Parent Name', 'parentName', 'text')}
            {field('Parent Mobile', 'parentMobile', 'tel')}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Enrollment Status</label>
              <select value={form.enrollmentStatus} onChange={e => set('enrollmentStatus', e.target.value)}
                className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {ENROLLMENT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Address</label>
            <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2}
              className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          {/* Subjects */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Subjects *</label>
            <div className="flex flex-wrap gap-2">
              {availableSubjects.map(sub => (
                <button key={sub} type="button" onClick={() => toggleSubject(sub)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    form.subjects.includes(sub) ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 text-slate-600 hover:border-blue-400'
                  }`}>
                  {sub}
                </button>
              ))}
            </div>
            {availableSubjects.length === 0 && (
              <p className="text-sm text-slate-400 mt-1">No subjects configured for {form.class}. Add them in Settings.</p>
            )}

            {/* Batch Assigner */}
            {form.subjects.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-slate-200 dark:border-white/10 pt-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Assign Batches (Optional)</label>
                {form.subjects.map(sub => (
                  <div key={sub} className="flex items-center gap-3">
                    <span className="w-1/3 text-sm text-slate-600 dark:text-slate-300">{sub}</span>
                    <select
                      value={(form.subjectBatches as any)[sub] || ''}
                      onChange={e => setForm(prev => ({ 
                        ...prev, 
                        subjectBatches: { ...prev.subjectBatches, [sub]: e.target.value } 
                      }))}
                      className="flex-1 border border-slate-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">No Batch Assigned</option>
                      {batches.filter(b => !b.class || b.class === form.class).map(b => (
                        <option key={b.id} value={`${b.days} ${b.time}`.trim()}>{b.days} {b.time}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onCancel} className="flex-1 px-4 py-2.5 border border-slate-300 dark:border-white/20 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={!form.name || !form.admissionDate || form.subjects.length === 0}
              className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition-colors">
              {isEdit ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
