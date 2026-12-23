import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, LayoutDashboard, LogIn, Phone } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Footer from './Footer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { initials } from '../utils/helpers.js';

const links = [
  ['Home', '/'], ['About', '/about'], ['Courses', '/courses'], ['Schedule', '/schedule'], ['Gallery', '/gallery'], ['Contact', '/contact']
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { student, logoutStudent } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const handleLogout = async () => { await logoutStudent(); navigate('/'); };

  return (
    <div className="flex min-h-screen flex-col bg-navy-950">
      <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${scrolled || open ? 'border-white/10 bg-navy-950/90 shadow-lg shadow-navy-950/40 backdrop-blur-xl' : 'border-transparent bg-navy-950/60 backdrop-blur-md'}`}>
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map(([label, to]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `relative rounded-lg px-3.5 py-2 text-sm font-semibold transition ${isActive ? 'text-white' : 'text-slate-300 hover:text-white'}`}>
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-orange-400" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2.5 lg:flex">
            {student ? (
              <>
                <Link to="/student" className="btn-primary btn-sm"><LayoutDashboard size={15} /> Dashboard</Link>
                <button type="button" onClick={handleLogout} className="btn-ghost btn-sm">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost btn-sm"><LogIn size={15} /> Login</Link>
                <Link to="/register" className="btn-accent btn-sm">Register Now</Link>
              </>
            )}
          </div>
          <button type="button" onClick={() => setOpen((v) => !v)} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden" aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden border-t border-white/10 bg-navy-950/95 lg:hidden">
              <div className="container-x flex flex-col gap-1 py-4">
                {links.map(([label, to]) => (
                  <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-electric-500/15 text-electric-300' : 'text-slate-300 hover:bg-white/5'}`}>{label}</NavLink>
                ))}
                <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-4">
                  {student ? (
                    <>
                      <Link to="/student" className="btn-primary"><LayoutDashboard size={16} /> Student Dashboard</Link>
                      <button type="button" onClick={handleLogout} className="btn-outline">Logout ({student.name?.split(' ')[0] || 'Student'})</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="btn-outline"><LogIn size={16} /> Student Login</Link>
                      <Link to="/register" className="btn-accent">Register Now</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <a href={`tel:${(settings?.phone || '+919876543210').replace(/\s+/g, '')}`} className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-orange-500 text-navy-950 shadow-xl shadow-orange-500/30 transition hover:scale-105 md:hidden" aria-label="Call academy"><Phone size={20} /></a>
    </div>
  );
}
