import React, { useEffect, useState } from 'react'
import { getSession, setSession, go } from './lib/nav.js'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { ToastHost } from './components/Toast.jsx'
import { Background, Logo } from './components/Art.jsx'

// Pages are added module by module: login, dashboard so far.
export default function App() {
  const [, tick] = useState(0)
  useEffect(() => { const f = () => tick(x => x + 1); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  const session = getSession()
  let page
  if (!session) page = <Login />
  else if (session.role === 'authority') page = <Dashboard session={session} />
  else page = (
    <div className="relative min-h-screen grid place-items-center p-6">
      <Background />
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <Logo size={56} />
        <h1 className="text-2xl font-extrabold tracking-tight">Signed in as {session.name}</h1>
        <p className="text-stone-600">{session.sub}. The billing page arrives in a later module.</p>
        <button onClick={() => { setSession(null); go('login') }} className="rounded-xl border border-stone-300 bg-white px-4 py-2 font-semibold text-stone-700">Sign out</button>
      </div>
    </div>
  )
  return <>{page}<ToastHost /></>
}
