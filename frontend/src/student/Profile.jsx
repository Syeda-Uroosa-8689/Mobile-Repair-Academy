import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, Save, ShieldCheck, UserRound, Mail } from 'lucide-react';
import { api, apiError } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime, initials } from '../utils/helpers.js';

export default function Profile() {
  const { student, setStudent } = useAuth();
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => { if (student) setProfile({ name: student.name || '', phone: student.phone || '' }); }, [student]);

  const saveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    try {
      const { data } = await api.put('/students/profile', { name: profile.name.trim(), phone: profile.phone.trim() });
      if (data.user) setStudent(data.user);
      toast.success(data.message || 'Profile updated successfully.');
    } catch (error) { toast.error(apiError(error)); }
    finally { setSavingProfile(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (savingPwd) return;
    if (pwd.newPassword !== pwd.confirmPassword) return toast.error('New passwords do not match.');
    setSavingPwd(true);
    try {
      const { data } = await api.put('/students/password', pwd);
      toast.success(data.message || 'Password changed successfully.');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) { toast.error(apiError(error)); }
    finally { setSavingPwd(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Profile Management</h1>
        <p className="mt-1 text-sm text-slate-400">Keep your contact details up to date and secure your account password.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-2xl border border-white/10 bg-gradient-to-b from-electric-600/15 to-navy-900/70 p-6 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-electric-500/20 font-display text-2xl font-bold text-electric-300">{initials(student?.name)}</span>
          <h2 className="mt-4 text-lg font-bold text-white">{student?.name}</h2>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400"><Mail size={13} />{student?.email}</p>
          <div className="mt-5 space-y-2 rounded-xl bg-navy-950/60 p-4 text-left text-xs">
            <p className="flex justify-between gap-3"><span className="text-slate-500">Account Status</span><span className={student?.isActive === false ? 'font-bold text-red-300' : 'font-bold text-emerald-300'}>{student?.isActive === false ? 'Deactivated' : 'Active'}</span></p>
            <p className="flex justify-between gap-3"><span className="text-slate-500">Member Since</span><span className="font-semibold text-slate-300">{formatDateTime(student?.createdAt)}</span></p>
            <p className="flex justify-between gap-3"><span className="text-slate-500">Role</span><span className="font-semibold text-slate-300">Student</span></p>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><UserRound size={18} className="text-electric-400" /> Personal Details</h2>
            <form onSubmit={saveProfile} className="mt-4 space-y-4">
              <div>
                <label className="field-label" htmlFor="pname">Full Name</label>
                <input id="pname" required minLength={2} maxLength={80} className="input" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="field-label" htmlFor="pemail">Email Address</label>
                <input id="pemail" className="input opacity-60" value={student?.email || ''} disabled readOnly />
                <p className="mt-1.5 text-[11px] text-slate-500">Email is used to sign in and cannot be changed here. Contact the academy if you need it updated.</p>
              </div>
              <div>
                <label className="field-label" htmlFor="pphone">Phone Number</label>
                <input id="pphone" required pattern="[0-9+\-\s()]{7,20}" className="input" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary disabled:opacity-60"><Save size={15} />{savingProfile ? 'Saving…' : 'Save Changes'}</button>
            </form>
          </section>

          <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold"><KeyRound size={18} className="text-orange-400" /> Change Password</h2>
            <form onSubmit={savePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="cur">Current Password</label>
                <input id="cur" type="password" required className="input" autoComplete="current-password" value={pwd.currentPassword} onChange={(e) => setPwd((p) => ({ ...p, currentPassword: e.target.value }))} />
              </div>
              <div>
                <label className="field-label" htmlFor="new">New Password</label>
                <input id="new" type="password" required minLength={8} maxLength={72} className="input" autoComplete="new-password" value={pwd.newPassword} onChange={(e) => setPwd((p) => ({ ...p, newPassword: e.target.value }))} />
              </div>
              <div>
                <label className="field-label" htmlFor="conf">Confirm New Password</label>
                <input id="conf" type="password" required minLength={8} maxLength={72} className="input" autoComplete="new-password" value={pwd.confirmPassword} onChange={(e) => setPwd((p) => ({ ...p, confirmPassword: e.target.value }))} />
              </div>
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500 sm:col-span-2"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-electric-400" /> Use at least 8 characters including a letter and a number. You stay signed in on this device after changing your password.</p>
              <div className="sm:col-span-2"><button type="submit" disabled={savingPwd} className="btn-accent disabled:opacity-60"><KeyRound size={15} />{savingPwd ? 'Updating…' : 'Update Password'}</button></div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
