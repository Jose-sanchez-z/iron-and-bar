import { Router } from 'express'
import { db } from '../db/database.js'
const router = Router()
router.get('/', (req, res) =>
  res.json(
    db
      .prepare(
        'SELECT id,name,date,duration_seconds,total_volume FROM workout_sessions WHERE user_id=? ORDER BY date',
      )
      .all(req.userId)
      .map((s) => ({
        ...s,
        logs: db
          .prepare(
            'SELECT exercise_key,name,weight,reps,unit FROM set_logs WHERE user_id=? AND session_id=? ORDER BY order_index',
          )
          .all(req.userId, s.id),
      })),
  ),
)
router.put('/:id', (req, res) => {
  const { name, date, duration_seconds, logs } = req.body
  if (
    !name?.trim?.() ||
    !Number.isFinite(Date.parse(date)) ||
    !Number.isSafeInteger(duration_seconds) ||
    duration_seconds < 0 ||
    !Array.isArray(logs) ||
    !logs.length ||
    logs.some(
      (l) =>
        !l ||
        typeof l.exercise_key !== 'string' ||
        typeof l.name !== 'string' ||
        !['reps', 's'].includes(l.unit) ||
        !Number.isSafeInteger(l.reps) ||
        l.reps <= 0 ||
        !Number.isFinite(l.weight) ||
        l.weight < 0,
    )
  )
    return res.status(400).json({ error: 'Sesión no válida.' })
  db.transaction(() => {
    const result = db
      .prepare('INSERT OR IGNORE INTO workout_sessions VALUES(?,?,?,?,?,?)')
      .run(
        req.userId,
        req.params.id,
        name,
        date,
        duration_seconds,
        logs.reduce(
          (s, l) => s + (l.unit === 'reps' ? l.weight * l.reps : 0),
          0,
        ),
      )
    if (result.changes)
      logs.forEach((l, i) =>
        db
          .prepare('INSERT INTO set_logs VALUES(?,?,?,?,?,?,?,?)')
          .run(
            req.userId,
            req.params.id,
            i,
            l.exercise_key,
            l.name,
            l.weight,
            l.reps,
            l.unit,
          ),
      )
  })()
  res.sendStatus(204)
})
export default router
