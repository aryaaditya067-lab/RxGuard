import { cloudSignOut } from './firebase.js'
export function getSession() { try { return JSON.parse(sessionStorage.getItem('rxguard-session') || 'null') || window.__rxSession || null } catch { return window.__rxSession || null } }
export function setSession(s) { if (!s) cloudSignOut().catch(() => {}); window.__rxSession = s; try { s ? sessionStorage.setItem('rxguard-session', JSON.stringify(s)) : sessionStorage.removeItem('rxguard-session') } catch { /* ignore */ } }
export function go(route) { if (location.hash !== '#' + route) location.hash = route; else window.dispatchEvent(new HashChangeEvent('hashchange')) }
