// The app's database. All pages read it with useDb()/getDb() and write with update(fn).
// - Cloud mode (Firebase configured): one shared Firestore document, live on every device.
// - Local mode (no config): localStorage, synced across tabs of one browser with BroadcastChannel.
import { useEffect, useReducer } from 'react'
import { buildSeed, dayKey } from './seed.js'
import { cloudEnabled, cloudListen, cloudWrite, cloudUpdate } from './firebase.js'

const KEY = 'rxguard-db-v1'
const listeners = new Set()
let bc = null
try { bc = new BroadcastChannel('rxguard') } catch { bc = null }

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null } catch { return null }
}
let db = load()
// Local mode re-seeds every day. In cloud mode the shared copy is only re-seeded from the Admin page.
if (!db || db.version !== 1 || (!cloudEnabled && db.seedDay !== dayKey())) { db = buildSeed(); persist() }

function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage unavailable: keep in memory */ } }
function emit() { for (const l of listeners) l() }

// Sync state for the Admin page: 'local' | 'connecting' | 'live' | 'error'
let sync = cloudEnabled ? 'connecting' : 'local'
export function getSyncState() { return sync }
function setSync(s) { if (sync !== s) { sync = s; emit() } }

if (!cloudEnabled) {
  if (bc) bc.onmessage = e => { if (e.data && e.data.version === 1) { db = e.data; emit() } }
  try { window.addEventListener('storage', e => { if (e.key === KEY) { const next = load(); if (next) { db = next; emit() } } }) } catch { /* ignore */ }
} else {
  cloudListen(
    json => {
      try { const next = JSON.parse(json); if (next && next.version === 1) { db = next; persist(); setSync('live'); emit() } } catch (e) { console.warn('[rxguard] bad cloud data', e) }
    },
    () => { db = buildSeed(); persist(); emit(); cloudWrite(JSON.stringify(db)).then(() => setSync('live')).catch(e => { console.warn('[rxguard] cloud seed failed', e); setSync('error') }) },
    e => { console.warn('[rxguard] cloud listen failed', e); setSync('error') }
  )
}

export function getDb() { return db }
export function useDb() {
  const [, force] = useReducer(x => x + 1, 0)
  useEffect(() => { listeners.add(force); return () => listeners.delete(force) }, [])
  return db
}

export function update(fn) {
  const next = structuredClone(db)
  fn(next)
  db = next
  persist()
  if (cloudEnabled) {
    // same change applied to the latest shared copy; the live listener then brings every device in line
    cloudUpdate(json => { const d = JSON.parse(json); fn(d); return JSON.stringify(d) })
      .catch(e => { console.warn('[rxguard] cloud write failed', e); setSync('error') })
  } else {
    try { bc && bc.postMessage(db) } catch { /* ignore */ }
  }
  emit()
}

export function resetDb() {
  db = buildSeed()
  persist()
  if (cloudEnabled) cloudWrite(JSON.stringify(db)).catch(e => { console.warn('[rxguard] cloud reset failed', e); setSync('error') })
  else { try { bc && bc.postMessage(db) } catch { /* ignore */ } }
  emit()
}
