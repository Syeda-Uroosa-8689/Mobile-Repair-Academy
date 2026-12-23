import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, RefreshCw, Radio, History, Video, MapPin } from 'lucide-react';
import { api, apiError } from '../services/api.js';
import { formatTime } from '../utils/helpers.js';
import ClassCard from '../components/ClassCard.jsx';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function StudentClasses() {
  const [classes, setClasses] = useState([]);
  const [serverNow, setServerNow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState('upcoming');
  const [mode, setMode] = useState('ALL');

  const load = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const { data } = await api.get('/classes/student/my');
      setClasses(data.classes || []);
      setServerNow(data.serverNow || null);
    } catch (e) { if (!silent) toast.error(apiError(e)); }
    finally { setRefreshing(false); if (!silent) setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 30000);
    return () => clearInterval(timer);
  }, [load]);

  const filtered = useMemo(() => classes.filter((c) => mode === 'ALL' || c.mode === mode), [classes, mode]);
  const live = useMemo(() => filtered.filter((c) => c.status === 'LIVE NOW'), [filtered]);
  const upcoming = useMemo(() => filtered.filter((c) => c.status === 'UPCOMING'), [filtered]);
  const history = useMemo(() => filtered.filter((c) => c.status === 'COMPLETED' || c.status === 'CANCELLED').sort((a, b) => (b.date + b.startTime).localeCompare(a.date + a.startTime)), [filtered]);
  const shown = tab === 'upcoming' ? [...live, ...upcoming] : history;

  const nowLabel = serverNow ? (() => { try { return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(serverNow)); } catch { return ''; } })() : '';

  if (loading) return <PageLoader label="Loading your classes…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">My Classes</h1>
          <p className="mt-1 text-sm text-slate-400">Live sessions for the courses you are enrolled in. Status updates automatically.</p>
        </div>
        <button type="button" onClick={() => load()} disabled={refreshing} className="btn-outline btn-sm shrink-0"><RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh Status</button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-navy-900/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl bg-navy-950/70 p-1">
          <button type="button" onClick={() => setTab('upcoming')} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${tab === 'upcoming' ? 'bg-electric-500 text-white' : 'text-slate-400 hover:text-white'}`}><CalendarDays size={14} /> Upcoming & Live <span className="rounded-full bg-black/20 px-1.5 text-[10px]">{live.length + upcoming.length}</span></button>
          <button type="button" onClick={() => setTab('history')} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${tab === 'history' ? 'bg-electric-500 text-white' : 'text-slate-400 hover:text-white'}`}><History size={14} /> Class History <span className="rounded-full bg-black/20 px-1.5 text-[10px]">{history.length}</span></button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Mode</span>
          <select className="select max-w-[140px] py-2 text-xs" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="ALL">All modes</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
          </select>
        </div>
      </div>

      {nowLabel && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>Current IST time: <strong className="text-slate-300">{nowLabel}</strong></span>
          <span>·</span>
          <span>Classes turn LIVE during their scheduled start–end window and move to history automatically after they end.</span>
        </p>
      )}

      {live.length > 0 && tab === 'upcoming' && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300"><Radio size={15} className="animate-pulse" /> Live Now</h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{live.map((cls) => <ClassCard key={cls._id} cls={cls} audience="student" />)}</div>
        </div>
      )}

      {shown.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-navy-900/50">
          {tab === 'upcoming' ? (
            <EmptyState icon={Video} title="No upcoming or live classes" text={classes.filter((c) => c.status === 'COMPLETED' || c.status === 'CANCELLED').length > 0 ? 'All scheduled classes for your courses have ended. Completed sessions are available under Class History.' : 'Once your payment is approved and the academy schedules a class for your course, it will appear here. You will also get a notification.'} />
          ) : (
            <EmptyState icon={MapPin} title="No class history yet" text="Completed and cancelled classes are kept here so you can refer back to them anytime." />
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {tab === 'upcoming' ? upcoming.map((cls) => <ClassCard key={cls._id} cls={cls} audience="student" />) : shown.map((cls) => <ClassCard key={cls._id} cls={cls} audience="student" />)}
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-navy-900/40 p-5 text-xs leading-relaxed text-slate-400">
        <p className="mb-2 font-bold uppercase tracking-wider text-slate-300">How class joining works</p>
        <ul className="space-y-1.5">
          <li className="flex items-start gap-2"><Video size={14} className="mt-0.5 shrink-0 text-electric-400" /><span><strong className="text-slate-200">Online classes:</strong> the Join Class button becomes active only during the scheduled class time (IST). The meeting link is not available before the class starts or after it ends.</span></li>
          <li className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-orange-400" /><span><strong className="text-slate-200">Offline classes:</strong> use View Location to open the academy classroom address in Google Maps. Please arrive 10 minutes early.</span></li>
          <li className="flex items-start gap-2"><CalendarDays size={14} className="mt-0.5 shrink-0 text-sky-400" /><span><strong className="text-slate-200">Rescheduled or cancelled:</strong> any change made by the academy is shown on the class card and sent as a notification.</span></li>
        </ul>
        <p className="mt-3 text-slate-500">Sample session timings: {classes.slice(0, 1).map((c) => `${formatTime(c.startTime)}–${formatTime(c.endTime)} IST`)}</p>
      </div>
    </div>
  );
}
