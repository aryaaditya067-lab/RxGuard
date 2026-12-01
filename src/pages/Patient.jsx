import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ShieldCheck, Signal, Wifi, BatteryFull } from 'lucide-react'
import { useDb } from '../lib/store.js'
import { fmtTime } from '../lib/logic.js'
import { Background, Logo } from '../components/Art.jsx'

// The patient's phone for the demo: shows RxGuard OTP and course-reminder SMS live.
export default function Patient() {
  const db = useDb()
  const msgs = [...db.sms].sort((a, b) => a.t - b.t).slice(-12)
  const end = useRef()
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs.length])
  const latestOtp = [...msgs].reverse().find(m => m.kind === 'otp')
  return (
    <div className="relative min-h-screen grid place-items-center p-4">
      <Background />
      <div className="relative z-10 w-full max-w-[400px] h-[min(820px,96vh)] rounded-[48px] bg-stone-900 p-3 shadow-[0_40px_90px_-20px_rgba(60,30,5,.55)]">
        <div className="relative h-full overflow-hidden rounded-[38px] bg-[#f6f1ea] flex flex-col">
          <div className="flex items-center justify-between px-6 pt-3 text-[13px] font-semibold text-stone-800"><span>{fmtTime(Date.now())}</span><span className="h-6 w-24 rounded-full bg-stone-900" /><span className="flex items-center gap-1"><Signal size={14} /><Wifi size={14} /><BatteryFull size={16} /></span></div>
          <div className="glass mx-3 mt-2 flex items-center gap-3 rounded-2xl px-3 py-2.5">
            <ChevronLeft className="text-teal-700" />
            <div className="grid h-10 w-10 place-items-center rounded-full bg-teal-900"><Logo size={24} /></div>
            <div className="leading-tight"><div className="font-bold text-stone-900">RX-RXGRD</div><div className="flex items-center gap-1 text-[12px] text-emerald-700"><ShieldCheck size={12} />Verified sender</div></div>
          </div>
          <AnimatePresence>{latestOtp && Date.now() - latestOtp.t < 5 * 60000 && (
            <motion.div key={latestOtp.id} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mx-3 mt-3 rounded-2xl bg-teal-900 px-4 py-3 text-white shadow-lg">
              <div className="text-[12px] text-white/70">Your OTP</div>
              <div className="text-[38px] font-extrabold tracking-[.25em]">{latestOtp.code}</div>
            </motion.div>)}</AnimatePresence>
          <div className="flex-1 overflow-y-auto scroll-thin px-3 py-4 space-y-3">
            {msgs.length === 0 && <div className="mt-20 text-center text-[14px] text-stone-500">No messages yet. Messages from RxGuard (OTP and course reminders) appear here when the pharmacist verifies a sale.</div>}
            {msgs.map(m => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 10, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-w-[88%]">
                <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[15px] text-stone-800 shadow-sm">{m.text}</div>
                <div className="mt-1 pl-2 text-[11px] text-stone-500">{fmtTime(m.t)} · to {m.masked}</div>
              </motion.div>))}
            <div ref={end} />
          </div>
          <div className="px-4 pb-4 text-center text-[11px] text-stone-500">Demo phone · updates live in this browser</div>
        </div>
      </div>
    </div>
  )
}
