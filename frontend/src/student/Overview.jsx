import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, CalendarDays, IndianRupee, CheckCircle2, Clock3, Radio, ArrowRight, AlertCircle, Wallet } from 'lucide-react';
import { api, apiError, mediaUrl } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR, registrationBadge, statusLabel, paymentBadge } from '../utils/helpers.js';
import ClassCard from '../components/ClassCard.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Overview() {
  const { student } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/registrations/my'), api.get('/classes/student/my')])
      .then(([regRes, classRes]) => {
        if (!active) return;
        setRegistrations(regRes.data.registrations || []);
        setClasses(classRes.data.classes || []);
      })
      .catch((e) => toast.error(apiError(e)))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const confirmed = useMemo(() => registrations.filter((r) => r.status === 'confirmed'), [registrations]);
  const pendingPayments = useMemo(() => registrations.filter((r) => r.latestPayment?.status === 'pending'), [registrations]);
  const needsPayment = useMemo(() => registrations.filter((r) => r.status !== 'confirmed' && r.status !== 'cancelled' && (!r.latestPayment || r.latestPayment.status === 'rejected')), [registrations]);
  const upcoming = useMemo(() => classes.filter((c) => c.status === 'UPCOMING'), [classes]);
  const live = useMemo(() => classes.filter((c) => c.status === 'LIVE NOW'), [classes]);
  const nextClasses = useMemo(() => [...live, ...upcoming].slice(0, 2), [live, upcoming]);

  if (loading) return <PageLoader label="Loading your dashboard…" />;

  const tiles = [
    { icon: BookOpen, label: 'Confirmed Courses', value: confirmed.length, tone: 'text-electric-300 bg-electric-500/15' },
    { icon: Clock3, label: 'Payments Under Review', value: pendingPayments.length, tone: 'text-amber-300 bg-amber-500/15' },
    { icon: CalendarDays, label: 'Upcoming Classes', value: upcoming.length, tone: 'text-sky-300 bg-sky-500/15' },
    { icon: Radio, label: 'Live Now', value: live.length, tone: 'text-emerald-300 bg-emerald-500/15' }
  ];

  return (
    <div className="space-y-7">
      <div className="relative overflow-hidden rounded-3xl border border-electric-400/20 bg-gradient-to-r from-electric-600/25 via-navy-800 to-navy-900 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-electric-500/20 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric-300">Student Dashboard</p>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Welcome back, {student?.name?.split(' ')[0] || 'Student'}!</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">Track your courses, payments, and upcoming classes from one place.</p>
        </div>
      </div>

      {live.length > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/20 text-emerald-300"><Radio size={19} /></span>
            <div>
              <p className="text-sm font-bold text-white">{live.length} class{live.length > 1 ? 'es are' : ' is'} live right now</p>
              <p className="text-xs text-slate-300">Join before the session ends — links are only available while the class is live.</p>
            </div>
          </div>
          <Link to="/student/classes" className="btn-primary btn-sm shrink-0">Go to Live Classes <ArrowRight size={14} /></Link>
        </div>
      )}

      {(needsPayment.length > 0 || pendingPayments.length > 0) && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-300" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">Complete your enrolment payment</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300">Your seat is confirmed only after the academy verifies your QR/UPI payment. Payment submitted does not mean confirmed.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {registrations.filter((r) => r.status !== 'confirmed' && r.status !== 'cancelled').map((r) => (
                  <Link key={r._id} to={`/student/payment/${r._id}`} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-navy-900/70 px-3.5 py-2 text-xs font-bold text-white transition hover:border-electric-400/50">
                    {r.latestPayment?.status === 'pending' ? <Clock3 size={13} className="text-amber-300" /> : <Wallet size={13} className="text-electric-300" />}
                    {r.course?.title} · {r.latestPayment?.status === 'pending' ? 'Under review' : 'Pay now'}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
            <p className="mt-4 font-display text-3xl font-bold text-white">{value}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-white/10 bg-navy-900/50 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">My Courses</h2>
            <Link to="/student/courses" className="inline-flex items-center gap-1 text-xs font-bold text-electric-300 hover:text-electric-400">View all <ArrowRight size={12} /></Link>
          </div>
          {registrations.length === 0 ? (
            <EmptyState icon={BookOpen} title="No registrations yet" text="Browse our courses and register to begin your training." action={<Link to="/courses" className="btn-accent btn-sm">Explore Courses</Link>} />
          ) : (
            <div className="space-y-3">
              {registrations.slice(0, 3).map((r) => (
                <div key={r._id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <img src={mediaUrl(r.course?.image) || '/images/course-repair.jpg'} alt={r.course?.title} onError={(e) => { e.currentTarget.src = '/images/course-repair.jpg'; }} className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{r.course?.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                      <span>{r.course?.duration}</span><span>·</span><span className="inline-flex items-center gap-0.5 font-semibold text-slate-300"><IndianRupee size={11} />{Number(r.course?.fees || 0).toLocaleString('en-IN')}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span>
                    {r.status !== 'confirmed' && r.status !== 'cancelled' && (
                      <Link to={`/student/payment/${r._id}`} className="text-[11px] font-bold text-electric-300 hover:text-electric-400">
                        {r.latestPayment?.status === 'pending' ? 'Payment under review' : r.latestPayment?.status === 'rejected' ? 'Resubmit payment' : 'Complete payment'}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy-900/50 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Next Classes</h2>
            <Link to="/student/classes" className="inline-flex items-center gap-1 text-xs font-bold text-electric-300 hover:text-electric-400">All classes <ArrowRight size={12} /></Link>
          </div>
          {nextClasses.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No upcoming classes" text={confirmed.length ? 'Your instructor will schedule classes soon. You will get a notification.' : 'Classes appear here once your payment is approved and your seat is confirmed.'} />
          ) : (
            <div className="space-y-4">{nextClasses.map((cls) => <ClassCard key={cls._id} cls={cls} audience="student" compact />)}</div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-white/10 bg-navy-900/50 p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Registration & Payment Status</h2>
        {registrations.length === 0 ? (
          <p className="text-sm text-slate-400">No registrations to show.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead><tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-500"><th className="pb-3 pr-4 font-bold">Course</th><th className="pb-3 pr-4 font-bold">Registration</th><th className="pb-3 pr-4 font-bold">Payment</th><th className="pb-3 font-bold">Details</th></tr></thead>
              <tbody>
                {registrations.map((r) => (
                  <tr key={r._id} className="border-b border-white/5 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-white">{r.course?.title}</td>
                    <td className="py-3 pr-4"><span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span></td>
                    <td className="py-3 pr-4">{r.latestPayment ? <span className={paymentBadge[r.latestPayment.status] || 'badge-slate'}>{statusLabel(r.latestPayment.status)}</span> : <span className="badge-slate">Not Submitted</span>}</td>
                    <td className="py-3 text-xs text-slate-400">
                      {r.status === 'confirmed' ? <span className="inline-flex items-center gap-1 text-emerald-300"><CheckCircle2 size={13} /> Seat confirmed</span>
                        : r.latestPayment?.status === 'rejected' ? <span className="text-red-300">Rejected: {r.rejectionReason || r.latestPayment.rejectionReason}</span>
                        : r.latestPayment?.status === 'pending' ? 'Awaiting admin verification'
                        : <Link to={`/student/payment/${r._id}`} className="font-bold text-electric-300 hover:text-electric-400">Pay {formatINR(r.course?.fees)} →</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
