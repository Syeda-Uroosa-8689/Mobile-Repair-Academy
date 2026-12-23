import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, Linkedin, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

export default function Footer() {
  const { settings } = useSettings();
  const socials = [
    { icon: Facebook, url: settings?.social?.facebook },
    { icon: Instagram, url: settings?.social?.instagram },
    { icon: Youtube, url: settings?.social?.youtube },
    { icon: Linkedin, url: settings?.social?.linkedin }
  ].filter((s) => s.url);

  return (
    <footer className="relative border-t border-white/10 bg-navy-950">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">
            {settings?.footerText || 'Practical, career-focused mobile repairing and chip-level training. Learn on real devices from working technicians.'}
          </p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2.5">
              {socials.map(({ icon: Icon, url }) => (
                <a key={url} href={url} target="_blank" rel="noreferrer" aria-label="Social media" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-electric-400/50 hover:bg-electric-500/15 hover:text-electric-300"><Icon size={16} /></a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            {[['Home', '/'], ['About Us', '/about'], ['Courses', '/courses'], ['Class Schedule', '/schedule'], ['Gallery', '/gallery'], ['Contact', '/contact']].map(([label, to]) => (
              <li key={to}><Link to={to} className="transition hover:text-electric-300">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Student Zone</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link to="/register" className="transition hover:text-electric-300">New Registration</Link></li>
            <li><Link to="/login" className="transition hover:text-electric-300">Student Login</Link></li>
            <li><Link to="/student" className="transition hover:text-electric-300">Student Dashboard</Link></li>
            <li><Link to="/schedule" className="transition hover:text-electric-300">Upcoming Classes</Link></li>
            <li><Link to="/contact" className="inline-flex items-center gap-1 transition hover:text-electric-300">Talk to a Counsellor <ArrowRight size={13} /></Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-electric-400" /><span>{settings?.address || '2nd Floor, Tech Plaza, MG Road, Bengaluru, Karnataka 560001'}</span></li>
            <li className="flex gap-2.5"><Phone size={16} className="mt-0.5 shrink-0 text-electric-400" /><a href={`tel:${settings?.phone || '+919876543210'}`} className="hover:text-electric-300">{settings?.phone || '+91 98765 43210'}</a></li>
            <li className="flex gap-2.5"><Mail size={16} className="mt-0.5 shrink-0 text-electric-400" /><a href={`mailto:${settings?.email || 'hello@mobilerepairacademy.in'}`} className="break-all hover:text-electric-300">{settings?.email || 'hello@mobilerepairacademy.in'}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.academyName || 'Mobile Repair Academy'}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/admin/login" className="transition hover:text-slate-300">Admin Portal</Link>
            <Link to="/contact" className="transition hover:text-slate-300">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
