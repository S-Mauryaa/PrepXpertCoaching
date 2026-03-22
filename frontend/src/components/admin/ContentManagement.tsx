import React, { useState } from 'react';
import { Course, Lesson, Topic, OneShotVideo } from '../../types';
import { Plus, Trash2, ChevronRight, ChevronDown, BookOpen, Layers, Video, FileText, Link as LinkIcon, Edit2 } from 'lucide-react';

interface ContentManagementProps {
  classes: { id: string; name: string }[];
  courses: Course[];
  lessons: Lesson[];
  onAddClass: (name: string) => void;
  onDeleteClass: (id: string) => void;
  onAddCourse: (course: Omit<Course, 'id'>) => void;
  onUpdateCourse: (id: string, data: Partial<Course>) => void;
  onDeleteCourse: (id: string) => void;
  onAddLesson: (lesson: Omit<Lesson, 'id'>) => void;
  onDeleteLesson: (id: string) => void;
  updateLesson: (id: string, data: Partial<Lesson>) => void;
}

const extractYouTubeId = (url: string) => {
  if (!url) return '';
  // Regular expression to match various forms of YouTube URLs
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : url; // fallback to input if not a valid URL
};

const CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 
  'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'NEET'
];

export default function ContentManagement({
  classes, courses, lessons,
  onAddClass, onDeleteClass, onAddCourse, onDeleteCourse,
  onAddLesson, onDeleteLesson, updateLesson,
}: ContentManagementProps) {
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);

  const [newClassName, setNewClassName] = useState('');
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ subjectName: '', description: '' });
  
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [newUnit, setNewUnit] = useState({ title: '', description: '' });

  // For adding/editing lecture inside a Unit
  const [activeTab, setActiveTab] = useState<'topics' | 'oneShots'>('topics');
  const [showLectureForm, setShowLectureForm] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [lectureForm, setLectureForm] = useState({ title: '', description: '', youtubeId: '', driveUrl: '' });

  const selectedClassObj = classes.find(c => c.id === selectedClass);
  const classCourses = courses.filter(c => c.class === selectedClassObj?.name);
  const courseUnits = lessons.filter(l => l.courseId === selectedCourse);
  const activeUnitObj = lessons.find(l => l.id === selectedUnit);

  const addClass = () => {
    if (!newClassName.trim()) return;
    onAddClass(newClassName.trim());
    setNewClassName('');
  };

  const addCourse = () => {
    if (!newCourse.subjectName || !selectedClassObj) return;
    onAddCourse({ ...newCourse, class: selectedClassObj.name });
    setNewCourse({ subjectName: '', description: '' });
    setShowAddCourse(false);
  };

  const addUnit = () => {
    if (!newUnit.title || !selectedCourse) return;
    onAddLesson({ ...newUnit, courseId: selectedCourse, topics: [], oneShots: [] });
    setNewUnit({ title: '', description: '' });
    setShowAddUnit(false);
  };

  const handleSaveLecture = () => {
    if (!lectureForm.title || !lectureForm.youtubeId || !activeUnitObj) return;
    
    // Auto-extract ID if full URL is pasted
    const youtubeId = extractYouTubeId(lectureForm.youtubeId);

    const lectureObj = {
      id: editingLectureId || Date.now().toString(36),
      title: lectureForm.title,
      description: lectureForm.description || undefined,
      youtubeId: youtubeId,
      driveUrl: lectureForm.driveUrl || undefined,
    };

    if (activeTab === 'topics') {
      const existing = activeUnitObj.topics || [];
      if (editingLectureId) {
        updateLesson(activeUnitObj.id, { topics: existing.map(t => t.id === editingLectureId ? lectureObj : t) });
      } else {
        updateLesson(activeUnitObj.id, { topics: [...existing, lectureObj] });
      }
    } else {
      const existing = activeUnitObj.oneShots || [];
      if (editingLectureId) {
        updateLesson(activeUnitObj.id, { oneShots: existing.map(o => o.id === editingLectureId ? lectureObj : o) });
      } else {
        updateLesson(activeUnitObj.id, { oneShots: [...existing, lectureObj] });
      }
    }
    
    closeLectureForm();
  };

  const handleEditLecture = (lecture: Topic | OneShotVideo) => {
    setEditingLectureId(lecture.id);
    setLectureForm({ title: lecture.title, description: lecture.description || '', youtubeId: lecture.youtubeId, driveUrl: lecture.driveUrl || '' });
    setShowLectureForm(true);
  };

  const closeLectureForm = () => {
    setShowLectureForm(false);
    setEditingLectureId(null);
    setLectureForm({ title: '', description: '', youtubeId: '', driveUrl: '' });
  };

  const removeLecture = (lectureId: string, type: 'topics' | 'oneShots') => {
    if (!activeUnitObj) return;
    if (type === 'topics') {
      updateLesson(activeUnitObj.id, { topics: activeUnitObj.topics.filter(t => t.id !== lectureId) });
    } else {
      updateLesson(activeUnitObj.id, { oneShots: activeUnitObj.oneShots.filter(o => o.id !== lectureId) });
    }
  }

  return (
    <div className="p-4 lg:p-6 h-[calc(100vh-64px)] flex flex-col">
      <div className="flex-1 flex overflow-x-auto gap-4 min-h-0 snap-x snap-mandatory pb-4">
        
        {/* Classes */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col min-h-0 min-w-[300px] w-[300px] flex-shrink-0 snap-start">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 font-semibold text-slate-800 dark:text-slate-100 text-sm">Classes</div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {classes.map(c => (
              <div key={c.id}
                className={`flex items-center gap-2 px-4 py-2.5 cursor-pointer hover:bg-slate-50 transition-colors ${selectedClass === c.id ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}
                onClick={() => { setSelectedClass(c.id); setSelectedCourse(null); setSelectedUnit(null); closeLectureForm(); }}>
                <span className="flex-1 text-sm font-medium">{c.name}</span>
                <span className="text-xs text-slate-400">{courses.filter(co => co.class === c.name).length} courses</span>
                <button onClick={e => { e.stopPropagation(); onDeleteClass(c.id); }} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-slate-100 dark:border-white/5 flex gap-2">
            <input list="content-class-options" value={newClassName} onChange={e => setNewClassName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addClass()} placeholder="New class..." className="flex-1 border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={addClass} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"><Plus size={15} /></button>
            <datalist id="content-class-options">
              {CLASSES.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>
        </div>

        {/* Courses */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col min-h-0 min-w-[300px] w-[300px] flex-shrink-0 snap-start">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 font-semibold text-slate-800 dark:text-slate-100 text-sm">
            {selectedClassObj ? `${selectedClassObj.name} — Courses` : 'Courses'}
          </div>
          {!selectedClass ? (
            <p className="text-sm text-slate-400 text-center py-8">Select a class first</p>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {classCourses.map(c => (
                  <div key={c.id}
                    className={`flex items-center gap-2 px-4 py-2.5 cursor-pointer hover:bg-slate-50 transition-colors ${selectedCourse === c.id ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}
                    onClick={() => { setSelectedCourse(c.id); setSelectedUnit(null); closeLectureForm(); }}>
                    <BookOpen size={14} className="flex-shrink-0" />
                    <span className="flex-1 text-sm font-medium">{c.subjectName}</span>
                    <span className="text-xs text-slate-400">{lessons.filter(l => l.courseId === c.id).length} units</span>
                    <button onClick={e => { e.stopPropagation(); onDeleteCourse(c.id); }} className="text-slate-300 hover:text-red-500"><Trash2 size={13} /></button>
                  </div>
                ))}
                {classCourses.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No courses yet</p>}
              </div>
              <div className="p-3 border-t border-slate-100 dark:border-white/5">
                {!showAddCourse ? (
                  <button onClick={() => setShowAddCourse(true)} className="w-full bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-sm rounded-lg py-2 transition-colors flex items-center justify-center gap-2">
                    <Plus size={14} /> Add Course
                  </button>
                ) : (
                  <div className="space-y-2">
                    <input value={newCourse.subjectName} onChange={e => setNewCourse(p => ({ ...p, subjectName: e.target.value }))} placeholder="Subject name" className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input value={newCourse.description} onChange={e => setNewCourse(p => ({ ...p, description: e.target.value }))} placeholder="Description (optional)" className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <div className="flex gap-2">
                      <button onClick={() => setShowAddCourse(false)} className="flex-1 text-sm border border-slate-300 dark:border-white/20 rounded-lg py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5">Cancel</button>
                      <button onClick={addCourse} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-1.5">Add</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Units */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col min-h-0 min-w-[300px] w-[300px] flex-shrink-0 snap-start">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5 font-semibold text-slate-800 dark:text-slate-100 text-sm">Units</div>
          {!selectedCourse ? (
            <p className="text-sm text-slate-400 text-center py-8">Select a course first</p>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {courseUnits.map(u => (
                  <div key={u.id} className={`flex items-start gap-2 px-4 py-2.5 cursor-pointer hover:bg-slate-50 transition-colors ${selectedUnit === u.id ? 'bg-blue-50 text-blue-700' : 'text-slate-700'}`}
                    onClick={() => { setSelectedUnit(u.id); closeLectureForm(); }}>
                    <Layers size={14} className={`${selectedUnit === u.id ? 'text-blue-500' : 'text-slate-400'} mt-0.5 flex-shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{u.title}</div>
                      <div className="text-xs text-slate-400">{(u.topics?.length || 0) + (u.oneShots?.length || 0)} lectures</div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); onDeleteLesson(u.id); }} className="text-slate-300 hover:text-red-500"><Trash2 size={13} /></button>
                  </div>
                ))}
                {courseUnits.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No units yet</p>}
              </div>
              <div className="p-3 border-t border-slate-100 dark:border-white/5">
                {!showAddUnit ? (
                  <button onClick={() => setShowAddUnit(true)} className="w-full bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-sm rounded-lg py-2 transition-colors flex items-center justify-center gap-2">
                    <Plus size={14} /> Add Unit
                  </button>
                ) : (
                  <div className="space-y-2">
                    <input value={newUnit.title} onChange={e => setNewUnit(p => ({ ...p, title: e.target.value }))} placeholder="Unit title (e.g. Kinematics)" className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <div className="flex gap-2">
                      <button onClick={() => setShowAddUnit(false)} className="flex-1 text-sm border border-slate-300 dark:border-white/20 rounded-lg py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5">Cancel</button>
                      <button onClick={addUnit} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-1.5">Add</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Lectures / Content Manager */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col min-h-0 bg-slate-50/50 min-w-[340px] w-full max-w-[450px] flex-shrink-0 snap-start">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 font-semibold text-slate-800 dark:text-slate-100 text-sm bg-white dark:bg-slate-900">
            Unit Content
          </div>
          {!selectedUnit || !activeUnitObj ? (
            <p className="text-sm text-slate-400 text-center py-8">Select a unit first</p>
          ) : (
            <>
              {/* Tabs */}
              <div className="flex border-b border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900">
                <button onClick={() => { setActiveTab('topics'); closeLectureForm(); }} className={`flex-1 py-2 text-sm font-medium transition-colors ${activeTab === 'topics' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-500 hover:bg-slate-50'}`}>
                  Topics ({activeUnitObj.topics?.length || 0})
                </button>
                <button onClick={() => { setActiveTab('oneShots'); closeLectureForm(); }} className={`flex-1 py-2 text-sm font-medium transition-colors ${activeTab === 'oneShots' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-500 hover:bg-slate-50'}`}>
                  One-Shots ({activeUnitObj.oneShots?.length || 0})
                </button>
              </div>

              {/* Lecture List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {activeTab === 'topics' && activeUnitObj.topics?.map(t => (
                  <div key={t.id} className="bg-white dark:bg-slate-900 border text-sm border-slate-200 dark:border-white/10 rounded-lg p-3 shadow-sm relative group">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button onClick={() => handleEditLecture(t)} className="text-slate-400 hover:text-blue-600"><Edit2 size={13}/></button>
                      <button onClick={() => removeLecture(t.id, 'topics')} className="text-slate-400 hover:text-red-500"><Trash2 size={14}/></button>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100 pr-12">{t.title}</div>
                    {t.description && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 pr-8">{t.description}</div>}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                      <Video size={13} className="text-red-500" /> YT: {t.youtubeId}
                    </div>
                    {t.driveUrl && (
                      <div className="flex items-center gap-1.5 text-xs text-blue-600 mt-1 truncate">
                        <FileText size={13} /> Notes Attached
                      </div>
                    )}
                  </div>
                ))}
                
                {activeTab === 'oneShots' && activeUnitObj.oneShots?.map(o => (
                  <div key={o.id} className="bg-white dark:bg-slate-900 border text-sm border-slate-200 dark:border-white/10 rounded-lg p-3 shadow-sm relative group">
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button onClick={() => handleEditLecture(o)} className="text-slate-400 hover:text-blue-600"><Edit2 size={13}/></button>
                      <button onClick={() => removeLecture(o.id, 'oneShots')} className="text-slate-400 hover:text-red-500"><Trash2 size={14}/></button>
                    </div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100 pr-12">{o.title}</div>
                    {o.description && <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 pr-8">{o.description}</div>}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                      <Video size={13} className="text-red-500" /> YT: {o.youtubeId}
                    </div>
                    {o.driveUrl && (
                      <div className="flex items-center gap-1.5 text-xs text-blue-600 mt-1 truncate">
                        <FileText size={13} /> Notes Attached
                      </div>
                    )}
                  </div>
                ))}

                {((activeTab === 'topics' && (!activeUnitObj.topics || activeUnitObj.topics.length === 0)) || 
                  (activeTab === 'oneShots' && (!activeUnitObj.oneShots || activeUnitObj.oneShots.length === 0))) && (
                    <div className="text-xs text-center text-slate-400 py-6">No {activeTab === 'topics' ? 'topics' : 'one-shots'} added yet.</div>
                )}
              </div>

              {/* Add/Edit Lecture Form */}
              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-white/10">
                {!showLectureForm ? (
                  <button onClick={() => setShowLectureForm(true)} className="w-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 hover:bg-blue-100 border border-blue-200 dark:border-blue-500/30 text-sm font-medium rounded-lg py-2 transition-colors flex items-center justify-center gap-2">
                    <Plus size={16} /> Add {activeTab === 'topics' ? 'Topic' : 'One-Shot'}
                  </button>
                ) : (
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Lecture Title</label>
                      <input value={lectureForm.title} onChange={e => setLectureForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Introduction to Physics" className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Description (Optional)</label>
                      <textarea value={lectureForm.description} onChange={e => setLectureForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief outline of the lecture..." rows={2} className="w-full border border-slate-300 dark:border-white/20 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">YouTube URL or ID</label>
                      <div className="relative">
                        <Video size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input value={lectureForm.youtubeId} onChange={e => setLectureForm(p => ({ ...p, youtubeId: e.target.value }))} placeholder="https://youtube.com/watch?v=..." className="w-full border border-slate-300 dark:border-white/20 rounded-lg pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block">Drive Link (PDF Notes) - Optional</label>
                      <div className="relative">
                        <LinkIcon size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input value={lectureForm.driveUrl} onChange={e => setLectureForm(p => ({ ...p, driveUrl: e.target.value }))} placeholder="https://drive.google.com/..." className="w-full border border-slate-300 dark:border-white/20 rounded-lg pl-8 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button onClick={closeLectureForm} className="flex-1 text-sm border border-slate-300 dark:border-white/20 rounded-lg py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 font-medium">Cancel</button>
                      <button onClick={handleSaveLecture} disabled={!lectureForm.title || !lectureForm.youtubeId} className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg py-1.5 font-medium transition-colors">
                        {editingLectureId ? 'Save Edits' : 'Save'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
