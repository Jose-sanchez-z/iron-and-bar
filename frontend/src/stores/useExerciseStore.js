import { defineStore } from 'pinia'
import { exercises, plans } from '../../../backend/src/db/seedData'
import { api } from '../services/api'
export const useExerciseStore = defineStore('exercises', {
  state: () => ({ exercises, plans, online: navigator.onLine }),
  actions: {
    async refresh() {
      try {
        const [e, p] = await Promise.all([api('/exercises'), api('/plans')])
        this.exercises = e
        this.plans = p
        this.online = true
      } catch {
        this.online = false
      }
    },
  },
})
