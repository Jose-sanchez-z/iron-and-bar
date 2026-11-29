import { defineStore } from 'pinia'
import { api, uid, e1rm } from '../services/api'
import { useAuthStore } from './useAuthStore'
import { useTimerStore } from './useTimerStore'
const fresh = (name) => ({ id: uid(), name, items: [], started_at: null })
const blankSet = (reps = 8) => ({ id: uid(), weight: 0, reps, done: false })
const clone = (value) => JSON.parse(JSON.stringify(value))
const key = (email) => 'ironbar.workouts.' + email
const running = new Map()
export const useWorkoutStore = defineStore('workout', {
  state: () => ({
    owner: '',
    routines: [],
    activeId: '',
    sessions: [],
    pending: [],
    message: '',
    syncError: '',
    syncing: false,
  }),
  getters: {
    active: (s) => s.routines.find((r) => r.id === s.activeId),
    volume() {
      return (
        this.active?.items.reduce(
          (v, i) =>
            v +
            i.sets.reduce(
              (n, s) => n + (s.done && i.unit !== 's' ? s.weight * s.reps : 0),
              0,
            ),
          0,
        ) || 0
      )
    },
    completed() {
      return (
        this.active?.items.flatMap((i) => i.sets).filter((s) => s.done)
          .length || 0
      )
    },
  },
  actions: {
    open(email) {
      useTimerStore().stop()
      this.owner = email
      const saved = JSON.parse(localStorage.getItem(key(email)) || 'null')
      const first = fresh('Mi rutina')
      Object.assign(
        this,
        saved || {
          routines: [first],
          sessions: [],
          pending: [],
          activeId: first.id,
        },
      )
      this.syncError = ''
      this.syncing = false
      this.sync()
    },
    persist() {
      localStorage.setItem(
        key(this.owner),
        JSON.stringify({
          routines: this.routines,
          activeId: this.activeId,
          sessions: this.sessions,
          pending: this.pending,
        }),
      )
    },
    notify(msg) {
      this.message = msg
    },
    queue(kind, obj) {
      const path = '/' + kind + '/' + obj.id
      this.pending = this.pending.filter((x) => x.path !== path)
      this.pending.push({ id: uid(), path, data: clone(obj) })
    },
    save() {
      this.queue('routines', this.active)
      this.persist()
      this.sync()
    },
    select(id) {
      this.activeId = id
      this.persist()
      useTimerStore().stop()
    },
    create(name) {
      const r = fresh(name.trim())
      this.routines.push(r)
      this.select(r.id)
      this.save()
    },
    item(e, target = {}) {
      const unit = e.tempo === 'Isometría' || e.unit === 's' ? 's' : 'reps'
      return {
        id: uid(),
        key: e.slug || uid(),
        exercise_id: e.id ?? null,
        name: e.name,
        unit,
        rest: target.rest_seconds ?? 90,
        target: target.target_reps || '',
        technique: target.intensity_technique || '',
        rpe: target.rpe_target ?? null,
        sets: Array.from({ length: target.target_sets || 1 }, () =>
          blankSet(parseInt(target.target_reps) || (unit === 's' ? 15 : 8)),
        ),
      }
    },
    add(e) {
      this.active.items.push(this.item(e))
      this.save()
      this.notify(e.name + ' añadido a ' + this.active.name)
    },
    loadDay(day, exercises) {
      for (const target of day.exercises)
        this.active.items.push(
          this.item(
            exercises.find((e) => e.id === target.exercise_id),
            target,
          ),
        )
      this.save()
      this.notify('Día cargado en ' + this.active.name)
    },
    move(i, delta) {
      const items = this.active.items
      if (i + delta < 0 || i + delta >= items.length) return
      items.splice(i + delta, 0, items.splice(i, 1)[0])
      this.save()
    },
    remove(i) {
      this.active.items.splice(i, 1)
      this.save()
    },
    addSet(i) {
      const last = i.sets.at(-1)
      i.sets.push({ ...blankSet(last?.reps || 8), weight: last?.weight || 0 })
      this.save()
    },
    toggle(i, s) {
      s.done = !s.done
      if (s.done) {
        this.active.started_at ||= Date.now()
        useTimerStore().start(i.rest)
      }
      this.save()
    },
    best(k) {
      return this.sessions
        .flatMap((s) => s.logs)
        .filter((l) => l.exercise_key === k)
        .sort((a, b) => e1rm(b) - e1rm(a) || b.reps - a.reps)[0]
    },
    finish() {
      const logs = this.active.items.flatMap((i) =>
        i.sets
          .filter((s) => s.done)
          .map((s) => ({
            exercise_key: i.key,
            name: i.name,
            unit: i.unit,
            reps: Number(s.reps),
            weight: Number(s.weight),
          })),
      )
      if (!logs.length) return
      const records = [
        ...new Set(
          logs
            .filter((l) => {
              const prev = this.best(l.exercise_key)
              if (!prev) return true
              return l.unit === 's' || (!l.weight && !prev.weight)
                ? l.reps > prev.reps
                : e1rm(l) > e1rm(prev)
            })
            .map((l) => l.name),
        ),
      ]
      const session = {
        id: uid(),
        name: this.active.name,
        date: new Date().toISOString(),
        duration_seconds: Math.max(
          0,
          Math.round(
            (Date.now() - (this.active.started_at || Date.now())) / 1000,
          ),
        ),
        total_volume: this.volume,
        logs,
      }
      this.sessions.push(session)
      this.queue('workouts', session)
      this.active.started_at = null
      this.active.items.forEach((i) => i.sets.forEach((s) => (s.done = false)))
      useTimerStore().stop()
      this.save()
      return { ...session, records }
    },
    async sync() {
      const owner = this.owner
      if (!owner || running.has(owner) || !navigator.onLine) return
      if (
        owner === 'invitado-local' &&
        !this.pending.length &&
        !localStorage.getItem('ironbar.guest')
      )
        return
      running.set(owner, true)
      this.syncing = true
      try {
        const token = await useAuthStore().token()
        while (this.owner === owner && this.pending.length) {
          const op = this.pending[0]
          await api(op.path, { method: 'PUT', data: op.data, token })
          if (this.owner !== owner) return
          this.pending = this.pending.filter((x) => x.id !== op.id)
          this.persist()
        }
        if (this.owner !== owner) return
        const [rs, ss] = await Promise.all([
          api('/routines', { token }),
          api('/workouts', { token }),
        ])
        if (this.owner !== owner) return
        if (!this.pending.length) {
          if (rs.length) {
            this.routines = rs
            if (!rs.some((r) => r.id === this.activeId))
              this.activeId = rs[0].id
          }
          this.sessions = ss
          this.persist()
        }
        this.syncError = ''
      } catch (e) {
        if (this.owner === owner)
          this.syncError =
            e.status === 401
              ? 'Inicia sesión de nuevo para sincronizar.'
              : e.status && e.status < 500
                ? e.message
                : 'Guardado en este dispositivo.'
      } finally {
        running.delete(owner)
        if (this.owner === owner) {
          this.syncing = false
          if (this.pending.length && !this.syncError)
            queueMicrotask(() => this.sync())
        }
      }
    },
  },
})
