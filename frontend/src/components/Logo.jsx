import { Link } from 'react-router-dom';
import { Smartphone, Wrench } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';

export default function Logo({ compact = false, to = '/' }) {
  const { settings } = useSettings();
  const name = settings?.academyName || 'Mobile Repair Academy';
  return (
    <Link to={to} className="group inline-flex items-center gap-3">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-electric-500 to-electric-600 shadow-lg shadow-electric-500/30">
        <Smartphone size={19} className="text-white" />
        <Wrench size={11} className="absolute -bottom-0.5 -right-0.5 rounded bg-orange-500 p-0.5 text-navy-950" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-[15px] font-bold text-white">{name}</span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-electric-300">Learn · Repair · Lead</span>
        </span>
      )}
    </Link>
  );
}
