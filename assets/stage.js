// What the tour and the playground share: running a program into the output pane, the list that
// opens from the bar, Hemo-chan's moods and the theme button.
window.BloodStage = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)')

  // The button's name says what pressing it does.
  function theme(button) {
    const root = document.documentElement
    const label = () => button.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`)
    label()
    button.addEventListener('click', () => {
      const t = root.dataset.theme === 'dark' ? 'light' : 'dark'
      root.dataset.theme = t
      try { localStorage.setItem('theme', t) } catch {}
      label()
    })
  }

  // Hemo-chan in `root`, an .lt-mascot. mood() takes 'busy', 'happy', 'sad' or ''.
  function mascot(root) {
    root.innerHTML = '<div class="lt-hop"><div class="lt-body"></div></div><div class="lt-splash"></div>'
    const hop = root.querySelector('.lt-hop'), body = root.querySelector('.lt-body'), splash = root.querySelector('.lt-splash')
    let hemo = null
    ;(window.BloodHemo?.(body) ?? import('./hemo.js').then((m) => m.mount(body))).then((h) => { hemo = h }, () => {})
    function mood(m) {
      root.classList.remove('busy', 'happy', 'sad')
      if (m) { void root.offsetWidth; root.classList.add(m) }
      if (m !== 'happy' || still.matches) return
      hemo?.tap()
      splash.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--a:${-160 + i * 23}deg;--d:${15 + (i % 3) * 5}px"></i>`).join('')
      if (hop.animate) hop.animate([
        { transform: 'translateY(0) scale(1, 1)' }, { transform: 'translateY(0) scale(1.2, .8)', offset: .15 },
        { transform: 'translateY(-16px) scale(.9, 1.1)', offset: .4 }, { transform: 'translateY(0) scale(1.15, .85)', offset: .62 },
        { transform: 'translateY(-6px) scale(.97, 1.03)', offset: .8 }, { transform: 'translateY(0) scale(1, 1)' },
      ], { duration: 700, easing: 'ease-out' })
    }
    return { hop, mood }
  }

  // `root` is a .tour-menu holding a .tm-panel, shown as a modal for `button`. Escape, the × and a
  // click outside close it, and Tab stays inside. onOpen runs before it shows and returns what to focus.
  function dialog(button, root, onOpen) {
    const close = (focus = true) => {
      if (root.hidden) return
      root.hidden = true; button.setAttribute('aria-expanded', 'false')
      if (focus) button.focus()
    }
    const open = () => {
      const f = onOpen(); root.hidden = false; button.setAttribute('aria-expanded', 'true')
      f?.scrollIntoView({ block: 'nearest' }); f?.focus()
    }
    root.addEventListener('click', (e) => { if (e.target === root || e.target.closest('.tm-close')) close() })
    // Escape works even when focus has left the dialog, as after a click on the page's own toast.
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden && !e.defaultPrevented) { e.preventDefault(); close() } })
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const f = [...root.querySelectorAll('button, input, a[href]')].filter((b) => !b.disabled && b.offsetParent), first = f[0], last = f.at(-1)
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    })
    return { open, close }
  }

  // The list `button` opens in `root`. Each section is { name, items }, an item is its button's
  // HTML, and onPick gets the item's place in the whole list. onOpen runs before the list shows.
  function menu(button, root, title, sections, onPick, onOpen) {
    let n = 0
    root.innerHTML = `<div class="tm-panel" role="dialog" aria-modal="true" aria-labelledby="tm-title">
      <div class="tm-head"><h2 id="tm-title">${title}</h2><span class="tm-count" id="tm-count"></span><button type="button" class="tm-close" aria-label="Close">×</button></div>
      <div class="tm-parts">${sections.map((s) => `<section><h3>${s.name}</h3><ol>${s.items.map((html) => `<li><button type="button" data-n="${n++}">${html}</button></li>`).join('')}</ol></section>`).join('')}</div>
    </div>`
    const items = [...root.querySelectorAll('[data-n]')]
    const d = dialog(button, root, () => { onOpen(items); return items.find((i) => i.hasAttribute('aria-current')) ?? items[0] })
    button.addEventListener('click', () => (root.hidden ? d.open() : d.close()))
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-n]')
      if (b) { d.close(false); onPick(+b.dataset.n) }
    })
    root.addEventListener('keydown', (e) => {
      const at = items.indexOf(document.activeElement)
      if (at >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus() }
    })
  }

  // Types output in over a short time; with reduced motion it appears at once. The pane is busy
  // while it types, so a screen reader reads the output once, when it's all there.
  function typer(out) {
    let queue = '', raf = 0, rate = 2, onIdle = null
    const tick = () => {
      const k = Math.max(rate, 1)
      out.textContent += queue.slice(0, k); queue = queue.slice(k)
      out.scrollTop = out.scrollHeight
      if (queue) raf = requestAnimationFrame(tick); else { raf = 0; out.classList.remove('typing'); out.removeAttribute('aria-busy'); onIdle?.() }
    }
    return {
      push(s) {
        if (still.matches) { out.textContent += s; return }
        queue += s; rate = Math.ceil(queue.length / 40)
        if (!raf) { out.classList.add('typing'); out.setAttribute('aria-busy', 'true'); raf = requestAnimationFrame(tick) }
      },
      done: () => new Promise((r) => { if (!raf) r(); else onIdle = () => { onIdle = null; r() } }),
      stop() { cancelAnimationFrame(raf); raf = 0; queue = ''; out.classList.remove('typing'); out.removeAttribute('aria-busy') },
    }
  }

  // The editor, its Run button and the output pane. onStart runs before a build and onDone after
  // a program that exited with 0. deps returns the packages the program adds, if any.
  function program({ src, hl, button, out, status, mood, onStart, onDone, deps }) {
    const R = window.BloodRunner, type = typer(out)
    let runId = 0, busy = false
    const ed = R.editor(src, hl, go)
    const free = () => { busy = false; button.disabled = false }
    // Drops a run that hasn't finished.
    const stop = () => { runId++; free(); type.stop(); mood('') }
    const clear = (hint) => { out.textContent = ''; out.className = 'play-out tour-out idle'; out.dataset.hint = hint; status.textContent = '' }

    async function go() {
      if (busy) return
      const id = ++runId
      busy = true; button.disabled = true
      onStart()
      type.stop(); out.textContent = ''; out.className = 'play-out tour-out'
      status.textContent = 'compiling…'; mood('busy')
      // On a phone the output is below the editor.
      if (matchMedia('(max-width: 1000px)').matches) out.closest('.play-pane').scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' })
      const b = await R.build(ed.get(), deps?.())
      if (id !== runId) return
      if (!b.ok) {
        out.classList.add('err'); out.textContent = b.text
        status.textContent = b.refused ? 'refused by the compiler' : 'failed'
        mood('sad'); free(); return
      }
      // R.run hands the bytes to the worker, which leaves this copy empty.
      const kb = (b.wasm.byteLength / 1024).toFixed(1)
      status.textContent = 'running…'
      const r = await R.run(b.wasm, (s) => { if (id === runId) type.push(s) })
      if (id !== runId) return
      await type.done()
      if (id !== runId) return
      if (r.err) { out.textContent += (out.textContent ? '\n' : '') + r.err; out.classList.add('err') }
      if (!out.textContent) { out.classList.add('idle'); out.dataset.hint = 'The program printed nothing.' }
      status.textContent = `${r.code === 0 ? 'done' : `exited with ${r.code}`} · ${kb} KB wasm · ${Math.round(b.ms)} ms`
      if (r.code === 0) { mood('happy'); onDone?.() } else mood('sad')
      free()
    }
    button.addEventListener('click', go)
    return { ed, go, stop, clear }
  }

  return { still, theme, mascot, dialog, menu, program }
})()
