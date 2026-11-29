import { Router } from 'express'
import { db } from '../db/database.js'
const router = Router()
router.get('/', (_req, res) =>
  res.json(
    db
      .prepare('SELECT * FROM workout_plans ORDER BY id')
      .all()
      .map((p) => ({
        ...p,
        days: db
          .prepare(
            'SELECT id,title FROM plan_days WHERE plan_id=? ORDER BY day_index',
          )
          .all(p.id)
          .map((d) => ({
            ...d,
            exercises: db
              .prepare(
                'SELECT * FROM plan_exercises WHERE plan_day_id=? ORDER BY order_index',
              )
              .all(d.id),
          })),
      })),
  ),
)
export default router
