import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, UserPlus, BadgeCheck, Clock, IndianRupee, ShieldCheck } from 'lucide-react';
import AuthShell from './AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api, apiError, mediaUrl } from '../services/api.js';
import { formatINR } from '../utils/helpers.js';

const empty = { name: '', email: '', phone: '', password: '', confirmPassword: '' };

export default function Register() {
  const { student, registerStudent } = useAuth();
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [form, setForm] = useState(empty);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/courses', { params: { limit: 100 } }).then(({ data }) => {
      const list = data.courses || [];
      setCourses(list);
      const fromQuery = params.get('course');
      const preferred = list.find((c) => c._id === fromQuery && c.available !== false)?._id || list.find((c) => c.available !== false)?._id || '';
      setCourseId((current) => current || preferred);
    }).catch((error) => toast.error(apiError(error)));
  }, [params]);

  useEffect(() => {
    if (student) setForm((f) => ({ ...f, name: student.name || '', email: student.email || '', phone: student.phone || '' }));
  }, [student]);

  const selected = useMemo(() => courses.find((c) => c._id === courseId), [courses, courseId]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!courseId) return toast.error('Please select a course first.');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.');
    setBusy(true);
    try {
      let registrationId;
      if (student) {
        const { data } = await api.post('/registrations', { course: courseId, fullName: form.name.trim(), phone: form.phone.trim() });
        registrationId = data.registration._id;
      } else {
        const data = await registerStudent({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password, confirmPassword: form.confirmPassword, course: courseId });
        registrationId = data.registration._id;
      }
      toast.success('Registration submitted. Complete your payment to confirm your seat.');
      navigate(`/student/payment/${registrationId}`, { replace: true });
    } catch (error) {
      toast.error(apiError(error));
    } finally { setBusy(false); }
  };

  return (
    <AuthShell wide title="Student Registration" subtitle="Pick your course, create your account, and submit your payment reference.">
      {student && <div className="mb-5 rounded-xl border border-electric-400/25 bg-electric-500/10 px-4 py-3 text-xs leading-relaxed text-electric-100">You are signed in as <strong>{student.email}</strong>. Submitting this form enrolls you in another course.</div>}
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="field-label" htmlFor="course">Step 1 · Select Your Course</label>
          <select id="course" required className="select" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            <option value="" disabled>Choose a course…</option>
            {courses.map((c) => <option key={c._id} value={c._id} disabled={c.available === false}>{c.title} — {formatINR(c.fees)} {c.available === false ? '(Unavailable)' : ''}</option>)}
          </select>
        </div>

        {selected && (
          <div className="flex gap-4 rounded-2xl border border-white/10 bg-navy-950/50 p-3">
            <img src={mediaUrl(selected.image) || '/images/course-repair.jpg'} alt={selected.title} onError={(e) => { e.currentTarget.src = '/images/course-repair.jpg'; }} className="h-20 w-24 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white">{selected.title}</p>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1"><Clock size={12} className="text-electric-400" />{selected.duration}</span>
                <span>{selected.level || 'Beginner'}</span>
                <span className="inline-flex items-center gap-0.5 font-bold text-orange-300"><IndianRupee size={11} />{Number(selected.fees).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}

        {!student && (
          <>
            <p className="field-label !mb-0">Step 2 · Your Details</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="name">Full Name</label>
                <input id="name" required minLength={2} className="input" placeholder="e.g. Rahul Sharma" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="field-label" htmlFor="email">Email</label>
                <input id="email" type="email" required className="input" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="field-label" htmlFor="phone">Phone Number</label>
                <input id="phone" type="tel" required className="input" placeholder="+91 98765 43210" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div>
                <label className="field-label" htmlFor="password">Password</label>
                <div className="relative">
                  <input id="password" type={show ? 'text' : 'password'} required minLength={8} className="input pr-10" placeholder="Min 8 chars, letter + number" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white" aria-label="Toggle password visibility">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="confirmPassword">Confirm Password</label>
                <input id="confirmPassword" type={show ? 'text' : 'password'} required className="input" placeholder="Re-enter password" autoComplete="new-password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
              </div>
            </div>
          </>
        )}

        {student && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="name">Full Name</label>
              <input id="name" required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="field-label" htmlFor="phone">Phone Number</label>
              <input id="phone" type="tel" required className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
        )}

        <button type="submit" disabled={busy || !courseId} className="btn-accent w-full !py-3.5 text-sm"><UserPlus size={17} />{busy ? 'Submitting registration…' : 'Continue to Payment Details'}</button>
        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-400"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-400" />Your seat is confirmed only after the academy verifies your UPI payment. No payment is collected automatically through this website.</p>
      </form>
      {!student && <p className="mt-5 text-center text-sm text-slate-400">Already registered? <Link to="/login" className="link">Sign in here</Link></p>}
    </AuthShell>
  );
}
