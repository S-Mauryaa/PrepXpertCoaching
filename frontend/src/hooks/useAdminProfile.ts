import { useState, useEffect, useCallback } from 'react';
import { AdminProfile } from '../types';

const STORAGE_KEY = 'prepxpert_admin_profile';

const DEFAULT_PROFILE: AdminProfile = {
  name: 'Admin',
  role: 'Head Coach',
  photoUrl: '',
};

export function useAdminProfile() {
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(adminProfile));
    } catch {}
  }, [adminProfile]);

  const updateAdminProfile = useCallback((updates: Partial<AdminProfile>) => {
    setAdminProfile(prev => ({ ...prev, ...updates }));
  }, []);

  return { adminProfile, updateAdminProfile };
}
