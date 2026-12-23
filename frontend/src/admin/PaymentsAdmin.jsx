import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, RefreshCw, CreditCard, Eye, CheckCircle2, XCircle, ExternalLink, ShieldAlert, ImageOff } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { formatDate, formatDateTime, formatINR, paymentBadge, statusLabel } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';

export default function PaymentsAdmin() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: params.get('status') || '', course: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);
  const [decision, setDecision] = useState(null); // { payment, status }
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/payments', { params: { ...filters, page, limit: 10 } }); setItems(res.data.items || []); setPagination(res.data.pagination); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, [filters, page]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { adminApi.get('/courses', { params: { all: true, limit: 100 } }).then((r) => setCourses(r.data.courses || [])).catch(() => {}); }, []);

  const setFilter = (key) => (value) => {
    setPage(1); setFilters((f) => ({ ...f, [key]: value }));
    if (key === 'status') { const next = new URLSearchParams(params); if (value) next.set('status', value); else next.delete('status'); setParams(next, { replace: true }); }
  };

  const openDetail = async (id) => {
    setDetailBusy(true);
    try { const res = await adminApi.get(`/payments/${id}`); setDetail(res.data); }
    catch (e) { toast.error(apiError(e)); }
    finally { setDetailBusy(false); }
  };

  const applyDecision = async () => {
    if (!decision || busy) return;
    const { payment, status } = decision;
    const trimmed = reason.trim();
    if (status === 'rejected' && trimmed.length < 3) { toast.error('Please give a short reason for rejecting this payment.'); return; }
    setBusy(true);
    try {
      if (status === 'approved') await adminApi.patch(`/payments/${payment._id}/approve`);
      else await adminApi.patch(`/payments/${payment._id}/reject`, { reason: trimmed });
      toast.success(status === 'approved' ? 'Payment approved. Registration confirmed and student enrolled.' : 'Payment rejected. The student has been notified.');
      setDecision(null); setReason('');
      await load();
      if (detail?.payment?._id === payment._id) openDetail(payment._id); else setDetail(null);
    } catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  const p = detail?.payment;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Payment Management</h1><p className="mt-1 text-sm text-slate-400">Verify UTR numbers and screenshots before approving. Approving confirms the registration and enrols the student.</p></div>
        <button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setFilters((f) => ({ ...f, search: search.trim() })); }} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[1fr_180px_220px_auto]">
        <div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Search transaction ID / UTR, name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="select" value={filters.status} onChange={(e) => setFilter('status')(e.target.value)} aria-label="Payment status"><option value="">All statuses</option><option value="pending">Pending verification</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        <select className="select" value={filters.course} onChange={(e) => setFilter('course')(e.target.value)} aria-label="Course"><option value="">All courses</option>{courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}</select>
        <button type="submit" className="btn-primary btn-sm">Search</button>
      </form>

      {loading ? <PageLoader label="Loading payments…" /> : items.length === 0 ? (
        <EmptyState icon={CreditCard} title="No payments found" text={filters.status === 'pending' ? 'There are no payments waiting for verification.' : 'Payments appear here as soon as students submit their UTR and screenshot.'} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-400">
                <tr><th className="px-5 py-3.5">Transaction / UTR</th><th className="px-4 py-3.5">Student</th><th className="px-4 py-3.5">Course</th><th className="px-4 py-3.5">Amount</th><th className="px-4 py-3.5">Payment Date</th><th className="px-4 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((pay) => (
                  <tr key={pay._id} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-4"><p className="font-mono text-xs font-bold text-white">{pay.transactionId}</p><p className="text-[10px] text-slate-500">Submitted {formatDateTime(pay.createdAt)}</p></td>
                    <td className="px-4 py-4"><p className="text-xs font-bold text-white">{pay.student?.name || pay.registration?.fullName || 'Student'}</p><p className="text-[11px] text-slate-500">{pay.student?.email}</p></td>
                    <td className="px-4 py-4 text-xs text-slate-300">{pay.course?.title || '—'}</td>
                    <td className="px-4 py-4 text-sm font-bold text-electric-300">{formatINR(pay.amount)}</td>
                    <td className="px-4 py-4 text-xs text-slate-400">{formatDate(pay.paymentDate)}</td>
                    <td className="px-4 py-4"><span className={paymentBadge[pay.status] || 'badge-slate'}>{statusLabel(pay.status)}</span></td>
                    <td className="px-5 py-4 text-right"><button type="button" onClick={() => openDetail(pay._id)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 transition hover:border-electric-400/50 hover:text-electric-300"><Eye size={13} /> {pay.status === 'pending' ? 'Verify' : 'View'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPage={setPage} />
        </div>
      )}

      <Modal open={detailBusy || !!detail} onClose={() => !detailBusy && setDetail(null)} title="Verify Payment" wide>
        {detailBusy || !p ? <PageLoader label="Loading payment…" /> : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div><p className="font-mono text-base font-bold text-white">{p.transactionId}</p><p className="mt-1 text-xs text-slate-400">{p.student?.name || p.registration?.fullName} · {p.student?.email}</p><p className="mt-1 text-xs text-slate-400">{p.course?.title}</p></div>
              <div className="text-right"><p className="font-display text-2xl font-bold text-electric-300">{formatINR(p.amount)}</p><span className={`${paymentBadge[p.status] || 'badge-slate'} mt-1 inline-flex`}>{statusLabel(p.status)}</span></div>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 p-3"><p className="text-[10px] uppercase tracking-wider text-slate-500">Course Fee</p><p className="mt-1 font-semibold text-white">{p.course?.fees != null ? formatINR(p.course.fees) : '—'}</p></div>
              <div className="rounded-xl border border-white/10 p-3"><p className="text-[10px] uppercase tracking-wider text-slate-500">Student Payment Date</p><p className="mt-1 font-semibold text-white">{formatDate(p.paymentDate)}</p></div>
              <div className="rounded-xl border border-white/10 p-3"><p className="text-[10px] uppercase tracking-wider text-slate-500">Registration</p><p className="mt-1 font-semibold text-white">{p.registration?.status ? statusLabel(p.registration.status) : '—'} · {p.registration?.paymentStatus === 'submitted' ? 'Pending' : statusLabel(p.registration?.paymentStatus || '')}</p></div>
            </div>
            <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.07] p-3 text-xs leading-relaxed text-amber-100/90">
              <ShieldAlert size={14} className="mr-1.5 inline text-amber-300" /> Before approving, open the screenshot and confirm the UTR, amount and date against your academy UPI/bank statement. Approval immediately confirms the registration and enrols the student. Never approve on the screenshot alone if details do not match.
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-bold text-slate-200">Payment Screenshot</h4>{p.screenshot && <a href={mediaUrl(p.screenshot)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-electric-300 hover:text-electric-400"><ExternalLink size={12} /> Open full size</a>}</div>
              {p.screenshot ? <a href={mediaUrl(p.screenshot)} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-white/10 bg-navy-950"><img src={mediaUrl(p.screenshot)} alt={`Payment screenshot for ${p.transactionId}`} className="mx-auto max-h-[420px] w-auto max-w-full object-contain" /></a> : <div className="grid h-40 place-items-center rounded-xl border border-dashed border-white/10 text-xs text-slate-500"><ImageOff size={20} /></div>}
            </div>
            {p.status === 'pending' ? (
              <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
                <button type="button" onClick={() => { setReason(''); setDecision({ payment: p, status: 'rejected' }); }} className="btn-sm inline-flex items-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600"><XCircle size={15} /> Reject Payment</button>
                <button type="button" onClick={() => setDecision({ payment: p, status: 'approved' })} className="btn-sm inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"><CheckCircle2 size={15} /> Approve Payment</button>
              </div>
            ) : (
              <div className="border-t border-white/10 pt-4 text-xs text-slate-400">
                {p.status === 'approved' ? <>Approved{ p.verifiedAt ? ` on ${formatDateTime(p.verifiedAt)}` : '' }. This registration is confirmed.</> : <>Rejected{ p.verifiedAt ? ` on ${formatDateTime(p.verifiedAt)}` : '' }.{p.rejectionReason ? ` Reason: ${p.rejectionReason}` : ''}</>}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={!!decision} onClose={() => !busy && setDecision(null)} title={decision?.status === 'approved' ? 'Approve This Payment?' : 'Reject This Payment?'}>
        {decision?.status === 'approved' ? (
          <p className="text-sm leading-relaxed text-slate-300">Approving <strong className="text-white">{formatINR(decision?.payment?.amount)}</strong> (UTR <strong className="font-mono text-white">{decision?.payment?.transactionId}</strong>) will mark the payment approved, confirm the registration, and enrol the student in <strong className="text-white">{decision?.payment?.course?.title}</strong>. The student is notified immediately. This should only be done after checking your bank statement.</p>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-slate-300">Rejecting will notify <strong className="text-white">{decision?.payment?.student?.name || 'the student'}</strong> and keep the registration pending so they can submit a correct payment. The transaction ID remains reserved and cannot be reused.</p>
            <div className="mt-4"><label className="field-label" htmlFor="payreason">Reason for rejection *</label><textarea id="payreason" className="input min-h-[84px]" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. UTR not found in bank statement, amount mismatch, or screenshot unreadable." /></div>
          </>
        )}
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDecision(null)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="button" onClick={applyDecision} disabled={busy} className={`btn-sm rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${decision?.status === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'}`}>{busy ? 'Updating…' : decision?.status === 'approved' ? 'Yes, Approve Payment' : 'Yes, Reject Payment'}</button></div>
      </Modal>
    </div>
  );
}
