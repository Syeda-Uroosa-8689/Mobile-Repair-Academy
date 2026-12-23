import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn, Mail, Lock } from 'lucide-react';
import AuthShell from './AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiError } from '../services/api.js';

export default function Login() {
  const { student, loginStudent } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.from || '/student';

  useEffect(() => { if (student) navigate('/student', { replace: true }); }, [student, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const data = await loginStudent(form.email.trim(), form.password);
      toast.success(data.message || 'Signed in successfully');
      navigate(next, { replace: true });
    } catch (error) {
      toast.error(apiError(error));
    } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Student Login" subtitle="Access your courses, payment status, and live classes.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="field-label" htmlFor="email">Email Address</label>
          <div className="relative">
            <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="email" type="email" required autoComplete="email" className="input pl-10" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="password">Password</label>
          <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className="input pl-10 pr-10" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white" aria-label="Toggle password visibility">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full"><LogIn size={16} />{busy ? 'Signing in…' : 'Sign In to Dashboard'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-400">New to the academy? <Link to="/register" className="link">Create your account</Link></p>
      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center text-xs text-slate-400">Academy staff? <Link to="/admin/login" className="link">Open the admin portal</Link></div>
    </AuthShell>
  );
}
