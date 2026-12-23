import { useRef } from 'react';
import { useInView } from 'framer-motion';
import useCountUp from '../hooks/useCountUp.js';

export default function StatCounter({ value, label, prefix = '', suffix = '', icon: Icon }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const count = useCountUp(value, inView, 1800);
  return (
    <div ref={ref} className="text-center sm:text-left">
      <div className="flex items-center justify-center gap-2 sm:justify-start">
        {Icon && <Icon size={18} className="text-orange-400" />}
        <span className="font-display text-3xl font-bold text-white sm:text-4xl">{prefix}{count.toLocaleString('en-IN')}{suffix}</span>
      </div>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
  );
}
