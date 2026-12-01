import React, { useMemo, useState } from 'react'
import { FileText, Copy, Send, CheckCircle2 } from 'lucide-react'
import { Modal } from '../components/Shell.jsx'
import { Logo } from '../components/Art.jsx'
import { getDb, update } from '../lib/store.js'
import { fmtDate, medById } from '../lib/logic.js'
import { INSPECTORS } from '../lib/seed.js'
import { toast } from '../components/Toast.jsx'

export default function InspectorModal({ row, onClose }) {
  const [inspector, setInspector] = useState(0)
  const info = useMemo(() => {
    if (!row) return null
    const db = getDb()
    const since = Date.now() - 14 * 86400000
    const meds = {}
    for (const s of db.sales) if (s.pharmacyId === row.pharmacy.id && s.t >= since) meds[s.medId] = (meds[s.medId] || 0) + s.qty
    const top = Object.entries(meds).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => medById(id).name.split(' ')[0])
    const no = `DCD/BLR/${new Date().getFullYear()}/${String(400 + Object.keys(db.flagStatus).length + 12).padStart(4, '0')}`
    const visit = Date.now() + 2 * 86400000
    return { top, no, visit, from: since }
  }, [row])
  if (!row || !info) return null
  const p = row.pharmacy
  const text = `INSPECTION NOTICE ${info.no}\nTo: Registered Pharmacist ${p.pharmacist} (${p.pharmacistReg}), ${p.name}, ${p.area}, Bengaluru\nAntibiotic stock purchased: ${row.purchased} units; RxGuard-verified sales: ${row.verified} units; unaccounted: ${row.gap} units (${fmtDate(info.from)} to ${fmtDate(Date.now())}).\nAntibiotics involved: ${info.top.join(', ')}.\nInspector: ${INSPECTORS[inspector]}. Visit on or after ${fmtDate(info.visit)}. Keep purchase invoices and Schedule H1 register ready.`
  const issue = () => {
    update(db => { db.flagStatus['stock-' + p.id] = { status: 'inspection', no: info.no, t: Date.now(), inspector: INSPECTORS[inspector] } })
    toast(`Inspection notice ${info.no} issued`, 'success')
    onClose()
  }
  return (
    <Modal open={!!row} onClose={onClose} width={680}>
      <div className="px-6 sm:px-8 pt-7 pb-7">
        <div className="flex items-center gap-3 pr-12"><span className="grid h-12 w-12 place-items-center rounded-2xl btn-teal text-white"><FileText /></span><div><h2 className="text-[26px] font-extrabold tracking-tight">Send Inspector</h2><p className="text-stone-600">Inspection notice, generated from the red flag</p></div></div>
        <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-inner">
          <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-3">
            <div className="flex items-center gap-2"><Logo size={30} /><div className="leading-tight"><div className="font-extrabold">Drug Control Department</div><div className="text-[12px] text-stone-500">Government of Karnataka · Bengaluru Urban (demo)</div></div></div>
            <div className="text-right text-[13px] text-stone-600"><div className="font-bold text-stone-800">{info.no}</div><div>{fmtDate(Date.now())}</div></div>
          </div>
          <div className="mt-3 text-[13px] font-bold uppercase tracking-wide text-red-600">Notice of inspection — antibiotic stock discrepancy</div>
          <dl className="mt-3 grid grid-cols-[130px_1fr] gap-y-2 text-[14.5px]">
            <dt className="text-stone-500">Pharmacy</dt><dd className="font-semibold">{p.name}, {p.area}</dd>
            <dt className="text-stone-500">Pharmacist</dt><dd>{p.pharmacist} · Reg. {p.pharmacistReg}</dd>
            <dt className="text-stone-500">Period</dt><dd>{fmtDate(info.from)} – {fmtDate(Date.now())}</dd>
            <dt className="text-stone-500">Antibiotics</dt><dd>{info.top.join(', ')}</dd>
          </dl>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-stone-50 p-3"><div className="text-[12px] text-stone-500">Purchased</div><div className="text-2xl font-extrabold tabular-nums">{row.purchased}</div></div>
            <div className="rounded-xl bg-emerald-50 p-3"><div className="text-[12px] text-stone-500">Verified sales</div><div className="text-2xl font-extrabold tabular-nums text-emerald-700">{row.verified}</div></div>
            <div className="rounded-xl bg-red-50 p-3"><div className="text-[12px] text-stone-500">Unaccounted</div><div className="text-2xl font-extrabold tabular-nums text-red-600">{row.gap}</div></div>
          </div>
          <label className="mt-4 block text-[14px]"><span className="text-stone-500">Assigned inspector</span>
            <select value={inspector} onChange={e => setInspector(+e.target.value)} className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-[15px]">{INSPECTORS.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>
          </label>
          <p className="mt-3 text-[14px] text-stone-700">Visit on or after <b>{fmtDate(info.visit)}</b>. Keep distributor purchase invoices and the Schedule H1 register ready for verification.</p>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:justify-end">
          <button onClick={async () => { try { await navigator.clipboard.writeText(text); toast('Notice copied', 'info') } catch { toast('Copy not allowed here', 'error') } }} className="flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 font-semibold text-stone-700"><Copy size={18} />Copy notice</button>
          <button onClick={issue} className="btn-orange flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-bold text-white"><Send size={18} />Issue notice & schedule visit</button>
        </div>
      </div>
    </Modal>
  )
}
