import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, subtitle, center = false, className = '' }) {
  return (
    <Reveal className={`${center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.65rem]">{title}</h2>
      {subtitle && <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}
