import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen, CheckCircle2, Clock, Clock3, XCircle, ArrowRight, Wallet, IndianRupee } from 'lucide-react';
import { api, apiError, mediaUrl } from '../services/api.js';
import { formatINR, formatDateTime, registrationBadge, paymentBadge, statusLabel } from '../utils/helpers.js';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function MyCourses() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/registrations/my').then(({ data }) => setRegistrations(data.registrations || [])).catch((e) => toast.error(apiError(e))).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your courses…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">My Courses</h1>
          <p className="mt-1 text-sm text-slate-400">All your course registrations, enrolment status, and payment progress.</p>
        </div>
        <Link to="/courses" className="btn-accent btn-sm shrink-0">Browse More Courses</Link>
      </div>

      {registrations.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-900/50">
          <EmptyState icon={BookOpen} title="You haven't registered for any course yet" text="Choose a program, register, and pay via UPI QR to confirm your seat." action={<Link to="/courses" className="btn-accent">Explore Courses</Link>} />
        </div>
      ) : (
        <div className="space-y-5">
          {registrations.map((r) => {
            const payment = r.latestPayment;
            const confirmed = r.status === 'confirmed';
            const pending = payment?.status === 'pending';
            const rejected = payment?.status === 'rejected';
            const cancelled = r.status === 'cancelled';
            const canPay = !confirmed && !pending && !cancelled;
            return (
              <article key={r._id} className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
                <div className="flex flex-col gap-5 p-5 sm:flex-row">
                  <img src={mediaUrl(r.course?.image) || '/images/course-repair.jpg'} alt={r.course?.title} onError={(e) => { e.currentTarget.src = '/images/course-repair.jpg'; }} className="h-36 w-full shrink-0 rounded-xl object-cover sm:h-32 sm:w-48" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span>
                      {payment && <span className={paymentBadge[payment.status] || 'badge-slate'}>Payment: {statusLabel(payment.status)}</span>}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-white">{r.course?.title}</h2>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-400">
                      <span className="inline-flex items-center gap-1.5"><Clock size={13} className="text-electric-400" />{r.course?.duration}</span>
                      <span className="inline-flex items-center gap-1.5"><IndianRupee size={13} className="text-electric-400" />Fee {formatINR(r.course?.fees)}</span>
                      <span>Level: {r.course?.level || 'Beginner'}</span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Registered on {formatDateTime(r.createdAt)}</p>

                    {confirmed && (
                      <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-200"><CheckCircle2 size={15} className="mt-0.5 shrink-0" /> Your seat is confirmed. Upcoming classes for this course appear in <Link to="/student/classes" className="underline">My Classes</Link>.</p>
                    )}
                    {pending && (
                      <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-200"><Clock3 size={15} className="mt-0.5 shrink-0" /> Payment ({payment.transactionId}) submitted on {formatDateTime(payment.createdAt)} is awaiting administrator verification.</p>
                    )}
                    {rejected && !confirmed && (
                      <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-200"><XCircle size={15} className="mt-0.5 shrink-0" /> Payment rejected: {payment.rejectionReason || r.rejectionReason || 'Please contact the academy.'} You can submit a new payment below.</p>
                    )}
                    {cancelled && (
                      <p className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300">This registration was cancelled by the academy. Please contact us for assistance.</p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-3">
                      {canPay && (
                        <Link to={`/student/payment/${r._id}`} className="btn-accent btn-sm"><Wallet size={14} /> {rejected ? 'Submit New Payment' : payment ? 'Pay Now' : `Pay ${formatINR(r.course?.fees)}`} <ArrowRight size={13} /></Link>
                      )}
                      {pending && (
                        <Link to={`/student/payment/${r._id}`} className="btn-outline btn-sm">View Payment Status <ArrowRight size={13} /></Link>
                      )}
                      {confirmed && <Link to={`/courses/${r.course?._id}`} className="btn-outline btn-sm">View Course Details</Link>}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
