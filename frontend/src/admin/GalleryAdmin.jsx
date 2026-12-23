import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Trash2, RefreshCw, Images, UploadCloud } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { formatDate } from '../utils/helpers.js';
import Modal from '../components/Modal.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const CATEGORIES = ['Workshop', 'Lab', 'Classroom', 'Students', 'Tools', 'Event', 'Repair Work'];

export default function GalleryAdmin() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Workshop');
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [lightbox, setLightbox] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await adminApi.get('/gallery'); setImages(res.data.images || []); }
    catch (e) { toast.error(apiError(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openUpload = () => { setTitle(''); setCategory('Workshop'); setFiles([]); setPreviews([]); setUploadOpen(true); };

  const pickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    const bad = picked.find((f) => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type));
    if (bad) { toast.error('Only JPG, PNG and WEBP images are allowed.'); e.target.value = ''; return; }
    if (picked.length > 8) { toast.error('You can upload up to 8 images at once.'); e.target.value = ''; return; }
    setFiles(picked); setPreviews(picked.map((f) => URL.createObjectURL(f)));
  };

  const submitUpload = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!files.length) { toast.error('Please choose at least one image.'); return; }
    if (title.trim().length < 2) { toast.error('Give the upload a title of at least 2 characters.'); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('title', title.trim()); fd.append('category', category);
      files.forEach((f) => fd.append('images', f));
      const res = await adminApi.post('/gallery', fd);
      toast.success(res.data.message || 'Images uploaded.');
      setUploadOpen(false); load();
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const doDelete = async () => {
    if (!deleteTarget || busy) return;
    setBusy(true);
    try { await adminApi.delete(`/gallery/${deleteTarget._id}`); toast.success('Gallery image deleted.'); setDeleteTarget(null); load(); }
    catch (e) { toast.error(apiError(e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Gallery Management</h1><p className="mt-1 text-sm text-slate-400">Upload academy photos for the public Gallery page. Images appear instantly on the website.</p></div>
        <div className="flex shrink-0 gap-2"><button type="button" onClick={load} className="btn-outline btn-sm"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh</button><button type="button" onClick={openUpload} className="btn-primary btn-sm"><ImagePlus size={15} /> Upload Images</button></div>
      </div>

      {loading ? <PageLoader label="Loading gallery…" /> : images.length === 0 ? (
        <EmptyState icon={Images} title="No gallery images yet" text="Upload photos of workshops, labs, classrooms and repair work to showcase the academy." action={<button type="button" onClick={openUpload} className="btn-primary btn-sm"><ImagePlus size={15} /> Upload Images</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {images.map((img) => (
            <figure key={img._id} className="group overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
              <button type="button" onClick={() => setLightbox(img)} className="block aspect-[4/3] w-full overflow-hidden bg-navy-950" aria-label={`View ${img.title}`}>
                <img src={mediaUrl(img.image)} alt={img.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </button>
              <figcaption className="flex items-start justify-between gap-2 p-3.5">
                <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{img.title}</p><p className="mt-0.5 text-[11px] text-slate-400"><span className="font-semibold text-electric-300">{img.category}</span> · {formatDate(img.createdAt)}</p></div>
                <button type="button" onClick={() => setDeleteTarget(img)} className="shrink-0 rounded-lg border border-red-400/25 p-2 text-red-300 transition hover:bg-red-500/10" aria-label={`Delete ${img.title}`}><Trash2 size={14} /></button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <Modal open={uploadOpen} onClose={() => !busy && setUploadOpen(false)} title="Upload Gallery Images">
        <form onSubmit={submitUpload} className="space-y-4">
          <div><label className="field-label" htmlFor="gal-title">Title *</label><input id="gal-title" className="input" required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Advanced Micro-Soldering Workshop" /><p className="mt-1.5 text-[11px] text-slate-500">If you upload several images, a number is appended to each title (1, 2, 3…).</p></div>
          <div><label className="field-label" htmlFor="gal-cat">Category</label><select id="gal-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
          <div>
            <label className="field-label" htmlFor="gal-files">Choose Images * <span className="font-normal text-slate-500">(JPG / PNG / WEBP, up to 8 files, 5 MB each)</span></label>
            <label htmlFor="gal-files" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-7 text-center transition hover:border-electric-400/50 hover:bg-electric-500/5">
              <UploadCloud size={26} className="text-electric-300" />
              <span className="text-sm font-bold text-white">{files.length ? `${files.length} image${files.length > 1 ? 's' : ''} selected — click to change` : 'Click to select images from your device'}</span>
              <span className="text-[11px] text-slate-500">They are stored on the server in /uploads/gallery</span>
            </label>
            <input id="gal-files" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={pickFiles} />
          </div>
          {previews.length > 0 && <div className="grid grid-cols-4 gap-2">{previews.map((src, i) => <img key={i} src={src} alt="" className="aspect-square w-full rounded-lg border border-white/10 object-cover" />)}</div>}
          <div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={() => setUploadOpen(false)} disabled={busy} className="btn-outline btn-sm">Cancel</button><button type="submit" disabled={busy || !files.length} className="btn-primary btn-sm disabled:opacity-60">{busy ? 'Uploading…' : `Upload${files.length ? ` ${files.length} Image${files.length > 1 ? 's' : ''}` : ''}`}</button></div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => !busy && setDeleteTarget(null)} title="Delete Gallery Image?">
        {deleteTarget && <p className="text-sm leading-relaxed text-slate-300">Remove <strong className="text-white">{deleteTarget.title}</strong> from the gallery? The image file is also deleted from the server. This cannot be undone.</p>}
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTarget(null)} disabled={busy} className="btn-outline btn-sm">Keep Image</button><button type="button" onClick={doDelete} disabled={busy} className="btn-sm rounded-xl bg-red-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">{busy ? 'Deleting…' : 'Yes, Delete'}</button></div>
      </Modal>

      <Modal open={!!lightbox} onClose={() => setLightbox(null)} title={lightbox?.title || 'Gallery Image'} wide>
        {lightbox && <img src={mediaUrl(lightbox.image)} alt={lightbox.title} className="mx-auto max-h-[70vh] w-auto rounded-xl object-contain" />}
      </Modal>
    </div>
  );
}
