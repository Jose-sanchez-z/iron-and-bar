import { Router } from 'express'
import { db } from '../db/database.js'
const router = Router()
router.get('/', (req, res) =>
  res.json(
    db
      .prepare(
        'SELECT id,name,started_at FROM user_routines WHERE user_id=? ORDER BY rowid',
      )
      .all(req.userId)
      .map((r) => ({
        ...r,
        items: db
          .prepare(
            'SELECT item FROM user_routine_items WHERE user_id=? AND routine_id=? ORDER BY order_index',
          )
          .all(req.userId, r.id)
          .map((x) => JSON.parse(x.item)),
      })),
  ),
)
router.put('/:id', (req, res) => {
  const { items, name, started_at } = req.body
  if (
    !name?.trim?.() ||
    name.length > 100 ||
    req.params.id.length > 100 ||
    !Array.isArray(items) ||
    items.length > 200 ||
    !(started_at == null || Number.isSafeInteger(started_at)) ||
    items.some(
      (i) =>
        !i ||
        typeof i.key !== 'string' ||
        typeof i.name !== 'string' ||
        !Array.isArray(i.sets) ||
        !i.sets.every((s) => s && typeof s.done === 'boolean') ||
        (i.exercise_id != null &&
          !db
            .prepare('SELECT id FROM exercises WHERE id=?')
            .get(Number(i.exercise_id))),
    )
  )
    return res.status(400).json({ error: 'Rutina no válida.' })
  db.transaction(() => {
    db.prepare(
      'INSERT INTO user_routines VALUES(?,?,?,?) ON CONFLICT(user_id,id) DO UPDATE SET name=excluded.name,started_at=excluded.started_at',
    ).run(req.userId, req.params.id, name, started_at ?? null)
    db.prepare(
      'DELETE FROM user_routine_items WHERE user_id=? AND routine_id=?',
    ).run(req.userId, req.params.id)
    const add = db.prepare('INSERT INTO user_routine_items VALUES(?,?,?,?,?)')
    items.forEach((item, index) =>
      add.run(
        req.userId,
        req.params.id,
        index,
        item.exercise_id ?? null,
        JSON.stringify(item),
      ),
    )
  })()
  res.sendStatus(204)
})
export default router
