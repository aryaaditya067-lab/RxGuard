import React, { useState, Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import { Store, ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowRight, BarChart3, Bell, MapPin } from 'lucide-react'
import { Logo, Palace } from '../components/Art.jsx'
import { go, setSession } from '../lib/nav.js'
import { toast } from '../components/Toast.jsx'
import { cloudEnabled, cloudSignIn, authMessage } from '../lib/firebase.js'

const Shield3D = lazy(() => import('../components/Shield3D.jsx'))

const ACCOUNTS = {
  pharmacy: { email: 'chemist@rxguard.in', session: { role: 'pharmacy', pharmacyId: 'p1', name: 'Ravi K.', sub: 'Reg. PH-2231', initials: 'RK' } },
  authority: { email: 'authority@rxguard.in', session: { role: 'authority', name: 'Drug Control Cell', sub: 'Bengaluru Urban', initials: 'DC' } }
}

export default function Login() {
  const [role, setRole] = useState('pharmacy')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')

  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    const acc = ACCOUNTS[role]
    if (email.trim().toLowerCase() !== acc.email) { setErr(`Use the demo account ${acc.email} for this role.`); return }
    if (pw.length < 4) { setErr(cloudEnabled ? 'Enter your password.' : 'Enter any password of 4+ characters (demo).'); return }
    if (cloudEnabled) {
      // real sign-in with Firebase Auth when Firebase is configured
      setBusy(true)
      try { await cloudSignIn(email.trim(), pw) } catch (er) { setErr(authMessage(er)); setBusy(false); return }
      setBusy(false)
    }
    setSession(acc.session)
    go(role === 'pharmacy' ? 'billing' : 'dashboard')
  }
  const fill = r => { setRole(r); setEmail(ACCOUNTS[r].email); setPw('demo1234'); setErr('') }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.15fr_1fr] bg-cream">
      {/* Left: brand + 3D */}
      <section className="relative overflow-hidden text-white min-h-[560px]" style={{ background: 'radial-gradient(900px 600px at 70% 30%, #17786b 0%, #0b3f39 55%, #062824 100%)' }}>
        <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="relative z-10 flex items-center gap-4 px-8 pt-8 lg:px-14 lg:pt-12">
          <Logo size={58} />
          <div><div className="text-4xl font-extrabold tracking-tight">RxGuard</div><div className="text-sm text-white/75">Karnataka State Drug Control</div></div>
          <div className="mx-3 hidden sm:block h-10 w-px bg-white/25" />
          <div className="hidden sm:flex items-center gap-2 text-white/90"><MapPin size={18} />Bengaluru Urban</div>
        </div>
        <div className="relative z-10 grid lg:grid-cols-[1fr_1fr] items-center gap-2 px-8 lg:px-14 pt-6">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="text-[clamp(36px,4.4vw,60px)] font-extrabold leading-[1.04] tracking-tight" style={{ textWrap: 'balance' }}>
              Every antibiotic, in the <span className="bg-gradient-to-r from-orange-300 to-orange-500 bg-clip-text text-transparent">right hands.</span>
            </motion.h1>
            <div className="mt-4 h-1 w-48 rounded-full bg-gradient-to-r from-orange-400 to-transparent" />
            <ul className="mt-8 space-y-4">
              {[[ShieldCheck, 'Verify every antibiotic sale'], [BarChart3, 'Catch unrecorded sales'], [Bell, 'Early outbreak warnings']].map(([I, t], i) => (
                <motion.li key={t} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .3 + i * .12 }} className="flex items-center gap-4 text-lg">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur"><I size={22} /></span>{t}
                </motion.li>
              ))}
            </ul>
          </div>
          <Suspense fallback={<div className="h-[380px] grid place-items-center"><Logo size={160} /></div>}>
            <Shield3D className="h-[360px] lg:h-[460px] w-full" />
          </Suspense>
        </div>
        <Palace className="hidden sm:block absolute -bottom-2 left-[8%] w-[520px] max-w-[80%]" opacity={0.95} />
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 800 120" preserveAspectRatio="none" style={{ height: 110 }} aria-hidden="true">
          <path d="M0 70 C 200 20, 420 120, 800 50 V120 H0Z" fill="#f97316" opacity=".7" />
          <path d="M0 95 C 260 60, 520 130, 800 90 V120 H0Z" fill="#ea580c" opacity=".8" />
        </svg>
        <div className="absolute bottom-5 left-8 lg:left-14 z-10 text-sm text-white/90">Built for India's fight against antimicrobial resistance.</div>
      </section>

      {/* Right: glass login card */}
      <section className="relative grid place-items-center px-5 py-10 overflow-hidden">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-300/50 blur-3xl" />
        <div className="absolute right-10 bottom-0 h-72 w-72 rounded-full bg-orange-200/60 blur-3xl" />
        <motion.form onSubmit={submit} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .1 }}
          className="glass-strong sheen relative w-full max-w-[480px] rounded-[32px] p-8 sm:p-10">
          <div className="flex justify-center -mt-2 mb-3"><Logo size={74} /></div>
          <h2 className="text-center text-[34px] font-extrabold tracking-tight text-stone-900">Welcome back</h2>
          <p className="text-center text-stone-500 mb-7">Sign in to continue</p>
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-stone-100/80 p-1.5 mb-6" role="tablist">
            {[['pharmacy', Store, 'Pharmacy'], ['authority', ShieldCheck, 'Health Authority']].map(([r, I, l]) => (
              <button type="button" key={r} role="tab" aria-selected={role === r} onClick={() => { setRole(r); setErr('') }}
                className={`flex items-center justify-center gap-2 rounded-xl py-3 font-semibold transition ${role === r ? 'btn-orange text-white' : 'text-stone-700 hover:bg-white/70'}`}><I size={18} />{l}</button>
            ))}
          </div>
          <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white/80 px-4 py-3.5 mb-4 focus-within:border-orange-400">
            <Mail size={20} className="text-stone-500" /><input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email address" className="w-full bg-transparent text-[16px] outline-none" autoComplete="username" />
          </label>
          <label className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white/80 px-4 py-3.5 mb-4 focus-within:border-orange-400">
            <Lock size={20} className="text-stone-500" /><input value={pw} onChange={e => setPw(e.target.value)} type={show ? 'text' : 'password'} placeholder="Password" className="w-full bg-transparent text-[16px] outline-none" autoComplete="current-password" />
            <button type="button" aria-label="Show password" onClick={() => setShow(s => !s)} className="text-stone-500">{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
          </label>
          <div className="flex items-center justify-between mb-6 text-[15px]">
            <label className="flex items-center gap-2 text-stone-700"><input type="checkbox" className="h-5 w-5 accent-orange-500" defaultChecked />Remember me</label>
            <button type="button" onClick={() => toast('Demo: tap a demo account below to sign in.', 'info')} className="font-semibold text-orange-600">Forgot password?</button>
          </div>
          {err && <div className="mb-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{err}</div>}
          <button type="submit" disabled={busy} className="btn-orange flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-lg font-bold text-white transition active:scale-[.98] disabled:opacity-70">{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={20} /></button>
          <div className="mt-6 border-t border-stone-200 pt-4 text-center text-sm text-stone-600">
            Demo:&nbsp;
            <button type="button" onClick={() => fill('pharmacy')} className="font-semibold text-teal-700 hover:underline">chemist@rxguard.in</button> ·{' '}
            <button type="button" onClick={() => fill('authority')} className="font-semibold text-teal-700 hover:underline">authority@rxguard.in</button>
          </div>
        </motion.form>
        <a href="#admin" className="absolute bottom-4 right-6 text-xs text-stone-500 hover:text-stone-800">Demo data controls</a>
      </section>
    </div>
  )
}
