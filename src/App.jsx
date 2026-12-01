import React, { useEffect, useState } from 'react'
import { getSession } from './lib/nav.js'
import Login from './pages/Login.jsx'
import Billing from './pages/Billing.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Patient from './pages/Patient.jsx'
import SalesLog from './pages/SalesLog.jsx'
import { ToastHost } from './components/Toast.jsx'

// Pages are added module by module: login, dashboard (with map), billing, patient phone, sales log so far.
export default function App() {
  const [, tick] = useState(0)
  useEffect(() => { const f = () => tick(x => x + 1); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  const route = (location.hash || '').replace('#', '')
  const session = getSession()
  let page
  // the patient's phone needs no sign-in: it only shows the messages sent to the patient
  if (route === 'patient') page = <Patient />
  else if (!session) page = <Login />
  else if (session.role === 'authority') page = <Dashboard session={session} />
  else if (route === 'sales') page = <SalesLog session={session} />
  else page = <Billing session={session} />
  return <>{page}<ToastHost /></>
}
