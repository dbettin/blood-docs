(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const root = document.documentElement
  // Where the site sits under its host, such as /vials, or '' at the root, as live.
  const BASE = document.body.dataset.base || ''
  const store = {
    get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
    set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
  }

  // Theme. The button's name says what pressing it does.
  const themeBtn = $('.theme-btn')
  const themeLabel = () => themeBtn?.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`)
  themeLabel()
  themeBtn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    store.set('theme', next)
    themeLabel()
  })

  // What a screen reader should hear after a button that only changes its own text, such as copy.
  const sayer = document.createElement('div')
  sayer.className = 'sr-only'; sayer.setAttribute('role', 'status')
  document.body.append(sayer)
  const say = (text) => { sayer.textContent = ''; setTimeout(() => { sayer.textContent = text }, 50) }

  // Code blocks and tables wider than the page take focus, so the keyboard can scroll them too.
  const scrollers = () => $$('.content pre, .content .table-wrap').forEach((el) => {
    const wide = el.scrollWidth > el.clientWidth + 1
    if (wide && !el.hasAttribute('tabindex')) { el.tabIndex = 0; el.dataset.scrolls = '' }
    else if (!wide && 'scrolls' in el.dataset) { el.removeAttribute('tabindex'); el.removeAttribute('data-scrolls') }
  })
  let scrollWait = 0
  const rescan = () => { clearTimeout(scrollWait); scrollWait = setTimeout(scrollers, 150) }
  addEventListener('resize', rescan)
  document.addEventListener('toggle', rescan, true)
  addEventListener('load', scrollers)

  // Copy buttons
  const flash = (btn, text = 'copied') => { const old = (btn.dataset.label ||= btn.textContent); btn.textContent = text; say(text === 'select' ? 'Copying was blocked. Select the text to copy it.' : text); clearTimeout(btn.flashing); btn.flashing = setTimeout(() => (btn.textContent = old), 1200) }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy')
    if (!btn) return
    const src = btn.closest('figure')?.querySelector('pre')
    if (src) navigator.clipboard?.writeText(src.innerText.replace(/\n$/, '')).then(() => flash(btn), () => flash(btn, 'select'))
  })

  // Copy for agent: the page as Markdown, or a prompt that points an agent at it.
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-act]')
    if (!btn) return
    const box = btn.closest('[data-md]')
    const label = $('.am-label', box) || btn
    box.open = false
    const url = new URL(box.dataset.md, location.href).href
    const llms = new URL(`${BASE}/llms.txt`, location.href).href
    const text = btn.dataset.act === 'copy-md'
      ? await fetch(box.dataset.md).then((r) => r.text()).catch(() => '')
      : `Read ${url} (the Blood package "${box.dataset.title}" on Blood Vials, an unofficial package browser) and use it to help me. ` +
        `Every package is listed at ${llms}. Check what the package may use before adding it, and run \`blood check\` and \`blood test\` after adding it.`
    if (!text) return flash(label, 'failed')
    navigator.clipboard?.writeText(text).then(() => flash(label, 'copied ✓'), () => flash(label, 'blocked'))
  })
  const agentMenu = $('.agent-menu')
  if (agentMenu) {
    document.addEventListener('click', (e) => { if (!agentMenu.contains(e.target)) agentMenu.open = false })
    agentMenu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && agentMenu.open) { agentMenu.open = false; $('summary', agentMenu).focus() } })
  }

  // On-this-page highlighting
  const tocLinks = $$('.toc a')
  if (tocLinks.length) {
    const heads = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean)
    const onScroll = () => {
      let current = heads[0]
      for (const h of heads) if (h.getBoundingClientRect().top < 160) current = h
      tocLinks.forEach((a) => a.classList.toggle('active', a.hash.slice(1) === current?.id))
    }
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }

  // Ratings. The server keeps one rating per package per browser id.
  let voter = store.get('voter')
  if (!voter || !/^[a-z0-9]{16,64}$/.test(voter)) {
    voter = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    store.set('voter', voter)
  }
  const summary = (r) => {
    if (!r || !r.n) return 'No ratings yet. Ratings come only from people who use this site.'
    if (r.n < 3) return `${r.n} ${r.n === 1 ? 'rating' : 'ratings'} so far. The average shows from three.`
    return `${(r.sum / r.n).toFixed(1)} of 5 from ${r.n} ratings.`
  }
  const ratings = fetch(`${BASE}/api/ratings`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))

  const box = $('[data-rate]')
  if (box) {
    const id = box.dataset.rate
    const stars = $$('.stars button', box)
    const note = $('[data-summary]', box)
    const show = (n) => stars.forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-pressed', String(i + 1 === n)) })
    show(Number(store.get('rated:' + id)) || 0)
    ratings.then((all) => { note.textContent = summary(all[id]) })
    stars.forEach((b) => b.addEventListener('click', async () => {
      const n = Number(b.dataset.n)
      const group = $('.stars', box)
      group.setAttribute('aria-busy', 'true')
      try {
        const res = await fetch(`${BASE}/api/rate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, stars: n, voter }) })
        if (res.status === 429) {
          const mins = Math.max(1, Math.ceil((Number(res.headers.get('retry-after')) || 60) / 60))
          note.textContent = `That's a lot of ratings from here. Try again in ${mins} ${mins === 1 ? 'minute' : 'minutes'}.`
          return
        }
        if (!res.ok) throw new Error(await res.text())
        store.set('rated:' + id, String(n))
        show(n)
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop')
        note.textContent = 'Thanks. ' + summary(await res.json())
      } catch {
        note.textContent = 'Could not save the rating. Try again later.'
      } finally {
        group.removeAttribute('aria-busy')
      }
    }))
  }

  // Scan times: "3 hours ago", with the exact time on hover.
  for (const t of $$('time[data-ago]')) {
    const when = new Date(t.getAttribute('datetime'))
    const mins = Math.round((Date.now() - when) / 60000)
    if (!(mins >= 0)) continue
    const n = (v, unit) => `${v} ${unit}${v === 1 ? '' : 's'} ago`
    t.title = t.textContent
    t.textContent = mins < 1 ? 'just now' : mins < 60 ? n(mins, 'minute') : mins < 48 * 60 ? n(Math.round(mins / 60), 'hour') : n(Math.round(mins / 1440), 'day')
  }

  // Browse page
  const list = $('#cards')
  if (list) {
    const q = $('#q'), cat = $('#cat'), sort = $('#sort'), noApps = $('#no-apps'), noC = $('#no-c'), noCrypto = $('#no-crypto'), noPerms = $('#no-perms')
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    // A package is { id, kind, score, stars, updated, cat, flags, text, el }. The page holds the
    // first cards, best score first. The rest come from assets/cards.json, loaded the first time
    // someone filters, sorts or scrolls past them, and get a card only when they're shown.
    const fromCard = (el) => ({ ...el.dataset, score: +el.dataset.score, stars: +el.dataset.stars, el })
    let all = $$('.card', list).map(fromCard)
    const total = +$('#shown').textContent
    // Draws a card the way page.blood's `card` does.
    const tones = (n) => (n >= 70 ? 'hi' : n >= 40 ? 'mid' : 'lo')
    const draw = (p) => {
      const f = p.flags, tags = [
        p.kind === 'blood' && '<span class="tag own" title="Ships in Blood\'s repository">First-party</span>',
        f.includes('early') && '<span class="tag early" title="Blood marks it early, in its package list or the package\'s README: the least tested and used">early</span>',
        f.includes('unaudited') && '<span class="tag warn" title="Is or builds on Blood\'s unaudited cryptography or TLS">unaudited crypto</span>',
        f.includes('native') && '<span class="tag" title="Links C code">C code</span>',
        f.includes(' app') && '<span class="tag" title="Has an entry point, so it builds a program">app</span>',
        p.cat && `<span class="tag cat">${esc(p.cat)}</span>`,
        p.kind === 'community' && p.stars > 0 && `<span class="tag star" title="GitHub stars">★ ${p.stars}</span>`,
      ].filter(Boolean).join('')
      const li = document.createElement('li')
      li.className = 'card'
      li.innerHTML = `<a href="${esc(p.href)}"><span class="ring ${tones(p.score)}" title="Score ${p.score} of 100" style="--s:${p.score}"><svg viewBox="0 0 36 36" width="44" height="44" aria-hidden="true"><circle class="track" cx="18" cy="18" r="15.5" pathLength="100"/><circle class="fill" cx="18" cy="18" r="15.5" pathLength="100"/></svg><b><span class="sr">Score </span>${p.score}<span class="sr"> of 100</span></b></span>` +
        `<span class="card-main"><span class="card-name">${esc(p.name)}</span>${p.kind === 'community' ? `<span class="card-repo">${esc(p.id)}</span>` : ''}<span class="card-about">${esc(p.about || 'No description.')}</span><span class="card-tags">${tags}<span class="tag rated" data-rating hidden></span></span></span></a>`
      showRating(li, p.id)
      return li
    }
    const card = (p) => (p.el ||= draw(p))
    let loading = null
    const loadAll = () => loading ||= fetch(`${BASE}/assets/cards.json`).then((r) => r.json()).then((rows) => {
      const held = new Map(all.map((p) => [p.id, p.el]))
      all = rows.map(([id, name, kind, score, stars, updated, cat, flags, about, href]) =>
        ({ id, name, kind, score, stars, updated, cat, flags, about, href, text: `${name} ${id} ${about} ${cat}`.toLowerCase(), el: held.get(id) }))
      order = ''
      apply()
    }).catch(() => {})

    let kind = 'all'
    let rated = {}
    const state = new URLSearchParams(location.search)
    if (state.get('q')) q.value = state.get('q')
    if (state.get('kind')) kind = state.get('kind')
    if (state.get('sort')) sort.value = state.get('sort')
    const avg = (p) => { const r = rated[p.id]; return r && r.n >= 3 ? r.sum / r.n : -1 }
    const showRating = (el, id) => {
      const r = rated[id]
      if (!r || r.n < 3) return
      const t = $('[data-rating]', el)
      t.textContent = `♥ ${(r.sum / r.n).toFixed(1)} (${r.n})`
      t.title = `Rated ${(r.sum / r.n).toFixed(1)} of 5 by ${r.n} people`
      t.hidden = false
    }
    // The list holds only the cards that match: hiding thousands of cards in place makes the
    // browser lay them all out again, which took seconds on a phone.
    // A filter that hides little can leave the top of the list unchanged, so the first cards
    // come in again and the count bumps, to show the click did something. Restarting an
    // animation needs a layout, so they are all restarted after one.
    const redraw = () => {
      const first = [...list.children].slice(0, 24).filter((c) => c !== more)
      const count = $('.count')
      for (const c of first) c.classList.remove('enter')
      count.classList.remove('bump')
      void list.offsetWidth
      first.forEach((c, n) => { c.style.animationDelay = `${Math.min(n, 12) * 25}ms`; c.classList.add('enter') })
      count.classList.add('bump')
    }
    // Only the first PAGE matches are in the list; more come in as the end of the list
    // nears the screen. Putting thousands of cards in at once took two seconds on a phone.
    const PAGE = 60
    let matches = all
    const more = document.createElement('li')
    more.className = 'more'
    more.setAttribute('aria-hidden', 'true')
    const grow = () => {
      const n = list.children.length - 1
      // Past the cards the page holds, the rest have to load first.
      if (all.length < total) { loadAll(); return }
      if (n >= matches.length) return
      more.before(...matches.slice(n, n + PAGE).map(card))
      more.hidden = n + PAGE >= matches.length
      watch()
    }
    // Observing again reports whether the end is still near the screen, so a tall screen or a
    // fast scroll keeps filling.
    const seen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) grow() }, { rootMargin: '1200px 0px' })
    const watch = () => { seen.unobserve(more); if (!more.hidden) seen.observe(more) }
    // Every package in the current sort, worked out again only when the sort or the list changes.
    let sorted = all
    let order = ''
    const apply = () => {
      // Only first-party packages have a category, so the menu shows only with them.
      const own = kind === 'blood'
      cat.closest('label').hidden = !own
      if (!own) cat.value = ''
      const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
      if (order !== sort.value) {
        const by = {
          score: (a, b) => b.score - a.score,
          rating: (a, b) => avg(b) - avg(a) || b.score - a.score,
          updated: (a, b) => (b.updated > a.updated ? 1 : b.updated < a.updated ? -1 : 0),
          stars: (a, b) => b.stars - a.stars || b.score - a.score,
          name: (a, b) => a.id.localeCompare(b.id),
        }[sort.value]
        sorted = all.slice().sort((a, b) => by(a, b) || a.id.localeCompare(b.id))
        order = sort.value
      }
      const shown = sorted.filter((p) => {
        const f = p.flags
        return (kind === 'all' || p.kind === kind) &&
          (!cat.value || p.cat === cat.value) &&
          (!noApps.checked || !f.includes('app')) &&
          (!noC.checked || !f.includes('native')) &&
          (!noCrypto.checked || !f.includes('unaudited')) &&
          (!noPerms.checked || !(f.includes('caps') || f.includes('native'))) &&
          words.every((w) => p.text.includes(w))
      })
      matches = shown
      list.replaceChildren(...shown.slice(0, PAGE).map(card))
      list.append(more)
      more.hidden = shown.length <= PAGE && all.length >= total
      watch()
      $('#shown').textContent = all.length < total ? total : shown.length
      $('.empty').hidden = shown.length > 0 || all.length < total
      const p = new URLSearchParams()
      if (q.value.trim()) p.set('q', q.value.trim())
      if (kind !== 'all') p.set('kind', kind)
      if (sort.value !== 'score') p.set('sort', sort.value)
      history.replaceState(null, '', p.size ? '?' + p : location.pathname)
    }
    // A change to the list needs every package, so it loads them first; the page's cards answer
    // until then.
    const changed = () => { if (all.length < total) loadAll(); apply() }
    $$('.chip').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.kind === kind))
      b.addEventListener('click', () => {
        kind = b.dataset.kind
        $$('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
        changed()
        redraw()
      })
    })
    for (const el of [q, cat, sort, noApps, noC, noCrypto, noPerms]) el.addEventListener('input', changed)
    for (const el of [cat, sort, noApps, noC, noCrypto, noPerms]) el.addEventListener('change', redraw)
    if (state.size) loadAll()
    apply()
    ratings.then((r) => {
      rated = r
      for (const p of all) if (p.el) showRating(p.el, p.id)
      if (sort.value === 'rating') { order = ''; apply() }
    })
  }

  // Search: packages first, then every public item of Blood's own packages. A dialog over the page,
  // with a combobox: Tab stays in it, Escape closes it, focus goes back to what opened it, and the
  // page behind is inert. A screen reader hears how many matched.
  const search = $('.search')
  const input = $('.search input')
  const results = $('.search-results')
  const note = $('.search-note')
  const status = $('.search [role="status"]')
  let index = null
  let sel = 0
  let opener = null
  let saying = 0
  const SHOWN = 40
  const open = async () => {
    opener = document.activeElement
    search.hidden = false
    for (const el of document.body.children) if (el !== search) el.inert = true
    input.value = ''
    show([], '')
    input.focus()
    if (index) return
    index = []
    for (const file of ['search', 'search-items']) {
      const es = await fetch(`${BASE}/assets/${file}.json`).then((r) => r.json()).catch(() => [])
      index = index.concat(es.map((e) => ({ ...e, lt: e.t.toLowerCase(), lx: e.x.toLowerCase(), item: file === 'search-items' })))
      if (!search.hidden && input.value) run()
    }
  }
  // `back` is false when a result was followed, so focus goes where the link leads.
  const close = (back = true) => {
    if (search.hidden) return
    search.hidden = true
    for (const el of document.body.children) el.inert = false
    if (back) opener?.focus?.()
  }
  const escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const mark = (text, words) => {
    let out = escHtml(text)
    for (const w of words) out = out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), (m) => `<mark>${m}</mark>`)
    return out
  }
  // Puts the first SHOWN of `scored` in the list, says how many there are once typing pauses, and
  // notes when there are more or none. `q` is "" before anything is typed.
  const show = (scored, q, words = []) => {
    sel = 0
    results.innerHTML = scored.slice(0, SHOWN).map(([, e], i) => {
      const at = e.lx.indexOf(words[0])
      const snip = at > 40 ? '…' + e.x.slice(at - 30, at + 110) : e.x.slice(0, 140)
      return `<li role="none"><a role="option" id="sr-${i}" tabindex="-1" aria-selected="${i === 0}" href="${e.u}"><span class="where">${escHtml(e.s)}</span><br>${mark(e.t, words)}<span class="snip">${mark(snip, words)}</span></a></li>`
    }).join('')
    note.hidden = !q || (scored.length > 0 && scored.length <= SHOWN)
    note.innerHTML = scored.length ? `${scored.length - SHOWN} more. Add a word to narrow it down.` : 'No results. Try a name such as <b>csv</b>, <b>http</b> or <b>sqlite</b>.'
    input.setAttribute('aria-expanded', String(scored.length > 0))
    if (scored.length) input.setAttribute('aria-activedescendant', 'sr-0'); else input.removeAttribute('aria-activedescendant')
    clearTimeout(saying)
    status.textContent = ''
    if (q) saying = setTimeout(() => { const n = scored.length; status.textContent = n ? `${n} result${n === 1 ? '' : 's'}${n > SHOWN ? `, the first ${SHOWN} shown` : ''}` : 'No results' }, 600)
  }
  const run = () => {
    const q = input.value.trim().toLowerCase()
    if (!q || !index) { show([], ''); return }
    const words = q.split(/\s+/).filter(Boolean)
    const scored = []
    for (const e of index) {
      let score = 0
      for (const w of words) {
        if (e.lt === w) score += 30
        else if (e.lt.startsWith(w)) score += 16
        else if (e.item && e.lt.endsWith('.' + w)) score += 14
        else if (e.lt.includes(w)) score += e.item ? 8 : 10
        else if (e.lx.includes(w)) score += e.item ? 1 : 4
        else { score = 0; break }
      }
      if (score) scored.push([score + (e.item ? 0 : 6), e])
    }
    scored.sort((a, b) => b[0] - a[0])
    show(scored, q, words)
  }
  const move = (d) => {
    const items = $$('[role="option"]', results)
    if (!items.length) return
    items[sel].setAttribute('aria-selected', 'false')
    sel = (sel + d + items.length) % items.length
    items[sel].setAttribute('aria-selected', 'true')
    input.setAttribute('aria-activedescendant', items[sel].id)
    items[sel].scrollIntoView({ block: 'nearest' })
  }
  $('.search-btn')?.addEventListener('click', open)
  input?.addEventListener('input', run)
  search?.addEventListener('click', (e) => { if (e.target === search) close() })
  // A result on this page only moves to its entry, under the box, so following any result closes it.
  // A click that opens a new tab leaves it open.
  results?.addEventListener('click', (e) => { if (e.target.closest('a[href]') && !(e.metaKey || e.ctrlKey || e.shiftKey)) close(false) })
  document.addEventListener('keydown', (e) => {
    if (!search) return
    if (search.hidden) {
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); open() }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) }
    else if (e.key === 'Enter') { const a = $('[aria-selected="true"]', results); if (a?.href) { e.preventDefault(); close(false); location.href = a.href } }
  })
})()
