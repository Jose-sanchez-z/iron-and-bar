const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
export async function api(path, { method = 'GET', data, token } = {}) {
  const res = await fetch(base + path, {
    method,
    signal: AbortSignal.timeout(6500),
    headers: {
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  })
  if (!res.ok) {
    const error = new Error(
      (await res.json().catch(() => ({}))).error ||
        'No se pudo conectar con el servidor.',
    )
    error.status = res.status
    throw error
  }
  return res.status === 204 ? null : res.json()
}
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
export const number = (n) =>
  new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(n)
export const e1rm = (l) => (l.unit === 's' ? 0 : l.weight * (1 + l.reps / 30))
