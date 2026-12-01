import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogOut, ChevronDown, X } from 'lucide-react'
import { Logo, Palace, Background } from './Art.jsx'
import { go, setSession } from '../lib/nav.js'

export function Shell({ nav, active, header, children, user }) {
  return (
    <div className="relative min-h-screen">
      <Background />
      <aside className="glass-dark fixed left-0 top-0 bottom-0 z-20 hidden md:flex w-[200px] flex-col items-stretch px-4 pt-6 overflow-hidden">
        <div className="flex flex-col items-center gap-2 mb-6">
          <Logo size={50} />
          <div className="text-white text-2xl font-extrabold tracking-tight">RxGuard</div>
        </div>
        <div className="h-px bg-white/10 mb-5" />
        <nav className="flex flex-col gap-1.5 relative z-10">
          {nav.map(n => {
            const on = n.id === active
            return (
              <button key={n.id} onClick={n.onClick} className={`flex items-center gap-3 rounded-2xl px-4 py-3 whitespace-nowrap text-[15px] font-semibold transition ${on ? 'btn-orange text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}>
                <n.icon size={20} />{n.label}
                {n.badge ? <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1.5 text-[11px] text-white">{n.badge}</span> : null}
              </button>
            )
          })}
        </nav>
        <Palace className="absolute -left-6 bottom-6 w-[260px]" opacity={0.9} />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-orange-500/50 to-transparent" />
      </aside>
      <div className="relative z-10 md:pl-[200px]">
        <header className="flex flex-wrap items-center gap-4 px-6 pt-5 pb-3">
          <div className="md:hidden"><Logo size={34} /></div>
          {header}
          <div className="ml-auto flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-[15px] font-semibold text-stone-700"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.18)]" />Online</div>
            <div className="hidden sm:block h-8 w-px bg-stone-300" />
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-full btn-teal text-white font-bold">{user.initials}</div>
              <div className="leading-tight"><div className="font-bold text-stone-800">{user.name}</div><div className="text-xs text-stone-500">{user.sub}</div></div>
              <ChevronDown size={16} className="text-stone-500" />
            </div>
            <button aria-label="Log out" title="Log out" onClick={() => { setSession(null); go('login') }} className="glass grid h-11 w-11 place-items-center rounded-2xl text-stone-700 hover:text-orange-600"><LogOut size={20} /></button>
          </div>
        </header>
        <main className="px-6 pb-10">{children}</main>
      </div>
    </div>
  )
}

export function Modal({ open, onClose, children, width = 640, className = '' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-stone-900/25 backdrop-blur-[6px]" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0, y: 24, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .97 }} transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            className={`glass-strong relative w-full max-h-[92vh] overflow-y-auto scroll-thin rounded-[28px] ${className}`} style={{ maxWidth: width }}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[28px] overflow-hidden">
              <svg viewBox="0 0 600 160" preserveAspectRatio="none" className="h-full w-full"><path d="M0 0 H600 V40 C 460 120, 300 10, 0 90Z" fill="#fed7aa" opacity=".45" /><path d="M320 0 H600 V70 C 520 40, 430 60, 320 0Z" fill="#fdba74" opacity=".35" /></svg>
            </div>
            {onClose && <button aria-label="Close" onClick={onClose} className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full bg-white shadow-md text-stone-700 hover:text-stone-900"><X size={20} /></button>}
            <div className="relative">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function AwareBadge({ aware, small = false }) {
  if (!aware) return <span className={`inline-flex items-center gap-1.5 rounded-full bg-stone-100 text-stone-600 font-semibold ${small ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-[13px]'}`}>General</span>
  const s = { ACCESS: 'bg-emerald-100 text-emerald-700', WATCH: 'bg-orange-100 text-orange-700', RESERVE: 'bg-red-100 text-red-700' }[aware]
  return <span className={`inline-flex items-center gap-1.5 rounded-full font-bold ${s} ${small ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-[13px]'}`}>{aware}{small ? '' : ' · Antibiotic'}</span>
}
