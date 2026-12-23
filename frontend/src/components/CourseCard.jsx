import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, IndianRupee, Layers, CheckCircle2 } from 'lucide-react';
import { mediaUrl } from '../services/api.js';
import { formatINR } from '../utils/helpers.js';

export default function CourseCard({ course, index = 0 }) {
  const available = course.available !== false;
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-800/70 shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-electric-400/40 hover:shadow-glow"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-700">
        <img
          src={mediaUrl(course.image) || '/images/course-repair.jpg'}
          alt={course.title}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = '/images/course-repair.jpg'; }}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-navy-950/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-electric-300 backdrop-blur">{course.level || 'Beginner'}</span>
          {course.featured && <span className="rounded-full bg-orange-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-navy-950">Popular</span>}
        </div>
        <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur ${available ? 'bg-emerald-500/90 text-white' : 'bg-slate-700/90 text-slate-200'}`}>
          {available ? 'Admissions Open' : 'Unavailable'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-bold leading-snug transition group-hover:text-electric-300">{course.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">{course.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-300">
          <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-electric-400" />{course.duration}</span>
          <span className="inline-flex items-center gap-1.5"><Layers size={14} className="text-electric-400" />{course.syllabus?.length || 0} modules</span>
          <span className="inline-flex items-center gap-1 font-bold text-white"><IndianRupee size={13} className="text-orange-400" />{Number(course.fees || 0).toLocaleString('en-IN')}</span>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
          <Link to={`/courses/${course._id}`} className="btn-outline btn-sm flex-1">View Syllabus</Link>
          {available ? (
            <Link to={`/register?course=${course._id}`} className="btn-primary btn-sm flex-1">Register <ArrowRight size={14} /></Link>
          ) : (
            <span className="btn-ghost btn-sm flex-1 cursor-not-allowed opacity-60"><CheckCircle2 size={14} /> Closed</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
