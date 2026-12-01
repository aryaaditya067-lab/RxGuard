import React, { useEffect, useState } from 'react'
import { getSession } from './lib/nav.js'
import Login from './pages/Login.jsx'
import Billing from './pages/Billing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { ToastHost } from './components/Toast.jsx'

// Pages are added module by module: login, dashboard (with map), billing so far.
export default function App() {
  const [, tick] = useState(0)
  useEffect(() => { const f = () => tick(x => x + 1); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  const session = getSession()
  let page
  if (!session) page = <Login />
  else if (session.role === 'authority') page = <Dashboard session={session} />
  else page = <Billing session={session} />
  return <>{page}<ToastHost /></>
}
