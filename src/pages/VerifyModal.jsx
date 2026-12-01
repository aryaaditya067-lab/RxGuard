import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Upload, Phone, Stethoscope, ArrowRight, Lock, Loader2, AlertTriangle, Smartphone, FileCheck2 } from 'lucide-react'
import { Modal } from '../components/Shell.jsx'
import { getDb, update } from '../lib/store.js'
import { checkPatient, checkPhoto, checkDoctor, maskPhone, AWARE_RULE, medById, fmtTime } from '../lib/logic.js'
import { hashFile, hashString } from '../lib/hash.js'
import { SAMPLE_RX, svgUrl } from '../lib/samples.js'
import { DEMO_PATIENTS } from '../lib/seed.js'
import { realOtpEnabled, sendRealOtp, confirmRealOtp } from '../lib/firebase.js'

const STEPS = ['Patient', 'Prescription', 'Doctor', 'OTP']

export function ShieldLock({ tone = 'orange' }) {
  const c = tone === 'orange' ? ['#fdba74', '#ea580c'] : ['#6ee7b7', '#059669']
  return (
    <div className="relative mx-auto h-[104px] w-[150px]" aria-hidden="true">
      <motion.div className="absolute left-1/2 top-1/2 h-[46px] w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-orange-300/80"
        style={{ transform: 'translate(-50%,-50%) rotate(-12deg)' }} animate={{ rotate: [-12, -8, -12] }} transition={{ repeat: Infinity, duration: 4 }} />
      <motion.svg initial={{ rotateY: 90, scale: .6 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', damping: 12, stiffness: 120 }}
        viewBox="0 0 100 110" className="absolute left-1/2 top-0 h-[100px] -translate-x-1/2 drop-shadow-[0_12px_18px_rgba(234,88,12,.45)]">
        <defs><linearGradient id={`sl-${tone}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient></defs>
        <path d="M50 4 L92 18 V52 C92 78 74 96 50 106 C26 96 8 78 8 52 V18 Z" fill={`url(#sl-${tone})`} />
        <path d="M50 4 L92 18 V40 C70 30 35 34 8 46 V18 Z" fill="#fff" opacity=".22" />
        <rect x="33" y="50" width="34" height="28" rx="6" fill="#fff" />
        <path d="M39 50 V42 a11 11 0 0 1 22 0 V50" stroke="#fff" strokeWidth="6" fill="none" />
        <circle cx="50" cy="62" r="4" fill={c[1]} /><rect x="48" y="62" width="4" height="9" rx="2" fill={c[1]} />
      </motion.svg>
    </div>
  )
}

function DoneRow({ children, warn }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex items-center gap-4 rounded-2xl px-4 py-3 ${warn ? 'bg-amber-50' : 'bg-stone-50/90'}`}>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${warn ? 'bg-amber-500' : 'bg-emerald-500'} text-white`}>{warn ? <AlertTriangle size={16} /> : <Check size={18} strokeWidth={3} />}</span>
      <div className="text-[15px] text-stone-800">{children}</div>
    </motion.div>
  )
}

export default function VerifyModal({ open, item, pharmacyId, phone, setPhone, eRx, onClose, onBlocked, onTele, onVerified }) {
  const med = item ? medById(item.medId) : null
  const [step, setStep] = useState(0)
  const [res, setRes] = useState({})
  const [photo, setPhoto] = useState(null)
  const [reg, setReg] = useState('')
  const [busy, setBusy] = useState(false)
  const [reserveOk, setReserveOk] = useState(false)
  const [otp, setOtp] = useState(null)
  const [otpIn, setOtpIn] = useState(['', '', '', '', '', ''])
  const [otpErr, setOtpErr] = useState(false)
  const [showPhone, setShowPhone] = useState(false)
  const [left, setLeft] = useState(30)
  // mode: null (not sent yet) | 'sending' | 'real' (SMS sent by Firebase) | 'demo' (code shown on the demo phone)
  const [mode, setMode] = useState(null)
  const [otpNote, setOtpNote] = useState('')
  const confirmRef = useRef(null)
  const boxes = useRef([])
  const fileRef = useRef()

  useEffect(() => {
    if (!open) return
    setRes(eRx ? { rx: { erx: true }, doctor: { doc: eRx.doc, erx: true } } : {})
    setStep(0); setPhoto(null); setReg(''); setReserveOk(!!eRx); setOtp(null); setOtpIn(['', '', '', '', '', '']); setOtpErr(false); setShowPhone(false); setMode(null); setOtpNote(''); confirmRef.current = null
  }, [open, item?.key, eRx])

  const nextAfterPatient = () => setStep(eRx ? 3 : 1)

  // Step 1: patient history
  const runPatient = (num = phone) => {
    const digits = String(num).replace(/\D/g, '').slice(-10)
    if (digits.length !== 10) { setRes(r => ({ ...r, patientErr: 'Enter a 10-digit mobile number' })); return }
    setPhone(digits)
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      const c = checkPatient(getDb(), digits, item.medId, pharmacyId)
      if (!c.ok) {
        const where = new Set(c.hits.map(h => h.pharmacyId)).size
        onBlocked({ type: 'hopping', title: 'Pharmacy-hopping detected', text: `This patient already bought ${med.brand} at ${where} other pharmac${where > 1 ? 'ies' : 'y'} in the last 7 days.`, hits: c.hits })
        return
      }
      setRes(r => ({ ...r, patient: { digits, recent: c.recent7.length } }))
      nextAfterPatient()
    }, 650)
  }

  // Step 2: prescription photo fingerprint
  const usePhoto = async (src) => {
    setBusy(true)
    let hash, url, sample = null
    if (src.sample) { sample = SAMPLE_RX[src.sample]; hash = hashString(sample.svg); url = svgUrl(sample.svg) }
    else { hash = await hashFile(src.file); url = URL.createObjectURL(src.file) }
    setTimeout(() => {
      setBusy(false)
      const c = checkPhoto(getDb(), hash)
      if (!c.ok) {
        onBlocked({ type: 'duplicate', title: 'Sale Blocked', text: 'This prescription was already used on', prev: c.prev, pharmacy: c.pharmacy, photoUrl: url })
        return
      }
      setPhoto({ hash, url, sample })
      if (sample) setReg(sample.reg)
      setRes(r => ({ ...r, rx: { url } }))
      setStep(2)
    }, 700)
  }

  // Step 3: doctor
  const runDoctor = () => {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      const c = checkDoctor(getDb(), reg)
      if (!c.ok) { onBlocked({ type: 'doctor', title: 'Doctor not found', text: `Registration number ${reg.toUpperCase() || '(empty)'} is not in the Karnataka Medical Council register.`, photoUrl: photo?.url }); return }
      setRes(r => ({ ...r, doctor: c }))
      if (med.aware !== 'RESERVE') setStep(3)
    }, 700)
  }
  const requestConfirm = () => { setBusy(true); setTimeout(() => { setBusy(false); setReserveOk(true); setStep(3) }, 2200) }

  // Step 4: OTP. A number typed by the pharmacist gets a real SMS from Firebase Phone Auth.
  // The built-in demo numbers (and any failure to send) use a demo OTP shown on the demo phone,
  // so the demo never stalls and no stranger's number receives a message.
  useEffect(() => {
    if (!open || step !== 3 || otp || mode !== null) return
    const digits = res.patient?.digits || phone
    const demoOtp = note => {
      const code = String(Math.floor(100000 + Math.random() * 900000))
      setOtp(code); setMode('demo'); setOtpNote(note || ''); setLeft(30)
      update(db => {
        db.sms.push({ id: 'm' + Date.now(), t: Date.now(), to: hashString(digits), masked: maskPhone(digits), kind: 'otp', text: `Your RxGuard OTP is ${code} for ${med.brand} (${med.name}) at MedPlus Pharmacy, Koramangala. Share it only with the pharmacist at the counter.`, code })
      })
      setTimeout(() => boxes.current[0]?.focus(), 200)
    }
    const isDemoNumber = Object.values(DEMO_PATIENTS).includes(digits)
    if (!realOtpEnabled || isDemoNumber) { demoOtp(); return }
    setMode('sending')
    // if Google shows a reCAPTCHA challenge nobody solves, or the network is slow, do not stall the counter
    Promise.race([sendRealOtp(digits), new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), 20000))])
      .then(c => { confirmRef.current = c; setMode('real'); setLeft(30); setTimeout(() => boxes.current[0]?.focus(), 200) })
      .catch(e => { console.warn('[rxguard] real OTP not sent', e && e.code); demoOtp('The SMS could not be sent, so a demo OTP is used.') })
  }, [step, open, otp, mode])
  useEffect(() => { if (step !== 3) return; const t = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000); return () => clearInterval(t) }, [step])

  const resend = () => { setOtp(null); setMode(null); setOtpNote(''); confirmRef.current = null; setOtpIn(['', '', '', '', '', '']); setOtpErr(false) }

  const onOtpKey = (i, v) => {
    const d = v.replace(/\D/g, '')
    if (d.length > 1) { const arr = d.slice(0, 6).split(''); setOtpIn(o => o.map((_, j) => arr[j] ?? '')); boxes.current[Math.min(5, arr.length)]?.focus(); return }
    setOtpIn(o => o.map((x, j) => (j === i ? d : x))); setOtpErr(false)
    if (d && i < 5) boxes.current[i + 1]?.focus()
  }
  const entered = otpIn.join('')
  const verify = async () => {
    if (mode === 'real') {
      setBusy(true)
      try { await confirmRealOtp(confirmRef.current, entered) } catch { setBusy(false); setOtpErr(true); return }
      setBusy(false)
    } else if (mode !== 'demo' || entered !== otp) { setOtpErr(true); return }
    onVerified({ patientHash: hashString(res.patient.digits), photoHash: photo?.hash || ('erx-' + Date.now()), doctorReg: res.doctor?.doc?.reg || eRx?.doc?.reg, doctorName: res.doctor?.doc?.name || eRx?.doc?.name, digits: res.patient.digits })
  }

  if (!item) return null
  const doctorDone = res.doctor && (med.aware !== 'RESERVE' || reserveOk)

  return (
    <Modal open={open} onClose={onClose} width={680}>
      <div className="px-6 sm:px-8 pt-6 pb-7">
        <ShieldLock />
        <h2 className="mt-2 text-center text-[26px] sm:text-[30px] font-extrabold tracking-tight text-stone-900">Antibiotic Verification Required</h2>
        <p className="mt-1 text-center text-[15px] text-stone-600"><b>{med.name.split(' ')[0]}</b> is a <b>{med.aware}</b>-category antibiotic (WHO AWaRe). {AWARE_RULE[med.aware]}.</p>

        {/* Stepper */}
        <div className="mx-auto mt-6 mb-5 flex max-w-[520px] items-start">
          {STEPS.map((s, i) => {
            const done = i < step || (i === 3 && false)
            const active = i === step
            return (
              <React.Fragment key={s}>
                <div className="flex w-[88px] flex-col items-center gap-1.5 text-center">
                  <div className={`grid h-9 w-9 place-items-center rounded-full font-bold transition ${done ? 'bg-emerald-500 text-white' : active ? 'btn-teal text-white ring-4 ring-teal-100' : 'bg-stone-200 text-stone-500'}`}>{done ? <Check size={18} strokeWidth={3} /> : i + 1}</div>
                  <div className={`text-[13px] font-semibold ${active ? 'text-teal-700' : 'text-stone-600'}`}>{i + 1}. {s}</div>
                </div>
                {i < 3 && <div className={`mt-[17px] h-[3px] flex-1 rounded-full ${i < step ? 'bg-emerald-400' : 'bg-stone-200'}`} />}
              </React.Fragment>
            )
          })}
        </div>

        <div className="space-y-2.5">
          {res.patient && <DoneRow>Patient <b>{maskPhone(res.patient.digits)}</b> — no {med.brand} purchase at other pharmacies in the last 7 days</DoneRow>}
          {res.rx && !res.rx.erx && (
            <DoneRow><span className="flex items-center gap-4"><img src={res.rx.url} alt="Prescription" className="h-16 w-14 rounded-lg object-cover border border-stone-200 shadow-sm" />Prescription photo — unique, not used before</span></DoneRow>)}
          {res.rx?.erx && <DoneRow><span className="flex items-center gap-2"><FileCheck2 size={18} className="text-teal-700" />e-Prescription from teleconsultation — <b>{eRx.doc.name}</b> ({eRx.doc.reg})</span></DoneRow>}
          {res.doctor && !res.doctor.erx && (
            <DoneRow warn={res.doctor.suspicious}>
              Doctor <b>{res.doctor.doc.reg}</b> — {res.doctor.doc.name}, Verified <span className="text-stone-500">(Karnataka Medical Council)</span>
              {res.doctor.suspicious && <div className="text-[13px] text-amber-700 font-semibold">Flagged: {res.doctor.count} prescriptions today. Sale allowed, reported to the authority.</div>}
            </DoneRow>)}
          {med.aware === 'RESERVE' && reserveOk && !eRx && <DoneRow>Reserve antibiotic — confirmed by the prescribing doctor</DoneRow>}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step + (res.doctor ? 'd' : '')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-4">
            {step === 0 && (
              <div className="rounded-2xl border border-stone-200 bg-white/80 p-4">
                <div className="mb-2 font-semibold text-stone-800">Patient mobile number</div>
                <div className="flex gap-2">
                  <label className="flex flex-1 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 focus-within:border-orange-400">
                    <span className="text-sm">🇮🇳</span><span className="font-semibold text-stone-700">+91</span>
                    <input inputMode="numeric" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} onKeyDown={e => e.key === 'Enter' && runPatient()} placeholder="10-digit mobile number" className="w-full bg-transparent py-3 text-[16px] outline-none" />
                  </label>
                  <button onClick={() => runPatient()} disabled={busy} className="btn-teal flex items-center gap-2 rounded-xl px-5 font-bold text-white">{busy ? <Loader2 className="animate-spin" size={18} /> : <Phone size={18} />}Check</button>
                </div>
                {res.patientErr && <div className="mt-2 text-sm text-red-600">{res.patientErr}</div>}
                <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
                  <span className="text-stone-500">Demo patients:</span>
                  <button onClick={() => runPatient(DEMO_PATIENTS.clean)} className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">90000 12345 · clean</button>
                  <button onClick={() => runPatient(DEMO_PATIENTS.hopping)} className="rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700">98450 13421 · hopping</button>
                  <button onClick={() => runPatient(DEMO_PATIENTS.hopping2)} className="rounded-full bg-red-50 px-3 py-1 font-semibold text-red-700">97390 55210 · hopping (Cipro)</button>
                  <button onClick={() => runPatient(DEMO_PATIENTS.family)} className="rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-700">98862 00777 · family member</button>
                </div>
              </div>
            )}
            {step === 1 && (
              <div className="rounded-2xl border border-stone-200 bg-white/80 p-4">
                <div className="mb-3 font-semibold text-stone-800">Prescription photo</div>
                <button onClick={() => fileRef.current?.click()} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50/60 py-5 font-semibold text-orange-700 hover:bg-orange-50">
                  {busy ? <Loader2 className="animate-spin" /> : <Upload />} Upload or take a photo of the prescription
                </button>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => e.target.files?.[0] && usePhoto({ file: e.target.files[0] })} />
                <div className="mt-4 text-[13px] text-stone-500">Or use a demo sample:</div>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {Object.values(SAMPLE_RX).map(s => (
                    <button key={s.id} onClick={() => usePhoto({ sample: s.id })} disabled={busy} className="group rounded-xl border border-stone-200 bg-white p-2 text-left hover:border-orange-400 hover:shadow-md transition">
                      <img src={svgUrl(s.svg)} alt="" className="h-24 w-full rounded-lg object-cover object-top" />
                      <div className="mt-1.5 text-[13px] font-bold text-stone-800">{s.label}</div>
                      <div className="text-[11.5px] text-stone-500">{s.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && !res.doctor && (
              <div className="rounded-2xl border border-stone-200 bg-white/80 p-4">
                <div className="mb-1 font-semibold text-stone-800">Doctor registration number</div>
                <div className="mb-3 text-[13px] text-stone-500">From the stamp or letterhead on the prescription{photo?.sample ? ' (filled from the demo sample)' : ''}.</div>
                <div className="flex gap-2">
                  <input value={reg} onChange={e => setReg(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && runDoctor()} placeholder="KMC-00000" className="flex-1 rounded-xl border border-stone-200 bg-white px-4 py-3 text-[16px] font-semibold tracking-wide outline-none focus:border-orange-400" />
                  <button onClick={runDoctor} disabled={busy || !reg} className="btn-teal flex items-center gap-2 rounded-xl px-5 font-bold text-white disabled:opacity-50">{busy ? <Loader2 className="animate-spin" size={18} /> : <Stethoscope size={18} />}Verify</button>
                </div>
              </div>
            )}
            {step === 2 && res.doctor && med.aware === 'RESERVE' && !reserveOk && (
              <div className="rounded-2xl border border-red-200 bg-red-50/80 p-4">
                <div className="flex items-center gap-2 font-bold text-red-700"><AlertTriangle size={18} />Reserve antibiotic: last-resort drug</div>
                <p className="mt-1 text-[14px] text-red-700/90">Outside a hospital pharmacy, the prescribing doctor must confirm this prescription before it can be sold.</p>
                <button onClick={requestConfirm} disabled={busy} className="btn-teal mt-3 flex items-center gap-2 rounded-xl px-5 py-3 font-bold text-white">{busy ? <><Loader2 className="animate-spin" size={18} />Waiting for {res.doctor.doc.name}…</> : <>Request doctor confirmation</>}</button>
              </div>
            )}
            {step === 3 && (
              <div className={`rounded-2xl border border-stone-200 bg-white/80 p-4 ${otpErr ? 'shake' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-stone-800">{mode === 'sending' ? 'Sending SMS to the patient…' : mode === 'real' ? `OTP sent by SMS to ${maskPhone(res.patient?.digits || phone)}` : "Enter OTP sent to patient's phone"}</div>
                  <button onClick={resend} disabled={left > 0} className="text-[14px] font-semibold text-orange-600 disabled:text-orange-400">{left > 0 ? `Resend in 0:${String(left).padStart(2, '0')}` : 'Resend OTP'}</button>
                </div>
                <div className="mt-3 flex gap-2 sm:gap-3">
                  {otpIn.map((v, i) => (
                    <input key={i} ref={el => (boxes.current[i] = el)} value={v} inputMode="numeric" maxLength={6} aria-label={`OTP digit ${i + 1}`}
                      onChange={e => onOtpKey(i, e.target.value)} onKeyDown={e => { if (e.key === 'Backspace' && !v && i > 0) boxes.current[i - 1]?.focus(); if (e.key === 'Enter') verify() }}
                      className={`h-14 w-full rounded-xl border-2 bg-white text-center text-2xl font-bold outline-none transition ${otpErr ? 'border-red-400' : v ? 'border-teal-500' : 'border-stone-200'} focus:border-orange-400`} />
                  ))}
                </div>
                {otpErr && <div className="mt-2 text-sm font-semibold text-red-600">Wrong OTP. Ask the patient to read it again.</div>}
                {otpNote && <div className="mt-2 text-[13px] font-semibold text-amber-700">{otpNote}</div>}
                {mode === 'demo' && <button onClick={() => setShowPhone(s => !s)} className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-teal-700"><Smartphone size={16} />{showPhone ? 'Hide' : 'Show'} patient's phone (demo)</button>}
                <AnimatePresence>{showPhone && otp && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mt-2 rounded-2xl bg-stone-900 p-3 text-white">
                      <div className="text-[11px] text-white/60">RX-RXGRD · now</div>
                      <div className="mt-1 rounded-xl bg-white/10 px-3 py-2 text-[14px]">Your RxGuard OTP is <b className="text-orange-300 tracking-widest">{otp}</b> for {med.brand}. Share it only with the pharmacist at the counter.</div>
                    </div>
                  </motion.div>)}</AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button onClick={onTele} className="flex items-center gap-1.5 font-semibold text-teal-700 hover:underline">No prescription? Start teleconsultation <ArrowRight size={16} /></button>
          <button onClick={verify} disabled={step !== 3 || entered.length !== 6 || busy || mode === 'sending'} className="btn-teal flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-[16px] font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed"><Lock size={18} />Verify & Unlock Bill</button>
        </div>
      </div>
    </Modal>
  )
}
