import React, { useState } from 'react';
import { Search, ChevronRight, Trash2, Edit3, UserCircle, AlertTriangle } from 'lucide-react';
import { Student } from '../types';

interface StudentDirectoryProps {
  students: Student[];
  searchQuery: string;
  onViewStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

export default function StudentDirectory({
  students, searchQuery, onViewStudent, onEditStudent, onDeleteStudent,
}: StudentDirectoryProps) {
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const confirmDelete = () => {
    if (studentToDelete) {
      onDeleteStudent(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  const filtered = students.filter(s => {
    if (selectedClass !== 'All' && s.class !== selectedClass) return false;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q) ||
      s.class.toLowerCase().includes(q) ||
      s.subjects.some(sub => sub.toLowerCase().includes(q))
    );
  });

  return (
    <div className="p-4 lg:p-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">All Students <span className="text-slate-400 font-normal text-sm ml-1">({filtered.length})</span></h2>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="border border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-1.5 text-sm font-medium focus:outline-none">
            <option value="All">All Classes</option>
            {Array.from(new Set(students.map(s => s.class))).sort().map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 px-4">
            <UserCircle size={48} className="text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 font-medium">No students found</p>
            <p className="text-slate-400 text-sm mt-1">{searchQuery ? 'Try a different search.' : 'Add your first student using the button above.'}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map(student => (
              <div
                key={student.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group cursor-pointer"
                onClick={() => onViewStudent(student)}
              >
                {student.photoUrl ? (
                  <img src={student.photoUrl} alt={student.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 dark:text-blue-400 font-semibold flex-shrink-0">
                    {student.name[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-medium text-slate-800 dark:text-slate-100 text-sm">
                      <span className="text-blue-600 dark:text-blue-400 mr-2 font-mono">[{student.studentId}]</span>
                      {student.name}
                    </div>
                    {(() => {
                      if (student.enrollmentStatus !== 'Active' || !student.admissionDate) return null;
                      const now = new Date();
                      if (new Date(student.admissionDate) > now) return null;
                      const currentMonthStr = now.toLocaleString('default', { month: 'long', year: 'numeric' });
                      const isDue = student.subjects.some(sub => {
                        const paidMonths = new Set((student.payments || []).filter(p => p.subjects.includes(sub)).map(p => p.monthFor));
                        return !paidMonths.has(currentMonthStr);
                      });
                      return isDue ? (
                        <span className="bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">Due</span>
                      ) : null;
                    })()}
                  </div>
                  <div className="text-xs text-slate-400">{student.class} • {student.subjects.join(', ')}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`hidden sm:inline text-xs font-medium px-2 py-1 rounded-full ${
                    student.enrollmentStatus === 'Left' ? 'bg-slate-100 text-slate-600' :
                    student.enrollmentStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {student.enrollmentStatus || 'Active'}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); onEditStudent(student); }}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); setStudentToDelete(student); }}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={15} />
                  </button>
                  <ChevronRight size={16} className="text-slate-300" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-white/10 zoom-in-95 animate-in duration-200">
            <div className="flex items-center gap-3 mb-4 text-red-500">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete Student</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
              Are you sure you want to delete <strong>{studentToDelete.name}</strong>? This action cannot be undone and will permanently remove all associated records.
            </p>
            <div className="flex justify-end gap-3 text-sm font-medium">
              <button 
                onClick={() => setStudentToDelete(null)} 
                className="px-4 py-2 border border-slate-300 dark:border-white/20 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete} 
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
