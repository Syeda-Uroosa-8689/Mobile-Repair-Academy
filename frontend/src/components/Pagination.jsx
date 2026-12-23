import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i).filter((n) => n <= pages);
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 px-4 py-3 sm:flex-row">
      <p className="text-xs text-slate-400">Page <strong className="text-slate-200">{page}</strong> of <strong className="text-slate-200">{pages}</strong> · {total} total</p>
      <div className="flex items-center gap-1">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-electric-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={15} /></button>
        {nums.map((n) => (
          <button key={n} type="button" onClick={() => onPage(n)} className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold transition ${n === page ? 'bg-electric-500 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>{n}</button>
        ))}
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-electric-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next page"><ChevronRight size={15} /></button>
      </div>
    </div>
  );
}
