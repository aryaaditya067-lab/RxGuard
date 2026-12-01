// Firebase wiring (Firestore for shared live data, Auth for sign-in).
// Config comes from Vite env vars (see .env.example). With no config the app keeps working
// in local-only mode: data in this browser, demo login.
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, onSnapshot, setDoc, runTransaction } from 'firebase/firestore'
import { getAuth, signInWithEmailAndPassword, signOut, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth'

const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
}

export const cloudEnabled = Boolean(config.apiKey && config.projectId && config.appId)

let fs = null
let auth = null
if (cloudEnabled) {
  const app = initializeApp(config)
  fs = getFirestore(app)
  auth = getAuth(app)
}

// The whole demo database lives in one document as a JSON string:
// avoids Firestore's nested-array limits and keeps the store's shape unchanged.
const ref = () => doc(fs, 'rxguard', 'db')

export function cloudListen(onData, onMissing, onError) {
  return onSnapshot(ref(), snap => {
    if (!snap.exists()) { onMissing(); return }
    const json = snap.data().json
    if (typeof json === 'string') onData(json)
  }, onError)
}

export const cloudWrite = json => setDoc(ref(), { json, updatedAt: Date.now() })

// Read the latest shared copy, apply the change to it, write it back. Two devices
// writing at once do not overwrite each other.
export function cloudUpdate(change) {
  return runTransaction(fs, async tx => {
    const snap = await tx.get(ref())
    if (!snap.exists()) return
    tx.set(ref(), { json: change(snap.data().json), updatedAt: Date.now() })
  })
}

// ---- Real SMS OTP (Firebase Phone Auth) -------------------------------------------------
// Uses a second Firebase app instance, so verifying a patient's phone never touches the
// pharmacist's own sign-in. Needs the Phone provider enabled in the Firebase console.
export const realOtpEnabled = cloudEnabled
let phoneAuth = null
function getPhoneAuth() {
  if (!phoneAuth) phoneAuth = getAuth(initializeApp(config, 'phone'))
  return phoneAuth
}

// Sends a real SMS with a 6-digit code to +91<digits>. Resolves to a confirmation to check the code with.
export async function sendRealOtp(digits) {
  const a = getPhoneAuth()
  // a fresh element every time: reCAPTCHA refuses to render twice in the same one
  const host = document.createElement('div')
  document.body.appendChild(host)
  const verifier = new RecaptchaVerifier(a, host, { size: 'invisible' })
  try {
    return await signInWithPhoneNumber(a, '+91' + digits, verifier)
  } finally {
    try { verifier.clear() } catch { /* ignore */ }
    host.remove()
  }
}

export async function confirmRealOtp(confirmation, code) {
  await confirmation.confirm(code)
  try { await signOut(getPhoneAuth()) } catch { /* ignore */ }
}

export const cloudSignIn = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const cloudSignOut = () => (auth ? signOut(auth) : Promise.resolve())

export function authMessage(e) {
  const c = e && e.code
  if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-email') return 'Wrong email or password.'
  if (c === 'auth/too-many-requests') return 'Too many attempts. Try again in a minute.'
  if (c === 'auth/network-request-failed') return 'No internet connection.'
  return 'Sign-in failed. Check the email and password.'
}
