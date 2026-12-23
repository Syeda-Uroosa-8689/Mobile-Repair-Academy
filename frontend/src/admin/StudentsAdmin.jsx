import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Users, Eye, UserCheck, UserX, Phone, Mail, CalendarDays } from 'lucide-react';
import { adminApi, apiError } from '../services/api.js';
import { formatDate, formatINR, registrationBadge, paymentBadge, statusLabel } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';

export default function StudentsAdmin() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [detailBusy, setDetailBusy] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/students', { params: { search: query, status, page, limit: 10 } });
      setItems(res.data.items || []); setPagination(res.data.pagination);
    } catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, [query, status, page]);
  useEffect(() => { load(); }, [load]);

  const openDetail = async (id) => {
    setDetailBusy(true);
    try { const res = await adminApi.get(`/students/${id}`); setDetail(res.data); setDetailBusy(false); return res.data; }
    catch (e) { toast.error(apiError(e)); setDetailBusy(false); return null; }
  };

  const toggleActive = async (student) => {
    setToggling(student._id);
    try {
      const next = !student.isActive;
      await adminApi.patch(`/students/${student._id}/status`, { isActive: next });
      toast.success(next ? `${student.name} can now sign in.` : `${student.name} has been deactivated.`);
      setConfirm(null);
      setItems((list) => list.map((s) => (s._id === student._id ? { ...s, isActive: next } : s)));
      if (detail?.student?._id === student._id) setDetail((d) => ({ ...d, student: { ...d.student, isActive: next } }));
    } catch (e) { toast.error(apiError(e)); }
    finally { setToggling(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Students Management</h1><p className="mt-1 text-sm text-slate-400">View, search and activate or deactivate student accounts.</p></div>
        <button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Search by name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="select sm:w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by account status"><option value="">All accounts</option><option value="active">Active only</option><option value="inactive">Deactivated only</option></select>
        <button type="submit" className="btn-primary btn-sm">Search</button>
      </form>

      {loading ? <PageLoader label="Loading students…" /> : items.length === 0 ? (
        <EmptyState icon={Users} title="No students found" text={query || status ? 'No student matches these filters.' : 'Students appear here after they register.'} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-[11px] uppercase tracking-wider text-slate-400">
                <tr><th className="px-5 py-3.5">Student</th><th className="px-4 py-3.5">Contact</th><th className="px-4 py-3.5">Courses</th><th className="px-4 py-3.5">Paid</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5">Joined</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((s) => (
                  <tr key={s._id} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-electric-500/15 text-xs font-black text-electric-300">{s.name?.slice(0, 2).toUpperCase()}</span><div><p className="font-bold text-white">{s.name}</p><p className="text-[11px] text-slate-500">Joined {formatDate(s.createdAt)}</p></div></div></td>
                    <td className="px-4 py-4"><p className="text-xs text-slate-300">{s.email}</p><p className="text-xs text-slate-500">{s.phone || '—'}</p></td>
                    <td className="px-4 py-4"><p className="text-sm font-bold text-white">{s.registrations || 0} <span className="font-normal text-slate-500">total</span></p><p className="text-[11px] text-emerald-300">{s.confirmedCourses || 0} confirmed</p></td>
                    <td className="px-4 py-4 text-sm font-semibold text-electric-300">{formatINR(s.totalPaid || 0)}</td>
                    <td className="px-4 py-4"><span className={s.isActive ? 'badge-green' : 'badge-red'}>{s.isActive ? 'Active' : 'Deactivated'}</span></td>
                    <td className="px-4 py-4 text-xs text-slate-400">{formatDate(s.createdAt)}</td>
                    <td className="px-5 py-4"><div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => openDetail(s._id)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 hover:border-electric-400/50 hover:text-electric-300" title="View details" aria-label={`View ${s.name}`}><Eye size={15} /></button>
                      <button type="button" onClick={() => setConfirm({ student: s, activate: !s.isActive })} className={`grid h-8 w-8 place-items-center rounded-lg border ${s.isActive ? 'border-white/10 text-slate-300 hover:border-red-400/50 hover:text-red-300' : 'border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/10'}`} title={s.isActive ? 'Deactivate account' : 'Activate account'} aria-label={`${s.isActive ? 'Deactivate' : 'Activate'} ${s.name}`}>{s.isActive ? <UserX size={15} /> : <UserCheck size={15} />}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPage={setPage} />
        </div>
      )}

      <Modal open={detailBusy || !!detail} onClose={() => !detailBusy && setDetail(null)} title="Student Details" wide>
        {detailBusy || !detail ? <PageLoader label="Loading student…" /> : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div><p className="font-display text-xl font-bold text-white">{detail.student.name}</p><p className="mt-1 flex items-center gap-3 text-xs text-slate-400"><span className="inline-flex items-center gap-1"><Mail size={12} /> {detail.student.email}</span><span className="inline-flex items-center gap-1"><Phone size={12} /> {detail.student.phone || '—'}</span></p></div>
              <div className="flex items-center gap-2"><span className={detail.student.isActive ? 'badge-green' : 'badge-red'}>{detail.student.isActive ? 'Active' : 'Deactivated'}</span><span className="badge-slate"><CalendarDays size={11} /> Joined {formatDate(detail.student.createdAt)}</span></div>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-bold text-slate-200">Registrations ({detail.registrations.length})</h4>
              {detail.registrations.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-slate-500">No course registrations.</p> : (
                <div className="space-y-2">{detail.registrations.map((r) => (
                  <div key={r._id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
                    <div><p className="text-sm font-semibold text-white">{r.course?.title || 'Course removed'}</p><p className="text-[11px] text-slate-500">{r.registrationNumber || r._id.slice(-6).toUpperCase()} · {formatDate(r.createdAt)} · {formatINR(r.course?.fees ?? 0)}</p></div>
                    <div className="flex shrink-0 gap-1.5"><span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span><span className={paymentBadge[r.paymentStatus] || 'badge-slate'}>{r.paymentStatus === 'submitted' ? 'Pending' : statusLabel(r.paymentStatus)}</span></div>
                  </div>
                ))}</div>
              )}
            </div>
            <div>
              <h4 className="mb-2 text-sm font-bold text-slate-200">Payments ({detail.payments.length})</h4>
              {detail.payments.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 p-4 text-xs text-slate-500">No payments submitted.</p> : (
                <div className="space-y-2">{detail.payments.map((p) => (
                  <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
                    <div><p className="text-sm font-semibold text-white">UTR {p.transactionId} · {formatINR(p.amount)}</p><p className="text-[11px] text-slate-500">{p.course?.title} · Submitted {formatDate(p.createdAt)}</p></div>
                    <span className={paymentBadge[p.status] || 'badge-slate'}>{statusLabel(p.status)}</span>
                  </div>
                ))}</div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!confirm} onClose={() => !toggling && setConfirm(null)} title={confirm?.activate ? 'Activate Student Account?' : 'Deactivate Student Account?'}>
        <p className="text-sm leading-relaxed text-slate-300">{confirm?.activate ? <>Reactivating <strong className="text-white">{confirm?.student?.name}</strong> lets them sign in and access their dashboard again.</> : <>Deactivating <strong className="text-white">{confirm?.student?.name}</strong> blocks new sign-ins. Their registrations, payments and history stay intact.</>}</p>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setConfirm(null)} disabled={!!toggling} className="btn-outline btn-sm">Cancel</button><button type="button" onClick={() => toggleActive(confirm.student)} disabled={!!toggling} className={confirm?.activate ? 'btn-primary btn-sm disabled:opacity-60' : 'btn-sm inline-flex items-center rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60'}>{toggling ? 'Updating…' : confirm?.activate ? 'Activate Account' : 'Deactivate Account'}</button></div>
      </Modal>
    </div>
  );
}
