import { useState, useEffect, useCallback } from 'react';
import { Batch, SubjectFee, InstituteSettings } from '../types';
import { getApiUrl } from '../utils/api';

interface Settings {
  batches: Batch[];
  subjectFees: SubjectFee[];
  emailJsConfig: { serviceId?: string; templateId?: string; publicKey?: string };
  disqusShortname: string;
  instituteSettings: InstituteSettings | null;
}

const STORAGE_KEY = 'prepxpert_app_settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>({
    batches: [],
    subjectFees: [],
    emailJsConfig: {},
    disqusShortname: '',
    instituteSettings: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch from APIs and LocalStorage on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const [batchesRes, feesRes, instRes] = await Promise.all([
          fetch(getApiUrl('/api/batches')),
          fetch(getApiUrl('/api/subject-fees')),
          fetch(getApiUrl('/api/settings'))
        ]);
        
        let fetchedBatches = [];
        let fetchedFees = [];
        let fetchedInstSettings = null;
        if (batchesRes.ok) fetchedBatches = await batchesRes.json();
        if (feesRes.ok) fetchedFees = await feesRes.json();
        if (instRes.ok) fetchedInstSettings = await instRes.json();

        const mappedBatches = fetchedBatches.map((b: any) => ({ ...b, id: b._id || b.id }));
        const mappedFees = fetchedFees.map((f: any) => ({ ...f, id: f._id || f.id }));

        let localConfig = { emailJsConfig: {}, disqusShortname: '' };
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) localConfig = JSON.parse(saved);
        } catch {}

        setSettings({
          batches: mappedBatches,
          subjectFees: mappedFees,
          emailJsConfig: fetchedInstSettings?.emailJsConfig || localConfig.emailJsConfig || {},
          disqusShortname: fetchedInstSettings?.disqusShortname || localConfig.disqusShortname || '',
          instituteSettings: fetchedInstSettings,
        });
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Save local configuration to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        emailJsConfig: settings.emailJsConfig,
        disqusShortname: settings.disqusShortname,
      }));
    } catch {}
  }, [settings.emailJsConfig, settings.disqusShortname]);

  // Batches API
  const addBatch = useCallback(async (batch: Omit<Batch, 'id'>) => {
    try {
      const res = await fetch(getApiUrl('/api/batches'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(batch),
      });
      if (res.ok) {
        const newDoc = await res.json();
        const newBatch = { ...newDoc, id: newDoc._id || newDoc.id };
        setSettings(prev => ({ ...prev, batches: [...prev.batches, newBatch] }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const deleteBatch = useCallback(async (id: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/batches/${id}`), { method: 'DELETE' });
      if (res.ok) {
        setSettings(prev => ({ ...prev, batches: prev.batches.filter(b => b.id !== id) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  // Subject Fees API
  const addSubjectFee = useCallback(async (fee: Omit<SubjectFee, 'id'>) => {
    try {
      const res = await fetch(getApiUrl('/api/subject-fees'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fee),
      });
      if (res.ok) {
        const newDoc = await res.json();
        const newFee = { ...newDoc, id: newDoc._id || newDoc.id };
        setSettings(prev => ({ ...prev, subjectFees: [...prev.subjectFees, newFee] }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const updateSubjectFee = useCallback(async (id: string, fee: Partial<SubjectFee>) => {
    try {
      const res = await fetch(getApiUrl(`/api/subject-fees/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fee),
      });
      if (res.ok) {
        const updated = await res.json();
        const updatedFee = { ...updated, id: updated._id || updated.id };
        setSettings(prev => ({ ...prev, subjectFees: prev.subjectFees.map(f => f.id === id ? updatedFee : f) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  const deleteSubjectFee = useCallback(async (id: string) => {
    try {
      const res = await fetch(getApiUrl(`/api/subject-fees/${id}`), { method: 'DELETE' });
      if (res.ok) {
        setSettings(prev => ({ ...prev, subjectFees: prev.subjectFees.filter(f => f.id !== id) }));
      }
    } catch (err) { console.error(err); }
  }, []);

  // Set all settings overrides local configs manually
  const setAllSettings = useCallback((newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const updateEmailJsConfig = useCallback((config: Settings['emailJsConfig']) => {
    setSettings(prev => ({ ...prev, emailJsConfig: config }));
  }, []);

  const updateDisqusShortname = useCallback((shortname: string) => {
    setSettings(prev => ({ ...prev, disqusShortname: shortname }));
  }, []);

  const updateInstituteSettings = useCallback(async (updates: Partial<InstituteSettings>) => {
    const res = await fetch(getApiUrl('/api/settings'), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const updated = await res.json();
      setSettings(prev => ({ ...prev, instituteSettings: updated }));
    } else {
      throw new Error('Failed to save institute settings. The image might be too large or there is a server error.');
    }
  }, []);

  return {
    batches: settings.batches,
    subjectFees: settings.subjectFees,
    emailJsConfig: settings.emailJsConfig,
    disqusShortname: settings.disqusShortname,
    instituteSettings: settings.instituteSettings,
    isLoading,
    addBatch, deleteBatch, addSubjectFee, updateSubjectFee, deleteSubjectFee,
    setAllSettings, updateEmailJsConfig, updateDisqusShortname, updateInstituteSettings,
  };
}
