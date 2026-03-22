import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Plus, Bell, GraduationCap, Sun, Moon } from 'lucide-react';
import { View } from '../types';

interface Notification {
  id: string;
  studentId: string;
  message: string;
  type: 'upcoming' | 'overdue' | 'pending' | 'fee';
}

interface HeaderProps {
  onAddStudent: () => void;
  onToggleSidebar: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentView: View;
  notifications: Notification[];
  isDark: boolean;
  onToggleTheme: () => void;
}

const VIEW_TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  students: 'Students',
  fees: 'Fees',
  attendance: 'Attendance',
  settings: 'Settings',
  'content-management': 'Content Management',
};

export default function Header({
  onAddStudent, onToggleSidebar, searchQuery, onSearchChange, currentView, notifications, isDark, onToggleTheme
}: HeaderProps) {
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = React.useState(false);

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-white/10 px-4 lg:px-6 h-16 flex items-center gap-4 sticky top-0 z-30">
      {/* Mobile menu toggle */}
      <button
        onClick={onToggleSidebar}
        className="md:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Mobile logo */}
      <div className="md:hidden flex items-center gap-2 mr-2">
        <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center">
          <GraduationCap size={16} className="text-white" />
        </div>
      </div>

      {/* Title */}
      <h1 className="hidden md:block text-lg font-semibold text-slate-800 dark:text-slate-100">
        {VIEW_TITLES[currentView] || 'Dashboard'}
      </h1>

      {/* Search */}
      {['students', 'fees', 'attendance'].includes(currentView as string) && (
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search students..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      <div className="ml-auto flex items-center gap-2">
        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(v => !v)}
            className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </button>
          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-white/10 z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5">
                <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">Fee Alerts</p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-400 px-4 py-6 text-center">No pending alerts 🎉</p>
                ) : notifications.map(n => (
                  <button 
                    key={n.id} 
                    onClick={() => {
                      setShowNotifs(false);
                      navigate(`/admin/students/${n.studentId}`);
                    }}
                    className={`w-full text-left px-4 py-3 border-b border-slate-50 transition-colors text-sm ${
                      n.type === 'overdue' ? 'text-red-700 bg-red-50 hover:bg-red-100' : 
                      n.type === 'upcoming' ? 'text-blue-700 bg-blue-50 hover:bg-blue-100' : 
                      'text-amber-700 bg-amber-50 hover:bg-amber-100'
                  }`}>
                    {n.message}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Add student button */}
        {currentView === 'students' && (
          <button
            onClick={onAddStudent}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Add Student</span>
          </button>
        )}
      </div>

      {/* Close notif on outside click */}
      {showNotifs && <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />}
    </header>
  );
}
