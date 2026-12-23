import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, BadgeCheck, CheckCircle2, Clock3, Copy, IndianRupee, QrCode, ShieldCheck, Smartphone, Upload, XCircle, ImagePlus, ReceiptText } from 'lucide-react';
import { api, apiError, mediaUrl } from '../services/api.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { formatDate, formatDateTime, formatINR, registrationBadge, paymentBadge, statusLabel, todayIST } from '../utils/helpers.js';
import PageLoader from '../components/Spinner.jsx';

export default function PaymentPage() {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const fileRef = useRef(null);
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ transactionId: '', amount: '', paymentDate: todayIST() });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  const load = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const [regRes, payRes] = await Promise.all([api.get('/registrations/my'), api.get('/payments/my')]);
      setRegistrations(regRes.data.registrations || []);
      setPayments(payRes.data.payments || []);
    } catch (e) { toast.error(apiError(e)); }
    finally { if (showLoader) setLoading(false); }
  };

  useEffect(() => { load(true); }, [registrationId]);

  const registration = useMemo(() => registrations.find((r) => r._id === registrationId), [registrations, registrationId]);
  const myPayments = useMemo(() => payments.filter((p) => (p.registration?._id || p.registration) === registrationId), [payments, registrationId]);
  const latest = myPayments[0] || registration?.latestPayment || null;
  const pending = latest?.status === 'pending';
  const confirmed = registration?.status === 'confirmed';
  const cancelled = registration?.status === 'cancelled';
  const rejected = latest?.status === 'rejected';

  useEffect(() => {
    if (registration && !form.amount) setForm((f) => ({ ...f, amount: String(registration.course?.fees || '') }));
  }, [registration]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const copyUpi = async () => {
    try { await navigator.clipboard.writeText(settings?.upiId || ''); toast.success('UPI ID copied'); } catch { toast.error('Could not copy. Please copy it manually.'); }
  };

  const pickFile = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) { toast.error('Only JPG, PNG, and WEBP images are allowed.'); e.target.value = ''; return; }
    if (selected.size > 5 * 1024 * 1024) { toast.error('Screenshot must be 5 MB or smaller.'); e.target.value = ''; return; }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!file) return toast.error('Please attach your payment screenshot.');
    if (form.paymentDate > todayIST()) return toast.error('Payment date cannot be in the future.');
    const amount = Number(form.amount);
    if (!amount || amount < 1) return toast.error('Please enter a valid amount paid.');
    setBusy(true);
    try {
      const body = new FormData();
      body.append('registration', registrationId);
      body.append('transactionId', form.transactionId.trim());
      body.append('amount', String(amount));
      body.append('paymentDate', form.paymentDate);
      body.append('screenshot', file);
      const { data } = await api.post('/payments', body);
      toast.success(data.message || 'Payment submitted for verification.');
      setFile(null); setPreview(''); setForm({ transactionId: '', amount: String(registration?.course?.fees || ''), paymentDate: todayIST() });
      await load();
      navigate('/student/courses');
    } catch (error) { toast.error(apiError(error)); }
    finally { setBusy(false); }
  };

  if (loading) return <PageLoader label="Loading payment details…" />;
  if (!registration) {
    return (
      <div className="rounded-2xl border border-white/10 bg-navy-900/60 p-10 text-center">
        <ReceiptText size={36} className="mx-auto text-slate-500" />
        <h1 className="mt-3 text-xl font-bold">Registration not found</h1>
        <p className="mt-1 text-sm text-slate-400">This registration does not exist or does not belong to your account.</p>
        <Link to="/student/courses" className="btn-primary mt-5">Back to My Courses</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/student/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white"><ArrowLeft size={16} /> Back to My Courses</Link>

      <div className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img src={mediaUrl(registration.course?.image) || '/images/course-repair.jpg'} alt={registration.course?.title} onError={(e) => { e.currentTarget.src = '/images/course-repair.jpg'; }} className="h-32 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-electric-300">Course Enrolment Payment</p>
            <h1 className="mt-1 font-display text-2xl font-bold">{registration.course?.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1 font-bold text-orange-300"><IndianRupee size={15} />{Number(registration.course?.fees || 0).toLocaleString('en-IN')}</span>
              <span className="text-slate-500">·</span><span>{registration.course?.duration}</span>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
            <span className={registrationBadge[registration.status] || 'badge-slate'}>Registration: {statusLabel(registration.status)}</span>
            {latest && <span className={paymentBadge[latest.status] || 'badge-slate'}>Payment: {statusLabel(latest.status)}</span>}
          </div>
        </div>
      </div>

      {confirmed && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center sm:p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-300"><BadgeCheck size={30} /></span>
          <h2 className="mt-3 text-xl font-bold text-white">Your seat is confirmed!</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-300">The academy has verified your payment and enrolled you in this course. Upcoming classes are shown in My Classes.</p>
          <Link to="/student/classes" className="btn-primary mt-5">View My Classes</Link>
        </div>
      )}

      {cancelled && (
        <div className="rounded-2xl border border-red-400/25 bg-red-500/10 p-6 text-sm text-red-200">This registration has been cancelled by the academy. Please <Link to="/contact" className="underline">contact us</Link> for assistance.</div>
      )}

      {!confirmed && !cancelled && pending && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6">
          <div className="flex items-start gap-3">
            <Clock3 size={22} className="mt-0.5 shrink-0 text-amber-300" />
            <div>
              <h2 className="text-lg font-bold text-white">Payment under verification</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">Your payment is waiting for administrator verification. You will receive a notification once it is approved or rejected. Your seat is <strong>not confirmed yet</strong>.</p>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-navy-950/60 p-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Transaction / UTR</dt><dd className="mt-1 break-all font-bold text-white">{latest.transactionId}</dd></div>
                <div className="rounded-xl bg-navy-950/60 p-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Amount Paid</dt><dd className="mt-1 font-bold text-white">{formatINR(latest.amount)}</dd></div>
                <div className="rounded-xl bg-navy-950/60 p-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Payment Date</dt><dd className="mt-1 font-bold text-white">{formatDate(latest.paymentDate)}</dd></div>
                <div className="rounded-xl bg-navy-950/60 p-3"><dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Submitted</dt><dd className="mt-1 font-bold text-white">{formatDateTime(latest.createdAt)}</dd></div>
              </dl>
              {latest.screenshot && (
                <a href={mediaUrl(latest.screenshot)} target="_blank" rel="noreferrer" className="btn-outline btn-sm mt-4"><ImagePlus size={14} /> View Submitted Screenshot</a>
              )}
            </div>
          </div>
        </div>
      )}

      {!confirmed && !cancelled && !pending && (
        <>
          {rejected && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-5">
              <XCircle size={20} className="mt-0.5 shrink-0 text-red-300" />
              <div className="text-sm text-red-100">
                <p className="font-bold">Previous payment was rejected</p>
                <p className="mt-0.5 text-xs leading-relaxed text-red-200/90">Reason: {latest.rejectionReason || registration.rejectionReason || 'Not provided'} {latest.transactionId ? `(UTR: ${latest.transactionId})` : ''}. Please check your transaction details and submit the correct payment proof below.</p>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <section className="rounded-2xl border border-electric-400/25 bg-gradient-to-b from-electric-600/15 to-navy-900/70 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-electric-300"><QrCode size={19} /><h2 className="text-lg font-bold text-white">Pay via UPI QR</h2></div>
              <p className="mt-1 text-xs text-slate-400">Scan this QR with any UPI app (GPay, PhonePe, Paytm, BHIM) and pay the exact course fee.</p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white p-3 shadow-glow">
                {settings?.qrCodeImage ? (
                  <img src={mediaUrl(settings.qrCodeImage)} alt="Academy UPI payment QR code" className="mx-auto aspect-square w-full max-w-[260px] rounded-xl object-contain" />
                ) : (
                  <div className="grid aspect-square w-full max-w-[260px] mx-auto place-items-center rounded-xl bg-slate-100 text-center text-xs font-semibold text-slate-500">QR code not uploaded yet.<br />Contact the academy to pay.</div>
                )}
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-navy-950/60 px-4 py-3">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Amount</dt>
                  <dd className="font-display text-xl font-bold text-orange-300">{formatINR(registration.course?.fees)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-navy-950/60 px-4 py-3">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">UPI ID</dt>
                  <dd className="flex min-w-0 items-center gap-2"><span className="truncate font-bold text-white">{settings?.upiId || 'Not configured'}</span>{settings?.upiId && <button type="button" onClick={copyUpi} className="shrink-0 rounded-lg p-1.5 text-electric-300 hover:bg-white/10" aria-label="Copy UPI ID"><Copy size={14} /></button>}</dd>
                </div>
                <div className="rounded-xl bg-navy-950/60 px-4 py-3">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Payee Name</dt>
                  <dd className="mt-1 font-bold text-white">{settings?.academyName || 'Mobile Repair Academy'}</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                <p className="mb-1 font-bold text-amber-200">Payment instructions</p>
                <p className="whitespace-pre-line">{settings?.paymentInstructions || '1. Scan the QR code and pay the exact course fee.\n2. Take a screenshot of the successful payment.\n3. Note the transaction ID / UTR number.\n4. Submit the details in the form beside this panel.'}</p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-orange-300"><Smartphone size={19} /><h2 className="text-lg font-bold text-white">Submit Payment Proof</h2></div>
              <p className="mt-1 text-xs text-slate-400">After paying, enter the transaction details below. The academy will verify and confirm your seat.</p>

              <form onSubmit={submit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="transactionId" className="field-label">Transaction ID / UTR Number</label>
                  <input id="transactionId" required minLength={6} maxLength={80} className="input" placeholder="e.g. 412345678901" value={form.transactionId} onChange={(e) => setForm((f) => ({ ...f, transactionId: e.target.value }))} />
                  <p className="mt-1.5 text-[11px] text-slate-500">Find this in your UPI app's payment history. Each UTR can be submitted only once.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="amount" className="field-label">Amount Paid (₹)</label>
                    <input id="amount" required type="number" min="1" step="0.01" className="input" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
                  </div>
                  <div>
                    <label htmlFor="paymentDate" className="field-label">Payment Date</label>
                    <input id="paymentDate" required type="date" max={todayIST()} className="input [color-scheme:dark]" value={form.paymentDate} onChange={(e) => setForm((f) => ({ ...f, paymentDate: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="field-label" htmlFor="screenshot">Payment Screenshot</label>
                  <input ref={fileRef} id="screenshot" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pickFile} />
                  {preview ? (
                    <div className="flex items-center gap-4 rounded-xl border border-electric-400/30 bg-navy-950/60 p-3">
                      <img src={preview} alt="Payment screenshot preview" className="h-20 w-16 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{file?.name}</p>
                        <p className="text-xs text-slate-500">{file ? `${(file.size / 1024).toFixed(0)} KB` : ''} · JPG, PNG or WEBP up to 5 MB</p>
                        <div className="mt-2 flex gap-2">
                          <button type="button" onClick={() => fileRef.current?.click()} className="text-xs font-bold text-electric-300 hover:text-electric-400">Change</button>
                          <button type="button" onClick={() => { setFile(null); if (preview) URL.revokeObjectURL(preview); setPreview(''); if (fileRef.current) fileRef.current.value = ''; }} className="text-xs font-bold text-red-300 hover:text-red-200">Remove</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-navy-950/50 px-4 py-7 text-center transition hover:border-electric-400/50 hover:bg-electric-500/5">
                      <Upload size={22} className="text-electric-400" />
                      <span className="text-sm font-semibold text-slate-200">Click to upload payment screenshot</span>
                      <span className="text-[11px] text-slate-500">JPG, PNG or WEBP · max 5 MB</span>
                    </button>
                  )}
                </div>
                <button type="submit" disabled={busy} className="btn-accent w-full disabled:cursor-not-allowed disabled:opacity-60">
                  {busy ? 'Submitting…' : 'Submit Payment for Verification'}
                </button>
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-electric-400" /> Submitting a screenshot does not confirm your seat. Your registration becomes <strong className="text-slate-300">Confirmed</strong> only after an administrator verifies the transaction.</p>
              </form>
            </section>
          </div>
        </>
      )}

      {myPayments.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-navy-900/50 p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">Payment History for this Course</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead><tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-500"><th className="pb-3 pr-4 font-bold">Transaction ID</th><th className="pb-3 pr-4 font-bold">Amount</th><th className="pb-3 pr-4 font-bold">Date</th><th className="pb-3 pr-4 font-bold">Status</th><th className="pb-3 pr-4 font-bold">Admin Note</th><th className="pb-3 font-bold">Screenshot</th></tr></thead>
              <tbody>
                {myPayments.map((p) => (
                  <tr key={p._id} className="border-b border-white/5 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-white">{p.transactionId}</td>
                    <td className="py-3 pr-4">{formatINR(p.amount)}</td>
                    <td className="py-3 pr-4 text-slate-400">{formatDate(p.paymentDate)}</td>
                    <td className="py-3 pr-4"><span className={paymentBadge[p.status] || 'badge-slate'}>{statusLabel(p.status)}</span></td>
                    <td className="max-w-[220px] py-3 pr-4 text-xs text-slate-400">{p.rejectionReason || '—'}</td>
                    <td className="py-3">{p.screenshot ? <a href={mediaUrl(p.screenshot)} target="_blank" rel="noreferrer" className="text-xs font-bold text-electric-300 hover:text-electric-400">View</a> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
