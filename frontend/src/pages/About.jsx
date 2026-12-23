import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Eye, Wrench, Cpu, ClipboardCheck, Users, BadgeCheck, FlaskConical, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext.jsx';
import Reveal from '../components/Reveal.jsx';
import StatCounter from '../components/StatCounter.jsx';

const methodology = [
  { icon: ClipboardCheck, title: 'Learn the Theory', text: 'Each module starts with a clear, jargon-free explanation of how the component and circuit actually work.' },
  { icon: Wrench, title: 'Watch & Practice', text: 'Instructors demonstrate on real devices, then you repeat the repair on your own bench with guided support.' },
  { icon: FlaskConical, title: 'Diagnose Real Faults', text: 'You work on customer-style faults — no-sound, charging issues, dead boards — building true troubleshooting habits.' },
  { icon: BadgeCheck, title: 'Get Certified', text: 'Complete your practical assessments and earn a certificate that demonstrates real, job-ready skills.' }
];

const facilities = [
  { image: '/images/about-workshop.jpg', title: 'Practical Repair Lab', text: 'Dedicated workstations with real smartphones and boards for every student.' },
  { image: '/images/course-tools.jpg', title: 'Professional Tooling', text: 'Soldering stations, microscope, hot air rework, multimeters, and programming tools.' },
  { image: '/images/course-motherboard.jpg', title: 'Chip-Level Section', text: 'Advanced motherboard repair practice with structured fault boards and expert guidance.' },
  { image: '/images/course-repair.jpg', title: 'Small Batch Sizes', text: 'Limited seats per batch so every student gets personal attention from the instructor.' }
];

export default function About() {
  const { settings } = useSettings();
  const about = settings?.about || 'Mobile Repair Academy is a specialist training institute for aspiring mobile repair technicians. Our lab-based programs are built around real customer devices, current smartphone architectures, and the diagnostic habits employers and customers expect.';
  const mission = settings?.mission || 'To make every student confident with a soldering iron and a multimeter — able to diagnose a fault logically, repair it cleanly, and run a trustworthy repair business.';
  const vision = settings?.vision || "To become India's most trusted practical mobile repair academy, producing skilled technicians who raise the standard of repair quality across the industry.";

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/images/about-workshop.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/70" />
        <div className="container-x relative py-16 sm:py-20">
          <span className="eyebrow">About the Academy</span>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">Where Practical Skills Meet <span className="text-gradient">Career Readiness</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">We train technicians the way a real repair shop works: hands on devices, logical diagnosis, and high standards.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="relative">
              <img src="/images/about-workshop.jpg" alt="Instructor guiding students in the repair lab" className="aspect-[4/3] w-full rounded-3xl border border-white/10 object-cover" />
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="absolute -bottom-6 -right-2 rounded-2xl border border-electric-400/30 bg-navy-900/95 p-5 shadow-glow backdrop-blur sm:right-6">
                <p className="font-display text-3xl font-bold text-electric-300">100%</p>
                <p className="text-xs font-semibold text-slate-300">Practical, hands-on training</p>
              </motion.div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">Who We Are</span>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">An academy built by working repair professionals</h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">{about}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              {['Real devices, not dummy boards', 'Industry-current syllabus', 'Small batches, personal mentoring', 'Certificate on completion'].map((item) => (
                <p key={item} className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-slate-200"><BadgeCheck size={16} className="mt-0.5 shrink-0 text-electric-400" />{item}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-white/10 bg-navy-900/40 py-16">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <Reveal><div className="h-full rounded-3xl border border-electric-400/20 bg-gradient-to-br from-electric-600/15 to-navy-900 p-7">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-electric-500/20 text-electric-300"><Target size={22} /></span>
            <h2 className="mt-5 text-2xl font-bold">Our Mission</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">{mission}</p>
          </div></Reveal>
          <Reveal delay={0.1}><div className="h-full rounded-3xl border border-orange-400/20 bg-gradient-to-br from-orange-500/10 to-navy-900 p-7">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/15 text-orange-400"><Eye size={22} /></span>
            <h2 className="mt-5 text-2xl font-bold">Our Vision</h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">{vision}</p>
          </div></Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Training Methodology</span>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">How we turn beginners into <span className="text-gradient">confident technicians</span></h2>
            <p className="mt-3 text-base text-slate-400">A structured four-step method used in every course, from beginner repairs to chip-level work.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {methodology.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={index * 0.08}>
                <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-electric-400/40 hover:bg-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-electric-500/15 text-electric-300 transition group-hover:bg-electric-500 group-hover:text-white"><Icon size={20} /></span>
                    <span className="font-display text-3xl font-bold text-white/10">0{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-navy-900/40 py-16">
        <div className="container-x">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="eyebrow">Facilities</span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">A lab designed for real practice</h2>
            </div>
            <Link to="/gallery" className="btn-outline btn-sm">See Gallery <ArrowRight size={14} /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {facilities.map(({ image, title, text }, index) => (
              <Reveal key={title} delay={index * 0.06}>
                <div className="group overflow-hidden rounded-3xl border border-white/10 bg-navy-900 transition hover:border-electric-400/40">
                  <div className="overflow-hidden">
                    <img src={image} alt={title} loading="lazy" className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x flex flex-col items-center justify-between gap-6 rounded-3xl border border-electric-400/25 bg-gradient-to-r from-electric-600/20 via-navy-800 to-navy-900 p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-2xl font-bold">Ready to train on real devices?</h2>
            <p className="mt-1 text-sm text-slate-300">Explore our courses or talk to a counsellor to pick the right starting point.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/courses" className="btn-accent">Explore Courses</Link>
            <Link to="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
