import React from 'react';
import { GraduationCap, LayoutDashboard, Users, CreditCard, Calendar, Settings, BookOpen, LogOut, X } from 'lucide-react';
import { View, AdminProfile } from '../types';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: string) => void;
  isOpen: boolean;
  onClose: () => void;
  adminProfile: AdminProfile;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'fees', label: 'Fees', icon: CreditCard },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'content-management', label: 'Content', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ currentView, onViewChange, isOpen, onClose, adminProfile, onLogout }: SidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white min-h-screen sticky top-0 z-40">
        <SidebarContent
          currentView={currentView}
          onViewChange={onViewChange}
          adminProfile={adminProfile}
          onLogout={onLogout}
        />
      </aside>

      {/* Mobile drawer */}
      <aside
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X size={20} />
        </button>
        <SidebarContent
          currentView={currentView}
          onViewChange={v => { onViewChange(v); onClose(); }}
          adminProfile={adminProfile}
          onLogout={onLogout}
        />
      </aside>
    </>
  );
}

function SidebarContent({ currentView, onViewChange, adminProfile, onLogout }: Omit<SidebarProps, 'isOpen' | 'onClose'>) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <GraduationCap size={20} />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight">PrepXpert</div>
            <div className="text-xs text-slate-400">Coaching Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Admin Profile */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          {adminProfile.photoUrl ? (
            <img src={adminProfile.photoUrl} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
              {adminProfile.name[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{adminProfile.name}</div>
            <div className="text-xs text-slate-400 truncate">{adminProfile.role}</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );
}
