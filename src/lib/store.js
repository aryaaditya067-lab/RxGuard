// Tiny local "database": state in localStorage, synced live across tabs with BroadcastChannel.
// In the Firebase version, these same functions read/write Firestore instead.
import { useEffect, useReducer } from 'react'
import { buildSeed, dayKey } from './seed.js'

const KEY = 'rxguard-db-v1'
const listeners = new Set()
let bc = null
try { bc = new BroadcastChannel('rxguard') } catch { bc = null }

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null } catch { return null }
}
let db = load()
if (!db || db.version !== 1 || db.seedDay !== dayKey()) { db = buildSeed(); persist() }

function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage unavailable: keep in memory */ } }
function emit() { for (const l of listeners) l() }

if (bc) bc.onmessage = e => { if (e.data && e.data.version === 1) { db = e.data; emit() } }
try { window.addEventListener('storage', e => { if (e.key === KEY) { const next = load(); if (next) { db = next; emit() } } }) } catch { /* ignore */ }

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
  try { bc && bc.postMessage(db) } catch { /* ignore */ }
  emit()
}
export function resetDb() { db = buildSeed(); persist(); try { bc && bc.postMessage(db) } catch { /* ignore */ } ; emit() }
