import React, { useState, useEffect, useRef } from 'react';
import { AdminProfile, Batch, SubjectFee, InstituteSettings } from '../types';
import { Trash2, Plus, Save, Upload, Building, CheckCircle } from 'lucide-react';

interface SettingsProps {
  adminProfile: AdminProfile;
  onUpdateAdminProfile: (updates: Partial<AdminProfile>) => void;
  subjectFees: SubjectFee[];
  batches: Batch[];
  emailJsConfig: { serviceId?: string; templateId?: string; publicKey?: string };
  onUpdateEmailJsConfig: (config: any) => void;
  onAddBatch: (batch: Omit<Batch, 'id'>) => void;
  onDeleteBatch: (id: string) => void;
  onAddSubjectFee: (fee: Omit<SubjectFee, 'id'>) => void;
  onUpdateSubjectFee: (id: string, fee: Partial<SubjectFee>) => void;
  onDeleteSubjectFee: (id: string) => void;
  onSetAllSettings: (settings: any) => void;
  disqusShortname: string;
  onUpdateDisqusShortname: (name: string) => void;
  instituteSettings: InstituteSettings | null;
  onUpdateInstituteSettings: (settings: Partial<InstituteSettings>) => void;
}

const CLASSES = [
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 
  'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'NEET'
];

export default function Settings({ adminProfile, onUpdateAdminProfile, subjectFees, batches, emailJsConfig, onUpdateEmailJsConfig, onAddBatch, onDeleteBatch, onAddSubjectFee, onDeleteSubjectFee, onUpdateSubjectFee, disqusShortname, onUpdateDisqusShortname, instituteSettings, onUpdateInstituteSettings }: SettingsProps) {
  const [profileName, setProfileName] = useState(adminProfile.name);
  const [profileRole, setProfileRole] = useState(adminProfile.role);

  const [newBatchTime, setNewBatchTime] = useState('');
  const [newBatchDays, setNewBatchDays] = useState('');
  const [newBatchClass, setNewBatchClass] = useState('');

  const [newFeeName, setNewFeeName] = useState('');
  const [newFeeClasses, setNewFeeClasses] = useState('');
  const [newFeeAmount, setNewFeeAmount] = useState('');

  const [showToast, setShowToast] = useState(false);

  const [bankSettings, setBankSettings] = useState<Partial<InstituteSettings>>({
    bankName: '', accountNumber: '', ifscCode: '', upiId: '', upiNumber: '', upiQrCode: '', signatureName: '', signatureDesignation: ''
  });
  
  const qrFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (instituteSettings) {
      setBankSettings(instituteSettings);
    }
  }, [instituteSettings]);

  const saveProfile = () => onUpdateAdminProfile({ name: profileName, role: profileRole });

  const saveInstituteSettings = async () => {
    if (onUpdateInstituteSettings) {
      try {
        await onUpdateInstituteSettings({
          ...bankSettings,
          emailJsConfig,
          disqusShortname
        });
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      } catch (err: any) {
        alert(err.message || 'Error saving settings.');
      }
    }
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBankSettings(prev => ({ ...prev, upiQrCode: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addBatch = () => {
    if (!newBatchTime || !newBatchDays) return;
    onAddBatch({ time: newBatchTime, days: newBatchDays, class: newBatchClass });
    setNewBatchTime(''); setNewBatchDays(''); setNewBatchClass('');
  };

  const addFee = () => {
    if (!newFeeName || !newFeeAmount) return;
    onAddSubjectFee({ name: newFeeName, classes: newFeeClasses, baseFee: Number(newFeeAmount) });
    setNewFeeName(''); setNewFeeClasses(''); setNewFeeAmount('');
  };

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto space-y-6">
      {/* Global Save Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 gap-4 shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-white mb-1">System Settings</h1>
          <p className="text-slate-400 text-sm">Tap the save button to persist your master profile and finance details instantly.</p>
        </div>
        <button onClick={async () => {
          saveProfile();
          await saveInstituteSettings();
        }} className="relative z-10 w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] active:scale-95 transition-all outline-none">
          <Save size={18} /> Save All Settings
        </button>
      </div>

      {/* Admin Profile */}
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/10 transition-colors duration-700"></div>
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center"><Save size={16} /></div>
            Admin Profile Overview
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Manager Name</label>
              <input value={profileName} onChange={e => setProfileName(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">System Role</label>
              <input value={profileRole} onChange={e => setProfileRole(e.target.value)} className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
            </div>
          </div>
          <button onClick={saveProfile} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-8 py-3 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all">
            <Save size={16} /> Save Master Profile
          </button>
        </div>
      </div>

      {/* Subject Fees */}
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group">
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">₹</div>
            Tuition Structuring
          </h2>
          <p className="text-slate-400 text-sm mb-6">Manage specific subject fees applied directly to student billing profiles automatically.</p>
          
          <div className="space-y-3 mb-6">
            {subjectFees.map(fee => (
              <div key={fee.id} className="flex items-center gap-4 bg-slate-950/50 border border-white/5 p-4 rounded-xl group/item hover:border-emerald-500/30 transition-colors">
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <span className="text-sm font-bold text-slate-200">{fee.name}</span>
                  <span className="text-[11px] font-semibold tracking-wider text-emerald-400/80 bg-emerald-500/10 px-2 py-0.5 rounded-md w-max">{fee.classes}</span>
                </div>
                <div className="text-base font-black text-white">₹{fee.baseFee}<span className="text-xs text-slate-500 font-medium">/mo</span></div>
                <button onClick={() => onDeleteSubjectFee(fee.id)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {subjectFees.length === 0 && <div className="text-center py-6 border border-white/5 border-dashed rounded-xl text-slate-500 text-sm">No structured fees defined.</div>}
          </div>

          <div className="bg-slate-950 border border-white/5 p-4 rounded-xl">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Add New Fee Structure</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input value={newFeeName} onChange={e => setNewFeeName(e.target.value)} placeholder="Subject Title (e.g. Adv. Physics)" className="col-span-1 sm:col-span-3 bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-colors" />
              <input list="settings-class-options" value={newFeeClasses} onChange={e => setNewFeeClasses(e.target.value)} placeholder="Target Class (e.g. Class 12)" className="col-span-1 sm:col-span-3 bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-colors" />
              <div className="col-span-1 sm:col-span-4 relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₹</span>
                <input value={newFeeAmount} onChange={e => setNewFeeAmount(e.target.value)} type="number" placeholder="Amount" className="w-full bg-slate-900 border border-white/10 rounded-lg pl-8 pr-4 py-2.5 text-sm font-black text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-colors" />
              </div>
              <button onClick={addFee} disabled={!newFeeName || !newFeeAmount} className="col-span-1 sm:col-span-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg transition-colors font-bold text-sm shadow-md">
                <Plus size={16} /> <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Batches */}
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group">
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center"><Plus size={16} /></div>
            Batch Chronology
          </h2>
          <p className="text-slate-400 text-sm mb-6">Manage global operating hours and timing schedules intended for active class deployment.</p>
          
          <div className="space-y-3 mb-6">
            {batches.map(b => (
              <div key={b.id} className="flex items-center gap-4 bg-slate-950/50 border border-white/5 p-4 rounded-xl group/item hover:border-purple-500/30 transition-colors">
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <span className="text-sm font-bold text-slate-200">{b.time}</span>
                  <span className="text-[11px] font-semibold tracking-wider text-purple-400/80 bg-purple-500/10 px-2 py-0.5 rounded-md w-max">{b.days}</span>
                  {b.class && <span className="text-[11px] font-semibold tracking-wider text-blue-400/80 bg-blue-500/10 px-2 py-0.5 rounded-md w-max">{b.class}</span>}
                </div>
                <button onClick={() => onDeleteBatch(b.id)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {batches.length === 0 && <div className="text-center py-6 border border-white/5 border-dashed rounded-xl text-slate-500 text-sm">No batches scheduled.</div>}
          </div>

          <div className="bg-slate-950 border border-white/5 p-4 rounded-xl">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Initialize New Batch Array</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input value={newBatchTime} onChange={e => setNewBatchTime(e.target.value)} placeholder="Time (e.g. 4:00 PM)" className="col-span-1 sm:col-span-3 bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors" />
              <input value={newBatchDays} onChange={e => setNewBatchDays(e.target.value)} placeholder="Days (e.g. Mon-Fri)" className="col-span-1 sm:col-span-3 bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors" />
              <input list="settings-class-options" value={newBatchClass} onChange={e => setNewBatchClass(e.target.value)} placeholder="Class Filter" className="col-span-1 sm:col-span-4 bg-slate-900 border border-white/10 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors" />
              <button onClick={addBatch} disabled={!newBatchTime || !newBatchDays} className="col-span-1 sm:col-span-2 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg transition-colors font-bold text-sm shadow-md">
                <Plus size={16} /> <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EmailJS Configuration */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">@</div>
            Email Transport Config
          </h2>
          <p className="text-slate-400 text-sm mb-6">Automate student inquiry routes directly into your administrator inbox securely via EmailJS.</p>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Service Bridge ID</label>
              <input value={emailJsConfig?.serviceId || ''} onChange={e => onUpdateEmailJsConfig({ ...emailJsConfig, serviceId: e.target.value })} placeholder="service_xxxxxxxx" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent transition-all font-mono text-sm shadow-inner" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Template Hook ID</label>
              <input value={emailJsConfig?.templateId || ''} onChange={e => onUpdateEmailJsConfig({ ...emailJsConfig, templateId: e.target.value })} placeholder="template_xxxxxxx" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent transition-all font-mono text-sm shadow-inner" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Public Key Hash</label>
              <input value={emailJsConfig?.publicKey || ''} onChange={e => onUpdateEmailJsConfig({ ...emailJsConfig, publicKey: e.target.value })} placeholder="xxxxxxxxxxxxxxxx" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent transition-all font-mono text-sm shadow-inner" />
            </div>
          </div>
        </div>
      </div>

      {/* Institute Finance & Bank Details */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2"></div>
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center"><Building size={16} /></div>
            Institute Finance Details
          </h2>
          <p className="text-slate-400 text-sm mb-6">These details will be printed on student payment receipts and used for fee collection.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Bank Name</label>
              <input value={bankSettings.bankName || ''} onChange={e => setBankSettings(prev => ({ ...prev, bankName: e.target.value }))} placeholder="e.g. State Bank of India" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Account Number</label>
              <input value={bankSettings.accountNumber || ''} onChange={e => setBankSettings(prev => ({ ...prev, accountNumber: e.target.value }))} placeholder="e.g. 1234567890" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm font-mono tracking-wider" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">IFSC Code</label>
              <input value={bankSettings.ifscCode || ''} onChange={e => setBankSettings(prev => ({ ...prev, ifscCode: e.target.value }))} placeholder="e.g. SBIN0001234" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm uppercase" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">UPI Number / Phone</label>
              <input value={bankSettings.upiNumber || ''} onChange={e => setBankSettings(prev => ({ ...prev, upiNumber: e.target.value }))} placeholder="e.g. 9876543210" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">UPI ID (VPA)</label>
              <input value={bankSettings.upiId || ''} onChange={e => setBankSettings(prev => ({ ...prev, upiId: e.target.value }))} placeholder="e.g. institute@upi" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm" />
            </div>
          </div>

          <div className="mb-6">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">UPI QR Code Image</label>
            <div className="flex items-start gap-4">
              {bankSettings.upiQrCode ? (
                <div className="relative group/qr">
                  <img src={bankSettings.upiQrCode} alt="UPI QR" className="w-24 h-24 object-contain bg-white p-2 rounded-xl border border-white/10" />
                  <button onClick={() => setBankSettings(prev => ({ ...prev, upiQrCode: '' }))} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover/qr:opacity-100 transition-opacity shadow-lg">
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <button onClick={() => qrFileInputRef.current?.click()} className="w-24 h-24 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 transition-colors bg-slate-950/50">
                  <Upload size={24} className="mb-2" />
                  <span className="text-[10px] font-bold uppercase">Upload QR</span>
                </button>
              )}
              <input type="file" ref={qrFileInputRef} onChange={handleQrUpload} accept="image/*" className="hidden" />
              <div className="flex-1">
                <p className="text-xs text-slate-500 mt-2">Upload a clear square image of your UPI QR code. This will be printed on PDFs generated for students. For best results, use a high contrast PNG or JPG under 500KB.</p>
              </div>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Authority Signature Name</label>
              <input value={bankSettings.signatureName || ''} onChange={e => setBankSettings(prev => ({ ...prev, signatureName: e.target.value }))} placeholder="e.g. S. Maurya" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Designation</label>
              <input value={bankSettings.signatureDesignation || ''} onChange={e => setBankSettings(prev => ({ ...prev, signatureDesignation: e.target.value }))} placeholder="e.g. Director" className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all text-sm" />
            </div>
          </div>

          <button onClick={saveInstituteSettings} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold px-8 py-3 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.2)] hover:shadow-[0_0_25px_rgba(79,70,229,0.4)] transition-all">
            <Save size={16} /> Save Finance Details
          </button>
        </div>
      </div>

      <datalist id="settings-class-options">
        {CLASSES.map(c => <option key={c} value={c} />)}
      </datalist>

      {/* Floating Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-8 duration-300 z-50">
          <CheckCircle size={20} className="text-green-200" />
          <span className="font-semibold text-sm">Finance details saved!</span>
        </div>
      )}
    </div>
  );
}
