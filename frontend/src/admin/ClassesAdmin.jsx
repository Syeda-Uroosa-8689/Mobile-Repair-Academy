import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, RefreshCw, CalendarDays, Clock3, MapPin, Video, ExternalLink, CalendarClock, Ban, Search } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { formatDate, formatTime, classBadge, modeBadge, mapsUrl } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
const emptyForm = { title: '', course: '', description: '', date: today(), startTime: '10:00', endTime: '12:00', mode: 'ONLINE', meetingLink: '', location: '', instructor: '' };

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  return now;
}

export default function ClassesAdmin() {
  const [items, setItems] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ course: '', mode: '', status: '', dateFrom: '', dateTo: '', search: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formModal, setFormModal] = useState(null); // { cls? }
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [reschedule, setReschedule] = useState(null); // { cls, date, startTime, endTime, note }
  const [cancelTarget, setCancelTarget] = useState(null); // { cls, reason }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const tick = useCountdown();

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/classes/admin/all', { params: { ...filters, page, limit: 12, _t: Date.now() } }); setItems(res.data.items || []); setPagination(res.data.pagination); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, [filters, page]);
  useEffect(() => { load(); }, [load, tick]);
  useEffect(() => { adminApi.get('/courses', { params: { all: true, limit: 100 } }).then((r) => setCourses(r.data.courses || [])).catch(() => {}); }, []);

  const setFilter = (key) => (value) => { setPage(1); setFilters((f) => ({ ...f, [key]: value })); };

  const openCreate = () => { setForm({ ...emptyForm, date: today() }); setFile(null); setPreview(''); setFormModal({}); };
  const openEdit = (cls) => {
    setForm({ title: cls.title, course: cls.course?._id || cls.course || '', description: cls.description, date: cls.date, startTime: cls.startTime, endTime: cls.endTime, mode: cls.mode, meetingLink: cls.meetingLink || '', location: cls.location || '', instructor: cls.instructor });
    setFile(null); setPreview(cls.image ? mediaUrl(cls.image) : ''); setFormModal({ cls });
  };

  const pickFile = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!f.type.startsWith('image/')) { toast.error('Please choose an image file.'); e.target.value = ''; return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  };

  const saveClass = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (form.endTime <= form.startTime) { toast.error('End time must be later than the start time.'); return; }
    if (form.mode === 'ONLINE' && !/^https?:\/\/\S+$/i.test(form.meetingLink.trim())) { toast.error('Enter a valid meeting link starting with http:// or https://'); return; }
    if (form.mode === 'OFFLINE' && !form.location.trim()) { toast.error('Enter the academy location for this offline class.'); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      ['title', 'course', 'description', 'date', 'startTime', 'endTime', 'mode', 'instructor'].forEach((k) => fd.append(k, form[k].trim ? form[k].trim() : form[k]));
      if (form.mode === 'ONLINE') { fd.append('meetingLink', form.meetingLink.trim()); fd.append('location', ''); }
      else { fd.append('location', form.location.trim()); fd.append('meetingLink', ''); }
      if (file) fd.append('image', file);
      if (formModal.cls) { await adminApi.put(`/classes/${formModal.cls._id}`, fd); toast.success('Class updated.'); }
      else { await adminApi.post('/classes', fd); toast.success('Class scheduled. Enrolled students can now see it.'); }
      setFormModal(null); load();
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const saveReschedule = async (e) => {
    e.preventDefault();
    if (!reschedule || busy) return;
    if (reschedule.endTime <= reschedule.startTime) { toast.error('End time must be later than the start time.'); return; }
    setBusy(true);
    try {
      await adminApi.patch(`/classes/${reschedule.cls._id}/reschedule`, { date: reschedule.date, startTime: reschedule.startTime, endTime: reschedule.endTime, note: reschedule.note.trim() });
      toast.success('Class rescheduled. Enrolled students have been notified.');
      setReschedule(null); load();
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const saveCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget || busy) return;
    if (cancelTarget.reason.trim().length < 3) { toast.error('Please give a short cancellation reason.'); return; }
    setBusy(true);
    try {
      await adminApi.patch(`/classes/${cancelTarget.cls._id}/cancel`, { reason: cancelTarget.reason.trim() });
      toast.success('Class cancelled. Enrolled students have been notified.');
      setCancelTarget(null); load();
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (!deleteTarget || busy) return;
    setBusy(true);
    try { await adminApi.delete(`/classes/${deleteTarget._id}`); toast.success('Class deleted.'); setDeleteTarget(null); load(); }
    catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  const openReschedule = (cls) => setReschedule({ cls, date: cls.date, startTime: cls.startTime, endTime: cls.endTime, note: '' });
  const openCancel = (cls) => setCancelTarget({ cls, reason: '' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Class Management</h1><p className="mt-1 text-sm text-slate-400">Schedule online and offline classes, reschedule or cancel them. Times are India Standard Time (Asia/Kolkata). Completed classes stay in history.</p></div>
        <div className="flex shrink-0 gap-2"><button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button><button type="button" onClick={openCreate} className="btn-primary btn-sm"><Plus size={15} /> Add New Class</button></div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setFilter('search')(search.trim()); }} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
        <div className="relative xl:col-span-2"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Search title or instructor…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="select" value={filters.course} onChange={(e) => setFilter('course')(e.target.value)} aria-label="Filter by course"><option value="">All courses</option>{courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}</select>
        <select className="select" value={filters.mode} onChange={(e) => setFilter('mode')(e.target.value)} aria-label="Filter by mode"><option value="">Online & Offline</option><option value="ONLINE">Online</option><option value="OFFLINE">Offline</option></select>
        <select className="select" value={filters.status} onChange={(e) => setFilter('status')(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option value="UPCOMING">Upcoming</option><option value="LIVE NOW">Live now</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select>
        <button type="submit" className="btn-primary btn-sm">Search</button>
        <div className="flex items-center gap-2 sm:col-span-2 xl:col-span-6">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500" htmlFor="from">Date range</label>
          <input id="from" type="date" className="input w-auto" value={filters.dateFrom} onChange={(e) => setFilter('dateFrom')(e.target.value)} aria-label="From date" />
          <span className="text-slate-500">to</span>
          <input type="date" className="input w-auto" value={filters.dateTo} onChange={(e) => setFilter('dateTo')(e.target.value)} aria-label="To date" />
          {(filters.dateFrom || filters.dateTo || filters.status || filters.mode || filters.course || filters.search) && <button type="button" onClick={() => { setSearch(''); setPage(1); setFilters({ course: '', mode: '', status: '', dateFrom: '', dateTo: '', search: '' }); }} className="text-xs font-bold text-electric-300 hover:text-electric-400">Clear filters</button>}
        </div>
      </form>

      {loading ? <PageLoader label="Loading classes…" /> : items.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No classes found" text="Use “Add New Class” to schedule a session, or adjust the filters above." action={<button type="button" onClick={openCreate} className="btn-primary btn-sm"><Plus size={15} /> Add New Class</button>} />
      ) : (
        <div className="space-y-4">
          {items.map((cls) => {
            const editable = cls.status !== 'CANCELLED';
            return (
              <article key={cls._id} className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 gap-4">
                    {cls.image ? <img src={mediaUrl(cls.image)} alt="" className="hidden h-20 w-28 shrink-0 rounded-xl object-cover sm:block" /> : <span className={`hidden h-20 w-28 shrink-0 place-items-center rounded-xl sm:grid ${cls.mode === 'ONLINE' ? 'bg-electric-500/10 text-electric-300' : 'bg-amber-500/10 text-amber-300'}`}>{cls.mode === 'ONLINE' ? <Video size={26} /> : <MapPin size={26} />}</span>}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5"><span className={classBadge[cls.status] || 'badge-slate'}>{cls.status === 'LIVE NOW' && <span className="mr-0.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />}{cls.status}</span><span className={modeBadge[cls.mode] || 'badge-slate'}>{cls.mode}</span>{cls.rescheduleNote && <span className="badge-amber"><CalendarClock size={11} /> Rescheduled</span>}</div>
                      <h3 className="mt-2 text-lg font-bold text-white">{cls.title}</h3>
                      <p className="text-xs font-semibold text-electric-300">{cls.course?.title || 'Course'} · Instructor: <span className="text-slate-200">{cls.instructor}</span></p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300"><span className="inline-flex items-center gap-1"><CalendarDays size={13} /> {formatDate(cls.date, { weekday: 'long' })}</span><span className="inline-flex items-center gap-1"><Clock3 size={13} /> {formatTime(cls.startTime)} – {formatTime(cls.endTime)} IST</span></p>
                      <p className="mt-2 line-clamp-2 max-w-2xl text-xs leading-relaxed text-slate-400">{cls.description}</p>
                      {cls.mode === 'ONLINE' && cls.meetingLink && <a href={cls.meetingLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-electric-300 hover:text-electric-400"><ExternalLink size={12} /> Meeting link (visible to students only while live)</a>}
                      {cls.mode === 'OFFLINE' && cls.location && <p className="mt-2 flex items-start gap-1 text-xs text-slate-300"><MapPin size={13} className="mt-0.5 shrink-0" /> {cls.location} <a href={mapsUrl(cls.location)} target="_blank" rel="noreferrer" className="ml-1 font-bold text-electric-300 hover:text-electric-400">Map</a></p>}
                      {cls.status === 'CANCELLED' && cls.cancelReason && <p className="mt-2 rounded-lg border border-red-400/20 bg-red-500/5 px-3 py-2 text-xs text-red-200">Cancelled: {cls.cancelReason}</p>}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5 lg:max-w-[260px] lg:justify-end">
                    <button type="button" onClick={() => openEdit(cls)} className="btn-outline btn-sm"><Pencil size={13} /> Edit</button>
                    {editable && <button type="button" onClick={() => openReschedule(cls)} className="btn-outline btn-sm"><CalendarClock size={13} /> Reschedule</button>}
                    {cls.status !== 'CANCELLED' && cls.status !== 'COMPLETED' && <button type="button" onClick={() => openCancel(cls)} className="btn-sm inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/10"><Ban size={13} /> Cancel</button>}
                    <button type="button" onClick={() => setDeleteTarget(cls)} className="btn-sm inline-flex items-center gap-1.5 rounded-xl border border-red-400/25 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500/10"><Trash2 size={13} /> Delete</button>
                  </div>
                </div>
              </article>
            );
          })}
          <div className="rounded-2xl border border-white/10 bg-navy-900/60"><Pagination pagination={pagination} onPage={setPage} /></div>
        </div>
      )}

      {/* Add / Edit Class */}
      <Modal open={!!formModal} onClose={() => !busy && setFormModal(null)} title={formModal?.cls ? 'Edit Class' : 'Add New Class'} wide>
        <form onSubmit={saveClass} className="space-y-4">
          <div><label className="field-label" htmlFor="cltitle">Class Title *</label><input id="cltitle" className="input" required minLength={3} maxLength={140} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Live Diagnostics: No-Power Faults" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label" htmlFor="clcourse">Select Course *</label><select id="clcourse" className="select" required value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}><option value="">Choose a course…</option>{courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
            <div><label className="field-label" htmlFor="clinstr">Instructor Name *</label><input id="clinstr" className="input" required minLength={2} maxLength={100} value={form.instructor} onChange={(e) => setForm((f) => ({ ...f, instructor: e.target.value }))} placeholder="e.g. Rahul Verma" /></div>
          </div>
          <div><label className="field-label" htmlFor="cldesc">Class Description *</label><textarea id="cldesc" className="input min-h-[84px]" required minLength={10} maxLength={2000} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="What will be covered in this session…" /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="field-label" htmlFor="cldate">Class Date *</label><input id="cldate" type="date" className="input" required value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></div>
            <div><label className="field-label" htmlFor="clstart">Start Time (IST) *</label><input id="clstart" type="time" className="input" required value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} /></div>
            <div><label className="field-label" htmlFor="clend">End Time (IST) *</label><input id="clend" type="time" className="input" required value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} /></div>
          </div>
          <div>
            <span className="field-label">Class Mode *</span>
            <div className="grid grid-cols-2 gap-3">
              {['ONLINE', 'OFFLINE'].map((m) => (
                <button key={m} type="button" onClick={() => setForm((f) => ({ ...f, mode: m }))} className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${form.mode === m ? 'border-electric-400 bg-electric-500/15 text-white shadow-glow' : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-white'}`}>{m === 'ONLINE' ? <Video size={16} /> : <MapPin size={16} />} {m === 'ONLINE' ? 'Online Class' : 'Offline Class'}</button>
              ))}
            </div>
          </div>
          {form.mode === 'ONLINE' ? (
            <div><label className="field-label" htmlFor="cllink">Online Meeting Link *</label><input id="cllink" type="url" className="input" required value={form.meetingLink} onChange={(e) => setForm((f) => ({ ...f, meetingLink: e.target.value }))} placeholder="https://meet.google.com/…" /><p className="mt-1.5 text-[11px] text-slate-500">Students see the Join Class button only between the start and end time (IST).</p></div>
          ) : (
            <div><label className="field-label" htmlFor="clloc">Offline Academy Location *</label><textarea id="clloc" className="input min-h-[72px]" required value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Classroom / branch address where students should report." /><p className="mt-1.5 text-[11px] text-slate-500">Students see this location with a View Location map link.</p></div>
          )}
          <div>
            <label className="field-label" htmlFor="climg">Class Image <span className="font-normal text-slate-500">(optional, JPG/PNG/WEBP, max 5 MB)</span></label>
            <div className="flex items-center gap-4">
              {preview && <img src={preview} alt="Class preview" className="h-16 w-24 rounded-lg border border-white/10 object-cover" />}
              <input id="climg" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-electric-500/15 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-electric-300 hover:file:bg-electric-500/25" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setFormModal(null)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60">{busy ? 'Saving…' : formModal?.cls ? 'Save Changes' : 'Schedule Class'}</button></div>
        </form>
      </Modal>

      {/* Reschedule */}
      <Modal open={!!reschedule} onClose={() => !busy && setReschedule(null)} title="Reschedule Class">
        {reschedule && (
          <form onSubmit={saveReschedule} className="space-y-4">
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-slate-300"><strong className="text-white">{reschedule.cls.title}</strong><br />Currently {formatDate(reschedule.cls.date, { weekday: 'long' })} at {formatTime(reschedule.cls.startTime)}–{formatTime(reschedule.cls.endTime)} IST. Enrolled students are notified of the change.</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="field-label" htmlFor="rsdate">New Date *</label><input id="rsdate" type="date" className="input" required value={reschedule.date} onChange={(e) => setReschedule((r) => ({ ...r, date: e.target.value }))} /></div>
              <div><label className="field-label" htmlFor="rsstart">New Start (IST) *</label><input id="rsstart" type="time" className="input" required value={reschedule.startTime} onChange={(e) => setReschedule((r) => ({ ...r, startTime: e.target.value }))} /></div>
              <div><label className="field-label" htmlFor="rsend">New End (IST) *</label><input id="rsend" type="time" className="input" required value={reschedule.endTime} onChange={(e) => setReschedule((r) => ({ ...r, endTime: e.target.value }))} /></div>
            </div>
            <div><label className="field-label" htmlFor="rsnote">Note for students (optional)</label><textarea id="rsnote" className="input min-h-[72px]" maxLength={300} value={reschedule.note} onChange={(e) => setReschedule((r) => ({ ...r, note: e.target.value }))} placeholder="e.g. Instructor unavailable, moved to the next day." /></div>
            <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setReschedule(null)} disabled={busy} className="btn-outline btn-sm">Keep Original</button><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60">{busy ? 'Rescheduling…' : 'Reschedule & Notify Students'}</button></div>
          </form>
        )}
      </Modal>

      {/* Cancel */}
      <Modal open={!!cancelTarget} onClose={() => !busy && setCancelTarget(null)} title="Cancel This Class?">
        {cancelTarget && (
          <form onSubmit={saveCancel} className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-300">Cancelling <strong className="text-white">{cancelTarget.cls.title}</strong> keeps it in history with a CANCELLED badge, closes any Join button, and notifies enrolled students.</p>
            <div><label className="field-label" htmlFor="cnreason">Cancellation reason *</label><textarea id="cnreason" className="input min-h-[84px]" required minLength={3} maxLength={500} value={cancelTarget.reason} onChange={(e) => setCancelTarget((c) => ({ ...c, reason: e.target.value }))} placeholder="e.g. Instructor emergency; a new session will be scheduled." /></div>
            <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setCancelTarget(null)} disabled={busy} className="btn-outline btn-sm">Keep Class</button><button type="submit" disabled={busy} className="btn-sm rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-navy-950 hover:bg-amber-400 disabled:opacity-60">{busy ? 'Cancelling…' : 'Yes, Cancel Class'}</button></div>
          </form>
        )}
      </Modal>

      {/* Delete */}
      <Modal open={!!deleteTarget} onClose={() => !busy && setDeleteTarget(null)} title="Delete Class Permanently?">
        <p className="text-sm leading-relaxed text-slate-300">This permanently removes <strong className="text-white">{deleteTarget?.title}</strong> from MongoDB, including from student history. To keep a record, use Cancel instead. This action cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTarget(null)} disabled={busy} className="btn-outline btn-sm">Keep Class</button><button type="button" onClick={doDelete} disabled={busy} className="btn-sm rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">{busy ? 'Deleting…' : 'Yes, Delete Permanently'}</button></div>
      </Modal>
    </div>
  );
}
