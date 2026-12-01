import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, Map as MapIcon, Flag, Store, ShieldCheck, CheckCircle2, Siren, Bell, AlertTriangle, Users, Stethoscope, FileText, ChevronDown, Radio } from 'lucide-react'
import { Shell } from '../components/Shell.jsx'
import { useDb } from '../lib/store.js'
import { kpis, areaTrends, stockFlags, hoppingFlags, doctorFlags, trustScore, medById, pharmacyById, fmtDate, fmtTime } from '../lib/logic.js'
import InspectorModal from './InspectorModal.jsx'
import OutbreakMap from '../components/OutbreakMap.jsx'

function useCount(target, ms = 1100) {
  const [v, setV] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const start = performance.now(), a = from.current
    let raf
    const tick = t => { const p = Math.min(1, (t - start) / ms); const e = 1 - Math.pow(1 - p, 3); setV(Math.round(a + (target - a) * e)); if (p < 1) raf = requestAnimationFrame(tick); else from.current = target }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return v
}

function Kpi({ value, label, icon: I, tone, pulse }) {
  const v = useCount(value)
  const t = { teal: ['from-teal-600 to-teal-800', 'text-teal-800'], green: ['from-emerald-500 to-emerald-700', 'text-emerald-700'], red: ['from-red-500 to-red-700', 'text-red-600'], amber: ['from-orange-400 to-orange-600', 'text-orange-600'] }[tone]
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass sheen rounded-[24px] p-5">
      <div className="flex items-start justify-between">
        <div className={`text-[46px] font-extrabold leading-none tracking-tight tabular-nums ${t[1]}`}>{v}</div>
        <span className={`relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${t[0]} text-white shadow-lg`}>
          {pulse && value > 0 && <span className="absolute inset-0 rounded-2xl bg-orange-400 animate-ping opacity-40" />}<I size={24} />
        </span>
      </div>
      <div className="mt-3 text-[15px] font-semibold text-stone-700">{label}</div>
    </motion.div>
  )
}

export default function Dashboard({ session }) {
  const db = useDb()
  const k = kpis(db)
  const trends = useMemo(() => areaTrends(db), [db])
  const stock = useMemo(() => stockFlags(db), [db])
  const hops = useMemo(() => hoppingFlags(db), [db])
  const docs = useMemo(() => doctorFlags(db), [db])
  const outbreak = trends.filter(t => t.level === 'red').sort((a, b) => b.ratio - a.ratio)[0]
  const flagged = stock.filter(r => r.gapPct > 0.2).sort((a, b) => b.gap - a.gap)
  const [open, setOpen] = useState(null)
  const [notice, setNotice] = useState(null)
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const alertsCount = flagged.length + hops.length + docs.length + (outbreak ? 1 : 0)

  const nav = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, onClick: () => scrollTo('overview') },
    { id: 'map', label: 'Live Map', icon: MapIcon, onClick: () => scrollTo('map') },
    { id: 'flags', label: 'Red Flags', icon: Flag, onClick: () => scrollTo('flags'), badge: alertsCount },
    { id: 'pharmacies', label: 'Pharmacies', icon: Store, onClick: () => scrollTo('pharmacies') }
  ]
  const now = Date.now()

  return (
    <Shell nav={nav} active="overview" user={session}
      header={<div>
        <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-tight text-stone-900">RxGuard Command Center</h1>
        <div className="flex flex-wrap items-center gap-3 text-[14px] text-stone-600">Karnataka State Drug Control · Bengaluru Urban
          <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 font-bold text-red-600"><Radio size={14} className="animate-pulse" />Live</span>
          <span>{fmtDate(now)}</span></div>
      </div>}>

      <div id="overview" className="grid grid-cols-2 xl:grid-cols-4 gap-4 scroll-mt-4">
        <Kpi value={k.blockedToday} label="Unnecessary doses blocked today" icon={ShieldCheck} tone="teal" />
        <Kpi value={k.verifiedToday} label="Verified antibiotic sales today" icon={CheckCircle2} tone="green" />
        <Kpi value={k.flaggedPharmacies} label="Pharmacies flagged" icon={Flag} tone="red" />
        <Kpi value={k.outbreaks} label="Active outbreak alert" icon={Siren} tone="amber" pulse />
      </div>

      <div className="mt-6 grid xl:grid-cols-[1.45fr_1fr] gap-6 items-start">
        <section id="map" className="glass rounded-[28px] p-5 scroll-mt-4">
          <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-stone-900">Live antibiotic map</h2><span className="text-[13px] text-stone-500">Last 3 days vs previous 11</span></div>
          <AnimatePresence>{outbreak && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-start gap-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-3 text-white shadow-[0_12px_30px_-12px_rgba(220,38,38,.7)]">
              <Siren className="mt-0.5 shrink-0 animate-pulse" />
              <div className="text-[15px]"><b>Possible outbreak — {outbreak.area}:</b> {medById(outbreak.medId).name.split(' ')[0]} sales up {outbreak.ratio.toFixed(1)}× in 3 days. Health department notified.</div>
            </motion.div>)}</AnimatePresence>
          <div className="mt-3"><OutbreakMap trends={trends} /></div>
        </section>

        <section id="flags" className="glass rounded-[28px] p-5 scroll-mt-4">
          <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-stone-900">Red Flags</h2><span className="rounded-full bg-red-100 px-3 py-1 text-[13px] font-bold text-red-700">{flagged.length + hops.length + docs.length} open</span></div>
          <div className="mt-4 space-y-3">
            {flagged.map(r => {
              const st = db.flagStatus['stock-' + r.pharmacy.id]
              return (
                <div key={r.pharmacy.id} className="rounded-2xl border border-red-100 bg-white/80 p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600"><AlertTriangle size={20} /></span>
                    <div className="flex-1">
                      <div className="font-bold text-stone-900">Stock mismatch</div>
                      <div className="text-[14px] text-stone-600">{r.pharmacy.name}, {r.pharmacy.area} · <b className="text-red-600">{r.gap} units unaccounted</b></div>
                      <div className="mt-1 text-[12.5px] text-stone-500">Bought {r.purchased} · verified sales {r.verified} · last 14 days</div>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end">
                    {st ? <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[13px] font-bold text-amber-700">Inspection scheduled · {st.no}</span>
                      : <button onClick={() => setNotice(r)} className="btn-teal flex items-center gap-2 rounded-xl px-4 py-2 text-[14px] font-bold text-white"><FileText size={16} />Send Inspector</button>}
                  </div>
                </div>)
            })}
            {hops.map((h, i) => (
              <div key={'h' + i} className="rounded-2xl border border-amber-100 bg-white/80 p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600"><Users size={20} /></span>
                  <div className="flex-1"><div className="font-bold text-stone-900">Pharmacy-hopping</div>
                    <div className="text-[14px] text-stone-600">Patient ••••{h.list[0].patientLast4 || '????'} · {medById(h.list[0].medId).brand} at {h.pharmacies.length} pharmacies in 7 days</div></div>
                  <button onClick={() => setOpen(open === 'h' + i ? null : 'h' + i)} className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-[13px] font-semibold">Review<ChevronDown size={14} className={open === 'h' + i ? 'rotate-180' : ''} /></button>
                </div>
                {open === 'h' + i && <ul className="mt-3 space-y-1 pl-[52px] text-[13px] text-stone-600">{h.list.map(s => <li key={s.id}>{pharmacyById(s.pharmacyId).name}, {pharmacyById(s.pharmacyId).area} — {fmtDate(s.t)}, {fmtTime(s.t)}</li>)}</ul>}
              </div>))}
            {docs.map(d => (
              <div key={d.doc.reg} className="rounded-2xl border border-red-100 bg-white/80 p-4">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600"><Stethoscope size={20} /></span>
                  <div className="flex-1"><div className="font-bold text-stone-900">Suspicious doctor</div>
                    <div className="text-[14px] text-stone-600">{d.doc.reg} · {d.doc.name} · <b className="text-red-600">{d.count} prescriptions today</b></div></div>
                  <button onClick={() => setOpen(open === d.doc.reg ? null : d.doc.reg)} className="flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-[13px] font-semibold">Review<ChevronDown size={14} className={open === d.doc.reg ? 'rotate-180' : ''} /></button>
                </div>
                {open === d.doc.reg && <div className="mt-3 pl-[52px] text-[13px] text-stone-600">A typical general physician writes under 25 antibiotic prescriptions a day. Refer to the Karnataka Medical Council for review of this registration.</div>}
              </div>))}
          </div>
        </section>
      </div>

      <section id="pharmacies" className="glass mt-6 rounded-[28px] p-5 scroll-mt-4">
        <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-stone-900">Pharmacy Trust Score</h2><span className="text-[13px] text-stone-500">Antibiotic units, last 14 days</span></div>
        <div className="mt-4 overflow-x-auto scroll-thin">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead><tr className="text-[13px] text-stone-500"><th className="pb-2 font-semibold">Pharmacy</th><th className="pb-2 font-semibold">Area</th><th className="pb-2 text-right font-semibold">Bought</th><th className="pb-2 text-right font-semibold">Verified sales</th><th className="pb-2 text-right font-semibold">Stock gap</th><th className="pb-2 pl-6 font-semibold">Trust score</th></tr></thead>
            <tbody>
              {stock.map(r => ({ r, s: trustScore(r) })).sort((a, b) => b.s - a.s).map(({ r, s }) => {
                const c = s >= 80 ? '#16a34a' : s >= 50 ? '#f59e0b' : '#dc2626'
                return (
                  <tr key={r.pharmacy.id} className="border-t border-stone-200/70">
                    <td className="py-3 font-semibold text-stone-900">{r.pharmacy.name}</td>
                    <td className="py-3 text-stone-600">{r.pharmacy.area}</td>
                    <td className="py-3 text-right tabular-nums">{r.purchased}</td>
                    <td className="py-3 text-right tabular-nums">{r.verified}</td>
                    <td className="py-3 text-right tabular-nums" style={{ color: r.gapPct > 0.2 ? '#dc2626' : '#57534e', fontWeight: r.gapPct > 0.2 ? 700 : 400 }}>{r.gap} ({Math.round(r.gapPct * 100)}%)</td>
                    <td className="py-3 pl-6"><div className="flex items-center gap-3"><div className="h-2.5 w-36 overflow-hidden rounded-full bg-stone-200"><motion.div initial={{ width: 0 }} animate={{ width: s + '%' }} transition={{ duration: 1 }} className="h-full rounded-full" style={{ background: c }} /></div><b className="tabular-nums" style={{ color: c }}>{s}%</b></div></td>
                  </tr>)
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12.5px] text-stone-500">Demo data: 10 sample pharmacies. Purchases would come from distributors' GST e-invoices.</p>
      </section>

      <InspectorModal row={notice} onClose={() => setNotice(null)} />
    </Shell>
  )
}
