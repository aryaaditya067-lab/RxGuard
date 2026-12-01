import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

let push = () => {}
export function toast(text, kind = 'success') { push({ id: Math.random(), text, kind }) }

export function ToastHost() {
  const [items, setItems] = useState([])
  useEffect(() => {
    push = t => { setItems(x => [...x, t]); setTimeout(() => setItems(x => x.filter(i => i.id !== t.id)), 4200) }
  }, [])
  const style = {
    success: 'bg-emerald-600/95 text-white border-emerald-300/60',
    error: 'bg-red-600/95 text-white border-red-300/60',
    info: 'bg-teal-800/95 text-white border-teal-300/40'
  }
  const Icon = { success: CheckCircle2, error: XCircle, info: Info }
  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none" aria-live="polite">
      <AnimatePresence>
        {items.map(t => { const I = Icon[t.kind]; return (
          <motion.div key={t.id} initial={{ opacity: 0, y: -16, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
            className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${style[t.kind]}`}>
            <I size={22} /><span className="font-semibold text-[15px] max-w-[360px]">{t.text}</span>
            <button aria-label="Dismiss" onClick={() => setItems(x => x.filter(i => i.id !== t.id))} className="opacity-80 hover:opacity-100"><X size={16} /></button>
          </motion.div>) })}
      </AnimatePresence>
    </div>
  )
}
