import React from 'react'
import { Store, CheckCircle2, XCircle } from 'lucide-react'
import { Shell, AwareBadge } from '../components/Shell.jsx'
import { useDb } from '../lib/store.js'
import { medById, pharmacyById, fmtTime, doctorByReg } from '../lib/logic.js'
import { dayStart } from '../lib/seed.js'
import { pharmacyNav } from './Billing.jsx'

export default function SalesLog({ session }) {
  const db = useDb()
  const p = pharmacyById(session.pharmacyId)
  const today = dayStart()
  const rows = [
    ...db.sales.filter(s => s.pharmacyId === p.id && s.t >= today).map(s => ({ ...s, kind: 'ok' })),
    ...db.blocked.filter(b => b.pharmacyId === p.id && b.t >= today).map(b => ({ ...b, kind: 'blocked' }))
  ].sort((a, b) => b.t - a.t)
  return (
    <Shell nav={pharmacyNav()} active="sales" user={session}
      header={<div className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5"><Store size={22} className="text-teal-700" /><span className="text-lg font-bold">{p.name}</span><span className="text-stone-500">· {p.area}</span></div>}>
      <section className="glass rounded-[28px] p-6">
        <h1 className="text-[28px] font-extrabold tracking-tight">Today's antibiotic log</h1>
        <p className="text-stone-600">Every antibiotic sale and blocked attempt at this counter. This is the digital Schedule H1 register.</p>
        <div className="mt-5 overflow-x-auto scroll-thin">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead><tr className="text-[13px] text-stone-500"><th className="pb-2">Time</th><th className="pb-2">Medicine</th><th className="pb-2">Qty</th><th className="pb-2">Doctor</th><th className="pb-2">Result</th></tr></thead>
            <tbody>
              {rows.map(r => { const m = medById(r.medId); return (
                <tr key={r.id} className="border-t border-stone-200/70">
                  <td className="py-3 tabular-nums text-stone-600">{fmtTime(r.t)}</td>
                  <td className="py-3"><div className="flex items-center gap-2 font-semibold">{m.brand}<AwareBadge aware={m.aware} small /></div></td>
                  <td className="py-3 tabular-nums">{r.qty || '—'}</td>
                  <td className="py-3 text-stone-600">{r.doctorReg ? `${doctorByReg(r.doctorReg)?.name || ''} (${r.doctorReg})` : '—'}</td>
                  <td className="py-3">{r.kind === 'ok' ? <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700"><CheckCircle2 size={18} />Verified</span> : <span className="inline-flex items-center gap-1.5 font-semibold text-red-600"><XCircle size={18} />Blocked · {r.reason}</span>}</td>
                </tr>) })}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  )
}
