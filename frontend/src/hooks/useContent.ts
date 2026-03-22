import { useState, useEffect, useCallback } from 'react';
import { Course, Lesson } from '../types';
import { getApiUrl } from '../utils/api';

interface ContentClass {
  id: string;
  name: string;
}

interface ContentState {
  classes: ContentClass[];
  courses: Course[];
  lessons: Lesson[];
}

export function useContent() {
  const [content, setContent] = useState<ContentState>({ classes: [], courses: [], lessons: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const [coursesRes, lessonsRes] = await Promise.all([
          fetch(getApiUrl('/api/courses')),
          fetch(getApiUrl('/api/lessons'))
        ]);
        
        let coursesData = [];
        let lessonsData = [];
        if (coursesRes.ok) coursesData = await coursesRes.json();
        if (lessonsRes.ok) lessonsData = await lessonsRes.json();
        
        const mappedCourses = coursesData.map((c: any) => ({ ...c, id: c._id || c.id }));
        const mappedLessons = lessonsData.map((l: any) => ({ ...l, id: l._id || l.id }));

        // Manage classes in localStorage since there is no backend model for just Class names
        let savedClasses: ContentClass[] = [];
        try { 
          savedClasses = JSON.parse(localStorage.getItem('prepxpert_classes') || '[]'); 
        } catch {}
        
        if (savedClasses.length === 0) {
          savedClasses = [
            { id: '1', name: 'Class 9' },
            { id: '2', name: 'Class 10' },
            { id: '3', name: 'Class 11' },
            { id: '4', name: 'Class 12' },
          ];
          localStorage.setItem('prepxpert_classes', JSON.stringify(savedClasses));
        }

        setContent({
          classes: savedClasses,
          courses: mappedCourses,
          lessons: mappedLessons
        });
      } catch (err) {
        console.error('Failed to load content:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchContent();
  }, []);

  // Classes (Local Storage only)
  const addClass = useCallback((name: string) => {
    setContent(prev => {
      const newClasses = [...prev.classes, { id: Date.now().toString(), name }];
      localStorage.setItem('prepxpert_classes', JSON.stringify(newClasses));
      return { ...prev, classes: newClasses };
    });
  }, []);

  const deleteClass = useCallback((id: string) => {
    setContent(prev => {
      const newClasses = prev.classes.filter(c => c.id !== id);
      localStorage.setItem('prepxpert_classes', JSON.stringify(newClasses));
      return { ...prev, classes: newClasses };
    });
  }, []);

  // Courses (Backend API)
  const addCourse = useCallback(async (data: Omit<Course, 'id'>) => {
    try {
      const res = await fetch(getApiUrl('/api/courses'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const newDoc = await res.json();
        const newCourse = { ...newDoc, id: newDoc._id || newDoc.id };
        setContent(prev => ({ ...prev, courses: [...prev.courses, newCourse] }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const updateCourse = useCallback(async (id: string, data: Partial<Course>) => {
    try {
      const res = await fetch(getApiUrl(`/api/courses/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const updated = await res.json();
        const updatedCourse = { ...updated, id: updated._id || updated.id };
        setContent(prev => ({ ...prev, courses: prev.courses.map(c => c.id === id ? updatedCourse : c) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const deleteCourse = useCallback(async (id: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/courses/${id}`), { method: 'DELETE' });
      if (res.ok) {
        setContent(prev => ({
          ...prev,
          courses: prev.courses.filter(c => c.id !== id),
          lessons: prev.lessons.filter(l => l.courseId !== id),
        }));
      }
    } catch (err) { console.error(err); }
  }, []);

  // Lessons (Backend API)
  const addLesson = useCallback(async (data: Omit<Lesson, 'id'>) => {
    try {
      const res = await fetch(getApiUrl('/api/lessons'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const newDoc = await res.json();
        const newLesson = { ...newDoc, id: newDoc._id || newDoc.id };
        setContent(prev => ({ ...prev, lessons: [...prev.lessons, newLesson] }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const updateLesson = useCallback(async (id: string, data: Partial<Lesson>) => {
    try {
      const res = await fetch(getApiUrl(`/api/lessons/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const updated = await res.json();
        const updatedLesson = { ...updated, id: updated._id || updated.id };
        setContent(prev => ({ ...prev, lessons: prev.lessons.map(l => l.id === id ? updatedLesson : l) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const deleteLesson = useCallback(async (id: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/lessons/${id}`), { method: 'DELETE' });
      if (res.ok) {
        setContent(prev => ({ ...prev, lessons: prev.lessons.filter(l => l.id !== id) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  return {
    classes: content.classes,
    courses: content.courses,
    lessons: content.lessons,
    isLoading,
    addClass, deleteClass,
    addCourse, updateCourse, deleteCourse,
    addLesson, updateLesson, deleteLesson,
  };
}
