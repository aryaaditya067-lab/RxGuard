import React from 'react'
import { ToastHost } from './components/Toast.jsx'
import { Background, Logo } from './components/Art.jsx'

// Base shell. Pages are added module by module: login, dashboard, heatmap, billing, patient, admin.
export default function App() {
  return (
    <>
      <div className="relative min-h-screen grid place-items-center p-6">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
          <Logo size={56} />
          <h1 className="text-3xl font-extrabold tracking-tight">RxGuard</h1>
          <p className="text-stone-600">Every antibiotic, in the right hands.</p>
        </div>
      </div>
      <ToastHost />
    </>
  )
}
