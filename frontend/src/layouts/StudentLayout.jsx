import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, BookOpen, CalendarDays, UserRound, LogOut, Menu, X } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import NotificationBell from '../components/NotificationBell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { initials } from '../utils/helpers.js';

const nav = [
  { to: '/student', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/classes', label: 'Classes', icon: CalendarDays },
  { to: '/student/profile', label: 'Profile', icon: UserRound }
];

function NavItems({ onClick }) {
  return (
    <nav className="space-y-1">
      {nav.map(({ to, end, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={end} onClick={onClick} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-electric-500/15 text-electric-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
          <Icon size={17} />{label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function StudentLayout() {
  const [open, setOpen] = useState(false);
  const { student, logoutStudent } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => { await logoutStudent(); navigate('/'); };

  return (
    <div className="min-h-screen bg-navy-950">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-navy-900/80 px-5 py-6 backdrop-blur-xl lg:flex">
        <Logo />
        <p className="mt-8 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Student Portal</p>
        <div className="mt-3 flex-1"><NavItems /></div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-electric-500/20 text-sm font-bold text-electric-300">{initials(student?.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{student?.name}</p>
              <p className="truncate text-xs text-slate-500">{student?.email}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="btn-ghost btn-sm mt-3 w-full justify-start"><LogOut size={15} /> Logout</button>
        </div>
      </aside>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/10 bg-navy-900 p-5" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}>
              <div className="flex items-center justify-between">
                <Logo />
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10" aria-label="Close menu"><X size={18} /></button>
              </div>
              <div className="mt-8 flex-1"><NavItems onClick={() => setOpen(false)} /></div>
              <button type="button" onClick={handleLogout} className="btn-outline w-full"><LogOut size={15} /> Logout</button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-white/10 bg-navy-950/80 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden" aria-label="Open menu"><Menu size={19} /></button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-electric-300">Student Portal</p>
              <p className="text-sm font-bold text-white">Welcome back, {student?.name?.split(' ')[0] || 'Student'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <NotificationBell client={api} />
            <div className="hidden items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 sm:flex">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-electric-500/20 text-[11px] font-bold text-electric-300">{initials(student?.name)}</span>
              <span className="max-w-[120px] truncate text-xs font-semibold text-slate-200">{student?.name}</span>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 pb-14 sm:p-7"><Outlet /></main>
      </div>
    </div>
  );
}
