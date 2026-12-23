import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MailOpen, Reply, Trash2, RefreshCw, Search, MessageSquare, Phone, CheckCircle2 } from 'lucide-react';
import { adminApi, apiError } from '../services/api.js';
import { formatDateTime, initials } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';

const statusStyle = { new: 'badge-orange', read: 'badge-blue', replied: 'badge-green' };

export default function ContactsAdmin() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', search: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/contact', { params: { ...filters, page, limit: 10 } }); setItems(res.data.items || []); setPagination(res.data.pagination); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, [filters, page]);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (item, status) => {
    try {
      const res = await adminApi.patch(`/contact/${item._id}/status`, { status });
      const updated = res.data.message || { ...item, status };
      setItems((prev) => prev.map((m) => (m._id === item._id ? { ...m, status } : m)));
      setOpen((cur) => (cur && cur._id === item._id ? { ...cur, status } : cur));
      toast.success(`Marked as ${status}.`);
    } catch (e) { toast.error(apiError(e)); }
  };

  const openMessage = (item) => { setOpen(item); if (item.status === 'new') setStatus(item, 'read'); };

  const doDelete = async () => {
    if (!deleteTarget || busy) return;
    setBusy(true);
    try { await adminApi.delete(`/contact/${deleteTarget._id}`); toast.success('Message deleted.'); setDeleteTarget(null); if (open?._id === deleteTarget._id) setOpen(null); load(); }
    catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  const replyHref = (m) => `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}&body=${encodeURIComponent(`Hello ${m.name},\n\n`)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Contact Messages</h1><p className="mt-1 text-sm text-slate-400">Enquiries submitted from the public Contact page. Reply by email, track status and keep the inbox tidy.</p></div>
        <button type="button" onClick={load} className="btn-outline btn-sm shrink-0"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setFilters((f) => ({ ...f, search: search.trim() })); }} className="grid gap-2 sm:grid-cols-4">
        <div className="relative sm:col-span-2"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Search name, email or subject…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="select" value={filters.status} onChange={(e) => { setPage(1); setFilters((f) => ({ ...f, status: e.target.value })); }} aria-label="Filter by status"><option value="">All messages</option><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option></select>
        <button type="submit" className="btn-primary btn-sm">Search</button>
      </form>

      {loading ? <PageLoader label="Loading messages…" /> : items.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No messages found" text="When someone submits the Contact form on the website, their enquiry appears here." />
      ) : (
        <div className="space-y-3">
          {items.map((m) => (
            <button key={m._id} type="button" onClick={() => openMessage(m)} className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition hover:border-electric-400/40 ${m.status === 'new' ? 'border-orange-400/30 bg-orange-500/[0.04]' : 'border-white/10 bg-navy-900/60'}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-electric-500/15 text-sm font-bold text-electric-300">{initials(m.name)}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-white">{m.name}</span><span className={`${statusStyle[m.status] || 'badge-slate'} capitalize`}>{m.status}</span><span className="text-[11px] text-slate-500">{formatDateTime(m.createdAt)}</span></span>
                <span className="mt-1 block truncate text-sm font-semibold text-slate-200">{m.subject}</span>
                <span className="mt-0.5 block truncate text-xs text-slate-400">{m.message}</span>
              </span>
              <span className="hidden shrink-0 sm:block">{m.status === 'new' ? <Mail size={18} className="text-orange-300" /> : <MailOpen size={18} className="text-slate-500" />}</span>
            </button>
          ))}
          <div className="rounded-2xl border border-white/10 bg-navy-900/60"><Pagination pagination={pagination} onPage={setPage} /></div>
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title="Contact Message" wide>
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="font-display text-lg font-bold text-white">{open.subject}</h3><p className="text-xs text-slate-400">From <span className="font-semibold text-slate-200">{open.name}</span> · {formatDateTime(open.createdAt)}</p></div>
              <span className={`${statusStyle[open.status] || 'badge-slate'} capitalize`}>{open.status}</span>
            </div>
            <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs sm:grid-cols-2">
              <a href={`mailto:${open.email}`} className="flex items-center gap-2 font-semibold text-electric-300 hover:text-electric-400"><Mail size={14} /> {open.email}</a>
              {open.phone ? <a href={`tel:${open.phone}`} className="flex items-center gap-2 font-semibold text-electric-300 hover:text-electric-400"><Phone size={14} /> {open.phone}</a> : <span className="text-slate-500">No phone number provided</span>}
            </div>
            <div><p className="field-label">Message</p><p className="whitespace-pre-wrap rounded-xl border border-white/10 bg-navy-950/60 p-4 text-sm leading-relaxed text-slate-200">{open.message}</p></div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
              {open.status !== 'read' && open.status !== 'new' && <button type="button" onClick={() => setStatus(open, 'read')} className="btn-outline btn-sm"><MailOpen size={14} /> Mark as Read</button>}
              {open.status === 'new' && <button type="button" onClick={() => setStatus(open, 'read')} className="btn-outline btn-sm"><MailOpen size={14} /> Mark as Read</button>}
              {open.status !== 'replied' && <button type="button" onClick={() => setStatus(open, 'replied')} className="btn-primary btn-sm"><CheckCircle2 size={14} /> Mark as Replied</button>}
              <a href={replyHref(open)} className="btn-outline btn-sm"><Reply size={14} /> Reply by Email</a>
              <button type="button" onClick={() => setDeleteTarget(open)} className="btn-sm inline-flex items-center gap-1.5 rounded-xl border border-red-400/25 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/10"><Trash2 size={14} /> Delete</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => !busy && setDeleteTarget(null)} title="Delete Message?">
        {deleteTarget && <p className="text-sm leading-relaxed text-slate-300">Permanently delete the enquiry from <strong className="text-white">{deleteTarget.name}</strong> (“{deleteTarget.subject}”)? This cannot be undone.</p>}
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTarget(null)} disabled={busy} className="btn-outline btn-sm">Keep Message</button><button type="button" onClick={doDelete} disabled={busy} className="btn-sm rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">{busy ? 'Deleting…' : 'Yes, Delete'}</button></div>
      </Modal>
    </div>
  );
}
