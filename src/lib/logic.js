// All RxGuard checks and dashboard analytics.
import { MEDICINES, DOCTORS, PHARMACIES, dayStart } from './seed.js'
import { hashString } from './hash.js'

const DAY = 86400000
export const medById = id => MEDICINES.find(m => m.id === id)
export const pharmacyById = id => PHARMACIES.find(p => p.id === id)
export const doctorByReg = reg => DOCTORS.find(d => d.reg === String(reg || '').trim().toUpperCase())
export const fmtDate = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtTime = t => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
export const maskPhone = p => { const d = String(p || '').replace(/\D/g, ''); return d.length >= 4 ? `+91 •••••• ${d.slice(-4)}` : '+91 ••••' }
export const inr = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// 1. Patient history: same antibiotic bought at other pharmacies in the last 7 days
export function checkPatient(db, phone, medId, pharmacyId) {
  const h = hashString(String(phone).replace(/\D/g, '').slice(-10))
  const since = Date.now() - 7 * DAY
  const hits = db.sales.filter(s => s.patientHash === h && s.medId === medId && s.pharmacyId !== pharmacyId && s.t >= since)
  const recent7 = db.sales.filter(s => s.patientHash === h && s.t >= Date.now() - 7 * DAY && medById(s.medId)?.aware)
  return { ok: hits.length === 0, hits, recent7, hash: h }
}

// 2. Prescription photo fingerprint: has this exact prescription been used before?
export function checkPhoto(db, photoHash) {
  const prev = db.sales.find(s => s.photoHash === photoHash)
  return prev ? { ok: false, prev, pharmacy: pharmacyById(prev.pharmacyId) } : { ok: true }
}

// 3. Doctor: registration number in the register, and today's prescribing volume
export function checkDoctor(db, reg) {
  const doc = doctorByReg(reg)
  if (!doc) return { ok: false, doc: null }
  const today = dayStart()
  const local = db.sales.filter(s => s.doctorReg === doc.reg && s.t >= today).length
  const count = local + (db.doctorRxToday[doc.reg] || 0)
  return { ok: true, doc, count, suspicious: count > 25 }
}

// 4. AWaRe rule text
export const AWARE_RULE = {
  ACCESS: 'Prescription photo + patient OTP',
  WATCH: 'Photo + OTP + verified doctor registration',
  RESERVE: 'Hospital pharmacy or doctor confirmation only'
}

// ---------- Dashboard analytics ----------
export function stockFlags(db) {
  return PHARMACIES.map(p => {
    const verified = db.sales.filter(s => s.pharmacyId === p.id && s.status === 'verified').reduce((a, s) => a + s.qty, 0)
    const purchased = db.purchases[p.id] || 0
    const gap = Math.max(0, purchased - verified)
    const gapPct = purchased ? gap / purchased : 0
    return { pharmacy: p, verified, purchased, gap, gapPct }
  })
}

export function trustScore(row, extraFlags = 0) {
  return Math.max(5, Math.min(99, Math.round(100 - row.gapPct * 160 - extraFlags * 8)))
}

export function hoppingFlags(db) {
  const since = Date.now() - 7 * DAY
  const groups = {}
  for (const s of db.sales) {
    if (s.t < since) continue
    const k = s.patientHash + '|' + s.medId
    ;(groups[k] = groups[k] || []).push(s)
  }
  return Object.values(groups).map(list => ({ list, pharmacies: [...new Set(list.map(s => s.pharmacyId))] }))
    .filter(g => g.pharmacies.length >= 2)
}

export function doctorFlags(db) {
  return DOCTORS.map(d => ({ doc: d, ...checkDoctor(db, d.reg) })).filter(x => x.suspicious)
}

// Outbreak signal: antibiotic sales in an area, last 3 days vs the 11 days before
export function areaTrends(db) {
  const today = dayStart()
  const recentFrom = today - 2 * DAY
  const baseFrom = today - 13 * DAY
  return PHARMACIES.map(p => {
    let best = { ratio: 0, medId: null, recent: 0, base: 0 }
    let totalRecent = 0
    for (const m of MEDICINES.filter(m => m.aware)) {
      const list = db.sales.filter(s => s.pharmacyId === p.id && s.medId === m.id)
      const recent = list.filter(s => s.t >= recentFrom).length
      const base = list.filter(s => s.t >= baseFrom && s.t < recentFrom).length
      totalRecent += recent
      if (base < 5 || recent < 3) continue
      const ratio = (recent / 3) / (base / 11)
      if (ratio > best.ratio) best = { ratio, medId: m.id, recent, base }
    }
    const level = best.ratio >= 3 ? 'red' : best.ratio >= 1.6 ? 'amber' : 'green'
    return { pharmacy: p, area: p.area, ...best, totalRecent, level }
  })
}

export function kpis(db) {
  const today = dayStart()
  const verifiedToday = db.sales.filter(s => s.t >= today && s.status === 'verified' && medById(s.medId)?.aware).length
  const blockedToday = db.blocked.filter(b => b.t >= today).length
  const flaggedPharmacies = stockFlags(db).filter(r => r.gapPct > 0.2).length
  const outbreaks = areaTrends(db).filter(a => a.level === 'red').length
  return { verifiedToday, blockedToday, flaggedPharmacies, outbreaks }
}
