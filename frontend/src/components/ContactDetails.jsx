import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';

export default function ContactDetails() {
  const { settings } = useSettings();
  const items = [
    { icon: MapPin, label: 'Academy Address', value: settings?.address || '2nd Floor, Tech Plaza, MG Road, Bengaluru, Karnataka 560001' },
    { icon: Phone, label: 'Phone', value: settings?.phone || '+91 98765 43210', href: `tel:${(settings?.phone || '').replace(/\s+/g, '')}` },
    { icon: Mail, label: 'Email', value: settings?.email || 'hello@mobilerepairacademy.in', href: `mailto:${settings?.email || 'hello@mobilerepairacademy.in'}` },
    { icon: Clock, label: 'Office Hours', value: 'Mon – Sat · 10:00 AM to 7:00 PM IST' }
  ];
  return (
    <div className="space-y-4">
      {items.map(({ icon: Icon, label, value, href }) => (
        <div key={label} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-electric-500/15 text-electric-300"><Icon size={19} /></span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
            {href ? <a href={href} className="mt-0.5 block text-sm font-semibold text-white hover:text-electric-300">{value}</a> : <p className="mt-0.5 text-sm font-semibold leading-relaxed text-white">{value}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
