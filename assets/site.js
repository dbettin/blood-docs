(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const root = document.documentElement

  // Theme
  $('.theme-btn')?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch {}
  })

  // Mobile menu
  const menu = $('.menu-btn')
  menu?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open')
    menu.setAttribute('aria-expanded', String(open))
  })
  $('.layout')?.addEventListener('click', (e) => {
    if (document.body.classList.contains('nav-open') && !e.target.closest('.sidebar')) document.body.classList.remove('nav-open')
  })
  // The std module list stays as you left it while you move between pages.
  const modules = $('.ref-topic')
  modules?.addEventListener('toggle', () => { try { sessionStorage.setItem('ref-open', modules.open ? '1' : '') } catch {} })
  // The next page puts the sidebar back where it was, in a script right after it (page.blood).
  addEventListener('pagehide', () => { try { sessionStorage.setItem('nav-y', $('.sidebar').scrollTop) } catch {} })

  // Copy buttons
  const flash = (btn, text = 'copied') => { const old = (btn.dataset.label ||= btn.textContent); btn.textContent = text; clearTimeout(btn.flashing); btn.flashing = setTimeout(() => (btn.textContent = old), 1200) }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy')
    if (!btn) return
    const src = btn.closest('figure, .tab-panel')?.querySelector('pre')
    if (!src) return
    navigator.clipboard?.writeText(src.innerText.replace(/\n$/, '')).then(() => flash(btn), () => flash(btn, 'select'))
  })

  // Agent actions: copy the page as Markdown, or a prompt that points an agent at it
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]')
    if (!btn) return
    const box = btn.closest('[data-md]')
    const label = $('.am-label', box) || btn
    if (box.open) { box.open = false; $('summary', box).focus() }
    const url = new URL(box.dataset.md, location.href).href
    const llms = new URL('llms.txt', location.href).href
    let text
    if (btn.dataset.act === 'copy-md') {
      text = await fetch(box.dataset.md).then((r) => r.text()).catch(() => '')
    } else {
      text = `Read ${url} (Blood docs, "${box.dataset.title}") and use it to help me. ` +
        `The index of every Blood docs page is ${llms}. Blood changes between releases, so prefer these docs, ` +
        `\`blood guide\` and \`blood show --sig\` over what you remember, and run \`blood test\` after each edit.`
    }
    if (!text) return flash(label, 'failed')
    navigator.clipboard?.writeText(text).then(() => flash(label, 'copied ✓'), () => flash(label, 'blocked'))
  })
  // The "Copy for agent" menu closes on Escape and on a click outside it.
  const agentMenu = $('.agent-menu')
  if (agentMenu) {
    document.addEventListener('click', (e) => { if (!agentMenu.contains(e.target)) agentMenu.open = false })
    agentMenu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && agentMenu.open) { agentMenu.open = false; $('summary', agentMenu).focus() } })
  }

  // Pages in parts (`<div class="pane" data-tab="Memory">`): one tab per part. Without scripts, and
  // for agents and search, it's one page. The address keeps the open tab's first heading.
  const panes = $$('.content .pane')
  if (panes.length) {
    const bar = document.createElement('div')
    bar.className = 'pane-tabs'
    bar.setAttribute('role', 'tablist')
    bar.setAttribute('aria-label', 'Parts of this page')
    const tabs = panes.map((p, i) => {
      const b = document.createElement('button')
      b.type = 'button'; b.role = 'tab'; b.id = `tab-${i}`; b.textContent = p.dataset.tab
      p.id = `pane-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id)
      b.setAttribute('aria-controls', p.id)
      bar.append(b)
      return b
    })
    const show = (n) => {
      panes.forEach((p, i) => { p.hidden = i !== n; tabs[i].setAttribute('aria-selected', String(i === n)); tabs[i].tabIndex = i === n ? 0 : -1 })
      $$('.toc li').forEach((li) => { const h = document.getElementById(decodeURIComponent($('a', li).hash.slice(1))); li.hidden = !!h?.closest('.pane[hidden]') })
      dispatchEvent(new Event('scroll'))
    }
    const pick = (n) => {
      show(n)
      const h = $('h2[id]', panes[n])
      if (h) history.replaceState(null, '', n ? `#${h.id}` : location.pathname)
      // Start the new part from its top when the bar is stuck to the top of the window.
      const top = panes[n].getBoundingClientRect().top - bar.getBoundingClientRect().bottom
      if (top < 0) scrollBy(0, top)
    }
    const fromHash = () => {
      const h = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      const n = panes.indexOf(h?.closest('.pane'))
      if (n >= 0) { show(n); h.scrollIntoView() }
    }
    bar.addEventListener('click', (e) => { const n = tabs.indexOf(e.target.closest('button')); if (n >= 0) pick(n) })
    bar.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!d) return
      const n = (tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length
      pick(n); tabs[n].focus()
    })
    panes[0].before(bar)
    $('.content article').classList.add('tabbed')
    show(0); fromHash()
    addEventListener('hashchange', fromHash)
  }

  // Reference pages: a box that narrows the page's list, and a link that goes back to it from
  // anywhere on the page, to the entry you were reading.
  const refList = $('.ref-list')
  if (refList) {
    const box = $('.ref-filter')
    const folds = $$('.ref-file', refList)
    if (box) {
      const field = $('input', box)
      const rows = $$('li, tbody tr', refList).map((el) => [el, `${el.textContent} ${$('a', el)?.hash.replace(/-/g, '.') || ''}`.toLowerCase()])
      const wasOpen = folds.map((f) => f.open)
      box.hidden = false
      field.addEventListener('input', () => {
        const words = field.value.toLowerCase().split(/\s+/).filter(Boolean)
        let n = 0
        for (const [el, text] of rows) { el.hidden = !words.every((w) => text.includes(w)); if (!el.hidden) n++ }
        folds.forEach((f, i) => {
          $$('ul', f).forEach((ul) => { ul.hidden = ul.previousElementSibling.hidden = !$('li:not([hidden])', ul) })
          f.hidden = !$('li:not([hidden])', f)
          f.open = words.length ? !f.hidden : wasOpen[i]
        })
        $('span', box).textContent = words.length ? (n ? `${n} of ${rows.length}` : 'nothing matches') : ''
      })
      field.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { field.value = ''; field.dispatchEvent(new Event('input')) }
        if (e.key === 'Enter' && field.value) $('a', rows.find(([el]) => !el.hidden)?.[0] || box)?.click()
      })
    }
    $('.ref-back').addEventListener('click', (e) => {
      // An error code's entry is its row in the list, so this goes to the top of the list.
      if (refList.matches('.ref-codes')) return
      const from = location.hash && $$('a', refList).find((a) => a.getAttribute('href') === location.hash)
      const entry = from && (from.closest('tr') || from)
      if (!entry) return
      e.preventDefault()
      const field = box && $('input', box)
      if (field?.value && entry.closest('[hidden]')) { field.value = ''; field.dispatchEvent(new Event('input')) }
      const fold = from.closest('details')
      if (fold) fold.open = true
      history.pushState(null, '', e.currentTarget.hash)
      $('.was', refList)?.classList.remove('was')
      entry.classList.add('was')
      entry.scrollIntoView({ block: 'center' })
      from.focus({ preventScroll: true })
    })
  }

  // Run a sample where it stands. The link's own target, the playground, still opens in a new tab.
  let runner
  const load = () => runner ||= window.BloodRunner ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/runner.js'; s.onload = ok; s.onerror = no; document.head.append(s) })
  document.addEventListener('click', async (e) => {
    const link = e.target.closest('figure.code a.run')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    const fig = link.closest('figure')
    if (fig.dataset.busy) return
    fig.dataset.busy = '1'
    let box = $('.run-box', fig)
    if (!box) {
      box = document.createElement('div')
      box.className = 'run-box'
      box.innerHTML = '<div class="run-bar"><span class="run-status" role="status"></span><a>Edit in the playground</a><button type="button">close</button></div><pre class="run-out"></pre>'
      $('a', box).href = link.href
      $('button', box).addEventListener('click', () => { box.hidden = true; link.focus() })
      fig.append(box)
    }
    box.hidden = false
    const out = $('.run-out', box), status = $('.run-status', box)
    out.textContent = ''; box.className = 'run-box'; status.textContent = 'compiling…'
    const end = (text, bad) => { status.textContent = text; box.classList.toggle('bad', !!bad) }
    try {
      await load()
      const b = await BloodRunner.build(decodeURIComponent(new URL(link.href).hash.slice('#code='.length)))
      if (!b.ok) { out.textContent = b.text.trim(); end(b.refused ? 'refused by the compiler' : 'failed', true); return }
      status.textContent = 'running…'
      const r = await BloodRunner.run(b.wasm, (s) => { out.textContent += s })
      if (r.err) out.textContent += (out.textContent ? '\n' : '') + r.err
      end(r.code === 0 ? `done in ${Math.round(b.ms + r.ms)} ms` : `exited with ${r.code}`, r.code !== 0)
    } catch { runner = null; end('The docs server could not be reached.', true) } finally { delete fig.dataset.busy }
  })

  // On-this-page highlighting
  const tocLinks = $$('.toc a')
  if (tocLinks.length) {
    const heads = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean)
    const onScroll = () => {
      // Headings in a closed tab have no place on the page.
      const shown = heads.filter((h) => h.offsetParent)
      let current = shown[0]
      for (const h of shown) if (h.getBoundingClientRect().top < 120) current = h
      tocLinks.forEach((a) => a.classList.toggle('active', a.hash.slice(1) === current?.id))
    }
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }

  // Search
  const search = $('.search')
  const input = $('.search input')
  const list = $('.search-results')
  let index = null
  let sel = 0
  const SHOWN = 40
  const open = async () => {
    search.hidden = false
    input.value = ''
    list.innerHTML = ''
    input.focus()
    if (index) return
    const es = await fetch('assets/search.json').then((r) => r.json()).catch(() => [])
    index = es.map((e) => ({ ...e, lt: e.t.toLowerCase(), lx: e.x.toLowerCase(), ls: e.u.includes('#') ? '' : e.s.toLowerCase(), item: e.u.startsWith('std-') && e.u.includes('#') }))
    run() // for anything typed while the index loaded
  }
  const close = () => { search.hidden = true }
  const escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const mark = (text, words) => {
    let out = escHtml(text)
    for (const w of words) out = out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), (m) => `<mark>${m}</mark>`)
    return out
  }
  const run = () => {
    const q = input.value.trim().toLowerCase()
    if (!q || !index) { list.innerHTML = ''; return }
    const words = q.split(/\s+/).filter(Boolean)
    const scored = []
    for (const e of index) {
      let score = 0
      for (const w of words) {
        if (e.lt === w) score += 30
        // The FFI section's page comes before a heading called FFI.
        else if (e.ls === w) score += 29
        else if (e.lt.startsWith(w)) score += 16
        // `read_text` or `Fs.read_text` for std.sys.Fs.read_text
        else if (e.item && e.lt.endsWith('.' + w)) score += 14
        // `race` is a word of `race_n_ok` but not of `trace`.
        else if (e.item && /[a-z0-9]/.test(e.lt[e.lt.indexOf(w) - 1] || '.')) score += e.lt.includes(w) ? 2 : e.lx.includes(w) ? 1 : -1e9
        else if (e.lt.includes(w)) score += e.item ? 8 : 10
        // A guide that mentions the word comes before a std item that does.
        else if (e.lx.includes(w)) score += e.item ? 1 : 3
        else { score = 0; break }
      }
      if (score && e.ls === q) score += 30
      if (score) scored.push([score + (e.u.includes('#') ? 0 : 2), e])
    }
    scored.sort((a, b) => b[0] - a[0])
    sel = 0
    list.innerHTML = scored.slice(0, SHOWN).map(([, e], i) => {
      const at = e.lx.indexOf(words[0])
      const snip = at > 40 ? '…' + e.x.slice(at - 30, at + 110) : e.x.slice(0, 140)
      return `<li${i === 0 ? ' class="sel"' : ''}><a href="${e.u}"><span class="where">${escHtml(e.s)}</span><br>${mark(e.t, words)}<span class="snip">${mark(snip, words)}</span></a></li>`
    }).join('') + (scored.length > SHOWN ? `<li class="more">${scored.length - SHOWN} more. Add a word to narrow it down.</li>` : '') || '<li><a><span class="snip">No results. Try a keyword such as <b>needs</b>, <b>linear</b> or <b>fork</b>.</span></a></li>'
  }
  const move = (d) => {
    const items = $$('li:not(.more)', list)
    if (!items.length) return
    items[sel]?.classList.remove('sel')
    sel = (sel + d + items.length) % items.length
    items[sel].classList.add('sel')
    items[sel].scrollIntoView({ block: 'nearest' })
  }
  $('.search-btn')?.addEventListener('click', open)
  input?.addEventListener('input', run)
  search?.addEventListener('click', (e) => { if (e.target === search) close() })
  document.addEventListener('keydown', (e) => {
    if (!search) return
    if (search.hidden) {
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); open() }
      return
    }
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
    else if (e.key === 'Enter') { const a = $('li.sel a', list); if (a?.href) location.href = a.href }
  })

  // Typing "horror" anywhere outside a text field opens the paperback edition
  const book = $('.top-links a[href="book/"]')
  let typed = ''
  document.addEventListener('keydown', (e) => {
    const at = document.activeElement
    if (!book || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || at.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(at.tagName)) return
    typed = (typed + e.key.toLowerCase()).slice(-6)
    if (typed === 'horror') { typed = ''; location.href = book.href }
  })

  // Home: install tabs
  $$('.tabs').forEach((tabs) => {
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('button')
      if (!b) return
      $$('button', tabs).forEach((x) => x.setAttribute('aria-selected', String(x === b)))
      $$('.tab-panel', tabs.parentElement).forEach((p) => (p.hidden = p.dataset.tab !== b.dataset.tab))
    })
  })

  // Home: chip groups that swap a demo's state
  $$('[data-demo]').forEach((demo) => {
    const chips = $$('.chip', demo)
    const pick = (chip) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
      const key = chip.dataset.key
      $$('[data-show]', demo).forEach((el) => (el.hidden = !el.dataset.show.split(' ').includes(key)))
      $$('[data-hl]', demo).forEach((el) => {
        el.classList.toggle('line-hl', el.dataset.hl.split(' ').includes(key))
      })
    }
    chips.forEach((c) => c.addEventListener('click', () => pick(c)))
    if (chips[0]) pick(chips[0])
  })

  // Home: shrinking animation
  const shrink = $('.shrink')
  if (shrink) {
    const steps = JSON.parse(shrink.dataset.steps)
    const max = steps[0]
    const btn = $('[data-run-shrink]')
    const draw = (upto) => {
      shrink.innerHTML = steps.slice(0, upto + 1).map((v, i) =>
        `<div class="shrink-row"><span>${i === 0 ? 'found' : 'shrink ' + i}</span><div class="shrink-bar" style="width:${Math.max(0.6, (v / max) * 100)}%"></div><span class="v">${v} rows</span></div>`).join('')
    }
    let timer
    const play = () => {
      clearInterval(timer)
      let i = 0
      draw(0)
      timer = setInterval(() => { i++; if (i >= steps.length) { clearInterval(timer); return } draw(i) }, 420)
    }
    btn?.addEventListener('click', play)
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect() } }, { threshold: 0.4 }).observe(shrink)
    draw(0)
  }

  // Home: race timeline (simulated clock, 10 ms ≈ 300 ms of animation)
  const race = $('.race')
  if (race) {
    const lanes = $$('.lane', race)
    const clock = $('.race-clock')
    const out = $('.race-out')
    const btn = $('[data-run-race]')
    let raf
    const play = () => {
      cancelAnimationFrame(raf)
      lanes.forEach((l) => { l.classList.remove('won', 'cancelled'); $('.fill', l).style.width = '0'; $('.st', l).textContent = 'running' })
      out.innerHTML = '&nbsp;'
      const start = performance.now()
      const scale = 30
      const tick = (now) => {
        const ms = Math.min(40, (now - start) / scale)
        clock.textContent = `${ms.toFixed(0).padStart(2, ' ')} ms`
        let done = false
        lanes.forEach((l) => {
          const need = Number(l.dataset.ms)
          if (l.classList.contains('cancelled')) return
          $('.fill', l).style.width = `${Math.min(100, (ms / 40) * 100)}%`
          if (ms >= need && !l.classList.contains('won')) {
            l.classList.add('won'); $('.st', l).textContent = 'first ✓'
            lanes.filter((o) => o !== l).forEach((o) => { o.classList.add('cancelled'); $('.st', o).textContent = 'cancelled' })
            out.innerHTML = `race returns <span class="pass">"${l.dataset.name}"</span> after the other task has stopped`
            done = true
          }
        })
        if (!done) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    btn?.addEventListener('click', play)
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect() } }, { threshold: 0.4 }).observe(race)
  }
})()
