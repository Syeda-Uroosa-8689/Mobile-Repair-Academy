import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '../utils/helpers.js';

export default function NotificationBell({ client, admin = false }) {
  // Students use /notifications; admins use the separate /notifications/admin routes.
  const base = admin ? '/notifications/admin' : '/notifications';
  const listUrl = admin ? `${base}/list` : base;
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const { data } = await client.get(listUrl);
      setItems(data.items || []);
      setUnread(data.unreadCount || 0);
    } catch { /* silent refresh */ }
  }, [client, listUrl]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 45000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const onClick = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const markAll = async () => {
    try { await client.patch(`${base}/read-all`); setItems((prev) => prev.map((n) => ({ ...n, isRead: true }))); setUnread(0); } catch { /* ignore */ }
  };

  const openItem = async (item) => {
    if (!item.isRead) {
      try { await client.patch(`${base}/${item._id}/read`); setItems((prev) => prev.map((n) => n._id === item._id ? { ...n, isRead: true } : n)); setUnread((u) => Math.max(0, u - 1)); } catch { /* ignore */ }
    }
    setOpen(false);
    if (item.link) navigate(item.link);
  };

  return (
    <div ref={boxRef} className="relative">
      <button type="button" onClick={() => { setOpen((v) => !v); if (!open) load(); }} className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-electric-400/40 hover:text-white" aria-label="Notifications">
        <Bell size={18} />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-navy-950">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-[70] mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-navy-800 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-sm font-bold">Notifications</p>
            {unread > 0 && <button type="button" onClick={markAll} className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300 hover:text-electric-400"><CheckCheck size={13} /> Mark all read</button>}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-slate-400">You have no notifications yet.</p>
            ) : items.slice(0, 15).map((item) => (
              <button key={item._id} type="button" onClick={() => openItem(item)} className={`flex w-full gap-3 border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/5 ${item.isRead ? 'opacity-70' : ''}`}>
                <Circle size={7} className={`mt-1.5 shrink-0 ${item.isRead ? 'fill-transparent text-slate-600' : 'fill-orange-400 text-orange-400'}`} />
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-white">{item.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">{item.message}</span>
                  <span className="mt-1 block text-[10px] text-slate-500">{formatDateTime(item.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
