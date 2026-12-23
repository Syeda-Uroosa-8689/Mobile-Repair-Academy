import { CalendarDays, Clock, MapPin, UserRound, Video, ExternalLink, IndianRupee } from 'lucide-react';
import { formatDate, formatTime, classBadge, modeBadge, mapsUrl } from '../utils/helpers.js';
import { mediaUrl } from '../services/api.js';

export default function ClassCard({ cls, audience = 'public', children, compact = false }) {
  const courseTitle = cls.course?.title || 'Academy class';
  const isOnline = cls.mode === 'ONLINE';
  const isLive = cls.status === 'LIVE NOW';
  const isCancelled = cls.status === 'CANCELLED';

  return (
    <article className={`flex flex-col overflow-hidden rounded-2xl border bg-navy-800/70 shadow-card transition ${isLive ? 'border-emerald-400/50 shadow-emerald-500/10' : 'border-white/10'} ${compact ? '' : 'h-full'}`}>
      {!compact && (
        <div className="relative h-36 overflow-hidden bg-gradient-to-br from-navy-600 to-navy-800">
          {cls.image ? (
            <img src={mediaUrl(cls.image)} alt={cls.title} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="h-full w-full object-cover opacity-80" />
          ) : (
            <div className="grid-bg flex h-full w-full items-center justify-center">{isOnline ? <Video size={42} className="text-electric-400/60" /> : <MapPin size={42} className="text-orange-400/60" />}</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy-800 via-navy-950/20 to-transparent" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <span className={classBadge[cls.status] || 'badge-slate'}>{isLive && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />}{cls.status}</span>
            <span className={modeBadge[cls.mode] || 'badge-slate'}>{isOnline ? <Video size={11} /> : <MapPin size={11} />}{cls.mode}</span>
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {compact && (
          <div className="mb-2 flex flex-wrap gap-2">
            <span className={classBadge[cls.status] || 'badge-slate'}>{cls.status}</span>
            <span className={modeBadge[cls.mode] || 'badge-slate'}>{cls.mode}</span>
          </div>
        )}
        <p className="text-[11px] font-bold uppercase tracking-wider text-electric-300">{courseTitle}</p>
        <h3 className="mt-1 text-base font-bold leading-snug">{cls.title}</h3>
        {!compact && cls.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">{cls.description}</p>}
        <div className="mt-4 space-y-2 text-xs font-semibold text-slate-300">
          <p className="flex items-center gap-2"><CalendarDays size={14} className="text-electric-400" />{formatDate(cls.date, { weekday: 'short' })}</p>
          <p className="flex items-center gap-2"><Clock size={14} className="text-electric-400" />{formatTime(cls.startTime)} – {formatTime(cls.endTime)} <span className="text-slate-500">IST</span></p>
          <p className="flex items-center gap-2"><UserRound size={14} className="text-electric-400" />{cls.instructor}</p>
          {cls.course?.fees !== undefined && audience === 'public' && <p className="flex items-center gap-1.5"><IndianRupee size={13} className="text-orange-400" />{Number(cls.course.fees).toLocaleString('en-IN')} · {cls.course.duration}</p>}
        </div>

        {isCancelled && cls.cancelReason && (
          <p className="mt-3 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs text-red-200">Cancelled: {cls.cancelReason}</p>
        )}
        {cls.rescheduleNote && !isCancelled && (
          <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">Rescheduled: {cls.rescheduleNote}</p>
        )}

        {audience !== 'admin' && (
          <div className="mt-4 pt-1">
            {isOnline ? (
              audience === 'student' && !isCancelled && cls.status !== 'COMPLETED' ? (
                cls.canJoin && cls.meetingLink ? (
                  <a href={cls.meetingLink} target="_blank" rel="noreferrer" className="btn-primary btn-sm w-full"><Video size={14} /> Join Class <ExternalLink size={12} /></a>
                ) : (
                  <button type="button" disabled className="btn-outline btn-sm w-full"><Video size={14} />{cls.status === 'UPCOMING' ? 'Join link opens when class starts' : 'Class link unavailable'}</button>
                )
              ) : null
            ) : cls.location && !isCancelled ? (
              <a href={mapsUrl(cls.location)} target="_blank" rel="noreferrer" className="btn-outline btn-sm w-full"><MapPin size={14} /> View Location <ExternalLink size={12} /></a>
            ) : null}
          </div>
        )}
        {children && <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">{children}</div>}
      </div>
    </article>
  );
}
