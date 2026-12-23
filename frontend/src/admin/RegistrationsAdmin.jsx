import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw, ClipboardList, Eye, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { formatDate, formatINR, registrationBadge, paymentBadge, statusLabel } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';

const payLabel = (s) => (s === 'submitted' ? 'Pending review' : statusLabel(s));

export default function RegistrationsAdmin() {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: '', paymentStatus: '', course: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);
  const [decision, setDecision] = useState(null); // { registration, status }
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/registrations', { params: { ...filters, page, limit: 10 } }); setItems(res.data.items || []); setPagination(res.data.pagination); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, [filters, page]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { adminApi.get('/courses', { params: { all: true, limit: 100 } }).then((r) => setCourses(r.data.courses || [])).catch(() => {}); }, []);

  const openDetail = async (id) => {
    setDetailBusy(true);
    try { const res = await adminApi.get(`/registrations/${id}`); setDetail(res.data); }
    catch (e) { toast.error(apiError(e)); }
    finally { setDetailBusy(false); }
  };

  const setFilter = (key) => (value) => { setPage(1); setFilters((f) => ({ ...f, [key]: value })); };

  const applyDecision = async () => {
    if (!decision || busy) return;
    const { registration, status } = decision;
    const trimmed = reason.trim();
    if (status === 'rejected' && trimmed.length < 3) { toast.error('Please give a short reason for rejecting.'); return; }
    setBusy(true);
    try {
      await adminApi.patch(`/registrations/${registration._id}/status`, { status, ...(trimmed ? { reason: trimmed } : {}) });
      toast.success(`Registration ${status}.`);
      setDecision(null); setReason('');
      setItems((list) => list.map((r) => (r._id === registration._id ? { ...r, status, rejectionReason: status === 'confirmed' ? undefined : trimmed } : r)));
      if (detail?.registration?._id === registration._id) openDetail(registration._id);
    } catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  const reg = detail?.registration;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Registration Management</h1><p className="mt-1 text-sm text-slate-400">Review course registrations and control enrolment status.</p></div>
        <button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setFilters((f) => ({ ...f, search: search.trim() })); }} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_170px_180px_220px_auto]">
        <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Name, email, phone or registration no.…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="select" value={filters.status} onChange={(e) => setFilter('status')(e.target.value)} aria-label="Registration status"><option value="">All registration status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select>
        <select className="select" value={filters.paymentStatus} onChange={(e) => setFilter('paymentStatus')(e.target.value)} aria-label="Payment status"><option value="">All payment status</option><option value="not_submitted">Not submitted</option><option value="submitted">Submitted (pending)</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        <select className="select" value={filters.course} onChange={(e) => setFilter('course')(e.target.value)} aria-label="Course"><option value="">All courses</option>{courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}</select>
        <button type="submit" className="btn-primary btn-sm">Search</button>
      </form>

      {loading ? <PageLoader label="Loading registrations…" /> : items.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No registrations found" text="Registrations appear here as soon as students apply for a course." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-400">
                <tr><th className="px-5 py-3.5">Registration</th><th className="px-4 py-3.5">Course</th><th className="px-4 py-3.5">Fees</th><th className="px-4 py-3.5">Registration</th><th className="px-4 py-3.5">Payment</th><th className="px-4 py-3.5">Date</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((r) => (
                  <tr key={r._id} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-4"><p className="font-bold text-white">{r.student?.name || r.fullName}</p><p className="text-[11px] text-slate-500">{r.student?.email || r.email} · #{r.registrationNumber || r._id.slice(-6).toUpperCase()}</p></td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-200">{r.course?.title || '—'}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-electric-300">{formatINR(r.course?.fees ?? 0)}</td>
                    <td className="px-4 py-4"><span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span></td>
                    <td className="px-4 py-4"><span className={paymentBadge[r.paymentStatus] || 'badge-slate'}>{payLabel(r.paymentStatus)}</span>{r.latestPayment && <p className="mt-1 text-[10px] text-slate-500">UTR {r.latestPayment.transactionId}</p>}</td>
                    <td className="px-4 py-4 text-xs text-slate-400">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-4 text-right"><button type="button" onClick={() => openDetail(r._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-electric-400/50 hover:text-electric-300"><Eye size={13} /> View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPage={setPage} />
        </div>
      )}

      <Modal open={detailBusy || !!detail} onClose={() => !detailBusy && setDetail(null)} title="Registration Details" wide>
        {detailBusy || !reg ? <PageLoader label="Loading registration…" /> : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div><p className="font-display text-lg font-bold text-white">{reg.course?.title}</p><p className="mt-1 text-xs text-slate-400">#{reg.registrationNumber || reg._id.slice(-6).toUpperCase()} · applied {formatDate(reg.createdAt)}</p>
                <p className="mt-2 text-sm font-semibold text-electric-300">{formatINR(reg.course?.fees ?? 0)} · {reg.course?.duration}</p></div>
              <div className="flex flex-col items-end gap-1.5"><span className={registrationBadge[reg.status] || 'badge-slate'}>{statusLabel(reg.status)}</span><span className={paymentBadge[reg.paymentStatus] || 'badge-slate'}>{payLabel(reg.paymentStatus)}</span></div>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 p-3"><dt className="text-[11px] uppercase tracking-wider text-slate-500">Student</dt><dd className="mt-1 font-semibold text-white">{reg.student?.name || reg.fullName}</dd><dd className="text-xs text-slate-400">{reg.student?.email || reg.email}</dd></div>
              <div className="rounded-xl border border-white/10 p-3"><dt className="text-[11px] uppercase tracking-wider text-slate-500">Phone</dt><dd className="mt-1 font-semibold text-white">{reg.student?.phone || reg.phone || '—'}</dd></div>
              {reg.rejectionReason && <div className="rounded-xl border border-red-400/20 bg-red-500/5 p-3 sm:col-span-2"><dt className="text-[11px] uppercase tracking-wider text-red-300">Reason on record</dt><dd className="mt-1 text-xs text-slate-300">{reg.rejectionReason}</dd></div>}
            </dl>
            <div>
              <h4 className="mb-2 text-sm font-bold text-slate-200">Payments for this registration ({detail.payments.length})</h4>
              {detail.payments.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-slate-500">The student has not submitted a payment yet.</p> : (
                <div className="space-y-2">{detail.payments.map((p) => (
                  <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
                    <div><p className="text-sm font-semibold text-white">UTR {p.transactionId} · {formatINR(p.amount)}</p><p className="text-[11px] text-slate-500">Paid {formatDate(p.paymentDate)} · submitted {formatDate(p.createdAt)}{p.rejectionReason ? ` · Rejected: ${p.rejectionReason}` : ''}</p></div>
                    <div className="flex items-center gap-2"><span className={paymentBadge[p.status] || 'badge-slate'}>{statusLabel(p.status)}</span>{p.screenshot && <a href={mediaUrl(p.screenshot)} target="_blank" rel="noreferrer" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 hover:border-electric-400/50 hover:text-electric-300" title="Open payment screenshot" aria-label="Open payment screenshot"><ExternalLink size={14} /></a>}</div>
                  </div>
                ))}</div>
              )}
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">Tip: approving a payment in Payment Management automatically confirms the registration and enrols the student. Use the buttons below for manual decisions.</p>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
              {reg.status !== 'confirmed' && reg.paymentStatus === 'approved' && <button type="button" onClick={() => { setReason(''); setDecision({ registration: reg, status: 'confirmed' }); }} className="btn-sm inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"><CheckCircle2 size={15} /> Confirm Registration</button>}
              {reg.status !== 'confirmed' && reg.paymentStatus !== 'approved' && <span className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200">Confirmation unlocks after the payment is approved in Payment Management.</span>}
              {reg.status !== 'rejected' && <button type="button" onClick={() => { setReason(''); setDecision({ registration: reg, status: 'rejected' }); }} className="btn-sm inline-flex items-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600"><XCircle size={15} /> Reject Registration</button>}
              {reg.status === 'confirmed' && <button type="button" onClick={() => { setReason(''); setDecision({ registration: reg, status: 'cancelled' }); }} className="btn-outline btn-sm">Cancel Enrolment</button>}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!decision} onClose={() => !busy && setDecision(null)} title={decision?.status === 'confirmed' ? 'Confirm Registration?' : decision?.status === 'cancelled' ? 'Cancel Enrolment?' : 'Reject Registration?'}>
        <p className="text-sm leading-relaxed text-slate-300">
          {decision?.status === 'confirmed' && <>Confirming enrols <strong className="text-white">{decision?.registration?.student?.name || decision?.registration?.fullName}</strong> in <strong className="text-white">{decision?.registration?.course?.title}</strong> and unlocks scheduled classes. Only do this when payment has been verified.</>}
          {decision?.status === 'cancelled' && <>Cancelling removes <strong className="text-white">{decision?.registration?.student?.name || decision?.registration?.fullName}</strong> from <strong className="text-white">{decision?.registration?.course?.title}</strong> and hides its classes. The record stays in history.</>}
          {decision?.status === 'rejected' && <>Rejecting notifies <strong className="text-white">{decision?.registration?.student?.name || decision?.registration?.fullName}</strong> that this registration was not accepted.</>}
        </p>
        <div className="mt-4">
          {decision?.status !== 'confirmed' && (<>
            <label className="field-label" htmlFor="regreason">{decision?.status === 'rejected' ? 'Reason for rejection *' : 'Reason for cancelling (optional)'}</label>
            <textarea id="regreason" className="input min-h-[84px]" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={decision?.status === 'rejected' ? 'e.g. Payment could not be verified against the submitted UTR.' : 'Optional note shown to the student…'} />
          </>)}
          {decision?.status === 'confirmed' && <p className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-xs leading-relaxed text-slate-300">The student will be notified that their registration is confirmed and will immediately see this course's scheduled classes.</p>}
        </div>
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDecision(null)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="button" onClick={applyDecision} disabled={busy} className={`btn-sm rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${decision?.status === 'confirmed' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'}`}>{busy ? 'Updating…' : decision?.status === 'confirmed' ? 'Yes, Confirm' : decision?.status === 'cancelled' ? 'Yes, Cancel Enrolment' : 'Yes, Reject'}</button></div>
      </Modal>
    </div>
  );
}
