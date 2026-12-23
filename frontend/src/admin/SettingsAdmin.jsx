import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Upload, RefreshCw, Building2, Home, BookOpenText, PhoneCall, Share2, Image as ImageIcon } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import PageLoader from '../components/Spinner.jsx';

const empty = {
  academyName: '', tagline: '', heroTitle: '', heroSubtitle: '', about: '', mission: '', vision: '',
  phone: '', email: '', address: '', social: { facebook: '', instagram: '', youtube: '', linkedin: '' }
};

function Card({ icon: Icon, title, hint, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Icon size={18} className="text-electric-300" /> {title}</h2>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

export default function SettingsAdmin() {
  const { settings, setSettings, refresh } = useSettings();
  const [form, setForm] = useState(empty);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoBusy, setLogoBusy] = useState(false);
  const logoRef = useRef(null);

  useEffect(() => {
    if (!settings) return;
    setForm({
      ...empty,
      academyName: settings.academyName || '', tagline: settings.tagline || '', heroTitle: settings.heroTitle || '', heroSubtitle: settings.heroSubtitle || '',
      about: settings.about || '', mission: settings.mission || '', vision: settings.vision || '', phone: settings.phone || '', email: settings.email || '', address: settings.address || '',
      social: { ...empty.social, ...(settings.social || {}) }
    });
    setReady(true);
  }, [settings]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setSocial = (key) => (e) => setForm((f) => ({ ...f, social: { ...f.social, [key]: e.target.value } }));

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    const urls = Object.entries(form.social).filter(([, v]) => v.trim());
    const bad = urls.find(([, v]) => !/^https?:\/\/\S+$/i.test(v.trim()));
    if (bad) { toast.error(`The ${bad[0]} link must start with http:// or https://`); return; }
    setBusy(true);
    try {
      const res = await adminApi.put('/settings', { ...form, social: Object.fromEntries(Object.entries(form.social).map(([k, v]) => [k, v.trim()])) });
      setSettings(res.data.settings); toast.success('Website settings saved. The public site updates immediately.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const pickLogo = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { toast.error('Logo must be JPG, PNG or WEBP.'); e.target.value = ''; return; }
    setLogoFile(f); setLogoPreview(URL.createObjectURL(f));
  };

  const uploadLogo = async () => {
    if (!logoFile) { toast.error('Choose a logo image first.'); return; }
    setLogoBusy(true);
    try {
      const fd = new FormData(); fd.append('logo', logoFile);
      const res = await adminApi.post('/settings/logo', fd);
      setSettings(res.data.settings); setLogoFile(null); setLogoPreview(''); if (logoRef.current) logoRef.current.value = '';
      toast.success('Academy logo updated.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setLogoBusy(false); }
  };

  if (!ready || !settings) return <PageLoader label="Loading website settings…" />;
  const logoSrc = logoPreview || (settings.logo ? mediaUrl(settings.logo) : '');

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">Website Settings</h1><p className="mt-1 text-sm text-slate-400">Control the academy name, homepage content and contact details shown across the public website.</p></div>
        <div className="flex shrink-0 gap-2"><button type="button" onClick={refresh} className="btn-outline btn-sm"><RefreshCw size={14} /> Reload</button><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : 'Save All Settings'}</button></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card icon={ImageIcon} title="Academy Logo" hint="Shown in the navigation bar, footer, dashboards and invoices. PNG with transparent background works best.">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-navy-950">{logoSrc ? <img src={logoSrc} alt="Academy logo preview" className="h-full w-full object-contain p-2" /> : <Building2 size={30} className="text-slate-600" />}</div>
            <div className="space-y-2">
              <input ref={logoRef} id="logo-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pickLogo} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => logoRef.current?.click()} className="btn-outline btn-sm"><Upload size={14} /> Choose Logo</button>
                <button type="button" onClick={uploadLogo} disabled={logoBusy || !logoFile} className="btn-primary btn-sm disabled:opacity-50">{logoBusy ? 'Uploading…' : settings.logo ? 'Replace Logo' : 'Upload Logo'}</button>
              </div>
              {logoFile && <p className="text-[11px] text-amber-300">Preview shown — press “{settings.logo ? 'Replace Logo' : 'Upload Logo'}” to save it.</p>}
            </div>
          </div>
        </Card>

        <Card icon={Building2} title="Identity & Branding">
          <div><label className="field-label" htmlFor="s-name">Academy Name *</label><input id="s-name" className="input" required minLength={2} maxLength={100} value={form.academyName} onChange={set('academyName')} /></div>
          <div><label className="field-label" htmlFor="s-tag">Tagline</label><input id="s-tag" className="input" maxLength={180} value={form.tagline} onChange={set('tagline')} placeholder="Short line shown under the academy name" /></div>
        </Card>

        <Card icon={Home} title="Homepage Hero" hint="The first thing visitors read. Keep the title punchy and the subtitle to one or two sentences.">
          <div><label className="field-label" htmlFor="s-ht">Hero Title</label><input id="s-ht" className="input" maxLength={180} value={form.heroTitle} onChange={set('heroTitle')} /></div>
          <div><label className="field-label" htmlFor="s-hs">Hero Subtitle</label><textarea id="s-hs" className="input min-h-[92px]" maxLength={600} value={form.heroSubtitle} onChange={set('heroSubtitle')} /></div>
        </Card>

        <Card icon={BookOpenText} title="About, Mission & Vision" hint="Shown on the About page and homepage introduction. One paragraph per field.">
          <div><label className="field-label" htmlFor="s-about">About the Academy</label><textarea id="s-about" className="input min-h-[110px]" maxLength={4000} value={form.about} onChange={set('about')} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label" htmlFor="s-mission">Mission</label><textarea id="s-mission" className="input min-h-[100px]" maxLength={1500} value={form.mission} onChange={set('mission')} /></div>
            <div><label className="field-label" htmlFor="s-vision">Vision</label><textarea id="s-vision" className="input min-h-[100px]" maxLength={1500} value={form.vision} onChange={set('vision')} /></div>
          </div>
        </Card>

        <Card icon={PhoneCall} title="Contact Details" hint="Displayed in the footer, Contact page and student dashboards.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="field-label" htmlFor="s-phone">Phone Number *</label><input id="s-phone" className="input" required minLength={7} maxLength={20} value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" /></div>
            <div><label className="field-label" htmlFor="s-email">Email Address *</label><input id="s-email" type="email" className="input" required value={form.email} onChange={set('email')} placeholder="admissions@example.com" /></div>
          </div>
          <div><label className="field-label" htmlFor="s-addr">Academy Address *</label><textarea id="s-addr" className="input min-h-[72px]" required maxLength={300} value={form.address} onChange={set('address')} /></div>
        </Card>

        <Card icon={Share2} title="Social Media Links" hint="Leave a field empty to hide that icon from the footer.">
          {[['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn']].map(([key, label]) => (
            <div key={key}><label className="field-label" htmlFor={`s-${key}`}>{label} URL</label><input id={`s-${key}`} type="url" className="input" value={form.social[key]} onChange={setSocial(key)} placeholder={`https://www.${key}.com/your-academy`} /></div>
          ))}
        </Card>
      </div>

      <div className="flex justify-end"><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : 'Save All Settings'}</button></div>
    </form>
  );
}
