import React, { useMemo, useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Receipt, BarChart3, Smartphone, Search, X, Minus, Plus, Trash2, CheckCircle2, Lock, Printer, ShieldCheck, Bell, ChevronRight, CalendarDays, Store, FilePlus2, ClipboardCheck, AlertCircle, Info } from 'lucide-react'
import { Shell, AwareBadge } from '../components/Shell.jsx'
import { Pill, Pack } from '../components/Art.jsx'
import { MEDICINES } from '../lib/seed.js'
import { medById, pharmacyById, inr, fmtDate, fmtTime, maskPhone } from '../lib/logic.js'
import { useDb, update } from '../lib/store.js'
import { hashString } from '../lib/hash.js'
import { go } from '../lib/nav.js'
import { toast } from '../components/Toast.jsx'
import VerifyModal from './VerifyModal.jsx'
import { BlockedModal, TeleModal, ReceiptModal } from './BillingModals.jsx'

const COURSE = { azithro: 3, amox: 15, augmentin: 10, doxy: 10, metro: 15, nitro: 10, cefalexin: 12, cipro: 10, levo: 5, oflox: 10, cefixime: 10, cefpo: 10, linezolid: 10, colistin: 6, tigecycline: 7, cefuroxime: 5, clarithro: 5, ceftriaxone: 5, meropenem: 7, cotrimox: 5, clinda: 7, amikacin: 5, gentamicin: 5 }
const DEFAULT_QTY = { dolo: 10, cetirizine: 5, pan: 10, ors: 2, brufen: 10, montair: 10, limcee: 15, digene: 10, benadryl: 1, ondem: 6, crocin: 10, combiflam: 10, ascoril: 1, shelcal: 15, zincovit: 15, xyzal: 5, ecosprin: 15, glycomet: 15, amlokind: 15, vitd: 4 }

export function pharmacyNav(active) {
  const openPhone = () => { let w = null; try { w = window.open('#patient', '_blank') } catch { w = null } if (!w) go('patient') }
  return [
    { id: 'billing', label: 'Billing', icon: Receipt, onClick: () => go('billing') },
    { id: 'sales', label: 'Sales log', icon: BarChart3, onClick: () => go('sales') },
    { id: 'phone', label: 'Patient phone', icon: Smartphone, onClick: openPhone }
  ]
}

export default function Billing({ session }) {
  const db = useDb()
  const pharmacy = pharmacyById(session.pharmacyId)
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [phone, setPhone] = useState('')
  const [verifyKey, setVerifyKey] = useState(null)
  const [eRx, setERx] = useState(null)
  const [blocked, setBlocked] = useState(null)
  const [teleKey, setTeleKey] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [now, setNow] = useState(Date.now())
  const searchRef = useRef()
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t) }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const list = s ? MEDICINES.filter(m => (m.name + ' ' + m.brand).toLowerCase().includes(s)) : MEDICINES.filter(m => ['azithro', 'amox', 'cefixime', 'linezolid', 'dolo', 'cetirizine', 'crocin', 'combiflam'].includes(m.id))
    return list.slice(0, 12)
  }, [q])

  const locked = items.some(i => i.status === 'locked')
  const subtotal = items.reduce((a, i) => a + i.qty * medById(i.medId).price, 0)
  const gst = subtotal * 0.12
  const total = subtotal + gst
  const verifiedItems = items.filter(i => i.status === 'verified')

  const add = m => {
    setQ(''); setFocus(false)
    const existing = items.find(i => i.medId === m.id)
    if (existing) { if (existing.status !== 'verified') setItems(x => x.map(i => (i.key === existing.key ? { ...i, qty: i.qty + 1 } : i))); return }
    const key = 'i' + Date.now()
    const isAbx = !!m.aware
    setItems(x => [...x, { key, medId: m.id, qty: isAbx ? COURSE[m.id] || 10 : DEFAULT_QTY[m.id] || 10, status: isAbx ? 'locked' : 'added' }])
    if (isAbx) { toast(`${m.brand} is an antibiotic. Bill locked until verified.`, 'info'); setTimeout(() => { setERx(null); setVerifyKey(key) }, 900) }
  }
  const setQty = (key, d) => setItems(x => x.map(i => (i.key === key && i.status !== 'verified' ? { ...i, qty: Math.max(1, i.qty + d) } : i)))
  const remove = key => setItems(x => x.filter(i => i.key !== key))

  const logBlocked = (item, reason) => update(db => { db.blocked.push({ id: 'b' + Date.now(), t: Date.now(), pharmacyId: pharmacy.id, medId: item.medId, reason }) })

  const verifyItem = items.find(i => i.key === verifyKey) || null
  const teleItem = items.find(i => i.key === teleKey) || null
  const blockedItem = blocked ? items.find(i => i.key === blocked.itemKey) : null

  const onVerified = r => {
    const item = verifyItem
    update(db => {
      db.sales.push({ id: 's' + Date.now(), t: Date.now(), pharmacyId: pharmacy.id, medId: item.medId, qty: item.qty, doctorReg: r.doctorReg, photoHash: r.photoHash, patientHash: r.patientHash, patientLast4: r.digits.slice(-4), status: 'verified' })
    })
    setItems(x => x.map(i => (i.key === item.key ? { ...i, status: 'verified', doctorName: r.doctorName } : i)))
    setPhone(r.digits)
    setVerifyKey(null); setERx(null)
    toast('Antibiotic sale verified — bill unlocked', 'success')
  }
  const onBlocked = info => { const key = verifyKey; setVerifyKey(null); setTimeout(() => setBlocked({ ...info, itemKey: key }), 250) }
  const removeBlocked = () => {
    if (blockedItem) { logBlocked(blockedItem, blocked.type === 'duplicate' ? 'Prescription already used' : blocked.type === 'hopping' ? 'Pharmacy-hopping' : blocked.type === 'doctor' ? 'Doctor not found in register' : 'Blocked'); remove(blockedItem.key) }
    setBlocked(null); toast('Antibiotic removed. Rest of the bill can be printed.', 'info')
  }
  const startTele = key => { setVerifyKey(null); setBlocked(null); setTimeout(() => setTeleKey(key), 250) }

  const print = () => {
    if (locked || !items.length) return
    const no = db.billNo
    const bill = { no, t: Date.now(), pharmacy, items, subtotal, gst, total, digits: phone }
    update(db => {
      db.billNo = no + 1
      const v = items.filter(i => i.status === 'verified')
      if (v.length && phone) {
        const days = Math.max(...v.map(i => (i.medId === 'azithro' ? 3 : 5)))
        db.sms.push({ id: 'r' + Date.now(), t: Date.now() + 1000, to: hashString(phone), masked: maskPhone(phone), kind: 'reminder', text: `RxGuard: You bought ${v.map(i => medById(i.medId).brand).join(', ')} today. Take every dose for the full ${days} days, even if you feel better. Stopping early helps bacteria become resistant.` })
      }
    })
    setReceipt(bill)
  }
  const newBill = () => { setReceipt(null); setItems([]); setPhone(''); setTimeout(() => searchRef.current?.focus(), 200) }

  return (
    <Shell nav={pharmacyNav()} active="billing" user={session}
      header={<div className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5"><Store size={22} className="text-teal-700" /><span className="text-lg font-bold text-stone-800">{pharmacy.name}</span><span className="text-stone-500">· {pharmacy.area}</span></div>}>
      <div className="grid xl:grid-cols-[1.55fr_1fr] gap-6 items-start">
        {/* Bill card */}
        <section className="glass rounded-[28px] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="flex items-center gap-3 text-[28px] sm:text-[32px] font-extrabold tracking-tight text-stone-900">
              <span className="grid h-12 w-12 place-items-center rounded-2xl btn-orange text-white"><FilePlus2 size={26} /></span>New Bill #{db.billNo}
            </h1>
            <div className="flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-[15px] font-semibold text-stone-700"><CalendarDays size={18} />{fmtDate(now)}, {fmtTime(now)}</div>
          </div>

          {/* Search */}
          <div className="relative mt-5">
            <label className={`flex items-center gap-3 rounded-2xl border-2 bg-white/90 px-4 py-3.5 transition ${focus ? 'border-orange-400 shadow-[0_0_0_4px_rgba(249,115,22,.12)]' : 'border-orange-200'}`}>
              <Search size={22} className="text-stone-500" />
              <input ref={searchRef} value={q} onChange={e => { setQ(e.target.value); setFocus(true) }} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 180)}
                onKeyDown={e => { if (e.key === 'Enter' && results[0]) add(results[0]) }} placeholder="Search medicine…" className="w-full bg-transparent text-[17px] outline-none" aria-label="Search medicine" />
              {q && <button aria-label="Clear" onClick={() => setQ('')}><X size={20} className="text-stone-500" /></button>}
            </label>
            <AnimatePresence>
              {focus && (
                <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="glass-strong absolute inset-x-0 top-[calc(100%+8px)] z-30 max-h-[420px] overflow-y-auto rounded-2xl p-1.5">
                  {results.length === 0 && <li className="px-4 py-3 text-stone-500">No medicine found</li>}
                  {results.map(m => (
                    <li key={m.id}><button onMouseDown={e => e.preventDefault()} onClick={() => add(m)} className="flex w-full items-center gap-4 rounded-xl px-3 py-2.5 text-left hover:bg-orange-50">
                      <Pill color={m.aware ? m.color : '#d6d3d1'} />
                      <span className="flex-1 text-[16px]"><b>{m.name.split(' ')[0]}</b> {m.name.split(' ').slice(1).join(' ')} <span className="text-stone-500">({m.brand})</span></span>
                      <AwareBadge aware={m.aware} />
                    </button></li>))}
                </motion.ul>)}
            </AnimatePresence>
          </div>

          {/* Bill table */}
          <div className="mt-5 overflow-hidden rounded-2xl">
            <div className="hidden sm:grid grid-cols-[1fr_140px_80px_130px_44px] items-center gap-3 bg-orange-50/90 px-4 py-3 text-[15px] font-semibold text-stone-700">
              <span>Medicine</span><span className="text-center">Qty</span><span className="text-right">Price</span><span className="pl-3">Status</span><span />
            </div>
            {items.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center text-stone-500">
                <Receipt size={40} className="text-orange-300" />
                <div className="font-semibold text-stone-700">Bill is empty</div>
                <div className="text-[14px]">Search a medicine above. Try <button className="font-semibold text-orange-600" onClick={() => add(medById('dolo'))}>Dolo 650</button> then <button className="font-semibold text-orange-600" onClick={() => add(medById('azithro'))}>Azithral</button>.</div>
              </div>)}
            <AnimatePresence initial={false}>
              {items.map(i => {
                const m = medById(i.medId)
                return (
                  <motion.div layout key={i.key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}
                    className={`relative grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_140px_80px_130px_44px] items-center gap-3 border-b border-stone-200/70 px-4 py-3 ${i.status === 'locked' ? 'bg-orange-50/80' : i.status === 'verified' ? 'bg-emerald-50/50' : ''}`}>
                    {i.status !== 'added' && <span className={`absolute left-0 top-2 bottom-2 w-1 rounded-r ${i.status === 'locked' ? 'bg-orange-500' : 'bg-emerald-500'}`} />}
                    <div className="flex items-center gap-3">
                      <Pack med={m} />
                      <div>
                        <div className="text-[17px] font-bold text-stone-900">{m.brand}{m.aware && !m.brand.match(/\d/) ? ` ${m.name.match(/\d+\s?\w+/)?.[0] || ''}` : ''}</div>
                        <div className="text-[13px] text-stone-500">{m.name}</div>
                        {m.aware && <div className="mt-1 flex items-center gap-2"><AwareBadge aware={m.aware} small />{i.status === 'locked' && <Lock size={14} className="text-orange-600" />}<span className="text-[12px] text-stone-500">Full course: {COURSE[m.id]}</span>{i.qty < COURSE[m.id] && <span className="text-[12px] font-semibold text-amber-600">Loose sale</span>}</div>}
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 sm:col-auto col-span-1">
                      <button aria-label="Decrease" disabled={i.status === 'verified'} onClick={() => setQty(i.key, -1)} className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm disabled:opacity-40"><Minus size={16} /></button>
                      <span className="w-10 text-center text-lg font-semibold tabular-nums">{i.qty}</span>
                      <button aria-label="Increase" disabled={i.status === 'verified'} onClick={() => setQty(i.key, 1)} className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm disabled:opacity-40"><Plus size={16} /></button>
                    </div>
                    <div className="text-right text-[17px] font-semibold tabular-nums hidden sm:block">{inr(i.qty * m.price).replace('.00', '')}</div>
                    <div className="pl-3 hidden sm:block">
                      {i.status === 'added' && <span className="flex items-center gap-1.5 font-semibold text-emerald-600"><CheckCircle2 size={20} className="fill-emerald-500 text-white" />Added</span>}
                      {i.status === 'locked' && <button onClick={() => { setERx(null); setVerifyKey(i.key) }} className="flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1.5 text-[13px] font-bold text-white"><Lock size={14} />Verify</button>}
                      {i.status === 'verified' && <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 font-semibold text-emerald-700"><CheckCircle2 size={18} className="fill-emerald-500 text-white" />Verified</span>}
                    </div>
                    <button aria-label="Remove" onClick={() => remove(i.key)} className="hidden sm:grid h-10 w-10 place-items-center rounded-full bg-stone-100 text-stone-600 hover:bg-red-50 hover:text-red-600"><Trash2 size={18} /></button>
                  </motion.div>)
              })}
            </AnimatePresence>
          </div>
          <button onClick={() => searchRef.current?.focus()} className="mt-5 flex items-center gap-2 rounded-2xl border-2 border-orange-300 bg-white/70 px-5 py-3 text-[16px] font-semibold text-stone-800 hover:bg-orange-50"><Plus size={20} />Add More Medicine</button>
        </section>

        {/* Summary */}
        <aside className="flex flex-col gap-5 xl:sticky xl:top-5">
          <section className="glass overflow-hidden rounded-[28px]">
            <div className="relative flex items-center gap-4 px-6 py-5 text-white" style={{ background: 'linear-gradient(135deg,#17786b,#0b3f39)' }}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10"><ClipboardCheck size={28} className="text-orange-300" /></span>
              <h2 className="text-[26px] font-extrabold tracking-tight">Bill Summary</h2>
              <svg viewBox="0 0 120 40" className="absolute right-5 top-1/2 h-10 w-28 -translate-y-1/2 opacity-40" aria-hidden="true"><path d="M0 22 H40 L48 8 L58 34 L66 16 L72 22 H120" stroke="#fff" strokeWidth="2" fill="none" /></svg>
            </div>
            <div className="p-6">
              <div className="font-semibold text-stone-800">Patient Mobile Number</div>
              <label className="mt-2 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white/90 px-4 focus-within:border-orange-400">
                <span className="text-lg">🇮🇳</span><span className="font-semibold">+91</span><span className="h-8 w-px bg-stone-200" />
                <input value={phone} inputMode="numeric" onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Enter mobile number…" className="w-full bg-transparent py-3.5 text-[16px] outline-none" />
              </label>
              <div className="mt-5 space-y-3 text-[17px]">
                <div className="flex justify-between border-b border-stone-200 pb-3"><span className="text-stone-700">Subtotal</span><span className="font-semibold tabular-nums">{inr(subtotal)}</span></div>
                <div className="flex justify-between pb-1"><span className="text-stone-700">GST (12%)</span><span className="font-semibold tabular-nums">{inr(gst)}</span></div>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-orange-50 px-5 py-4">
                <span className="text-[26px] font-extrabold">Total</span>
                <motion.span key={total} initial={{ scale: 1.08 }} animate={{ scale: 1 }} className="text-[clamp(28px,3vw,38px)] font-extrabold tabular-nums">{inr(total)}</motion.span>
              </div>
              <motion.button onClick={print} disabled={locked || !items.length} whileTap={{ scale: .98 }}
                className={`mt-5 flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-[19px] font-bold text-white transition ${locked ? 'btn-locked cursor-not-allowed' : verifiedItems.length ? 'btn-teal' : 'btn-orange'} disabled:opacity-90`}>
                <AnimatePresence mode="wait">
                  {locked
                    ? <motion.span key="l" initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} exit={{ rotateX: -90 }} className="flex items-center gap-3"><Lock size={22} />Locked — verification required</motion.span>
                    : <motion.span key="p" initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} exit={{ rotateX: -90 }} className="flex items-center gap-3"><Printer size={22} />Print Bill</motion.span>}
                </AnimatePresence>
              </motion.button>
            </div>
          </section>
          {verifiedItems.length && phone ? (
            <div className="glass flex items-center gap-4 rounded-[22px] bg-emerald-50/60 px-5 py-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-100"><Bell className="text-emerald-600" /></span>
              <span className="flex-1 font-medium text-stone-800">Course reminder SMS scheduled · {verifiedItems.some(i => i.medId === 'azithro') ? 3 : 5} days</span><ChevronRight className="text-stone-500" />
            </div>
          ) : (
            <div className="glass flex items-center gap-4 rounded-[22px] px-5 py-4">
              <ShieldCheck size={40} className="shrink-0 text-emerald-600" />
              <span className="flex-1 font-medium text-stone-800">Antibiotics require verification before billing.</span><ChevronRight className="text-stone-500" />
            </div>)}
          <div className="glass rounded-[22px] px-5 py-4 text-[14px] text-stone-600">
            <div className="mb-1 flex items-center gap-2 font-bold text-stone-800"><Info size={16} />How the lock works</div>
            Add any antibiotic and the bill locks. It unlocks only after the patient check, a unique prescription, a registered doctor and the patient's OTP.
          </div>
        </aside>
      </div>

      <VerifyModal open={!!verifyItem} item={verifyItem} pharmacyId={pharmacy.id} phone={phone} setPhone={setPhone} eRx={eRx}
        onClose={() => { setVerifyKey(null); setERx(null) }} onBlocked={onBlocked} onTele={() => startTele(verifyKey)} onVerified={onVerified} />
      <BlockedModal open={!!blocked} info={blocked} onClose={() => setBlocked(null)} onRemove={removeBlocked} onTele={() => startTele(blocked.itemKey)} />
      <TeleModal open={!!teleItem} item={teleItem} phone={phone} patientVerified={phone.length === 10}
        onClose={() => setTeleKey(null)}
        onPrescribed={doc => { const key = teleKey; setTeleKey(null); setTimeout(() => { setERx({ doc }); setVerifyKey(key) }, 250) }}
        onNotNeeded={() => { logBlocked(teleItem, 'Teleconsult: antibiotic not needed'); remove(teleItem.key); setTeleKey(null); toast('Doctor advised no antibiotic. One unnecessary course prevented.', 'success') }} />
      <ReceiptModal open={!!receipt} bill={receipt} onClose={newBill} onNew={newBill} />
    </Shell>
  )
}
