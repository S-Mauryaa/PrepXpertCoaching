import React, { useState, useEffect } from 'react';
import { GraduationCap, BookOpen, Play, ChevronRight, Home, Video, Layers, FileText, Download, Mail, Send, Sparkles, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import emailjs from '@emailjs/browser';
import { Course, Lesson, Topic, OneShotVideo } from '../../types';
import { useNavigate, useLocation, useMatch } from 'react-router-dom';

interface StudentPortalProps {
  classes: { id: string; name: string }[];
  courses: Course[];
  lessons: Lesson[];
  emailJsConfig?: { serviceId?: string; templateId?: string; publicKey?: string };
}

export default function StudentPortal({ classes, courses, lessons, emailJsConfig }: StudentPortalProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Route matches
  const matchClass = useMatch('/class/:className');
  const matchCourse = useMatch('/course/:courseId');
  const matchUnit = useMatch('/course/:courseId/unit/:unitId');
  const matchLecture = useMatch('/course/:courseId/unit/:unitId/lecture/:lectureId');

  // Derived state from URL parameters
  const selectedClass = matchClass?.params.className ? decodeURIComponent(matchClass.params.className) : null;
  const courseId = matchCourse?.params.courseId || matchUnit?.params.courseId || matchLecture?.params.courseId;
  const selectedCourse = courseId ? courses.find(c => c.id === courseId) || null : null;
  const unitId = matchUnit?.params.unitId || matchLecture?.params.unitId;
  const selectedUnit = unitId && selectedCourse ? lessons.find(l => l.id === unitId && l.courseId === courseId) || null : null;
  const lectureId = matchLecture?.params.lectureId;
  
  let selectedLecture: Topic | OneShotVideo | null = null;
  if (selectedUnit && lectureId) {
    selectedLecture = selectedUnit.topics?.find(t => t.id === lectureId) || selectedUnit.oneShots?.find(o => o.id === lectureId) || null;
  }
  
  // Tab within a Unit: 'topics' | 'oneShots'
  const [activeTab, setActiveTab] = useState<'topics' | 'oneShots'>('topics');

  // Course Sidebar Mobile Toggle
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Inquiry Form State
  const [showInquiry, setShowInquiry] = useState(false);
  const [formState, setFormState] = useState({ name: '', email: '', phone: '', query: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState<string | null>(null);

  // Scroll to top on navigation specifically for lecture changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const classCourses = courses.filter(c => c.class === selectedClass);
  const courseUnits = selectedCourse ? lessons.filter(l => l.courseId === selectedCourse.id) : [];

  const goHome = () => navigate('/');

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!emailJsConfig?.serviceId || !emailJsConfig?.templateId || !emailJsConfig?.publicKey) {
      setFormError('Email service is not configured. Please contact the administrator.');
      setFormStatus('error');
      return;
    }
    setFormStatus('sending');
    emailjs.send(
      emailJsConfig.serviceId,
      emailJsConfig.templateId,
      {
        from_name: formState.name,
        reply_to: formState.email,
        phone: formState.phone,
        message: formState.query,
      },
      emailJsConfig.publicKey
    )
    .then(() => {
      setFormStatus('success');
      setFormState({ name: '', email: '', phone: '', query: '' });
      setTimeout(() => setFormStatus('idle'), 3000);
    })
    .catch((err) => {
      console.error('FAILED...', err);
      setFormStatus('error');
    });
  };

  const getDrivePreviewUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('drive.google.com/file/d/')) {
      const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
    }
    return url;
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-blue-500/30">
      
      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 bg-slate-900/80 backdrop-blur-lg border-b border-white/10 z-50">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {(selectedLecture || selectedUnit) && (
              <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg">
                <Menu size={20} />
              </button>
            )}
            <button onClick={goHome} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-md opacity-50 rounded-full"></div>
                <div className="relative w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center">
                  <GraduationCap size={20} className="text-white" />
                </div>
              </div>
              <span className="font-bold text-xl tracking-tight text-white hidden sm:block">PrepXpert <span className="text-blue-400 font-medium text-sm ml-1 px-2 py-0.5 bg-blue-500/10 rounded-full">Student</span></span>
            </button>
          </div>
          
          <button onClick={() => setShowInquiry(true)} className="text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full hover:bg-white/5 transition-colors">
            <Mail size={16} /> <span className="hidden sm:inline">Contact Us</span>
          </button>
        </div>
      </header>

      <main className="pt-20 pb-20 max-w-[1400px] mx-auto px-4 lg:px-6 min-h-screen flex flex-col">
        <AnimatePresence mode="wait">

          {/* PLAYING LECTURE VIEW (WITH RIGHT SIDEBAR) */}
          {(selectedLecture || selectedUnit) && (
            <motion.div key="lectureLayout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 w-full flex flex-col lg:flex-row gap-8 relative">
              
              {/* Left Column (Main Video/Syllabus View) */}
              <div className="flex-1 min-w-0 flex flex-col pt-4">
                
                {/* Back Button */}
                <button 
                  onClick={() => {
                    if (selectedLecture) navigate(`/course/${selectedCourse?.id}/unit/${selectedUnit?.id}`);
                    else navigate(`/course/${selectedCourse?.id}`);
                  }} 
                  className="mb-6 text-sm text-slate-400 hover:text-white flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors w-max"
                >
                  <ChevronRight className="rotate-180" size={16} /> Back to {selectedLecture ? selectedUnit?.title : selectedCourse?.subjectName}
                </button>

                {/* If a lecture is selected, show Video + PDF */}
                {selectedLecture ? (
                  <div className="space-y-6">
                    <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                      <div className="aspect-video w-full bg-black relative">
                        <iframe
                          src={`https://www.youtube.com/embed/${selectedLecture.youtubeId}?autoplay=1`}
                          className="absolute inset-0 w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                      <div className="p-4 sm:p-6 lg:p-8">
                        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{selectedLecture.title}</h2>
                        <div className="text-sm font-medium text-blue-400 mb-4 bg-blue-500/10 w-max px-3 py-1 rounded-full">{selectedUnit?.title}</div>
                        {'description' in selectedLecture && selectedLecture.description && (
                          <p className="text-slate-400 text-sm leading-relaxed max-w-3xl">{selectedLecture.description}</p>
                        )}
                      </div>
                    </div>

                    {selectedLecture.driveUrl && (
                      <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                        <div className="px-4 sm:px-6 py-4 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-2 text-blue-400 font-semibold">
                            <FileText size={18} /> Class Notes
                          </div>
                          <a href={selectedLecture.driveUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20">
                            <Download size={16} /> Download PDF
                          </a>
                        </div>
                        <div className="h-[400px] sm:h-[600px] xl:h-[800px] w-full bg-slate-950 flex flex-col">
                          <iframe src={getDrivePreviewUrl(selectedLecture.driveUrl)} className="w-full h-full border-none" allow="autoplay" />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  // Active Unit Syllabus View
                  <div className="max-w-4xl">
                    <h1 className="text-4xl sm:text-5xl font-black text-white mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
                      {selectedUnit!.title}
                    </h1>

                    <div className="flex p-1 bg-slate-900/50 backdrop-blur-md rounded-xl sm:rounded-2xl border border-white/10 mb-8 max-w-md overflow-x-auto">
                      <button onClick={() => setActiveTab('topics')} className={`flex-1 min-w-[120px] py-2.5 sm:py-3 px-4 rounded-lg sm:rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'topics' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25' : 'text-slate-400 hover:text-white'}`}>
                        Topics
                      </button>
                      <button onClick={() => setActiveTab('oneShots')} className={`flex-1 min-w-[120px] py-2.5 sm:py-3 px-4 rounded-lg sm:rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'oneShots' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25' : 'text-slate-400 hover:text-white'}`}>
                        One-Shot Videos
                      </button>
                    </div>

                    <div className="grid gap-3 sm:gap-4">
                      {activeTab === 'topics' && (!selectedUnit!.topics || selectedUnit!.topics.length === 0) && (
                        <p className="text-slate-500 bg-slate-900 border border-white/5 rounded-2xl py-12 text-center">No topics uploaded for this unit yet.</p>
                      )}
                      {activeTab === 'oneShots' && (!selectedUnit!.oneShots || selectedUnit!.oneShots.length === 0) && (
                        <p className="text-slate-500 bg-slate-900 border border-white/5 rounded-2xl py-12 text-center">No one-shot videos available yet.</p>
                      )}
                      
                      {(activeTab === 'topics' ? selectedUnit!.topics : selectedUnit!.oneShots)?.map((lecture, i) => (
                        <motion.button 
                          whileHover={{ scale: 1.01, x: 4 }} whileTap={{ scale: 0.99 }} key={lecture.id} 
                          onClick={() => navigate(`/course/${selectedCourse?.id}/unit/${selectedUnit?.id}/lecture/${lecture.id}`)}
                          className="w-full bg-slate-900 border border-white/5 hover:border-blue-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all group shadow-xl"
                        >
                          <div className="flex items-center gap-4 w-full sm:w-auto">
                            <div className="w-12 h-12 bg-white/5 group-hover:bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
                              <Play size={18} className="text-blue-400 group-hover:text-blue-300 ml-1" />
                            </div>
                            <div className="flex-1 text-left sm:hidden">
                              <div className="font-semibold text-slate-200 text-base">{i + 1}. {lecture.title}</div>
                            </div>
                          </div>
                          <div className="flex-1 min-w-0 text-left hidden sm:block">
                            <div className="font-semibold text-slate-200 text-lg group-hover:text-blue-300 transition-colors">
                              {i + 1}. {lecture.title}
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500 group-hover:text-slate-400"><Video size={14} /> Video Lecture</span>
                              {lecture.driveUrl && <span className="flex items-center gap-1.5 text-xs font-medium text-blue-500/80 group-hover:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md"><FileText size={12} /> Notes PDF</span>}
                            </div>
                          </div>
                          
                          {/* Mobile details */}
                          <div className="flex items-center gap-4 mt-1 flex-wrap sm:hidden pl-16">
                            <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500"><Video size={12} /> Video Lecture</span>
                            {lecture.driveUrl && <span className="flex items-center gap-1.5 text-[11px] font-medium text-blue-500/80 bg-blue-500/10 px-1.5 py-0.5 rounded-md"><FileText size={10} /> Notes</span>}
                          </div>
                          <ChevronRight size={20} className="hidden sm:block text-slate-600 group-hover:text-blue-400 transition-colors" />
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Menu (Course Curriculum Sidebar) */}
              <div className={`fixed inset-y-0 left-0 w-[280px] bg-slate-950/95 backdrop-blur-xl border-r border-white/10 z-[60] transform lg:transform-none lg:static lg:w-[350px] lg:flex-shrink-0 lg:bg-transparent lg:border-none lg:backdrop-blur-none transition-transform duration-300 overflow-y-auto ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <div className="p-4 lg:p-0 pt-20 lg:pt-4 h-full flex flex-col">
                  {/* Mobile close button */}
                  <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-900 rounded-lg">
                    <X size={20} />
                  </button>

                  <h3 className="font-bold text-white mb-4 flex items-center gap-2 px-2"><Layers size={18} className="text-blue-500"/> Course Curriculum</h3>
                  <div className="space-y-4">
                    {courseUnits.map(unit => (
                      <div key={unit.id} className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden">
                        <button onClick={() => navigate(`/course/${selectedCourse?.id}/unit/${unit.id}`)} className={`w-full text-left p-4 font-semibold text-sm hover:bg-white/5 transition-colors border-l-4 ${selectedUnit?.id === unit.id ? 'border-blue-500 bg-slate-900 text-white' : 'border-transparent text-slate-300'}`}>
                          {unit.title}
                        </button>
                        {/* If this is the active unit, show its contents mapped out */}
                        {selectedUnit?.id === unit.id && (
                          <div className="bg-slate-950/50 border-t border-white/5 p-2 space-y-1">
                            {unit.topics && unit.topics.length > 0 && <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3 mt-2 mb-1">Topics</div>}
                            {unit.topics?.map(t => (
                              <button key={t.id} onClick={() => navigate(`/course/${selectedCourse?.id}/unit/${unit.id}/lecture/${t.id}`)} className={`w-full text-left py-2 px-3 pl-4 text-xs rounded-lg transition-colors flex items-center gap-2 group ${selectedLecture?.id === t.id ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                                <Play size={10} className={selectedLecture?.id === t.id ? 'text-white' : 'text-blue-500 group-hover:text-blue-400'} /> {t.title}
                              </button>
                            ))}
                            {unit.oneShots && unit.oneShots.length > 0 && <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest pl-3 mt-3 mb-1">One-Shots</div>}
                            {unit.oneShots?.map(o => (
                              <button key={o.id} onClick={() => navigate(`/course/${selectedCourse?.id}/unit/${unit.id}/lecture/${o.id}`)} className={`w-full text-left py-2 px-3 pl-4 text-xs rounded-lg transition-colors flex items-center gap-2 group ${selectedLecture?.id === o.id ? 'bg-emerald-600 text-white font-medium' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
                                <Play size={10} className={selectedLecture?.id === o.id ? 'text-white' : 'text-emerald-500 group-hover:text-emerald-400'} /> {o.title}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile overlay for sidebar */}
              {isSidebarOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />
              )}
            </motion.div>
          )}

          {/* COURSE VIEW (Units List) */}
          {!selectedLecture && !selectedUnit && selectedCourse && (
            <motion.div key="course" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex-1 w-full text-center max-w-5xl mx-auto pt-8">
              <button onClick={() => navigate(`/class/${encodeURIComponent(selectedCourse.class)}`)} className="mb-8 text-sm text-slate-400 hover:text-white inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors">
                <ChevronRight className="rotate-180" size={16} /> View All {selectedCourse.class} Subjects
              </button>
              
              <h1 className="text-4xl md:text-6xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">
                {selectedCourse.subjectName}
              </h1>
              {selectedCourse.description && <p className="text-base md:text-lg text-slate-400 max-w-2xl mx-auto mb-10 md:mb-16 px-4">{selectedCourse.description}</p>}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 text-left">
                {courseUnits.length === 0 ? (
                  <div className="col-span-full py-16 bg-slate-900 border border-white/5 rounded-3xl text-center">
                    <Layers size={48} className="text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-500">Modules are being prepared for this course.</p>
                  </div>
                ) : (
                  courseUnits.map((unit, j) => (
                    <motion.div key={unit.id} whileHover={{ y: -5 }} onClick={() => navigate(`/course/${selectedCourse.id}/unit/${unit.id}`)}
                      className="bg-slate-900 border border-white/5 hover:border-blue-500/50 hover:shadow-[0_8px_30px_rgb(59,130,246,0.15)] rounded-2xl md:rounded-3xl p-5 md:p-6 cursor-pointer group transition-all duration-300"
                    >
                      <div className="text-[10px] md:text-xs font-bold tracking-widest text-blue-500/70 uppercase mb-2">Module {String(j + 1).padStart(2, '0')}</div>
                      <h3 className="text-xl md:text-2xl font-bold text-slate-100 mb-4 group-hover:text-blue-300 transition-colors">{unit.title}</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[10px] md:text-xs font-semibold bg-white/5 text-slate-300 px-3 py-1.5 rounded-full">{unit.topics?.length || 0} Topics</span>
                        <span className="text-[10px] md:text-xs font-semibold bg-white/5 text-slate-300 px-3 py-1.5 rounded-full">{unit.oneShots?.length || 0} One-Shots</span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* HOME VIEW (Landing Page) */}
          {!selectedLecture && !selectedUnit && !selectedCourse && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 w-full flex flex-col items-center pt-10 md:pt-16 px-2">
              {!selectedClass ? (
                <>
                  <div className="text-center max-w-3xl mx-auto mb-12 md:mb-20">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] md:text-sm font-semibold mb-6">
                        <Sparkles size={14} className="md:w-4 md:h-4" /> Welcome to the Future of Learning
                      </div>
                      <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-4 md:mb-6 leading-tight tracking-tight text-white px-2">
                        Master Your <br className="hidden sm:block"/>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">Curriculum</span>
                      </h1>
                      <p className="text-base sm:text-lg md:text-xl text-slate-400 font-medium px-4">
                        Access premium video lectures, one-shot summaries, and comprehensive PDF notes directly from your dashboard.
                      </p>
                    </motion.div>
                  </div>

                  <div className="w-full">
                    <div className="flex items-center justify-between mb-6 md:mb-8">
                      <h2 className="text-xl md:text-2xl font-bold text-white">Select Your Grade</h2>
                      <div className="h-px bg-gradient-to-r from-white/10 to-transparent flex-1 ml-4 md:ml-6"></div>
                    </div>
                    
                    {classes.length === 0 ? (
                      <div className="bg-slate-900 border border-white/5 py-16 md:py-24 rounded-3xl text-center text-slate-500">
                        Programs are currently updating. Check back soon.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {classes.map((cls, i) => (
                          <motion.div
                            key={cls.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                            onClick={() => navigate(`/class/${encodeURIComponent(cls.name)}`)}
                            className="group relative overflow-hidden rounded-2xl md:rounded-3xl border bg-slate-900 border-white/10 hover:border-slate-600 transition-all duration-300 cursor-pointer"
                          >
                            <div className="absolute -inset-20 bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-white/5 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500" />
                            <div className="p-6 md:p-8 relative z-10 text-center">
                              <h3 className="text-3xl md:text-4xl font-black mb-2 text-slate-100 group-hover:text-white transition-colors">{cls.name}</h3>
                              <p className="text-xs md:text-sm font-medium text-slate-500 group-hover:text-blue-200 transition-colors">
                                {courses.filter(c => c.class === cls.name).length} High-Yield Subjects
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <motion.div key="subjects" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-5xl mx-auto pt-4 md:pt-8 text-left">
                  <button onClick={() => navigate('/')} className="mb-8 text-sm text-slate-400 hover:text-white inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors">
                    <ChevronRight className="rotate-180" size={16} /> Back to Classes
                  </button>
                  <h3 className="text-3xl md:text-5xl font-black text-white mb-8">Subjects for {selectedClass}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {classCourses.map((course, i) => (
                      <motion.button 
                        key={course.id} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.05 }}
                        onClick={() => navigate(`/course/${course.id}`)}
                        className="bg-slate-900/80 backdrop-blur-md border border-white/5 hover:border-emerald-500/50 rounded-2xl md:rounded-3xl p-5 md:p-6 text-left group hover:shadow-[0_8px_30px_rgb(16,185,129,0.15)] transition-all duration-500 flex flex-col items-start"
                      >
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-white/5 group-hover:bg-emerald-500/20 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-5 transition-colors duration-500 text-emerald-400">
                          <BookOpen size={20} className="md:w-6 md:h-6" />
                        </div>
                        <h4 className="text-xl md:text-2xl font-bold text-white mb-2">{course.subjectName}</h4>
                        <p className="text-xs md:text-sm text-slate-500 mb-6 line-clamp-2">{course.description || 'Dive into comprehensive video lessons and precise notes.'}</p>
                        <div className="mt-auto w-full flex items-center justify-between text-[10px] md:text-xs font-semibold text-slate-400 border-t border-white/5 pt-4">
                          <span>{lessons.filter(l => l.courseId === course.id).length} Units</span>
                          <span className="flex items-center gap-1 group-hover:text-emerald-400 transition-colors">Start Learning <ChevronRight size={14} /></span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  {classCourses.length === 0 && <div className="bg-slate-900/50 border border-white/5 py-12 rounded-2xl md:rounded-3xl text-center text-slate-500 mt-4">Subjects are being added.</div>}
                </motion.div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* INQUIRY MODAL */}
      <AnimatePresence>
        {showInquiry && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowInquiry(false)} />
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-slate-900 border border-white/10 rounded-2xl md:rounded-3xl w-full max-w-md relative z-10 shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 md:p-6 text-white text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <button onClick={() => setShowInquiry(false)} className="absolute top-3 right-3 text-white/70 hover:text-white bg-black/10 hover:bg-black/20 rounded-full p-1.5 transition-colors z-20"><X size={18} /></button>
                <h3 className="text-xl md:text-2xl font-bold mb-1 relative z-10">Have Questions?</h3>
                <p className="text-blue-100 text-xs md:text-sm relative z-10">Drop us a line and we'll get back to you.</p>
              </div>
              <div className="p-5 md:p-6">
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <div><input required value={formState.name} onChange={e => setFormState(p => ({ ...p, name: e.target.value }))} placeholder="Your Full Name" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
                  <div><input required type="email" value={formState.email} onChange={e => setFormState(p => ({ ...p, email: e.target.value }))} placeholder="Email Address" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
                  <div><input required type="tel" value={formState.phone} onChange={e => setFormState(p => ({ ...p, phone: e.target.value }))} placeholder="Phone Number" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
                  <div><textarea required rows={3} value={formState.query} onChange={e => setFormState(p => ({ ...p, query: e.target.value }))} placeholder="How can we assist you?" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" /></div>
                  <button type="submit" disabled={formStatus === 'sending'} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl py-3.5 font-bold shadow-lg shadow-blue-500/25 transition-all">
                    {formStatus === 'sending' ? 'Sending...' : <><Send size={18} /> Send Inquiry</>}
                  </button>
                  {formStatus === 'success' && <p className="text-emerald-400 text-xs text-center font-medium mt-2">Message sent successfully!</p>}
                  {formStatus === 'error' && <p className="text-red-400 text-xs text-center font-medium mt-2">{formError || 'Failed to send message. Please try again later.'}</p>}
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
