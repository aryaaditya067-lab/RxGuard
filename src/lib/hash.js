// cyrb53: fast 53-bit fingerprint. Used for prescription photos and patient numbers (demo).
export function cyrb53(input, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed
  const len = input.length
  const isStr = typeof input === 'string'
  for (let i = 0; i < len; i++) {
    const ch = isStr ? input.charCodeAt(i) : input[i]
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}
export const hashString = s => 'x' + cyrb53(String(s))
export async function hashFile(file) {
  const buf = new Uint8Array(await file.arrayBuffer())
  return 'f' + cyrb53(buf)
}
