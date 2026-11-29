import { Router } from 'express'
import { db } from '../db/database.js'
const router = Router()
router.get('/', (_req, res) =>
  res.json(
    db
      .prepare('SELECT * FROM exercises ORDER BY id')
      .all()
      .map((e) => ({
        ...e,
        secondary_muscles: JSON.parse(e.secondary_muscles),
        execution_steps: JSON.parse(e.execution_steps),
        common_mistakes: JSON.parse(e.common_mistakes),
      })),
  ),
)
export default router
