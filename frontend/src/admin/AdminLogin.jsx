import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LockKeyhole, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiError } from '../services/api.js';
import Logo from '../components/Logo.jsx';

export default function AdminLogin() {
  const { admin, loginAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  if (admin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await loginAdmin(form.email.trim(), form.password);
      toast.success('Welcome back, Administrator.');
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (error) { toast.error(apiError(error)); }
    finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen bg-navy-950 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img src="/images/course-motherboard.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-950/85 to-electric-900/60" />
        <div className="relative"><Logo /></div>
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-3 py-1 text-xs font-bold text-electric-300"><ShieldCheck size={13} /> Restricted Area</span>
          <h2 className="mt-5 max-w-md font-display text-4xl font-bold leading-tight">Academy<br /><span className="text-electric-400">Administration</span> Console</h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">Manage students, courses, registrations, QR payment verification, and live class schedules from one secure dashboard.</p>
        </div>
        <p className="relative text-xs text-slate-500">Authorized academy staff only. All actions are tied to your admin account.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white"><ArrowLeft size={14} /> Back to website</Link>
          <div className="mt-5 rounded-3xl border border-white/10 bg-navy-900/70 p-7 shadow-card sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-electric-500/15 text-electric-300"><LockKeyhole size={22} /></span>
            <h1 className="mt-4 font-display text-2xl font-bold">Admin Sign In</h1>
            <p className="mt-1 text-sm text-slate-400">Use your administrator account to continue.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="field-label" htmlFor="aemail">Email Address</label>
                <input id="aemail" type="email" required autoComplete="username" className="input" placeholder="admin@example.com" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </div>
              <div>
                <label className="field-label" htmlFor="apass">Password</label>
                <div className="relative">
                  <input id="apass" type={show ? 'text' : 'password'} required autoComplete="current-password" className="input pr-11" placeholder="Enter your password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? 'Signing in…' : 'Sign In to Admin Panel'}</button>
            </form>
            <p className="mt-5 border-t border-white/10 pt-4 text-center text-xs text-slate-500">Not an administrator? <Link to="/login" className="font-bold text-electric-300 hover:text-electric-400">Student sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
