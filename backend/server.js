import express from 'express'
import cors from 'cors'
import { requireUser } from './src/middleware/authMiddleware.js'
import auth from './src/routes/auth.js'
import exercises from './src/routes/exercises.js'
import plans from './src/routes/plans.js'
import routines from './src/routes/routines.js'
import workouts from './src/routes/workouts.js'

const app = express()
app.use(cors(), express.json({ limit: '2mb' }))
app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/auth', auth)
app.use('/api/exercises', exercises)
app.use('/api/plans', plans)
app.use('/api/routines', requireUser, routines)
app.use('/api/workouts', requireUser, workouts)
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'Ruta desconocida.' }),
)
app.use((err, req, res, next) => {
  console.error(err.message)
  res
    .status(err.status || 500)
    .json({ error: 'No se pudo procesar la solicitud.' })
})
app.listen(process.env.PORT || 3001, '0.0.0.0', () =>
  console.log('API Iron & Bar en puerto ' + (process.env.PORT || 3001)),
)
