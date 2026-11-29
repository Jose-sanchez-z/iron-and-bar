import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { exercises, plans } from './seedData.js'

export const folder = fileURLToPath(new URL('../../database/', import.meta.url))
mkdirSync(folder, { recursive: true })
export const db = new Database(process.env.IRONBAR_DB || folder + 'ironbar.db')
db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')
db.exec(`
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,username TEXT NOT NULL,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,experience_level TEXT NOT NULL DEFAULT 'Intermedio');
 CREATE TABLE IF NOT EXISTS exercises(id INTEGER PRIMARY KEY,slug TEXT UNIQUE,name TEXT,discipline TEXT,primary_muscle TEXT,secondary_muscles TEXT,difficulty TEXT,equipment TEXT,animation_key TEXT,tempo TEXT,execution_steps TEXT,common_mistakes TEXT,pro_tip TEXT);
 CREATE TABLE IF NOT EXISTS workout_plans(id INTEGER PRIMARY KEY,slug TEXT UNIQUE,title TEXT,subtitle TEXT,discipline_focus TEXT,intensity_level TEXT,duration_weeks INTEGER,days_per_week INTEGER,description TEXT,rest_protocol TEXT);
 CREATE TABLE IF NOT EXISTS plan_days(id INTEGER PRIMARY KEY,plan_id INTEGER REFERENCES workout_plans(id),day_index INTEGER,title TEXT,UNIQUE(plan_id,day_index));
 CREATE TABLE IF NOT EXISTS plan_exercises(plan_day_id INTEGER REFERENCES plan_days(id),exercise_id INTEGER REFERENCES exercises(id),order_index INTEGER,target_sets INTEGER,target_reps TEXT,rpe_target REAL,rest_seconds INTEGER,intensity_technique TEXT,PRIMARY KEY(plan_day_id,order_index));
 CREATE TABLE IF NOT EXISTS user_routines(user_id INTEGER REFERENCES users(id),id TEXT,name TEXT NOT NULL,started_at INTEGER,PRIMARY KEY(user_id,id));
 CREATE TABLE IF NOT EXISTS user_routine_items(user_id INTEGER,routine_id TEXT,order_index INTEGER,exercise_id INTEGER REFERENCES exercises(id),item TEXT NOT NULL,PRIMARY KEY(user_id,routine_id,order_index),FOREIGN KEY(user_id,routine_id) REFERENCES user_routines(user_id,id) ON DELETE CASCADE);
 CREATE TABLE IF NOT EXISTS workout_sessions(user_id INTEGER REFERENCES users(id),id TEXT,name TEXT,date TEXT,duration_seconds INTEGER,total_volume REAL,PRIMARY KEY(user_id,id));
 CREATE TABLE IF NOT EXISTS set_logs(user_id INTEGER,session_id TEXT,order_index INTEGER,exercise_key TEXT,name TEXT,weight REAL,reps INTEGER,unit TEXT,PRIMARY KEY(user_id,session_id,order_index),FOREIGN KEY(user_id,session_id) REFERENCES workout_sessions(user_id,id));
`)
db.transaction(() => {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO exercises VALUES (@id,@slug,@name,@discipline,@primary_muscle,@secondary_muscles,@difficulty,@equipment,@animation_key,@tempo,@execution_steps,@common_mistakes,@pro_tip)',
  )
  for (const e of exercises)
    insert.run({
      ...e,
      secondary_muscles: JSON.stringify(e.secondary_muscles),
      execution_steps: JSON.stringify(e.execution_steps),
      common_mistakes: JSON.stringify(e.common_mistakes),
    })
  for (const { days, ...p } of plans) {
    db.prepare(
      'INSERT OR IGNORE INTO workout_plans VALUES (@id,@slug,@title,@subtitle,@discipline_focus,@intensity_level,@duration_weeks,@days_per_week,@description,@rest_protocol)',
    ).run(p)
    days.forEach((d, i) => {
      db.prepare(
        'INSERT OR IGNORE INTO plan_days(plan_id,day_index,title) VALUES(?,?,?)',
      ).run(p.id, i, d.title)
      const { id } = db
        .prepare('SELECT id FROM plan_days WHERE plan_id=? AND day_index=?')
        .get(p.id, i)
      for (const e of d.exercises)
        db.prepare(
          'INSERT OR IGNORE INTO plan_exercises VALUES(@plan_day_id,@exercise_id,@order_index,@target_sets,@target_reps,@rpe_target,@rest_seconds,@intensity_technique)',
        ).run({ plan_day_id: id, ...e })
    })
  }
  if (
    !db.prepare('SELECT id FROM users WHERE email=?').get('atleta@ironbar.app')
  )
    db.prepare(
      'INSERT INTO users(username,email,password_hash) VALUES(?,?,?)',
    ).run(
      'Atleta Demo',
      'atleta@ironbar.app',
      bcrypt.hashSync('IronBar2026!', 12),
    )
})()
