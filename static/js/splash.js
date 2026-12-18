// Заставка: груши крутятся по орбите, потом кусь и звук.
// Браузер не даёт играть звук, пока человек ничего не нажал, поэтому если звук
// заблокирован - показываем кнопку «Нажми, чтобы начать» и играем уже по нажатию.

const splash = document.getElementById('splash')
const tapBtn = document.getElementById('splash-tap')

function biteSound(ctx) {
  const now = ctx.currentTime
  const rate = ctx.sampleRate

  // хруст: шум, который быстро затухает, плюс редкие громкие щелчки (это "волокна" груши)
  const len = Math.floor(rate * 0.3)
  const buf = ctx.createBuffer(1, len, rate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    const t = i / rate
    const loud = Math.random() < 0.03 ? 1 : 0.3
    data[i] = (Math.random() * 2 - 1) * loud * Math.exp(-t * 16)
  }
  const crunch = ctx.createBufferSource()
  crunch.buffer = buf
  const crunchFilter = ctx.createBiquadFilter()
  crunchFilter.type = 'bandpass'
  crunchFilter.frequency.value = 3000
  crunchFilter.Q.value = 0.7
  crunch.connect(crunchFilter).connect(ctx.destination)
  crunch.start(now)

  // сок: тот же шум через узкий фильтр, частота съезжает вниз - получается мокрое "хлюп"
  const juice = ctx.createBufferSource()
  juice.buffer = buf
  juice.playbackRate.value = 0.5
  const juiceFilter = ctx.createBiquadFilter()
  juiceFilter.type = 'bandpass'
  juiceFilter.Q.value = 12
  juiceFilter.frequency.setValueAtTime(1400, now + 0.05)
  juiceFilter.frequency.exponentialRampToValueAtTime(350, now + 0.4)
  const juiceGain = ctx.createGain()
  juiceGain.gain.setValueAtTime(0, now)
  juiceGain.gain.linearRampToValueAtTime(2.5, now + 0.08)
  juiceGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45)
  juice.connect(juiceFilter).connect(juiceGain).connect(ctx.destination)
  juice.start(now + 0.04)
}

function bite(ctx) {
  biteSound(ctx)
  splash.classList.add('bitten')
  sessionStorage.setItem('splash', '1')
  setTimeout(() => splash.classList.add('hide'), 700)
  setTimeout(() => document.documentElement.classList.remove('splash-on'), 1200)
}

if (document.documentElement.classList.contains('splash-on')) {
  setTimeout(() => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'running') {
      bite(ctx)
    } else {
      tapBtn.hidden = false
      splash.addEventListener('click', () => ctx.resume().then(() => bite(ctx)), { once: true })
    }
  }, 1800)
}
