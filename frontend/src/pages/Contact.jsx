import { useState } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Send, MessageSquare, Facebook, Instagram, Youtube, Linkedin, CheckCircle2 } from 'lucide-react';
import { api, apiError } from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import ContactDetails from '../components/ContactDetails.jsx';

const socialIcons = { facebook: Facebook, instagram: Instagram, youtube: Youtube, linkedin: Linkedin };
const empty = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const { settings } = useSettings();
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/contact', form);
      toast.success(data.message || 'Message sent successfully.');
      setSent(true);
      setForm(empty);
    } catch (err) { toast.error(apiError(err)); } finally { setSending(false); }
  };

  const socials = Object.entries(settings?.social || {}).filter(([, url]) => url);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/images/about-workshop.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/92 to-navy-900/70" />
        <div className="container-x relative py-16 sm:py-20">
          <span className="eyebrow"><MessageSquare size={13} /> Contact Us</span>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">We're Here to <span className="text-gradient">Help You Start</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">Questions about a course, batch timings, or fees? Send us a message and our team will get back to you within one working day.</p>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-3xl border border-white/10 bg-navy-900/60 p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Send a Message</h2>
            <p className="mt-1 text-sm text-slate-400">Fill in the form below and we'll respond quickly.</p>

            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
                <CheckCircle2 size={40} className="mx-auto text-emerald-400" />
                <h3 className="mt-3 text-lg font-bold text-white">Message Received!</h3>
                <p className="mt-1 text-sm text-slate-300">Thank you for reaching out. Our team will contact you shortly.</p>
                <button type="button" onClick={() => setSent(false)} className="btn-outline mt-5">Send Another Message</button>
              </motion.div>
            ) : (
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label" htmlFor="contact-name">Full Name *</label><input id="contact-name" name="name" value={form.name} onChange={change} required minLength={2} maxLength={80} className="input" placeholder="Your name" /></div>
                  <div><label className="label" htmlFor="contact-email">Email *</label><input id="contact-email" name="email" type="email" value={form.email} onChange={change} required className="input" placeholder="you@example.com" /></div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label" htmlFor="contact-phone">Phone (optional)</label><input id="contact-phone" name="phone" type="tel" value={form.phone} onChange={change} className="input" placeholder="+91 98765 43210" /></div>
                  <div><label className="label" htmlFor="contact-subject">Subject *</label><input id="contact-subject" name="subject" value={form.subject} onChange={change} required minLength={3} maxLength={140} className="input" placeholder="Course enquiry" /></div>
                </div>
                <div><label className="label" htmlFor="contact-message">Message *</label><textarea id="contact-message" name="message" rows={5} value={form.message} onChange={change} required minLength={10} maxLength={3000} className="input resize-y" placeholder="Tell us what you'd like to know…" /></div>
                <button type="submit" disabled={sending} className="btn-accent w-full sm:w-auto"><Send size={16} /> {sending ? 'Sending…' : 'Send Message'}</button>
              </form>
            )}
          </div>

          <div className="space-y-5">
            <ContactDetails />
            {socials.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Follow Us</p>
                <div className="mt-3 flex gap-2.5">
                  {socials.map(([key, url]) => {
                    const Icon = socialIcons[key] || MessageSquare;
                    return <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={key} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-electric-400/50 hover:bg-electric-500/15 hover:text-electric-300"><Icon size={17} /></a>;
                  })}
                </div>
              </div>
            )}
            {settings?.address && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-900">
                <iframe title="Academy location map" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-56 w-full border-0" />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
