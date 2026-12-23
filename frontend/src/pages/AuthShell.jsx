import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function AuthShell({ title, subtitle, children, wide = false }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-950">
      <div className="absolute inset-0 opacity-25">
        <img src="/images/hero-technician.jpg" alt="" className="h-full w-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-950/92 to-navy-900/85" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"><ArrowLeft size={14} /> Back to website</Link>
        </div>
        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="hidden lg:block">
            <span className="eyebrow"><ShieldCheck size={13} /> Verified enrollment</span>
            <h1 className="mt-5 text-4xl font-bold leading-tight xl:text-5xl">Your bench. Your tools.<br /><span className="text-gradient">Your repair career starts here.</span></h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">Register for a hands-on course, submit your UPI payment reference, and our team verifies it manually before confirming your seat.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[['2,500+', 'Students trained'], ['5.0 ★', 'Average rating'], ['100%', 'Practical labs']].map(([v, l]) => (
                <div key={l} className="glass px-4 py-4"><p className="font-display text-xl font-bold text-white">{v}</p><p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{l}</p></div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.08 }} className={`glass w-full p-6 sm:p-8 ${wide ? 'lg:max-w-xl lg:justify-self-end' : ''}`}>
            <h2 className="text-2xl font-bold">{title}</h2>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-slate-400">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
