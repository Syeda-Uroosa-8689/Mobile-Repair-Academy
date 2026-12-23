import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, RefreshCw, Star, ImageIcon } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { formatINR } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const emptyForm = { title: '', description: '', duration: '', fees: '', level: 'Beginner', featured: false, available: true, syllabus: '' };

export default function CoursesAdmin() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | { course? }
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/courses', { params: { all: true, limit: 100 } }); setCourses(res.data.courses || []); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(emptyForm); setFile(null); setPreview(''); setModal({}); };
  const openEdit = (course) => {
    setForm({ title: course.title || '', description: course.description || '', duration: course.duration || '', fees: String(course.fees ?? ''), level: course.level || 'Beginner', featured: !!course.featured, available: !!course.available, syllabus: (course.syllabus || []).join('\n') });
    setFile(null); setPreview(course.image ? mediaUrl(course.image) : ''); setModal({ course });
  };

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) { toast.error('Please choose an image file.'); e.target.value = ''; return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (Number(form.fees) < 0 || form.fees === '') { toast.error('Enter valid course fees.'); return; }
    if (modal.course && form.description.trim().length < 20) { toast.error('Description must be at least 20 characters.'); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('duration', form.duration.trim());
      fd.append('fees', String(form.fees));
      fd.append('level', form.level);
      fd.append('featured', String(form.featured));
      fd.append('available', String(form.available));
      fd.append('syllabus', form.syllabus);
      if (file) fd.append('image', file);
      if (modal.course) { await adminApi.put(`/courses/${modal.course._id}`, fd); toast.success('Course updated.'); }
      else { await adminApi.post('/courses', fd); toast.success('Course created.'); }
      setModal(null); load();
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!confirmDelete || busy) return;
    setBusy(true);
    try { await adminApi.delete(`/courses/${confirmDelete._id}`); toast.success('Course deleted.'); setConfirmDelete(null); load(); }
    catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  const filtered = courses.filter((c) => `${c.title} ${c.level} ${c.duration}`.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Course Management</h1><p className="mt-1 text-sm text-slate-400">{courses.length} course{courses.length === 1 ? '' : 's'} · create, edit, and control availability.</p></div>
        <div className="flex gap-2"><button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button><button type="button" onClick={openCreate} className="btn-primary btn-sm"><Plus size={15} /> Add Course</button></div>
      </div>

      <div className="relative max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input className="input pl-9" placeholder="Search courses…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>

      {loading ? <PageLoader label="Loading courses…" /> : filtered.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No courses found" text={search ? 'Try a different search term.' : 'Add your first course so students can register.'} action={<button type="button" onClick={openCreate} className="btn-primary btn-sm"><Plus size={15} /> Add Course</button>} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <article key={c._id} className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
              <div className="relative h-40 bg-navy-800">
                {c.image ? <img src={mediaUrl(c.image)} alt={c.title} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-slate-600"><ImageIcon size={32} /></div>}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  {c.featured && <span className="badge-orange"><Star size={11} /> Featured</span>}
                  <span className={c.available ? 'badge-green' : 'badge-slate'}>{c.available ? 'Available' : 'Unavailable'}</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-snug text-white">{c.title}</h3><span className="badge-blue shrink-0">{c.level}</span></div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">{c.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <div><p className="font-display text-lg font-bold text-electric-300">{formatINR(c.fees)}</p><p className="text-[11px] text-slate-500">{c.duration} · {(c.syllabus || []).length} modules</p></div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => openEdit(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-electric-400/50 hover:text-electric-300" title="Edit course" aria-label={`Edit ${c.title}`}><Pencil size={15} /></button>
                    <button type="button" onClick={() => setConfirmDelete(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-red-400/50 hover:text-red-300" title="Delete course" aria-label={`Delete ${c.title}`}><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!modal} onClose={() => !busy && setModal(null)} title={modal?.course ? 'Edit Course' : 'Add New Course'} wide>
        <form onSubmit={save} className="space-y-4">
          <div><label className="field-label" htmlFor="ctitle">Course Title *</label><input id="ctitle" className="input" required minLength={3} maxLength={140} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Advanced Smartphone Motherboard Repair" /></div>
          <div><label className="field-label" htmlFor="cdesc">Description * <span className="font-normal text-slate-500">(min 20 characters)</span></label><textarea id="cdesc" className="input min-h-[96px]" required minLength={20} maxLength={3000} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="What students will learn in this course…" /></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="field-label" htmlFor="cdur">Duration *</label><input id="cdur" className="input" required placeholder="e.g. 8 Weeks" maxLength={60} value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))} /></div>
            <div><label className="field-label" htmlFor="cfee">Fees (INR) *</label><input id="cfee" type="number" min="0" step="1" className="input" required value={form.fees} onChange={(e) => setForm((f) => ({ ...f, fees: e.target.value }))} placeholder="14999" /></div>
            <div><label className="field-label" htmlFor="clevel">Level</label><select id="clevel" className="select" value={form.level} onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
          </div>
          <div><label className="field-label" htmlFor="csyl">Syllabus <span className="font-normal text-slate-500">(one module per line)</span></label><textarea id="csyl" className="input min-h-[110px]" value={form.syllabus} onChange={(e) => setForm((f) => ({ ...f, syllabus: e.target.value }))} placeholder={'Basic Electronics & Tools\nDisplay & Touch Repair\nCharging Port & Battery\nMotherboard-Level Diagnostics'} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-200"><input type="checkbox" className="h-4 w-4 accent-electric-500" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} /> Show as Featured Course</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-200"><input type="checkbox" className="h-4 w-4 accent-electric-500" checked={form.available} onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))} /> Open for Registrations</label>
          </div>
          <div>
            <label className="field-label" htmlFor="cimg">Course Image <span className="font-normal text-slate-500">(JPG, PNG or WEBP, max 5 MB)</span></label>
            <div className="flex items-center gap-4">
              {preview && <img src={preview} alt="Course preview" className="h-20 w-28 rounded-xl border border-white/10 object-cover" />}
              <input id="cimg" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} className="block w-full text-xs text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-electric-500/15 file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-electric-300 hover:file:bg-electric-500/25" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setModal(null)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60">{busy ? 'Saving…' : modal?.course ? 'Save Changes' : 'Create Course'}</button></div>
        </form>
      </Modal>

      <Modal open={!!confirmDelete} onClose={() => !busy && setConfirmDelete(null)} title="Delete Course?">
        <p className="text-sm leading-relaxed text-slate-300">You are about to delete <strong className="text-white">{confirmDelete?.title}</strong>. Courses with existing registrations or scheduled classes cannot be deleted — mark them unavailable instead.</p>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setConfirmDelete(null)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="button" onClick={remove} disabled={busy} className="btn-sm inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">{busy ? 'Deleting…' : 'Yes, Delete'}</button></div>
      </Modal>
    </div>
  );
}
