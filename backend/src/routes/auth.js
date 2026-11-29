import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db } from '../db/database.js'
import { tokenFor } from '../middleware/authMiddleware.js'
const router = Router()
function reply(res, u) {
  res.json({
    token: tokenFor(u.id),
    user: {
      id: u.id,
      username: u.username,
      email: u.email,
      experience_level: u.experience_level,
    },
  })
}
router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const u =
    typeof email === 'string' &&
    db
      .prepare('SELECT * FROM users WHERE email=?')
      .get(email.trim().toLowerCase())
  if (
    !u ||
    typeof password !== 'string' ||
    !(await bcrypt.compare(password, u.password_hash))
  )
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
  reply(res, u)
})
router.post('/demo', (_req, res) =>
  reply(
    res,
    db.prepare('SELECT * FROM users WHERE email=?').get('atleta@ironbar.app'),
  ),
)
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body
  if (
    typeof username !== 'string' ||
    !username.trim() ||
    username.length > 80 ||
    typeof email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  )
    return res
      .status(400)
      .json({
        error:
          'Introduce un nombre, un correo válido y una contraseña de 8 a 72 bytes.',
      })
  const hash = await bcrypt.hash(password, 12)
  try {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users(username,email,password_hash) VALUES(?,?,?)')
      .run(username.trim(), email.trim().toLowerCase(), hash)
    reply(
      res,
      db.prepare('SELECT * FROM users WHERE id=?').get(lastInsertRowid),
    )
  } catch (e) {
    if (e.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw e
    res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' })
  }
})
export default router
