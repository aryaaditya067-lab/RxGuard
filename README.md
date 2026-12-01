# RxGuard

**Every antibiotic, in the right hands.**

RxGuard sits inside a pharmacy's billing software and locks the bill until every antibiotic in it is verified. It catches unrecorded sales through stock data and turns sales into an outbreak early warning.

Project for **Dream Den Buildathon 2026** (RRCE Bengaluru, open innovation).

## The problem

In India, antibiotics are often sold without prescriptions, loose tablets are common, and patients stop courses midway. This drives antimicrobial resistance (AMR), which kills over a million people a year. The rules already exist (the red line on the pack, Schedule H1), but nobody checks at the counter.

## The solution: three pillars

| Pillar | What it does |
|---|---|
| **Verify** | The bill locks when an antibiotic is added and unlocks only after a prescription photo, a doctor check and a patient OTP. |
| **Detect** | Stock purchases are matched against verified sales. Gaps, pharmacy-hopping and suspicious doctors are flagged. |
| **Act** | Outbreak alerts on a live map, and a one-click inspection notice for flagged pharmacies. |

Doctors change nothing (prescriptions stay on paper). Chemists spend about 30 seconds per antibiotic sale. Regular medicines skip all checks, and a failed check removes only the antibiotic; the rest of the bill prints normally.

## Counter workflow

1. Antibiotic is added to the bill, and the bill locks (print disabled).
2. No prescription? A teleconsultation (eSanjeevani, mocked) starts from the counter.
3. Four checks run, then the patient confirms with an OTP, the bill unlocks and the sale is logged.

### The four checks

1. **Patient history:** the same phone number bought the same antibiotic at another pharmacy recently, so it is flagged as pharmacy-hopping.
2. **Prescription photo:** its hash matches an earlier upload, so the sale is blocked as already used.
3. **Doctor:** the registration number on the stamp is checked against the doctor list.
4. **AWaRe rules:** stronger antibiotics need stricter proof.

| WHO AWaRe level | Examples | Required |
|---|---|---|
| Access | Amoxicillin, Augmentin, Doxycycline, Metronidazole | Photo + OTP |
| Watch | Azithromycin, Ciprofloxacin, Cefixime, Levofloxacin | Photo + OTP + verified doctor number |
| Reserve | Colistin, Linezolid | Hospital pharmacy only, or doctor confirmation |

## Authority dashboard

For the state drug control department:

- **Impact counter:** doses blocked, verified sales, pharmacies flagged, active outbreaks
- **Stock mismatch flag:** purchases minus verified sales above a limit
- **Pharmacy-hopping flag:** same patient (hashed phone), same antibiotic, several pharmacies
- **Suspicious doctor flag:** prescriptions per doctor per day above a limit
- **Live map and outbreak alert:** Bengaluru areas coloured by sales trend; an alert fires when the last 3 days run at 3x or more of the earlier average
- **Pharmacy trust table:** score from the share of verified sales and the stock gap
- **Send Inspector:** one click creates an inspection notice from the flag's data and sets the flag to *Inspection Scheduled*

> From detection to action in one click.

## Pages

| Page | Who | Contents |
|---|---|---|
| `#login` | Both | Sign in (chemist or authority demo account) |
| `#billing` | Chemist | Medicine search, bill table, lock on antibiotic, verification popup, teleconsult |
| `#patient` | Demo phone | Shows the OTP live when the chemist verifies |
| `#dashboard` | Authority | Impact counter, red flags, map and outbreak alert, trust table, Send Inspector |
| `#admin` | Team | Reset demo data |

## Tech stack

- React + Tailwind CSS (Vite)
- Data layer: browser localStorage today (`src/lib/store.js`); Firebase (Firestore + Auth) is being added for cross-device live sync and real sign-in
- Deployed on Vercel

## Run locally

```
npm install
npm run dev      # open the printed localhost link
npm run build    # production files in dist/
```

Demo accounts: `chemist@rxguard.in` and `authority@rxguard.in` (demo login accepts any password of 4+ characters until Firebase Auth is added).

## Demo flow

1. Billing: add Dolo 650, then Azithral. The bill locks.
2. Patient `90000 12345`, sample "New prescription", verify doctor, OTP (open the patient phone view), Verify and Unlock.
3. Add Taxim-O with a clean patient and the "Already used" sample: Sale Blocked, then Start teleconsultation.
4. Try patient `98450 13421` (pharmacy-hopping) or the "Unknown doctor" sample for other blocks.
5. Dashboard: outbreak banner on Koramangala, stock mismatch flag, Send Inspector.

## Origin of this code

The app started from an earlier prototype and is being added to this repository module by module (login, dashboard, heatmap, billing, patient, admin). Changes made during the event, such as Firebase sync, are tracked in the commit history.

## What is real and what is simulated

- **Real:** bill lock, the four checks, flags, outbreak rule, live dashboard.
- **Simulated:** OTP delivery (shown on a demo phone screen, no SMS), distributor/purchase data, the doctor registry, the eSanjeevani teleconsult. All names, numbers and records are fictional sample data.

## Privacy

Phone numbers are stored only as hashes, prescription photos are not stored (only their hash), and the authority dashboard shows aggregates. Designed with the DPDP Act 2023 in mind.

## Roadmap

Real OTP and SMS course reminders, eSanjeevani integration, plugins for existing billing software, and a district-level pilot followed by state rollout and ABDM integration.

## Team

Aditya Arya and team.
