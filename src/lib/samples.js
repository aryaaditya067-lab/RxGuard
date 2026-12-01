// Sample prescriptions for the demo (fictional doctors, marked SAMPLE).
const paper = (doctor, reg, clinic, lines, stampRot = -8) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380">
<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#f3ece0"/></linearGradient></defs>
<rect width="300" height="380" fill="url(#pg)"/>
<rect x="0" y="0" width="300" height="58" fill="#0f4f47" opacity=".08"/>
<text x="16" y="26" font-family="Georgia, serif" font-size="15" font-weight="700" fill="#0f4f47">${doctor}</text>
<text x="16" y="43" font-family="Arial, sans-serif" font-size="9.5" fill="#44403c">MBBS, MD · Reg. No. ${reg} (KMC)</text>
<text x="284" y="26" text-anchor="end" font-family="Arial, sans-serif" font-size="9" fill="#44403c">${clinic}</text>
<text x="284" y="40" text-anchor="end" font-family="Arial, sans-serif" font-size="9" fill="#44403c">Bengaluru</text>
<line x1="16" y1="66" x2="284" y2="66" stroke="#0f4f47" stroke-width="1"/>
<text x="18" y="98" font-family="Georgia, serif" font-style="italic" font-size="26" fill="#1e3a8a">R<tspan font-size="16">x</tspan></text>
${lines.map((l, i) => `<text x="${46 + (i % 2) * 6}" y="${132 + i * 34}" font-family="'Segoe Script','Bradley Hand','Brush Script MT','Comic Sans MS',cursive" font-size="${i === 0 ? 20 : 17}" fill="#1e3a8a" transform="rotate(${-2 + i},150,${132 + i * 34})">${l}</text>`).join('')}
<path d="M40 330 q20 -18 40 0 t40 -6 t30 8" stroke="#1e3a8a" stroke-width="1.6" fill="none"/>
<g transform="rotate(${stampRot} 220 318)"><circle cx="220" cy="318" r="34" fill="none" stroke="#7c3aed" stroke-width="2" opacity=".7"/><circle cx="220" cy="318" r="27" fill="none" stroke="#7c3aed" stroke-width="1" opacity=".6"/>
<text x="220" y="312" text-anchor="middle" font-family="Arial" font-size="7.5" font-weight="700" fill="#7c3aed" opacity=".8">${doctor.toUpperCase()}</text>
<text x="220" y="325" text-anchor="middle" font-family="Arial" font-size="8.5" font-weight="700" fill="#7c3aed" opacity=".85">${reg}</text></g>
<text x="150" y="372" text-anchor="middle" font-family="Arial" font-size="9" font-weight="700" fill="#dc2626" letter-spacing="2">SAMPLE · FOR DEMO ONLY</text>
</svg>`

export const SAMPLE_RX = {
  fresh: {
    id: 'fresh', label: 'New prescription', hint: 'Valid doctor, never used',
    reg: 'KMC-48213',
    svg: paper('Dr. Ananya Rao', 'KMC-48213', 'Rao Family Clinic', ['Azithromycin 500mg', '1 OD × 3 days', 'Paracetamol 650 SOS', 'Fever + throat inf.'])
  },
  fresh2: {
    id: 'fresh2', label: 'New · Cefixime', hint: 'Watch-level, valid doctor',
    reg: 'KMC-31045',
    svg: paper('Dr. Rahul Nair', 'KMC-31045', 'Nair Medical Centre', ['Cefixime 200mg', '1 BD × 5 days', 'ORS after each stool', 'Fever + loose motions'], -6)
  },
  reserve: {
    id: 'reserve', label: 'Reserve drug', hint: 'Linezolid, needs confirmation',
    reg: 'KMC-55120',
    svg: paper('Dr. Meera Iyer', 'KMC-55120', 'Iyer Chest Clinic', ['Linezolid 600mg', '1 BD × 10 days', 'Review in 1 week'], -5)
  },
  used: {
    id: 'used', label: 'Already used', hint: 'Sold 7 days ago elsewhere',
    reg: 'KMC-40916',
    svg: paper('Dr. Priya Menon', 'KMC-40916', 'Menon Clinic', ['Azithromycin 500mg', '1 TDS × 5 days', 'Cetirizine 10mg HS'], 6)
  },
  fake: {
    id: 'fake', label: 'Unknown doctor', hint: 'Reg. no. not in register',
    reg: 'KMC-99999',
    svg: paper('Dr. R. Kumar', 'KMC-99999', 'City Care Clinic', ['Azithromycin 500mg', '1 OD × 3 days'], 4)
  },
  fake2: {
    id: 'fake2', label: 'Unknown doctor 2', hint: 'Reg. no. not in register',
    reg: 'KMC-00000',
    svg: paper('Dr. S. Verma', 'KMC-00000', 'Health Plus Clinic', ['Ciprofloxacin 500mg', '1 BD × 5 days'], 7)
  },
  suspicious: {
    id: 'suspicious', label: 'Flagged doctor', hint: '58 prescriptions today',
    reg: 'KMC-77812',
    svg: paper('Dr. Vikram Shetty', 'KMC-77812', 'Shetty Clinic', ['Cefixime 200mg', '1 BD × 5 days', 'Pan 40 OD'], -4)
  }
}
export const svgUrl = svg => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
