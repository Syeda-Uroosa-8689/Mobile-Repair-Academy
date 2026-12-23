import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle, Wrench, Cpu, ShieldCheck, Users, BadgeCheck, Clock, Sparkles, Star, Quote, PhoneCall, GraduationCap, CalendarDays, Award } from 'lucide-react';
import { api, mediaUrl } from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import CourseCard from '../components/CourseCard.jsx';
import ClassCard from '../components/ClassCard.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import StatCounter from '../components/StatCounter.jsx';
import ContactDetails from '../components/ContactDetails.jsx';

const reasons = [
  { icon: Wrench, title: 'Hands-On From Day One', text: 'Every session is spent on real phones and motherboards — not slides or simulations. You learn by doing.' },
  { icon: Cpu, title: 'Chip-Level Expertise', text: 'Go far beyond screen and battery replacement. Master BGA rework, schematic reading, and board-level diagnosis.' },
  { icon: Users, title: 'Small Batches, Real Attention', text: 'Limited seats per batch mean your instructor knows your progress and guides you personally at every step.' },
  { icon: ShieldCheck, title: 'Career & Business Support', text: 'Learn how to price repairs, handle customers, and source parts — skills that turn training into income.' },
  { icon: BadgeCheck, title: 'Recognised Certification', text: 'Graduate with a practical certificate that proves your bench skills to employers and customers.' },
  { icon: Clock, title: 'Flexible Batch Timings', text: 'Weekday and weekend batches with online and offline options so training fits around your schedule.' }
];

const testimonials = [
  { name: 'Rahul Verma', course: 'Advanced Motherboard Repair', text: 'I joined with zero electronics background. Six weeks later I was diagnosing dead boards on my own bench. The instructors make you practice until it becomes second nature.', rating: 5 },
  { name: 'Sneha Patil', course: 'Smartphone Hardware & Software', text: 'The small batch size made all the difference. Every doubt was cleared on the spot, and the real-device practice gave me the confidence to start taking repair jobs.', rating: 5 },
  { name: 'Arjun Nair', course: 'Chip-Level Repair Program', text: 'The chip-level section is the real deal. Microscope work, hot air rework, fault tracing — everything was hands-on. I now run a small service shop of my own.', rating: 5 }
];

export default function Home() {
  const { settings } = useSettings();
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [classes, setClasses] = useState([]);
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    api.get('/settings/public-stats').then(({ data }) => setStats(data.stats)).catch(() => {});
    api.get('/courses', { params: { limit: 100 } }).then(({ data }) => {
      const list = data.courses || [];
      setFeatured([...list.filter((c) => c.featured), ...list.filter((c) => !c.featured)].slice(0, 3));
    }).catch(() => {});
    api.get('/classes').then(({ data }) => setClasses((data.classes || []).slice(0, 3))).catch(() => {});
    api.get('/gallery').then(({ data }) => setGallery((data.images || []).slice(0, 6))).catch(() => {});
  }, []);

  const heroTitle = settings?.heroTitle || 'Turn Broken Phones Into a Professional Career.';
  const words = heroTitle.trim().split(/\s+/);
  const lead = words.slice(0, Math.max(words.length - 2, 0)).join(' ');
  const tail = words.slice(Math.max(words.length - 2, 0)).join(' ');

  const statCards = [
    { value: stats?.studentsTrained ?? 0, suffix: '+', label: 'Students Trained', icon: GraduationCap },
    { value: stats?.totalCourses ?? 0, label: 'Career Courses', icon: Wrench },
    { value: stats?.upcomingClasses ?? 0, label: 'Upcoming Classes', icon: CalendarDays },
    { value: stats?.confirmedEnrollments ?? 0, suffix: '+', label: 'Confirmed Enrollments', icon: Award }
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative flex min-h-[calc(100vh-4.5rem)] items-center overflow-hidden">
        <img src="/images/hero-technician.jpg" alt="Technician repairing a smartphone motherboard" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/60" />
        <div className="pointer-events-none absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-electric-500/20 blur-[110px]" />
        <div className="container-x relative grid items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-4 py-1.5 text-xs font-bold text-electric-300 backdrop-blur">
              <Sparkles size={13} /> India's Practical Mobile Repair Academy
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.08 }} className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {lead ? <>{lead} <span className="text-gradient">{tail}</span></> : <span className="text-gradient">{tail}</span>}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.18 }} className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {settings?.heroSubtitle || 'Hands-on mobile repairing courses taught by working technicians. Learn on real motherboards, master diagnostic tools, and build the confidence to repair anything.'}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.28 }} className="mt-8 flex flex-wrap gap-3">
              <Link to="/courses" className="btn-accent !px-6 !py-3.5 text-sm">Explore Courses <ArrowRight size={17} /></Link>
              <Link to="/register" className="btn-outline !px-6 !py-3.5 text-sm"><PlayCircle size={17} /> Register Now</Link>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck size={15} className="text-electric-400" /> Certificate on completion</span>
              <span className="inline-flex items-center gap-1.5"><Wrench size={15} className="text-electric-400" /> 100% practical training</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-electric-400" /> Online & offline batches</span>
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="hidden lg:block">
            <div className="glass ml-auto max-w-sm rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500 text-navy-950"><PhoneCall size={22} /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Admissions Open</p>
                  <p className="text-lg font-bold text-white">New Batches Starting Soon</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {['Real devices & lab tools provided', 'Small batches with personal mentoring', 'Online & offline class options', 'QR/UPI payment with verified enrolment'].map((item) => (
                  <p key={item} className="flex items-start gap-2.5 text-sm text-slate-200"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-electric-300" />{item}</p>
                ))}
              </div>
              <Link to="/courses" className="btn-primary mt-6 w-full">Find Your Course <ArrowRight size={15} /></Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="relative z-10 border-b border-white/10 bg-navy-900/70">
        <div className="container-x -mt-0 grid grid-cols-2 gap-4 py-8 lg:grid-cols-4">
          {statCards.map(({ value, suffix, label, icon }) => <StatCounter key={label} value={value} suffix={suffix || ''} label={label} icon={icon} />)}
        </div>
      </section>

      {/* INTRO */}
      <section className="section">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative">
              <img src="/images/about-workshop.jpg" alt="Students practicing mobile repair in the academy lab" className="aspect-[4/3] w-full rounded-3xl border border-white/10 object-cover" />
              <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-navy-900/95 px-5 py-4 shadow-card backdrop-blur">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-electric-500/20 text-electric-300"><Wrench size={20} /></span>
                <div><p className="font-display text-xl font-bold text-white">Learn by Doing</p><p className="text-xs text-slate-400">Real devices · Real faults</p></div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading eyebrow="Welcome to Mobile Repair Academy" title="We don't just teach repairs. We build technicians." subtitle="Mobile Repair Academy is a specialist training institute for aspiring mobile repair technicians. Our lab-based programs are built around real devices, current smartphone architectures, and the diagnostic habits that employers and customers expect." />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {['Diagnose faults logically', 'Work with pro-grade tools', 'Repair at component level', 'Start your own repair business'].map((item) => (
                <p key={item} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-slate-200"><BadgeCheck size={16} className="shrink-0 text-electric-400" />{item}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary">Learn More About Us <ArrowRight size={15} /></Link>
              <Link to="/register" className="btn-ghost">Apply for Admission</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section className="border-y border-white/10 bg-navy-900/40 py-16 sm:py-20">
        <div className="container-x">
          <div className="mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Popular Programs" title="Featured Courses" subtitle="Practical, career-focused programs designed to take you from beginner to confident repair technician." />
            <Link to="/courses" className="btn-outline btn-sm shrink-0">View All Courses <ArrowRight size={14} /></Link>
          </div>
          {featured.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.map((course, i) => <CourseCard key={course._id} course={course} index={i} />)}</div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]" />)}</div>
          )}
        </div>
      </section>

      {/* UPCOMING CLASSES */}
      <section className="section">
        <div className="container-x">
          <div className="mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="This Week at the Academy" title="Upcoming Classes" subtitle="Live online sessions and hands-on offline workshops — join from anywhere or at our lab." />
            <Link to="/schedule" className="btn-outline btn-sm shrink-0">Full Schedule <ArrowRight size={14} /></Link>
          </div>
          {classes.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{classes.map((cls) => <ClassCard key={cls._id} cls={cls} audience="public" />)}</div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center">
              <CalendarDays size={32} className="mx-auto text-electric-400" />
              <h3 className="mt-3 text-lg font-bold">New batches are being scheduled</h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">Register for a course and you'll be notified as soon as classes are announced.</p>
              <Link to="/courses" className="btn-accent mt-5">Explore Courses</Link>
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="border-y border-white/10 bg-navy-900/40 py-16 sm:py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="Why Choose Us" title="Training that makes you job-ready" subtitle="Everything at the academy is designed around one goal — making you a skilled, confident, employable technician." />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 0.06}>
                <div className="group h-full rounded-2xl border border-white/10 bg-navy-900/70 p-6 transition hover:-translate-y-1 hover:border-electric-400/40 hover:shadow-glow">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-electric-500/15 text-electric-300 transition group-hover:bg-electric-500 group-hover:text-white"><Icon size={22} /></span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container-x">
          <SectionHeading center eyebrow="Student Stories" title="What Our Students Say" subtitle="Real words from technicians who started exactly where you are today." />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.map((t, index) => (
              <Reveal key={t.name} delay={index * 0.08}>
                <figure className="flex h-full flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6">
                  <Quote size={26} className="text-electric-400/60" />
                  <div className="mt-4 flex gap-0.5">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={14} className="fill-orange-400 text-orange-400" />)}</div>
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-slate-200">"{t.text}"</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-electric-500/20 text-sm font-bold text-electric-300">{t.name.split(' ').map((n) => n[0]).join('')}</span>
                    <span><span className="block text-sm font-bold text-white">{t.name}</span><span className="block text-xs text-slate-400">{t.course}</span></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      {gallery.length > 0 && (
        <section className="border-y border-white/10 bg-navy-900/40 py-16 sm:py-20">
          <div className="container-x">
            <div className="mb-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading eyebrow="Gallery" title="Inside the Lab" subtitle="A glimpse of our workshops, tools, and students in action." />
              <Link to="/gallery" className="btn-outline btn-sm shrink-0">View Full Gallery <ArrowRight size={14} /></Link>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {gallery.map((img, index) => (
                <Reveal key={img._id} delay={index * 0.05}>
                  <Link to="/gallery" className="group relative block overflow-hidden rounded-2xl border border-white/10">
                    <img src={mediaUrl(img.image)} alt={img.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-navy-950/85 to-transparent" />
                    <span className="absolute bottom-3 left-3 right-3 text-xs font-bold text-white">{img.title}</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section className="section">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <SectionHeading eyebrow="Get in Touch" title="Have Questions? Talk to Our Counsellors." subtitle="Whether you're a complete beginner or want to upgrade to chip-level skills, we'll help you choose the right course and batch." />
              <div className="mt-6"><ContactDetails /></div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-accent">Send a Message <ArrowRight size={15} /></Link>
                <Link to="/register" className="btn-outline">Register Now</Link>
              </div>
            </div>
            <Reveal delay={0.1}>
              <div className="relative h-full min-h-[340px] overflow-hidden rounded-3xl border border-white/10">
                <img src="/images/course-repair.jpg" alt="Precision mobile repair work" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="text-xs font-bold uppercase tracking-wider text-electric-300">Visit Our Academy</p>
                  <p className="mt-2 max-w-md text-lg font-bold leading-snug text-white">{settings?.address || '2nd Floor, Tech Plaza, MG Road, Bengaluru, Karnataka 560001'}</p>
                  <p className="mt-1 text-sm text-slate-300">Walk in Mon – Sat, 10:00 AM to 7:00 PM IST for a free lab tour.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
