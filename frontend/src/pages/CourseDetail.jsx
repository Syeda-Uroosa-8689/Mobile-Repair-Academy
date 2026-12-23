import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, IndianRupee, Layers, CheckCircle2, BadgeCheck, ArrowRight, CalendarDays } from 'lucide-react';
import { api, apiError, mediaUrl } from '../services/api.js';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/courses/${id}`).then(({ data }) => setCourse(data.course)).catch((e) => setError(apiError(e))).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container-x"><PageLoader label="Loading course details…" /></div>;
  if (!course) return <div className="container-x section"><EmptyState title="Course not found" text={error || 'This course may have been removed.'} action={<Link to="/courses" className="btn-primary">Browse Courses</Link>} /></div>;

  const available = course.available !== false;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src={mediaUrl(course.image) || '/images/course-motherboard.jpg'} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/70" />
        <div className="container-x relative py-12 sm:py-16">
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"><ArrowLeft size={14} /> All Courses</Link>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="badge-blue">{course.level || 'Beginner'}</span>
            {course.featured && <span className="badge bg-orange-500 text-navy-950">Popular Choice</span>}
            <span className={available ? 'badge-green' : 'badge-slate'}>{available ? 'Admissions Open' : 'Currently Unavailable'}</span>
          </div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">{course.title}</motion.h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">{course.duration} of hands-on training with real devices and guided lab sessions.</p>
        </div>
      </section>

      <section className="section pt-10 sm:pt-12">
        <div className="container-x grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            <div className="overflow-hidden rounded-3xl border border-white/10">
              <img src={mediaUrl(course.image) || '/images/course-motherboard.jpg'} alt={course.title} onError={(e) => { e.currentTarget.src = '/images/course-motherboard.jpg'; }} className="aspect-[16/9] w-full object-cover" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">About This Course</h2>
              <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-300">{course.description}</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold">What You Will Learn</h2>
              <p className="mt-2 text-sm text-slate-400">A practical, module-by-module syllabus built around real repair bench scenarios.</p>
              {course.syllabus?.length ? (
                <ol className="mt-5 space-y-3">
                  {course.syllabus.map((item, index) => (
                    <motion.li key={`${index}-${item}`} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-electric-500/15 text-xs font-bold text-electric-300">{String(index + 1).padStart(2, '0')}</span>
                      <span className="pt-1 text-sm font-medium leading-relaxed text-slate-200">{item}</span>
                    </motion.li>
                  ))}
                </ol>
              ) : <p className="mt-4 text-sm text-slate-400">Detailed syllabus will be shared by the academy.</p>}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-electric-400/25 bg-gradient-to-b from-navy-800 to-navy-900 p-6 shadow-glow">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Course Fee</p>
              <p className="mt-1 font-display text-4xl font-bold text-white">₹{Number(course.fees).toLocaleString('en-IN')}</p>
              <p className="mt-1 text-xs text-slate-400">One-time fee · Pay via UPI after registration</p>
              <div className="mt-5 space-y-3 border-y border-white/10 py-5 text-sm">
                <p className="flex items-center justify-between gap-3 text-slate-300"><span className="inline-flex items-center gap-2"><Clock size={15} className="text-electric-400" /> Duration</span><span className="font-bold text-white">{course.duration}</span></p>
                <p className="flex items-center justify-between gap-3 text-slate-300"><span className="inline-flex items-center gap-2"><Layers size={15} className="text-electric-400" /> Level</span><span className="font-bold text-white">{course.level || 'Beginner'}</span></p>
                <p className="flex items-center justify-between gap-3 text-slate-300"><span className="inline-flex items-center gap-2"><BadgeCheck size={15} className="text-electric-400" /> Modules</span><span className="font-bold text-white">{course.syllabus?.length || 0}</span></p>
                <p className="flex items-center justify-between gap-3 text-slate-300"><span className="inline-flex items-center gap-2"><CalendarDays size={15} className="text-electric-400" /> Classes</span><span className="font-bold text-white">Online & Offline</span></p>
              </div>
              {available ? (
                <Link to={`/register?course=${course._id}`} className="btn-accent mt-5 w-full !py-3.5">Register for This Course <ArrowRight size={16} /></Link>
              ) : (
                <button type="button" disabled className="btn-outline mt-5 w-full !py-3.5">Admissions Currently Closed</button>
              )}
              <Link to="/schedule" className="btn-ghost mt-2 w-full">View Class Schedule</Link>
              <ul className="mt-4 space-y-2 text-xs text-slate-400">
                {['Certificate on successful completion', 'Real devices & lab tools provided', 'Doubt-clearing support from instructors'].map((t) => <li key={t} className="flex items-start gap-2"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-400" />{t}</li>)}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
