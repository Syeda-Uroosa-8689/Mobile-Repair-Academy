import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, Users, BookOpen, ClipboardList, CreditCard, CalendarDays, QrCode, Images, MessageSquare, Settings, UserCog, LogOut, Menu, X } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import NotificationBell from '../components/NotificationBell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { adminApi } from '../services/api.js';
import { initials } from '../utils/helpers.js';

const nav = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/registrations', label: 'Registrations', icon: ClipboardList },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/classes', label: 'Classes', icon: CalendarDays },
  { to: '/admin/qr', label: 'QR & UPI', icon: QrCode },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog }
];

const titles = [
  ['/admin/students', 'Students Management'], ['/admin/courses', 'Course Management'], ['/admin/registrations', 'Registration Management'], ['/admin/payments', 'Payment Management'], ['/admin/classes', 'Class Management'], ['/admin/qr', 'QR Code & UPI Management'], ['/admin/gallery', 'Gallery Management'], ['/admin/messages', 'Contact Messages'], ['/admin/settings', 'Website Settings'], ['/admin/profile', 'Admin Profile'], ['/admin', 'Dashboard Overview']
];

function NavItems({ onClick }) {
  return (
    <nav className="space-y-0.5">
      {nav.map(({ to, end, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={end} onClick={onClick} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-electric-500/15 text-electric-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
          <Icon size={17} />{label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logoutAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const title = (titles.find(([path]) => path !== '/admin' && location.pathname.startsWith(path)) || titles[titles.length - 1])[1];
  const handleLogout = async () => { await logoutAdmin(); navigate('/admin/login'); };

  return (
    <div className="min-h-screen bg-navy-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-navy-900/80 px-5 py-6 backdrop-blur-xl lg:flex">
        <Logo to="/admin" />
        <p className="mt-7 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Administration</p>
        <div className="mt-3 flex-1 overflow-y-auto pr-1"><NavItems /></div>
        <button type="button" onClick={handleLogout} className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"><LogOut size={17} /> Logout</button>
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/10 bg-navy-900 p-5" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}>
              <div className="flex items-center justify-between">
                <Logo to="/admin" />
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10" aria-label="Close menu"><X size={18} /></button>
              </div>
              <div className="mt-6 flex-1 overflow-y-auto pr-1"><NavItems onClick={() => setOpen(false)} /></div>
              <button type="button" onClick={handleLogout} className="btn-outline mt-3 w-full justify-start text-red-300"><LogOut size={15} /> Logout</button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-white/10 bg-navy-950/80 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-electric-300">Admin Panel</p>
              <h1 className="text-base font-bold text-white sm:text-lg">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationBell client={adminApi} admin />
            <div className="hidden items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 sm:flex">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-orange-500/20 text-[11px] font-bold text-orange-300">{initials(admin?.name)}</span>
              <span className="max-w-[120px] truncate text-xs font-semibold text-slate-200">{admin?.name || 'Admin'}</span>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 pb-14 sm:p-7"><Outlet /></main>
      </div>
    </div>
  );
}
