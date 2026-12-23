import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Images, X, ZoomIn } from 'lucide-react';
import { api, apiError, mediaUrl } from '../services/api.js';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';

export default function Gallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState(null);

  useEffect(() => {
    api.get('/gallery').then(({ data }) => setImages(data.images || [])).catch((e) => toast.error(apiError(e))).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => ['All', ...new Set(images.map((img) => img.category).filter(Boolean))], [images]);
  const visible = useMemo(() => images.filter((img) => category === 'All' || img.category === category), [images, category]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/images/gallery-4.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/70" />
        <div className="container-x relative py-16 sm:py-20">
          <span className="eyebrow"><Images size={13} /> Academy Gallery</span>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Inside Our <span className="text-gradient">Repair Lab</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">Real workshops, real devices, and students working side by side with experienced technicians.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          {categories.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {categories.map((item) => (
                <button key={item} type="button" onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${category === item ? 'bg-electric-500 text-white' : 'border border-white/10 bg-white/5 text-slate-300 hover:border-electric-400/40 hover:text-white'}`}>{item}</button>
              ))}
            </div>
          )}
          {loading ? <PageLoader label="Loading gallery…" /> : visible.length === 0 ? (
            <EmptyState icon={Images} title="No gallery images yet" text="Photos from our workshops and classes will appear here soon." />
          ) : (
            <div className="grid auto-rows-[190px] grid-cols-2 gap-4 sm:auto-rows-[220px] md:grid-cols-3 lg:grid-cols-4">
              {visible.map((img, index) => (
                <motion.button key={img._id} type="button" layout initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: Math.min(index * 0.04, 0.4) }} onClick={() => setActive(img)} className={`group relative overflow-hidden rounded-2xl border border-white/10 text-left ${index % 5 === 0 ? 'sm:row-span-2 sm:col-span-2' : ''}`}>
                  <img src={mediaUrl(img.image)} alt={img.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent opacity-80 transition group-hover:opacity-100" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                    <span>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-electric-300">{img.category}</span>
                      <span className="mt-0.5 block text-sm font-bold text-white">{img.title}</span>
                    </span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><ZoomIn size={15} /></span>
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.title || 'Gallery'} wide>
        {active && (
          <div>
            <img src={mediaUrl(active.image)} alt={active.title} className="max-h-[70vh] w-full rounded-2xl object-contain" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-electric-300">{active.category}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
