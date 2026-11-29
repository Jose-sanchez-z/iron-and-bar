import { defineStore } from 'pinia'
import { api, uid } from '../services/api'
const cached = () => JSON.parse(localStorage.getItem('ironbar.auth') || 'null')
export const useAuthStore = defineStore('auth', {
  state: () => ({ account: cached() }),
  getters: {
    scope: (s) => s.account?.user.email || 'invitado-local',
    user: (s) => s.account?.user,
  },
  actions: {
    set(account) {
      this.account = account
      if (account) localStorage.setItem('ironbar.auth', JSON.stringify(account))
      else localStorage.removeItem('ironbar.auth')
    },
    async login(path, data) {
      let account
      try {
        account = await api('/auth/' + path, { method: 'POST', data })
      } catch (e) {
        if (path !== 'demo' || (e.status && e.status < 500)) throw e
        account = {
          user: { email: 'atleta@ironbar.app', username: 'Atleta Demo' },
          token: null,
        }
      }
      this.set(account)
    },
    async token() {
      if (this.account?.token) return this.account.token
      if (!this.account) {
        let guest = JSON.parse(localStorage.getItem('ironbar.guest') || 'null')
        if (!guest) {
          guest = {
            email: uid() + '@guest.ironbar.local',
            password: uid() + uid().slice(0, 12),
          }
          localStorage.setItem('ironbar.guest', JSON.stringify(guest))
        }
        if (guest.token && guest.expires > Date.now()) return guest.token
        const data = {
          username: 'Invitado',
          email: guest.email,
          password: guest.password,
        }
        let account
        try {
          account = await api('/auth/login', { method: 'POST', data })
        } catch (e) {
          if (e.status !== 401) throw e
          account = await api('/auth/register', { method: 'POST', data })
        }
        Object.assign(guest, {
          token: account.token,
          expires: Date.now() + 29 * 86400000,
        })
        localStorage.setItem('ironbar.guest', JSON.stringify(guest))
        return guest.token
      }
      if (this.scope !== 'atleta@ironbar.app')
        throw Error('Inicia sesión para sincronizar.')
      const demo = await api('/auth/demo', { method: 'POST' })
      if (this.scope === 'atleta@ironbar.app' && this.account) this.set(demo)
      return demo.token
    },
  },
})
