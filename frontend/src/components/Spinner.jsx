import { Loader2 } from 'lucide-react';

export function Spinner({ size = 22, className = '' }) {
  return <Loader2 size={size} className={`animate-spin text-electric-400 ${className}`} />;
}

export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-sm text-slate-400">
      <Spinner size={30} />
      <span>{label}</span>
    </div>
  );
}
