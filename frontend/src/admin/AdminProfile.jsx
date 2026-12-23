import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserCog, Mail, Save, KeyRound, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { adminApi, apiError } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, initials } from '../utils/helpers.js';

const emptyPw = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function AdminProfile() {
  const { admin, setAdmin } = useAuth();
  const [profile, setProfile] = useState({ name: admin?.name || '', email: admin?.email || '' });
  const [pw, setPw] = useState(emptyPw);
  const [show, setShow] = useState({ current: false, next: false });
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => { setProfile({ name: admin?.name || '', email: admin?.email || '' }); }, [admin]);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (profile.name.trim().length < 2) { toast.error('Name must be at least 2 characters.'); return; }
    setBusy('profile');
    try {
      const res = await adminApi.put('/auth/admin/profile', { name: profile.name.trim(), email: profile.email.trim() });
      setAdmin(res.data.admin); toast.success('Administrator profile updated.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(''); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (busy) return;
    const errs = {};
    if (!pw.currentPassword) errs.currentPassword = 'Enter your current password.';
    if (pw.newPassword.length < 8) errs.newPassword = 'New password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) errs.newPassword = 'Use at least one letter and one number.';
    if (pw.newPassword !== pw.confirmPassword) errs.confirmPassword = 'New passwords do not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy('password');
    try {
      await adminApi.put('/auth/admin/password', pw);
      setPw(emptyPw); setErrors({}); toast.success('Password changed successfully.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(''); }
  };

  const pwInput = (key, label, autoComplete, showKey) => (
    <div>
      <label className="field-label" htmlFor={`pw-${key}`}>{label}</label>
      <div className="relative">
        <input id={`pw-${key}`} type={show[showKey] ? 'text' : 'password'} className={`input pr-11 ${errors[key] ? 'border-red-400/60' : ''}`} autoComplete={autoComplete} value={pw[key]} onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))} />
        <button type="button" onClick={() => setShow((s) => ({ ...s, [showKey]: !s[showKey] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white" aria-label={show[showKey] ? `Hide ${label}` : `Show ${label}`}>{show[showKey] ? <EyeOff size={16} /> : <Eye size={16} />}</button>
      </div>
      {errors[key] && <p className="mt-1 text-xs font-semibold text-red-300">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Admin Profile</h1><p className="mt-1 text-sm text-slate-400">Manage the administrator account details and password.</p></div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-navy-900/60 p-5">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-electric-500 to-electric-700 text-xl font-black text-white shadow-glow">{initials(admin?.name)}</span>
        <div>
          <p className="font-display text-lg font-bold text-white">{admin?.name}</p>
          <p className="flex items-center gap-1.5 text-xs text-slate-400"><Mail size={12} /> {admin?.email}</p>
          {admin?.createdAt && <p className="mt-0.5 text-[11px] text-slate-500">Administrator since {formatDate(admin.createdAt)}</p>}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><UserCog size={18} className="text-electric-300" /> Profile Details</h2>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <div><label className="field-label" htmlFor="ap-name">Full Name *</label><input id="ap-name" className="input" required minLength={2} maxLength={80} value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} /></div>
            <div><label className="field-label" htmlFor="ap-email">Email Address (admin login) *</label><input id="ap-email" type="email" className="input" required value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} /><p className="mt-1.5 text-[11px] text-slate-500">You will use this email the next time you sign in to the admin panel.</p></div>
            <div className="flex justify-end"><button type="submit" disabled={busy === 'profile'} className="btn-primary btn-sm disabled:opacity-60"><Save size={15} /> {busy === 'profile' ? 'Saving…' : 'Save Profile'}</button></div>
          </form>
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><KeyRound size={18} className="text-electric-300" /> Change Password</h2>
          <form onSubmit={savePassword} className="mt-4 space-y-4" noValidate>
            {pwInput('currentPassword', 'Current Password', 'current-password', 'current')}
            <div className="grid gap-4 sm:grid-cols-2">
              {pwInput('newPassword', 'New Password', 'new-password', 'next')}
              {pwInput('confirmPassword', 'Confirm New Password', 'new-password', 'next')}
            </div>
            <p className="flex items-start gap-1.5 text-[11px] text-slate-500"><ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-400" /> Use at least 8 characters with one letter and one number. Passwords are stored as a bcrypt hash, never in plain text.</p>
            <div className="flex justify-end"><button type="submit" disabled={busy === 'password'} className="btn-primary btn-sm disabled:opacity-60"><KeyRound size={14} /> {busy === 'password' ? 'Changing…' : 'Change Password'}</button></div>
          </form>
        </section>
      </div>
    </div>
  );
}
