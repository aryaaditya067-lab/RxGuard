// Demo seed data for RxGuard. All names, numbers and records are fictional sample data.
import { hashString } from './hash.js'
import { SAMPLE_RX } from './samples.js'

export const MEDICINES = [
  // Antibiotics (WHO AWaRe groups)
  { id: 'azithro', name: 'Azithromycin 500mg', brand: 'Azithral', aware: 'WATCH', price: 40, color: '#f97316' },
  { id: 'amox', name: 'Amoxicillin 500mg', brand: 'Mox', aware: 'ACCESS', price: 8, color: '#22c55e' },
  { id: 'augmentin', name: 'Amoxicillin + Clavulanate 625mg', brand: 'Augmentin', aware: 'ACCESS', price: 22, color: '#22c55e' },
  { id: 'doxy', name: 'Doxycycline 100mg', brand: 'Doxy-1', aware: 'ACCESS', price: 6, color: '#22c55e' },
  { id: 'metro', name: 'Metronidazole 400mg', brand: 'Flagyl', aware: 'ACCESS', price: 2, color: '#22c55e' },
  { id: 'nitro', name: 'Nitrofurantoin 100mg', brand: 'Niftran', aware: 'ACCESS', price: 9, color: '#22c55e' },
  { id: 'cefalexin', name: 'Cefalexin 500mg', brand: 'Sporidex', aware: 'ACCESS', price: 12, color: '#22c55e' },
  { id: 'cipro', name: 'Ciprofloxacin 500mg', brand: 'Ciplox', aware: 'WATCH', price: 5, color: '#f97316' },
  { id: 'levo', name: 'Levofloxacin 500mg', brand: 'Levoflox', aware: 'WATCH', price: 9, color: '#f97316' },
  { id: 'oflox', name: 'Ofloxacin 200mg', brand: 'Zanocin', aware: 'WATCH', price: 6, color: '#f97316' },
  { id: 'cefixime', name: 'Cefixime 200mg', brand: 'Taxim-O', aware: 'WATCH', price: 11, color: '#f97316' },
  { id: 'cefpo', name: 'Cefpodoxime 200mg', brand: 'Cepodem', aware: 'WATCH', price: 14, color: '#f97316' },
  { id: 'linezolid', name: 'Linezolid 600mg', brand: 'Lizolid', aware: 'RESERVE', price: 60, color: '#dc2626' },
  { id: 'colistin', name: 'Colistin 1 MIU injection', brand: 'Xylistin', aware: 'RESERVE', price: 900, color: '#dc2626' },
  { id: 'tigecycline', name: 'Tigecycline 50mg injection', brand: 'Tigecyn', aware: 'RESERVE', price: 1250, color: '#dc2626' },
  { id: 'cefuroxime', name: 'Cefuroxime 500mg', brand: 'Zocef', aware: 'WATCH', price: 38, color: '#f97316' },
  { id: 'clarithro', name: 'Clarithromycin 500mg', brand: 'Claribid', aware: 'WATCH', price: 45, color: '#f97316' },
  { id: 'ceftriaxone', name: 'Ceftriaxone 1g injection', brand: 'Monocef', aware: 'WATCH', price: 48, color: '#f97316' },
  { id: 'meropenem', name: 'Meropenem 1g injection', brand: 'Merowin', aware: 'WATCH', price: 420, color: '#f97316' },
  { id: 'cotrimox', name: 'Cotrimoxazole 800/160mg', brand: 'Septran DS', aware: 'ACCESS', price: 4, color: '#22c55e' },
  { id: 'clinda', name: 'Clindamycin 300mg', brand: 'Dalacin C', aware: 'ACCESS', price: 28, color: '#22c55e' },
  { id: 'amikacin', name: 'Amikacin 500mg injection', brand: 'Mikacin', aware: 'ACCESS', price: 60, color: '#22c55e' },
  { id: 'gentamicin', name: 'Gentamicin 80mg injection', brand: 'Genticyn', aware: 'ACCESS', price: 12, color: '#22c55e' },
  // General medicines
  { id: 'dolo', name: 'Paracetamol 650mg', brand: 'Dolo 650', aware: null, price: 3, color: '#3b82f6' },
  { id: 'cetirizine', name: 'Cetirizine 10mg', brand: 'Cetzine', aware: null, price: 4, color: '#10b981' },
  { id: 'pan', name: 'Pantoprazole 40mg', brand: 'Pan 40', aware: null, price: 10, color: '#eab308' },
  { id: 'ors', name: 'ORS sachet', brand: 'Electral', aware: null, price: 20, color: '#06b6d4' },
  { id: 'brufen', name: 'Ibuprofen 400mg', brand: 'Brufen', aware: null, price: 2, color: '#ec4899' },
  { id: 'montair', name: 'Montelukast + Levocetirizine', brand: 'Montair LC', aware: null, price: 15, color: '#8b5cf6' },
  { id: 'limcee', name: 'Vitamin C 500mg', brand: 'Limcee', aware: null, price: 2, color: '#f59e0b' },
  { id: 'digene', name: 'Antacid chewable', brand: 'Digene', aware: null, price: 3, color: '#14b8a6' },
  { id: 'benadryl', name: 'Cough syrup 100ml', brand: 'Benadryl', aware: null, price: 110, color: '#a855f7' },
  { id: 'ondem', name: 'Ondansetron 4mg', brand: 'Ondem', aware: null, price: 5, color: '#0ea5e9' },
  { id: 'aceclo', name: 'Aceclofenac + Paracetamol', brand: 'Zerodol-P', aware: null, price: 7, color: '#ef4444' },
  { id: 'omez', name: 'Omeprazole 20mg', brand: 'Omez', aware: null, price: 6, color: '#f59e0b' },
  { id: 'diclo', name: 'Diclofenac 50mg', brand: 'Voveran', aware: null, price: 4, color: '#6366f1' },
  { id: 'salbu', name: 'Salbutamol 100mcg inhaler', brand: 'Asthalin', aware: null, price: 150, color: '#0ea5e9' },
  { id: 'loper', name: 'Loperamide 2mg', brand: 'Eldoper', aware: null, price: 5, color: '#84cc16' },
  { id: 'domp', name: 'Domperidone 10mg', brand: 'Domstal', aware: null, price: 4, color: '#14b8a6' },
  { id: 'bcomp', name: 'Vitamin B-complex', brand: 'Becosules', aware: null, price: 3, color: '#f97316' },
  { id: 'crocin', name: 'Paracetamol 500mg', brand: 'Crocin 500', aware: null, price: 2, color: '#3b82f6' },
  { id: 'combiflam', name: 'Ibuprofen + Paracetamol', brand: 'Combiflam', aware: null, price: 3, color: '#ec4899' },
  { id: 'ascoril', name: 'Cough syrup 100ml (Ambroxol + Levosalbutamol)', brand: 'Ascoril LS', aware: null, price: 120, color: '#a855f7' },
  { id: 'shelcal', name: 'Calcium + Vitamin D3', brand: 'Shelcal 500', aware: null, price: 8, color: '#f59e0b' },
  { id: 'zincovit', name: 'Multivitamin + Zinc', brand: 'Zincovit', aware: null, price: 6, color: '#f97316' },
  { id: 'xyzal', name: 'Levocetirizine 5mg', brand: 'Xyzal', aware: null, price: 6, color: '#10b981' },
  { id: 'ecosprin', name: 'Aspirin 75mg', brand: 'Ecosprin 75', aware: null, price: 2, color: '#ef4444' },
  { id: 'glycomet', name: 'Metformin 500mg', brand: 'Glycomet', aware: null, price: 3, color: '#6366f1' },
  { id: 'amlokind', name: 'Amlodipine 5mg', brand: 'Amlokind-5', aware: null, price: 3, color: '#14b8a6' },
  { id: 'vitd', name: 'Cholecalciferol 60000 IU', brand: 'Uprise-D3', aware: null, price: 55, color: '#eab308' }
]

export const DOCTORS = [
  ['KMC-48213', 'Dr. Ananya Rao'], ['KMC-77812', 'Dr. Vikram Shetty'], ['KMC-55120', 'Dr. Meera Iyer'],
  ['KMC-31045', 'Dr. Rahul Nair'], ['KMC-62987', 'Dr. Fatima Khan'], ['KMC-28734', 'Dr. Suresh Gowda'],
  ['KMC-40916', 'Dr. Priya Menon'], ['KMC-51377', 'Dr. Arjun Hegde'], ['KMC-36620', 'Dr. Kavya Reddy'],
  ['KMC-70451', 'Dr. Imran Pasha'], ['KMC-44198', 'Dr. Lakshmi Bhat'], ['KMC-59302', 'Dr. Naveen Kumar'],
  ['KMC-23786', 'Dr. Sneha Kulkarni'], ['KMC-68840', 'Dr. Joseph D’Souza'], ['KMC-47511', 'Dr. Deepa Murthy'],
  ['KMC-33927', 'Dr. Karthik Rao'], ['KMC-81604', 'Dr. Ayesha Siddiqui'], ['KMC-26158', 'Dr. Manoj Patil'],
  ['KMC-74239', 'Dr. Ritu Sharma'], ['KMC-52860', 'Dr. Anil Joshi']
].map(([reg, name]) => ({ reg, name }))

// lat, lng = pharmacy area on the OpenStreetMap map; x, y = position on the older stylised SVG map
export const PHARMACIES = [
  { id: 'p1', name: 'MedPlus Pharmacy', area: 'Koramangala', pharmacist: 'Ravi K.', pharmacistReg: 'PH-2231', x: 338, y: 322, lat: 12.9352, lng: 77.6245 },
  { id: 'p2', name: 'Apollo Pharmacy', area: 'Jayanagar', pharmacist: 'Shalini M.', pharmacistReg: 'PH-1874', x: 246, y: 352, lat: 12.925, lng: 77.5938 },
  { id: 'p3', name: 'Sri Sai Medicals', area: 'Yelahanka', pharmacist: 'Mahesh B.', pharmacistReg: 'PH-3302', x: 300, y: 76, lat: 13.1007, lng: 77.5963 },
  { id: 'p4', name: 'Wellness Forever', area: 'Whitefield', pharmacist: 'Nisha P.', pharmacistReg: 'PH-2560', x: 520, y: 236, lat: 12.9698, lng: 77.75 },
  { id: 'p5', name: 'Trust Chemists', area: 'Indiranagar', pharmacist: 'Arvind S.', pharmacistReg: 'PH-1408', x: 392, y: 238, lat: 12.9784, lng: 77.6408 },
  { id: 'p6', name: 'Guardian Pharmacy', area: 'HSR Layout', pharmacist: 'Pooja R.', pharmacistReg: 'PH-2975', x: 398, y: 384, lat: 12.9116, lng: 77.6474 },
  { id: 'p7', name: 'Sanjeevini Medicals', area: 'Rajajinagar', pharmacist: 'Girish N.', pharmacistReg: 'PH-1129', x: 176, y: 226, lat: 12.9916, lng: 77.5521 },
  { id: 'p8', name: 'Frank Ross Pharmacy', area: 'Malleshwaram', pharmacist: 'Divya T.', pharmacistReg: 'PH-2048', x: 238, y: 182, lat: 13.0035, lng: 77.5646 },
  { id: 'p9', name: 'Noble Medicals', area: 'BTM Layout', pharmacist: 'Sameer A.', pharmacistReg: 'PH-3417', x: 302, y: 388, lat: 12.9166, lng: 77.6101 },
  { id: 'p10', name: 'Life Care Pharma', area: 'Electronic City', pharmacist: 'Keerthi V.', pharmacistReg: 'PH-2683', x: 392, y: 476, lat: 12.8452, lng: 77.6602 }
]

export const INSPECTORS = ['Smt. Rekha N., Drug Inspector (Bengaluru South)', 'Sri. Prakash H., Drug Inspector (Bengaluru North)']

// Demo patient numbers
export const DEMO_PATIENTS = {
  clean: '9000012345',
  hopping: '9845013421',
  hopping2: '9739055210', // Ciprofloxacin at two pharmacies yesterday and today
  family: '9886200777'    // family member's number, for a patient with no phone
}

const DAY = 86400000
export function dayStart(t = Date.now()) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
export function dayKey(t = Date.now()) { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export function buildSeed() {
  const r = rng(20261201)
  const pick = arr => arr[Math.floor(r() * arr.length)]
  const int = (a, b) => a + Math.floor(r() * (b - a + 1))
  const today = dayStart()
  const now = Date.now()
  const antibiotics = MEDICINES.filter(m => m.aware && m.aware !== 'RESERVE')
  const commonAbx = ['amox', 'augmentin', 'cefixime', 'cipro', 'doxy', 'metro', 'levo', 'oflox', 'cefalexin', 'nitro', 'cefpo']
  const docs = DOCTORS.filter(d => d.reg !== 'KMC-77812')
  const sales = []
  let n = 0
  const timeOn = (dayOffset) => {
    const base = today - dayOffset * DAY
    if (dayOffset === 0) {
      const lo = base + 8 * 3600000, hi = Math.max(lo + 1800000, now - 600000)
      return lo + Math.floor(r() * (hi - lo))
    }
    return base + 8 * 3600000 + Math.floor(r() * 13 * 3600000)
  }
  const add = (pharmacyId, medId, dayOffset, extra = {}) => {
    const qty = medId === 'azithro' ? 3 : pick([5, 6, 10, 10, 14, 15])
    sales.push({
      id: 's' + (++n), t: timeOn(dayOffset), pharmacyId, medId, qty,
      doctorReg: pick(docs).reg, photoHash: 'h' + Math.floor(r() * 1e12).toString(36),
      ...(() => { const ph = '9' + int(100000000, 999999999); return { patientHash: hashString(ph), patientLast4: ph.slice(-4) } })(), status: 'verified', ...extra
    })
  }
  for (const p of PHARMACIES) {
    for (let d = 13; d >= 0; d--) {
      const count = int(2, 4)
      for (let i = 0; i < count; i++) add(p.id, pick(commonAbx), d)
    }
  }
  // Koramangala: Azithromycin spike in the last 3 days (outbreak signal)
  for (let d = 13; d >= 3; d--) add('p1', 'azithro', d)
  ;[3, 3, 4].forEach((c, d) => { for (let i = 0; i < c; i++) add('p1', 'azithro', d) })
  // Yelahanka: moderate rise in Ciprofloxacin (amber)
  for (let d = 13; d >= 3; d -= 2) add('p3', 'cipro', d)
  ;[2, 1, 2].forEach((c, d) => { for (let i = 0; i < c; i++) add('p3', 'cipro', d) })

  // Pharmacy-hopping patient: same Azithromycin at two pharmacies in 48 hours
  const hopHash = hashString(DEMO_PATIENTS.hopping)
  sales.push({ id: 's' + (++n), t: today - DAY + 11 * 3600000, pharmacyId: 'p2', medId: 'azithro', qty: 3, doctorReg: 'KMC-31045', photoHash: 'hop1', patientHash: hopHash, patientLast4: '3421', status: 'verified' })
  sales.push({ id: 's' + (++n), t: Math.max(today + 9 * 3600000, now - 3 * 3600000), pharmacyId: 'p6', medId: 'azithro', qty: 3, doctorReg: 'KMC-62987', photoHash: 'hop2', patientHash: hopHash, patientLast4: '3421', status: 'verified' })

  // A second pharmacy-hopper: Ciprofloxacin at Indiranagar yesterday, Whitefield today
  const hop2Hash = hashString(DEMO_PATIENTS.hopping2)
  sales.push({ id: 's' + (++n), t: today - DAY + 12 * 3600000, pharmacyId: 'p5', medId: 'cipro', qty: 10, doctorReg: 'KMC-51377', photoHash: 'hop3', patientHash: hop2Hash, patientLast4: '5210', status: 'verified' })
  sales.push({ id: 's' + (++n), t: Math.max(today + 9 * 3600000, now - 2 * 3600000), pharmacyId: 'p4', medId: 'cipro', qty: 10, doctorReg: 'KMC-36620', photoHash: 'hop4', patientHash: hop2Hash, patientLast4: '5210', status: 'verified' })

  // Yelahanka: pin verified sales to exactly 360 units so the demo notice reads
  // "bought 1000, verified 360, 640 unaccounted"
  {
    const mine = sales.filter(s => s.pharmacyId === 'p3')
    const total = mine.reduce((a, s) => a + s.qty, 0)
    mine.forEach(s => { s.qty = Math.max(1, Math.round(s.qty * 360 / total)) })
    let diff = 360 - mine.reduce((a, s) => a + s.qty, 0)
    for (let i = 0; diff !== 0 && i < 10000; i++) {
      const s = mine[i % mine.length]
      const step = diff > 0 ? 1 : (s.qty > 1 ? -1 : 0)
      s.qty += step; diff -= step
    }
  }

  // The "already used" sample prescription: sold 7 days ago at Apollo Pharmacy, Jayanagar
  sales.push({ id: 's' + (++n), t: today - 7 * DAY + 15 * 3600000 + 42 * 60000, pharmacyId: 'p2', medId: 'azithro', qty: 3, doctorReg: 'KMC-40916', photoHash: hashString(SAMPLE_RX.used.svg), patientHash: hashString('9731100456'), patientLast4: '0456', status: 'verified' })

  sales.sort((a, b) => a.t - b.t)

  // Stock purchased from distributors (units) in the same 14 days
  const verifiedUnits = {}
  for (const s of sales) verifiedUnits[s.pharmacyId] = (verifiedUnits[s.pharmacyId] || 0) + s.qty
  const gapRule = { p3: v => 1000 - v, p7: v => Math.round(v * 0.55), p9: v => Math.round(v * 0.34) }
  const purchases = {}
  for (const p of PHARMACIES) {
    const v = verifiedUnits[p.id] || 0
    purchases[p.id] = v + (gapRule[p.id] ? gapRule[p.id](v) : Math.round(v * (0.03 + r() * 0.07)))
  }

  // Sales blocked at the counter earlier today (by reason)
  const reasons = ['No prescription', 'Prescription already used', 'Doctor not found in register', 'Pharmacy-hopping', 'Reserve antibiotic without confirmation', 'Loose-tablet sale without a reason']
  const blocked = []
  for (let i = 0; i < 14; i++) blocked.push({ id: 'b' + i, t: timeOn(0), pharmacyId: pick(PHARMACIES).id, medId: pick(antibiotics).id, reason: pick(reasons) })

  return {
    version: 1,
    seedDay: dayKey(),
    billNo: 1042,
    sales,
    blocked,
    purchases,
    // Prescriptions written today seen across the network (incl. other districts' pharmacies)
    doctorRxToday: { 'KMC-77812': 58, 'KMC-70451': 31 },
    otps: [],
    sms: [],
    flagStatus: {}
  }
}
