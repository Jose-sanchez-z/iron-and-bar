import jwt from 'jsonwebtoken'
import { randomBytes } from 'node:crypto'
import { writeFileSync, readFileSync } from 'node:fs'
import { folder } from '../db/database.js'
function key() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  const path = folder + '.jwt-key'
  try {
    writeFileSync(path, randomBytes(48), { flag: 'wx', mode: 0o600 })
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
  }
  return readFileSync(path)
}
const secret = key()
export const tokenFor = (id) =>
  jwt.sign({ sub: String(id) }, secret, { expiresIn: '30d' })
export function requireUser(req, res, next) {
  try {
    req.userId = Number(
      jwt.verify(req.headers.authorization?.split(' ')[1], secret, {
        algorithms: ['HS256'],
      }).sub,
    )
    next()
  } catch {
    res.status(401).json({ error: 'Vuelve a iniciar sesión para sincronizar.' })
  }
}
