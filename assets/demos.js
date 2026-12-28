// Home bands after blood-lang.org's #verify (airlock) and #shrinking (vault).
// The steps and verdicts come from running both examples with blood 0.0.19 and 0.0.20.
(() => {
  const hero = document.querySelector('.hero-hemo')
  ;(window.BloodHemo?.(hero) ?? import('./hemo.js').then((m) => m.mount(hero))).catch(() => {})

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms))

  function band(id, play) {
    const root = document.getElementById(id)
    if (!root) return
    const tabs = [...root.querySelectorAll('button[data-v]')]
    let mode = tabs[0].dataset.v
    let run = 0
    const start = () => { const n = ++run; play(root, mode, () => n !== run) }
    tabs.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.v
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === b)))
      start()
    }))
    root.querySelector('[data-replay]').addEventListener('click', start)
    new IntersectionObserver((es, io) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); start() }
    }, { threshold: 0.35 }).observe(root)
  }

  // Airlock: Door is Shut, Cleared or Open. Without the interlock, the
  // checker's shortest counterexample is inner, outer, inner, outer.
  band('verify', async (root, mode, stale) => {
    const doors = { inner: root.querySelector('[data-door=inner]'), outer: root.querySelector('[data-door=outer]') }
    const steps = root.querySelector('.lock-steps')
    const verdict = root.querySelector('.lock-verdict')
    const set = (name, s) => { doors[name].dataset.s = s; doors[name].querySelector('.door-state').textContent = s }
    set('inner', 'shut'); set('outer', 'shut')
    steps.innerHTML = ''; verdict.textContent = ''; verdict.className = 'lock-verdict'
    root.querySelector('.lock').classList.remove('breach')
    if (mode === 'fixed') {
      const seq = [['inner', 'cleared'], ['outer', 'cleared'], ['inner', 'open'], ['outer', 'refused']]
      for (const [d, s] of seq) {
        await wait(650); if (stale()) return
        if (s === 'refused') {
          doors.outer.classList.add('deny'); setTimeout(() => doors.outer.classList.remove('deny'), 700)
          steps.insertAdjacentHTML('beforeend', '<li class="no"><b>outer</b> stays cleared: the inner door is open</li>')
        } else {
          set(d, s); steps.insertAdjacentHTML('beforeend', `<li><b>${d}</b> → ${s}</li>`)
        }
      }
      await wait(500); if (stale()) return
      verdict.innerHTML = '<span class="stamp ok">proved</span> all 8 reachable states checked. the doors are never both open.'
      verdict.classList.add('ok')
      return
    }
    const seq = [['inner', 'cleared'], ['outer', 'cleared'], ['inner', 'open'], ['outer', 'open']]
    for (const [d, s] of seq) {
      await wait(700); if (stale()) return
      set(d, s); steps.insertAdjacentHTML('beforeend', `<li><b>${d}</b> → ${s}</li>`)
    }
    await wait(300); if (stale()) return
    root.querySelector('.lock').classList.add('breach')
    verdict.innerHTML = '<span class="stamp">violated</span> both doors open after 4 steps. this is the shortest path.'
  })

  // Vault: Withdraw forgets to check the lock. The first failure took eight
  // actions; shrinking cut it to three.
  const FAIL = [['deposit', 71], ['withdraw', 197], ['deposit', 33], ['lock'], ['deposit', 99], ['lock'], ['deposit', 251], ['withdraw', 23]]
  const MIN = [['deposit', 1], ['lock'], ['withdraw', 1]]
  band('shrinking', async (root, mode, stale) => {
    const list = root.querySelector('.vault-steps')
    const verdict = root.querySelector('.vault-verdict')
    list.innerHTML = ''; verdict.textContent = ''
    const seq = mode === 'min' ? MIN : FAIL
    let balance = 0, locked = false
    for (const [op, n] of seq) {
      await wait(mode === 'min' ? 1300 : 950); if (stale()) return
      const before = balance, wasLocked = locked
      if (op === 'deposit' && !locked) balance += n
      if (op === 'withdraw' && balance >= n) balance -= n
      if (op === 'lock') locked = true
      const bad = wasLocked && balance < before
      const note = op === 'deposit' && wasLocked ? 'ignored, locked'
        : op === 'withdraw' && balance === before ? 'too large, skipped' : ''
      list.insertAdjacentHTML('beforeend', `<li class="${bad ? 'bad' : ''}">
        <span class="v-op">${op}${n === undefined ? '' : ' ' + n}</span>
        <span class="v-bal${locked ? ' locked' : ''}">${balance}</span>
        <span class="v-note">${bad ? `${balance} &lt; ${before}` : note}</span></li>`)
    }
    await wait(900); if (stale()) return
    verdict.innerHTML = mode === 'min'
      ? '<span class="stamp">shrunk</span> 8 actions down to 3. <code>assertion_failed: 0 &lt; 1</code>'
      : '<span class="stamp">failed</span> case 6, seed 5. <code>assertion_failed: 81 &lt; 104</code>'
  })
})()
