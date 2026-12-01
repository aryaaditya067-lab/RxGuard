import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { X, AlertTriangle, Trash2, Stethoscope, Mic, Video, PhoneOff, ExternalLink, User, Phone, ClipboardList, Hourglass, ShieldCheck, Copy, Printer, CheckCircle2, BadgeCheck } from 'lucide-react'
import { Modal } from '../components/Shell.jsx'
import { Logo } from '../components/Art.jsx'
import { fmtDate, fmtTime, maskPhone, medById, inr, pharmacyById } from '../lib/logic.js'
import { DOCTORS } from '../lib/seed.js'
import { toast } from '../components/Toast.jsx'

export function BlockedModal({ open, info, onClose, onRemove, onTele }) {
  if (!info) return null
  return (
    <Modal open={open} onClose={onClose} width={600}>
      <div className="shake px-6 sm:px-9 pt-8 pb-8 text-center">
        <div className="relative mx-auto h-24 w-24">
          <motion.div className="absolute inset-[-14px] rounded-full border-2 border-red-200" animate={{ scale: [1, 1.12, 1], opacity: [.8, .3, .8] }} transition={{ repeat: Infinity, duration: 2 }} />
          <div className="absolute inset-0 grid place-items-center rounded-full bg-gradient-to-b from-red-400 to-red-600 shadow-[0_14px_30px_-8px_rgba(220,38,38,.6)]"><X size={52} strokeWidth={3.5} className="text-white" /></div>
        </div>
        <h2 className="mt-5 text-[34px] font-extrabold tracking-tight text-red-600">{info.type === 'duplicate' ? 'Sale Blocked' : info.title}</h2>
        <div className="mt-4 flex items-start gap-4 rounded-2xl bg-red-50 px-5 py-4 text-left">
          <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={30} />
          <div className="text-[16px] text-stone-800">
            {info.type === 'duplicate' ? <>This prescription was already used on <b className="text-red-600">{fmtDate(info.prev.t)}</b> at <b className="text-red-600">{info.pharmacy.name}, {info.pharmacy.area}</b>.</> : info.text}
            {info.type === 'hopping' && (
              <ul className="mt-2 space-y-1 text-[14px] text-stone-600">
                {info.hits.map(h => { const p = pharmacyById(h.pharmacyId); return <li key={h.id}>• {p.name}, {p.area} — {fmtDate(h.t)}, {fmtTime(h.t)}</li> })}
              </ul>)}
          </div>
        </div>
        {info.photoUrl && (
          <div className="relative mx-auto mt-5 w-[220px] rotate-[-2deg] overflow-hidden rounded-xl border border-stone-200 shadow-lg">
            <img src={info.photoUrl} alt="Prescription" className="h-[150px] w-full object-cover object-top" />
            {info.type === 'duplicate' && <div className="absolute right-2 bottom-6 rotate-[-14deg] rounded-md border-[3px] border-red-600 bg-white/80 px-2 py-0.5 text-xl font-black tracking-wider text-red-600">DUPLICATE</div>}
          </div>)}
        <div className="mt-7 grid sm:grid-cols-2 gap-3">
          <button onClick={onRemove} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-red-500 bg-white py-3.5 font-bold text-red-600 hover:bg-red-50"><Trash2 size={20} />Remove antibiotic from bill</button>
          <button onClick={onTele} className="btn-teal flex items-center justify-center gap-2 rounded-2xl py-3.5 font-bold text-white"><Stethoscope size={20} />Start teleconsultation</button>
        </div>
      </div>
    </Modal>
  )
}

function DoctorArt({ connected }) {
  return (
    <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e4dc" /><stop offset="1" stopColor="#cfc6b8" /></linearGradient>
        <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e7e5e4" /></linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#room)" />
      <rect x="290" y="40" width="70" height="90" rx="4" fill="#f5f0e8" stroke="#bfb5a5" />
      <path d="M325 55 c-12 20 -12 40 0 60 c12 -20 12 -40 0 -60" fill="#f3b8a0" opacity=".7" />
      <circle cx="60" cy="150" r="34" fill="#6b8f5e" opacity=".85" /><rect x="50" y="170" width="20" height="40" fill="#8b6b4e" />
      <g opacity={connected ? 1 : 0.55}>
        <path d="M120 300 C 120 230, 160 205, 200 205 C 240 205, 280 230, 280 300 Z" fill="url(#coat)" />
        <path d="M182 210 L200 250 L218 210" fill="#14695e" />
        <rect x="186" y="170" width="28" height="40" rx="10" fill="#c98b6a" />
        <ellipse cx="200" cy="140" rx="38" ry="46" fill="#d49a78" />
        <path d="M160 138 C 158 90, 242 90, 240 138 C 236 112, 214 100, 200 100 C 186 100, 164 112, 160 138Z" fill="#2b1d16" />
        <path d="M160 135 C 150 180, 168 200, 175 205 L 168 150 Z" fill="#2b1d16" /><path d="M240 135 C 250 180, 232 200, 225 205 L 232 150 Z" fill="#2b1d16" />
        <circle cx="186" cy="142" r="3.5" fill="#2b1d16" /><circle cx="214" cy="142" r="3.5" fill="#2b1d16" />
        <path d="M188 164 Q200 172 212 164" stroke="#8b4a3a" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="200" cy="124" r="2.4" fill="#b91c1c" />
        <path d="M170 225 C 160 260, 190 270, 196 250" stroke="#334155" strokeWidth="5" fill="none" /><circle cx="196" cy="250" r="7" fill="#64748b" />
      </g>
      <rect width="400" height="300" fill="#0b3f39" opacity={connected ? 0 : 0.35} />
    </svg>
  )
}

export function TeleModal({ open, item, phone, patientVerified, onClose, onPrescribed, onNotNeeded }) {
  const med = item ? medById(item.medId) : null
  const [stage, setStage] = useState('connecting')
  const [symptoms, setSymptoms] = useState('Fever and sore throat for 3 days')
  const doctor = DOCTORS.find(d => d.reg === 'KMC-55120')
  useEffect(() => { if (!open) return; setStage('connecting'); const t = setTimeout(() => setStage('connected'), 3500); return () => clearTimeout(t) }, [open])
  if (!item) return null
  return (
    <Modal open={open} onClose={onClose} width={1020}>
      <div className="px-6 sm:px-8 pt-6 pb-7">
        <div className="flex items-center gap-4 pr-14">
          <Stethoscope size={52} className="text-teal-700" />
          <div><h2 className="text-[30px] font-extrabold tracking-tight text-teal-800">Teleconsultation</h2><p className="text-stone-600">Consult a certified doctor before proceeding with antibiotic sale</p></div>
        </div>
        <div className="mt-6 grid lg:grid-cols-[1.35fr_1fr] gap-5">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[400px] overflow-hidden rounded-3xl bg-stone-800 shadow-inner">
            <DoctorArt connected={stage === 'connected'} />
            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 text-[14px] font-semibold text-stone-800 shadow"><Stethoscope size={16} className="text-orange-500" />via eSanjeevani (demo call)</div>
            {stage === 'connecting' ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <div className="relative grid h-24 w-24 place-items-center">
                  {[0, 1, 2].map(i => <motion.span key={i} className="absolute inset-0 rounded-full border-2 border-emerald-300" animate={{ scale: [1, 1.9], opacity: [.7, 0] }} transition={{ repeat: Infinity, duration: 2, delay: i * .6 }} />)}
                  <div className="grid h-20 w-20 place-items-center rounded-full bg-teal-700/90 shadow-lg"><Video size={34} /></div>
                </div>
                <div className="mt-4 text-2xl font-bold drop-shadow">Connecting…</div>
                <div className="text-white/85 drop-shadow">Please wait while we connect you to a doctor</div>
              </div>
            ) : (
              <div className="absolute left-4 bottom-20 rounded-2xl bg-black/45 px-4 py-2 text-white backdrop-blur">
                <div className="font-bold flex items-center gap-1.5">{doctor.name}<BadgeCheck size={16} className="text-emerald-300" /></div>
                <div className="text-[13px] text-white/80">General Physician · {doctor.reg}</div>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-stone-700/80 text-white"><Mic size={20} /></span>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-stone-700/80 text-white"><Video size={20} /></span>
              <button aria-label="End call" onClick={onClose} className="grid h-12 w-12 place-items-center rounded-full bg-red-500 text-white shadow-lg"><PhoneOff size={20} /></button>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-teal-50/80 p-4">
              <div className="flex items-center gap-3 text-lg font-bold text-teal-800"><User size={22} />Patient Details</div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xl font-bold text-stone-800"><Phone size={20} className="text-teal-700" />{phone ? maskPhone(phone) : 'Number not entered'}
                {patientVerified && <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[14px] font-semibold text-emerald-700"><ShieldCheck size={16} />Verified</span>}</div>
            </div>
            <div>
              <div className="flex items-center gap-3 text-lg font-bold text-teal-800"><ClipboardList size={22} />Symptoms</div>
              <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)} rows={3} className="mt-2 w-full rounded-2xl border border-stone-200 bg-white/90 p-4 text-[16px] outline-none focus:border-orange-400" />
            </div>
            <a href="https://esanjeevani.mohfw.gov.in/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-white/90 px-4 py-3 text-teal-800 hover:bg-teal-50">
              <span><span className="block font-bold">Open the real eSanjeevani portal</span><span className="block text-[13px] text-stone-600">National telemedicine service of the Government of India. The call on the left is a demo.</span></span>
              <ExternalLink size={20} className="shrink-0" />
            </a>
            {stage === 'connecting' ? (
              <div className="flex items-center justify-between rounded-2xl bg-orange-50/80 p-4">
                <div><div className="flex items-center gap-2 text-lg font-bold text-teal-800"><Hourglass size={20} />Estimated Wait Time</div><div className="mt-1 text-4xl font-extrabold text-teal-800">~ 3 min</div></div>
                <motion.svg viewBox="0 0 60 60" className="h-16 w-16" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}><circle cx="30" cy="30" r="26" fill="#fff" stroke="#f97316" strokeWidth="5" /><path d="M30 14 V30 H42" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" fill="none" /></motion.svg>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-teal-200 bg-white/90 p-4">
                <div className="text-[13px] font-semibold uppercase tracking-wide text-stone-500">Doctor's decision (demo)</div>
                <div className="mt-1 text-[15px] text-stone-700">{doctor.name} reviewed the symptoms for <b>{med.brand}</b>.</div>
                <div className="mt-3 grid gap-2">
                  <button onClick={() => onPrescribed(doctor)} className="btn-teal flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-white"><CheckCircle2 size={18} />Issue e-prescription for {med.brand}</button>
                  <button onClick={onNotNeeded} className="flex items-center justify-center gap-2 rounded-xl border-2 border-orange-400 bg-white py-3 font-bold text-orange-600 hover:bg-orange-50"><X size={18} />Antibiotic not needed — viral infection</button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
        <div className="mt-5 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 px-5 py-4">
          <ShieldCheck size={36} className="shrink-0 text-teal-700" />
          <div className="text-[16px] font-medium text-teal-900">If an antibiotic is needed, a verified e-prescription will be added directly to this bill.</div>
        </div>
      </div>
    </Modal>
  )
}

export function ReceiptModal({ open, bill, onClose, onNew }) {
  if (!bill) return null
  const text = [`RxGuard bill #${bill.no} · ${bill.pharmacy.name}, ${bill.pharmacy.area}`, ...bill.items.map(i => `${medById(i.medId).brand} x${i.qty} ${inr(i.qty * medById(i.medId).price)}${i.status === 'verified' ? ' (verified)' : ''}`), `Total ${inr(bill.total)}`].join('\n')
  return (
    <Modal open={open} onClose={onClose} width={520}>
      <div className="print-area px-7 pt-7 pb-7">
        <div className="flex items-center gap-3"><Logo size={40} /><div><div className="text-xl font-extrabold">RxGuard</div><div className="text-[13px] text-stone-500">{bill.pharmacy.name} · {bill.pharmacy.area}</div></div></div>
        <div className="mt-5 flex items-center justify-between text-[14px] text-stone-600"><span className="font-bold text-stone-800">Bill #{bill.no}</span><span>{fmtDate(bill.t)}, {fmtTime(bill.t)}</span></div>
        {bill.digits && <div className="text-[14px] text-stone-600">Patient {maskPhone(bill.digits)}</div>}
        <div className="my-4 border-t border-dashed border-stone-300" />
        <div className="space-y-2">
          {bill.items.map(i => { const m = medById(i.medId); return (
            <div key={i.key} className="flex items-center justify-between gap-3 text-[15px]">
              <span className="flex items-center gap-2">{m.brand} <span className="text-stone-500">× {i.qty}</span>{i.status === 'verified' && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">RxGuard verified</span>}</span>
              <span className="font-semibold tabular-nums">{inr(i.qty * m.price)}</span>
            </div>) })}
        </div>
        <div className="my-4 border-t border-dashed border-stone-300" />
        <div className="flex justify-between text-[15px] text-stone-600"><span>Subtotal</span><span className="tabular-nums">{inr(bill.subtotal)}</span></div>
        <div className="flex justify-between text-[15px] text-stone-600"><span>GST (12%)</span><span className="tabular-nums">{inr(bill.gst)}</span></div>
        <div className="mt-2 flex justify-between text-2xl font-extrabold"><span>Total</span><span className="tabular-nums">{inr(bill.total)}</span></div>
        {bill.items.some(i => i.status === 'verified') && <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">Antibiotic course reminders will be sent to the patient by SMS. Complete the full course.</div>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={async () => { try { await navigator.clipboard.writeText(text); toast('Bill copied', 'info') } catch { toast('Copy not allowed here', 'error') } }} className="flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white py-3 font-semibold text-stone-700"><Copy size={18} />Copy</button>
          <button onClick={onNew} className="btn-orange flex items-center justify-center gap-2 rounded-2xl py-3 font-bold text-white"><Printer size={18} />New bill</button>
        </div>
      </div>
    </Modal>
  )
}
