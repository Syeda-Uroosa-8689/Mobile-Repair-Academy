import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { QrCode, Upload, Save, RefreshCw, Smartphone, ShieldCheck } from 'lucide-react';
import { adminApi, apiError, mediaUrl } from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import PageLoader from '../components/Spinner.jsx';

export default function QrAdmin() {
  const { settings, setSettings, refresh } = useSettings();
  const [form, setForm] = useState({ upiId: '', paymentInstructions: '' });
  const [ready, setReady] = useState(false);
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!settings) return;
    setForm({ upiId: settings.upiId || '', paymentInstructions: settings.paymentInstructions || '' });
    setReady(true);
  }, [settings]);

  const saveText = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (form.upiId && !/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(form.upiId.trim())) { toast.error('Enter a valid UPI ID, e.g. academy@upi'); return; }
    setBusy(true);
    try {
      const res = await adminApi.put('/settings', { upiId: form.upiId.trim(), paymentInstructions: form.paymentInstructions.trim() });
      setSettings(res.data.settings); toast.success('UPI ID and payment instructions saved.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  const pickQr = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { toast.error('QR image must be JPG, PNG or WEBP.'); e.target.value = ''; return; }
    setQrFile(f); setQrPreview(URL.createObjectURL(f));
  };

  const uploadQr = async () => {
    if (!qrFile) { toast.error('Choose a QR code image first.'); return; }
    setBusy(true);
    try {
      const fd = new FormData(); fd.append('qr', qrFile);
      const res = await adminApi.post('/settings/qr', fd);
      setSettings(res.data.settings); setQrFile(null); setQrPreview(''); if (fileRef.current) fileRef.current.value = '';
      toast.success('Payment QR code updated.');
    } catch (err) { toast.error(apiError(err)); }
    finally { setBusy(false); }
  };

  if (!ready || !settings) return <PageLoader label="Loading payment settings…" />;
  const currentQr = qrPreview || (settings.qrCodeImage ? mediaUrl(settings.qrCodeImage) : '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold sm:text-3xl">QR & UPI Management</h1><p className="mt-1 text-sm text-slate-400">Students see this QR code, UPI ID and instructions on the payment step after registration.</p></div>
        <button type="button" onClick={refresh} className="btn-outline btn-sm shrink-0"><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 xl:col-span-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><QrCode size={18} className="text-electric-300" /> Academy Payment QR Code</h2>
          <p className="mt-1 text-xs text-slate-400">Upload the UPI QR image from your payment app (GPay / PhonePe / Paytm / bank UPI). JPG, PNG or WEBP, max 5 MB.</p>
          <div className="mt-4 flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-3">
            {currentQr ? <img src={currentQr} alt="Academy UPI QR code" className="h-full w-full rounded-xl bg-white object-contain p-2" /> : <div className="text-center text-slate-500"><QrCode size={46} className="mx-auto mb-2 opacity-50" /><p className="text-sm">No QR code uploaded yet</p><p className="text-[11px]">Students cannot pay until you upload one.</p></div>}
          </div>
          <input ref={fileRef} id="qr-file" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pickQr} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="btn-outline btn-sm"><Upload size={14} /> {settings.qrCodeImage ? 'Choose New QR' : 'Choose QR Image'}</button>
            <button type="button" onClick={uploadQr} disabled={busy || !qrFile} className="btn-primary btn-sm disabled:opacity-50">{busy ? 'Uploading…' : settings.qrCodeImage ? 'Replace QR Code' : 'Upload QR Code'}</button>
          </div>
          {qrPreview && settings.qrCodeImage && <p className="mt-2 text-[11px] text-amber-300">Preview shown above — press “Replace QR Code” to save it.</p>}
          {settings.qrCodeImage && <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-300"><ShieldCheck size={13} /> Replacements are instant; the old image is removed from the server.</p>}
        </section>

        <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 xl:col-span-3">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Smartphone size={18} className="text-electric-300" /> UPI Details & Instructions</h2>
          <form onSubmit={saveText} className="mt-4 space-y-4">
            <div><label className="field-label" htmlFor="upi">Academy UPI ID</label><input id="upi" className="input" value={form.upiId} onChange={(e) => setForm((f) => ({ ...f, upiId: e.target.value }))} placeholder="e.g. mobilerepairacademy@okicici" maxLength={80} /><p className="mt-1.5 text-[11px] text-slate-500">Shown next to the QR code so students can also pay by typing the UPI ID.</p></div>
            <div><label className="field-label" htmlFor="pinstr">Payment Instructions for Students</label><textarea id="pinstr" className="input min-h-[150px]" maxLength={2000} value={form.paymentInstructions} onChange={(e) => setForm((f) => ({ ...f, paymentInstructions: e.target.value }))} placeholder="1. Scan the QR code and pay the exact course fee.&#10;2. Copy the UTR / Transaction ID from your payment app.&#10;3. Upload a clear screenshot and submit for verification." /><p className="mt-1.5 text-[11px] text-slate-500">Write one instruction per line. These appear on the student payment page.</p></div>
            <div className="rounded-xl border border-electric-400/20 bg-electric-500/5 p-3 text-xs leading-relaxed text-slate-300"><strong className="text-white">Verification policy:</strong> a submitted screenshot never confirms a payment automatically. Every payment stays <span className="font-bold text-amber-300">PENDING</span> until an admin approves it in Payment Management, and duplicate transaction IDs are blocked by the server.</div>
            <div className="flex justify-end"><button type="submit" disabled={busy} className="btn-primary btn-sm disabled:opacity-60"><Save size={15} /> {busy ? 'Saving…' : 'Save UPI Details'}</button></div>
          </form>
        </section>
      </div>
    </div>
  );
}
