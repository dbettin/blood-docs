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
  const cur = $('.sidebar [aria-current]')
  const side = $('.sidebar')
  if (cur && side) side.scrollTop = cur.offsetTop - side.clientHeight / 2

  // Copy buttons
  const flash = (btn, text = 'copied') => { const old = btn.textContent; btn.textContent = text; setTimeout(() => (btn.textContent = old), 1200) }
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
    if (!text) return flash(btn, 'failed')
    navigator.clipboard?.writeText(text).then(() => flash(btn, 'copied ✓'), () => flash(btn, 'blocked'))
  })

  // On-this-page highlighting
  const tocLinks = $$('.toc a')
  if (tocLinks.length) {
    const heads = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean)
    const onScroll = () => {
      let current = heads[0]
      for (const h of heads) if (h.getBoundingClientRect().top < 120) current = h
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
  const open = async () => {
    search.hidden = false
    input.value = ''
    list.innerHTML = ''
    input.focus()
    if (!index) index = await fetch('assets/search.json').then((r) => r.json()).catch(() => [])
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
      const t = e.t.toLowerCase()
      const x = e.x.toLowerCase()
      let score = 0
      for (const w of words) {
        if (t === w) score += 30
        else if (t.startsWith(w)) score += 16
        else if (t.includes(w)) score += 10
        else if (x.includes(w)) score += 3
        else { score = 0; break }
      }
      if (score) scored.push([score + (e.u.includes('#') ? 0 : 2), e])
    }
    scored.sort((a, b) => b[0] - a[0])
    sel = 0
    list.innerHTML = scored.slice(0, 12).map(([, e], i) => {
      const at = e.x.toLowerCase().indexOf(words[0])
      const snip = at > 40 ? '…' + e.x.slice(at - 30, at + 110) : e.x.slice(0, 140)
      return `<li${i === 0 ? ' class="sel"' : ''}><a href="${e.u}"><span class="where">${escHtml(e.s)}</span><br>${mark(e.t, words)}<span class="snip">${mark(snip, words)}</span></a></li>`
    }).join('') || '<li><a><span class="snip">No results. Try a keyword such as <b>needs</b>, <b>linear</b> or <b>fork</b>.</span></a></li>'
  }
  const move = (d) => {
    const items = $$('li', list)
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
