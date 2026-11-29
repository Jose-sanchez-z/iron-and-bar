import { defineStore } from 'pinia'
let interval, audio
function beep() {
  if (!audio) return
  const osc = audio.createOscillator(),
    gain = audio.createGain()
  osc.frequency.value = 740
  gain.gain.setValueAtTime(0.12, audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime + 0.35)
}
export const useTimerStore = defineStore('timer', {
  state: () => ({ end: 0, left: 0 }),
  actions: {
    start(seconds) {
      this.stop()
      if (!seconds) return
      try {
        audio ||= new (window.AudioContext || window.webkitAudioContext)()
        audio.resume().catch(() => {})
      } catch {}
      this.end = Date.now() + seconds * 1000
      this.left = seconds
      interval = setInterval(() => this.tick(), 200)
    },
    tick() {
      this.left = Math.max(0, Math.ceil((this.end - Date.now()) / 1000))
      if (!this.left) {
        beep()
        this.stop()
      }
    },
    change(seconds) {
      this.end += seconds * 1000
      this.tick()
    },
    stop() {
      clearInterval(interval)
      this.end = 0
      this.left = 0
    },
  },
})
