import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, RefreshCw, Video, MapPin, Clock3, Radio } from 'lucide-react';
import { api, apiError } from '../services/api.js';
import ClassCard from '../components/ClassCard.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Schedule() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ course: '', mode: '' });
  const [serverNow, setServerNow] = useState(null);

  const load = async (active = { current: true }) => {
    setLoading(true);
    try {
      const params = {};
      if (filters.course) params.course = filters.course;
      if (filters.mode) params.mode = filters.mode;
      const { data } = await api.get('/classes', { params });
      if (active.current) { setClasses(data.classes || []); setServerNow(data.serverNow); }
    } catch (e) { toast.error(apiError(e)); } finally { if (active.current) setLoading(false); }
  };

  useEffect(() => {
    api.get('/courses', { params: { limit: 100 } }).then(({ data }) => setCourses(data.courses || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const active = { current: true };
    load(active);
    const timer = setInterval(() => {
      // Refresh periodically so UPCOMING classes flip to LIVE NOW without a manual reload.
      api.get('/classes', { params: Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) }).then(({ data }) => { if (active.current) setClasses(data.classes || []); }).catch(() => {});
    }, 60000);
    return () => { active.current = false; clearInterval(timer); };
  }, [filters.course, filters.mode]);

  const liveCount = useMemo(() => classes.filter((c) => c.status === 'LIVE NOW').length, [classes]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/images/gallery-2.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/70" />
        <div className="container-x relative py-16 sm:py-20">
          <span className="eyebrow"><CalendarDays size={13} /> Class Schedule</span>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Upcoming <span className="text-gradient">Classes & Batches</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">Live online sessions and hands-on offline workshops. All times are shown in Indian Standard Time (IST).</p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5"><Radio size={13} className="text-emerald-400" /> {liveCount} live now</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5"><Clock3 size={13} className="text-electric-300" /> {classes.length} scheduled</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="glass mb-8 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row">
              <select aria-label="Filter by course" value={filters.course} onChange={(e) => setFilters((f) => ({ ...f, course: e.target.value }))} className="input sm:max-w-xs">
                <option value="">All Courses</option>
                {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
              <div className="flex gap-2">
                {[['', 'All Modes'], ['ONLINE', 'Online'], ['OFFLINE', 'Offline']].map(([value, label]) => (
                  <button key={value} type="button" onClick={() => setFilters((f) => ({ ...f, mode: value }))} className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${filters.mode === value ? 'bg-electric-500 text-white' : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'}`}>
                    {value === 'ONLINE' ? <Video size={13} /> : value === 'OFFLINE' ? <MapPin size={13} /> : null}{label}
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={() => load()} className="btn-outline btn-sm self-start sm:self-auto"><RefreshCw size={14} /> Refresh</button>
          </div>

          {loading ? <PageLoader label="Loading class schedule…" /> : classes.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No classes scheduled right now" text="New batches are announced every week. Register for a course and you will be notified as soon as classes are scheduled." action={<Link to="/courses" className="btn-accent">Explore Courses</Link>} />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {classes.map((cls) => <ClassCard key={cls._id} cls={cls} audience="public" />)}
            </div>
          )}
          {serverNow && <p className="mt-6 text-center text-[11px] text-slate-500">Schedule synced with academy server · {serverNow}</p>}
        </div>
      </section>

      <section className="border-t border-white/10 bg-navy-900/40 py-12">
        <div className="container-x flex flex-col items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-7 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-xl font-bold">Enrolled students get class alerts</h2>
            <p className="mt-1 text-sm text-slate-400">Register for a course to unlock meeting links during live online sessions and venue details for offline classes.</p>
          </div>
          <Link to="/register" className="btn-accent shrink-0">Register Now</Link>
        </div>
      </section>
    </div>
  );
}
