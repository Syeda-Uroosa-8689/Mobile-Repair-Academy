import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookOpen } from 'lucide-react';
import CourseCard from '../components/CourseCard.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api, apiError } from '../services/api.js';

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState('All');

  useEffect(() => {
    api.get('/courses', { params: { limit: 100 } }).then(({ data }) => setCourses(data.courses || [])).catch((e) => toast.error(apiError(e))).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => courses.filter((c) => level === 'All' || c.level === level), [courses, level]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/images/course-tools.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-900/70" />
        <div className="container-x relative py-16 sm:py-20">
          <span className="eyebrow">Our Programs</span>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Career-Focused <span className="text-gradient">Mobile Repair Courses</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">From your first screwdriver to advanced chip-level motherboard repair — choose the program that matches your goal.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-400"><span className="font-bold text-white">{visible.length}</span> course{visible.length === 1 ? '' : 's'} available</p>
            <div className="flex flex-wrap gap-2">
              {levels.map((item) => (
                <button key={item} type="button" onClick={() => setLevel(item)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${level === item ? 'bg-electric-500 text-white' : 'border border-white/10 bg-white/5 text-slate-300 hover:border-electric-400/40 hover:text-white'}`}>{item}</button>
              ))}
            </div>
          </div>
          {loading ? <PageLoader label="Loading courses…" /> : visible.length === 0 ? (
            <EmptyState icon={BookOpen} title="No courses found" text="Try a different level filter, or check back soon for new batches." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visible.map((course, index) => <CourseCard key={course._id} course={course} index={index} />)}</div>
          )}
        </div>
      </section>

      <section className="border-t border-white/10 bg-navy-900/40 py-14">
        <div className="container-x flex flex-col items-center justify-between gap-5 rounded-3xl border border-electric-400/20 bg-gradient-to-r from-electric-600/20 to-navy-800 p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-2xl font-bold">Not sure which course is right for you?</h2>
            <p className="mt-1 text-sm text-slate-300">Talk to our counsellor for a free career guidance call.</p>
          </div>
          <Link to="/contact" className="btn-accent shrink-0">Get Free Counselling</Link>
        </div>
      </section>
    </div>
  );
}
