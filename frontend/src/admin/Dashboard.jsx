import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Users, BookOpen, ClipboardList, BadgeCheck, CreditCard, Wallet, IndianRupee, CalendarDays, ArrowRight, Bell, Clock3, RefreshCw, Radio } from 'lucide-react';
import { adminApi, apiError } from '../services/api.js';
import { formatDate, formatDateTime, formatINR, formatTime, registrationBadge, paymentBadge, classBadge, modeBadge, statusLabel } from '../utils/helpers.js';
import PageLoader from '../components/Spinner.jsx';

const MIX_COLORS = { Pending: '#f59e0b', Approved: '#10b981', Rejected: '#ef4444' };
const tooltipStyle = { background: '#0b1c33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12, color: '#e2e8f0' };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try { const res = await adminApi.get('/admin/stats'); setData(res.data); }
    catch (e) { if (!silent) toast.error(apiError(e)); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 60000);
    return () => clearInterval(timer);
  }, [load]);

  if (loading || !data) return <PageLoader label="Loading dashboard statistics…" />;
  const { stats, charts, recentRegistrations, recentPayments, upcomingClasses, notifications } = data;

  const tiles = [
    { label: 'Total Students', value: stats.totalStudents, icon: Users, tone: 'bg-electric-500/15 text-electric-300', to: '/admin/students' },
    { label: 'Total Courses', value: stats.totalCourses, icon: BookOpen, tone: 'bg-sky-500/15 text-sky-300', to: '/admin/courses' },
    { label: 'Total Registrations', value: stats.totalRegistrations, icon: ClipboardList, tone: 'bg-purple-500/15 text-purple-300', to: '/admin/registrations' },
    { label: 'Confirmed Registrations', value: stats.confirmedRegistrations, icon: BadgeCheck, tone: 'bg-emerald-500/15 text-emerald-300', to: '/admin/registrations' },
    { label: 'Pending Payments', value: stats.pendingPayments, icon: Clock3, tone: 'bg-amber-500/15 text-amber-300', to: '/admin/payments' },
    { label: 'Approved Payments', value: stats.approvedPayments, icon: CreditCard, tone: 'bg-teal-500/15 text-teal-300', to: '/admin/payments' },
    { label: 'Total Revenue', value: stats.totalRevenue, icon: IndianRupee, tone: 'bg-orange-500/15 text-orange-300', money: true, to: '/admin/payments' },
    { label: 'Upcoming Classes', value: stats.upcomingClasses, icon: CalendarDays, tone: 'bg-indigo-500/15 text-indigo-300', to: '/admin/classes' }
  ];

  const hasChartData = charts.registrations.some((d) => d.registrations > 0) || charts.revenue.some((d) => d.revenue > 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-slate-400">Live snapshot of students, enrolments, payment verification, and classes.</p>
        </div>
        <button type="button" onClick={() => load()} disabled={refreshing} className="btn-outline btn-sm"><RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      {stats.pendingPayments > 0 && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Wallet size={20} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <p className="text-sm font-bold text-white">{stats.pendingPayments} payment{stats.pendingPayments > 1 ? 's need' : ' needs'} verification</p>
              <p className="text-xs text-slate-300">Open the screenshot, check the UTR against your bank statement, then approve or reject. Students are not enrolled until you approve.</p>
            </div>
          </div>
          <Link to="/admin/payments?status=pending" className="btn-accent btn-sm shrink-0">Verify Payments <ArrowRight size={14} /></Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, tone, money, to }) => (
          <Link key={label} to={to} className="group rounded-2xl border border-white/10 bg-navy-900/60 p-5 transition hover:border-electric-400/40 hover:bg-navy-900">
            <div className="flex items-start justify-between">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
              <ArrowRight size={15} className="text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-electric-300" />
            </div>
            <p className="mt-4 break-words font-display text-2xl font-bold text-white sm:text-3xl">{money ? formatINR(value) : Number(value || 0).toLocaleString('en-IN')}</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-400">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-lg font-bold">Registrations</h2><p className="text-xs text-slate-500">Last 6 months</p></div>
            {stats.liveClasses > 0 && <span className="badge-green"><Radio size={11} className="animate-pulse" /> {stats.liveClasses} live now</span>}
          </div>
          <div className="h-64 w-full">
            {hasChartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.registrations} margin={{ top: 6, right: 8, left: -22, bottom: 0 }}>
                  <defs><linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity={0.45} /><stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'rgba(59,130,246,0.3)' }} />
                  <Area type="monotone" dataKey="registrations" name="Registrations" stroke="#60a5fa" strokeWidth={2.5} fill="url(#regFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-sm text-slate-500">No registrations in the last 6 months yet.</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
          <div className="mb-4"><h2 className="text-lg font-bold">Revenue from Approved Payments</h2><p className="text-xs text-slate-500">Last 6 months (INR)</p></div>
          <div className="h-64 w-full">
            {charts.revenue.some((d) => d.revenue > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.revenue} margin={{ top: 6, right: 8, left: -2, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatINR(v), 'Revenue']} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="revenue" fill="#fb923c" radius={[8, 8, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-sm text-slate-500">No approved payments in the last 6 months yet.</div>}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
          <h2 className="mb-2 text-lg font-bold">Payment Verification Mix</h2>
          <p className="text-xs text-slate-500">All payments by status: {stats.paymentCount} total</p>
          <div className="h-56 w-full">
            {stats.paymentCount > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.paymentMix} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3} stroke="none">
                    {charts.paymentMix.map((entry) => <Cell key={entry.name} fill={MIX_COLORS[entry.name]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 12, color: '#cbd5e1' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="grid h-full place-items-center text-sm text-slate-500">No payments submitted yet.</div>}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Upcoming Classes</h2>
            <Link to="/admin/classes" className="inline-flex items-center gap-1 text-xs font-bold text-electric-300 hover:text-electric-400">Manage <ArrowRight size={12} /></Link>
          </div>
          {upcomingClasses.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No upcoming scheduled classes.</p> : (
            <div className="space-y-3">
              {upcomingClasses.map((cls) => (
                <div key={cls._id} className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{cls.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{cls.course?.title} · {cls.instructor}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-300">{formatDate(cls.date, { weekday: 'short' })} · {formatTime(cls.startTime)}–{formatTime(cls.endTime)} IST</p>
                  </div>
                  <span className={modeBadge[cls.mode] || 'badge-slate'}>{cls.mode}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><h2 className="text-lg font-bold">Recent Registrations</h2><Link to="/admin/registrations" className="text-xs font-bold text-electric-300 hover:text-electric-400">View all</Link></div>
          {recentRegistrations.length === 0 ? <p className="px-5 py-10 text-center text-sm text-slate-500">No registrations yet.</p> : (
            <div className="divide-y divide-white/5">
              {recentRegistrations.map((r) => (
                <div key={r._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{r.student?.name || r.fullName}</p><p className="truncate text-xs text-slate-400">{r.course?.title}</p></div>
                  <div className="flex shrink-0 flex-col items-end gap-1"><span className={registrationBadge[r.status] || 'badge-slate'}>{statusLabel(r.status)}</span><span className="text-[10px] text-slate-500">{formatDate(r.createdAt)}</span></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4"><h2 className="text-lg font-bold">Recent Payments</h2><Link to="/admin/payments" className="text-xs font-bold text-electric-300 hover:text-electric-400">View all</Link></div>
          {recentPayments.length === 0 ? <p className="px-5 py-10 text-center text-sm text-slate-500">No payments submitted yet.</p> : (
            <div className="divide-y divide-white/5">
              {recentPayments.map((p) => (
                <div key={p._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{p.student?.name || 'Student'} · {formatINR(p.amount)}</p><p className="truncate text-xs text-slate-400">UTR {p.transactionId} · {p.course?.title}</p></div>
                  <div className="flex shrink-0 flex-col items-end gap-1"><span className={paymentBadge[p.status] || 'badge-slate'}>{statusLabel(p.status)}</span><span className="text-[10px] text-slate-500">{formatDateTime(p.createdAt)}</span></div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Bell size={17} className="text-electric-400" /> Recent Activity Notifications</h2>
        {notifications.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No admin notifications yet.</p> : (
          <div className="mt-4 divide-y divide-white/5">
            {notifications.map((n) => (
              <div key={n._id} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0"><p className="text-sm font-bold text-white">{n.title}</p><p className="mt-0.5 text-xs leading-relaxed text-slate-400">{n.message}</p></div>
                <span className="shrink-0 text-[10px] text-slate-500">{formatDateTime(n.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
