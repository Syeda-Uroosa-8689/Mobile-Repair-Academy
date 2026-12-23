import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import { api, apiError } from '../services/api.js';
import { formatDateTime } from '../utils/helpers.js';
import PageLoader from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => api.get('/notifications').then(({ data }) => setItems(data.items || [])).catch((e) => toast.error(apiError(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const markAll = async () => {
    try { await api.patch('/notifications/read-all'); setItems((p) => p.map((n) => ({ ...n, isRead: true }))); toast.success('All notifications marked as read.'); } catch (e) { toast.error(apiError(e)); }
  };

  const open = async (item) => {
    if (!item.isRead) {
      try { await api.patch(`/notifications/${item._id}/read`); setItems((p) => p.map((n) => n._id === item._id ? { ...n, isRead: true } : n)); } catch { /* ignore */ }
    }
    if (item.link) navigate(item.link);
  };

  if (loading) return <PageLoader label="Loading notifications…" />;
  const unread = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-slate-400">Registration updates, payment verification results, and class announcements.</p>
        </div>
        {unread > 0 && <button type="button" onClick={markAll} className="btn-outline btn-sm"><CheckCheck size={14} /> Mark all as read</button>}
      </div>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60">
        {items.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications yet" text="You will be notified here when your registration, payment, or classes are updated." />
        ) : items.map((item) => (
          <button key={item._id} type="button" onClick={() => open(item)} className={`flex w-full gap-3 border-b border-white/5 px-5 py-4 text-left transition last:border-0 hover:bg-white/5 ${item.isRead ? 'opacity-70' : 'bg-electric-500/[0.04]'}`}>
            <Circle size={8} className={`mt-1.5 shrink-0 ${item.isRead ? 'fill-transparent text-slate-600' : 'fill-orange-400 text-orange-400'}`} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-white">{item.title}</span>
              <span className="mt-0.5 block text-sm leading-relaxed text-slate-400">{item.message}</span>
              <span className="mt-1.5 block text-[11px] text-slate-500">{formatDateTime(item.createdAt)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
