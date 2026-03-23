import { useState, useEffect, useCallback } from 'react';
import { Student, Payment } from '../types';
import { getApiUrl } from '../utils/api';

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all students on mount
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch(getApiUrl('/api/students'));
        if (!res.ok) throw new Error('Failed to fetch students');
        const data = await res.json();
        const mapped = data.map((s: any) => ({ ...s, id: s._id || s.id }));
        setStudents(mapped);
      } catch (err) {
        console.error('Error fetching students:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const addStudent = useCallback(async (data: Omit<Student, 'id' | 'studentId'> & { id?: string; studentId?: string }) => {
    try {
      // Backend auto-generates studentId usually (if not, we could send a temp one or handle in backend)
      const res = await fetch(getApiUrl('/api/students'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create student');
      const newStudent = await res.json();
      setStudents(prev => [...prev, { ...newStudent, id: newStudent._id || newStudent.id }]);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const updateStudent = useCallback(async (id: string, data: Partial<Student>) => {
    try {
      const res = await fetch(getApiUrl(`/api/students/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update student');
      const updated = await res.json();
      setStudents(prev => prev.map(s => s.id === id ? { ...updated, id: updated._id || updated.id } : s));
    } catch (err) {
      console.error(err);
    }
  }, []);

  const deleteStudent = useCallback(async (id: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/students/${id}`), { method: 'DELETE' });
      if (!res.ok) {
        const errObj = await res.json().catch(() => ({}));
        throw new Error(errObj.message || 'Failed to delete student from the server.');
      }
      setStudents(prev => prev.filter(s => s.id !== id));
    } catch (err: any) {
      console.error(err);
      alert('Delete Error: ' + err.message);
    }
  }, []);

  const addPayment = useCallback(async (id: string, payment: Omit<Payment, 'id' | 'studentId'>) => {
    try {
      const res = await fetch(getApiUrl(`/api/students/${id}/payments`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment),
      });
      if (!res.ok) throw new Error('Failed to add payment');
      const updated = await res.json();
      setStudents(prev => prev.map(s => s.id === id ? { ...updated, id: updated._id || updated.id, status: 'Paid' } : s));
    } catch (err) {
      console.error(err);
    }
  }, []);

  const updateAttendance = useCallback(async (id: string, date: string, status: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/students/${id}/attendance`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, status }),
      });
      if (!res.ok) throw new Error('Failed to update attendance');
      const updated = await res.json();
      setStudents(prev => prev.map(s => s.id === id ? { ...updated, id: updated._id || updated.id } : s));
    } catch (err) {
      console.error(err);
    }
  }, []);

  return { students, isLoading, addStudent, updateStudent, deleteStudent, addPayment, updateAttendance };
}
