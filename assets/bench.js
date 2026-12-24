// Benchmarks page: headline odometer, bar races, a real-time recheck race, the full
// diverging chart and the WebAssembly size grid. Data is inlined by the build as #bench-data.
(() => {
  const D = JSON.parse(document.getElementById('bench-data').textContent)
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const ms = (v) => (v < 10 ? `${v.toFixed(2)} ms` : v < 1000 ? `${v.toFixed(1)} ms` : `${(v / 1000).toFixed(2)} s`)
  const kb = (v) => `${Math.round(v / 1000)} kB`
  const times = (x) => (x >= 10 ? x.toFixed(0) : x.toFixed(2))
  const onView = (el, fn, threshold = 0.3) => {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fn(); o.disconnect() } }, { threshold }).observe(el)
  }

  // 1. Headline odometer
  const odo = $('.odo')
  const odoText = $('.odo-text')
  const chips = $('.odo-chips')
  const heads = D.headlines.map((h) => {
    const row = D.tabs[h.id].rows[h.headline]
    return { ...h, x: row.rival / row.blood, size: h.id === 'size' }
  })
  const DIGITS = '0123456789'
  function setOdo(str) {
    const chars = [...str]
    while (odo.children.length < chars.length) {
      const col = document.createElement('span')
      col.className = 'odo-col'
      col.innerHTML = `<span class="odo-reel">${[...DIGITS, '.', '×'].map((c) => `<span>${c}</span>`).join('')}</span>`
      odo.appendChild(col)
    }
    while (odo.children.length > chars.length) odo.lastChild.remove()
    chars.forEach((c, i) => {
      const reel = odo.children[i].firstChild
      const idx = c === '.' ? 10 : c === '×' ? 11 : DIGITS.indexOf(c)
      odo.children[i].classList.toggle('narrow', c === '.')
      reel.style.transitionDelay = `${i * 60}ms`
      reel.style.transform = `translateY(${-idx}em)`
    })
  }
  let current = 0
  let timer
  function showHead(i, user) {
    current = i
    const h = heads[i]
    setOdo(times(h.x) + '×')
    odoText.innerHTML = `${h.size ? 'smaller' : 'faster'} ${esc(h.text.replace(/^(faster|smaller) /, ''))}`
    $$('button', chips).forEach((b, j) => b.setAttribute('aria-selected', String(j === i)))
    if (user) { clearInterval(timer); timer = null }
  }
  chips.innerHTML = heads.map((h, i) => `<button role="tab" class="chip" data-i="${i}">${esc(h.tab)}</button>`).join('')
  chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { showHead(+b.dataset.i, true); pickTab(heads[+b.dataset.i].id) } })
  setOdo('0.00×')
  setTimeout(() => showHead(0), 150)
  if (!reduce) timer = setInterval(() => showHead((current + 1) % heads.length), 4200)

  // 2. Races
  const tabsEl = $('.race-tabs')
  const list = $('.race-list')
  let raceTab = 'grep'
  let raf
  tabsEl.innerHTML = heads.map((h) => `<button role="tab" data-id="${h.id}">${esc(h.tab)}</button>`).join('')
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickTab(b.dataset.id) })
  function pickTab(id) {
    raceTab = id
    $$('button', tabsEl).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === id)))
    const h = heads.find((x) => x.id === id)
    const isSize = id === 'size'
    $('.race-rows').textContent = h.rows
    $('.race-rival').textContent = h.rival === 'other' ? 'other tool' : h.rival
    $('.race-src').innerHTML = isSize
      ? `Blood ${D.tabs.size.version}, gzip sizes. <a href="${D.sources.wasm}" target="_blank" rel="noopener">source<span class="ext">↗</span></a>`
      : `Blood ${D.tabs.version}. <a href="${D.sources.receipts}" target="_blank" rel="noopener">receipts<span class="ext">↗</span></a>`
    const fmt = isSize ? kb : ms
    const rows = D.tabs[id].rows
    list.innerHTML = rows.map((r) => {
      const label = r.label
      const x = r.rival / r.blood
      return `<div class="rr${r.tie ? ' tie' : ''}" data-b="${r.blood}" data-r="${r.rival}">
        <div class="rr-label">${esc(label)}</div>
        <div class="rr-lanes">
          <div class="lane-b"><div class="bar b"></div><span class="t">${fmt(r.blood)}</span></div>
          <div class="lane-r"><div class="bar r"></div><span class="t">${fmt(r.rival)}</span></div>
        </div>
        <div class="rr-x">${r.tie ? '<span class="tie-tag">inconclusive</span>' : `<b data-x="${x}">1.00</b>× ${isSize ? 'smaller' : 'faster'}`}</div>
      </div>`
    }).join('')
    runRace()
  }
  function runRace() {
    cancelAnimationFrame(raf)
    const rows = $$('.rr', list)
    const max = Math.max(...rows.map((r) => +r.dataset.r), ...rows.map((r) => +r.dataset.b))
    const dur = reduce ? 1 : 2000
    rows.forEach((r) => { r.classList.remove('done-b', 'done-r'); $$('.bar', r).forEach((b) => (b.style.width = '0%')) })
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const v = t * max
      rows.forEach((r) => {
        const b = +r.dataset.b
        const rv = +r.dataset.r
        $('.bar.b', r).style.width = `${(Math.min(v, b) / max) * 82}%`
        $('.bar.r', r).style.width = `${(Math.min(v, rv) / max) * 82}%`
        if (v >= b && !r.classList.contains('done-b')) {
          r.classList.add('done-b')
          const x = $('[data-x]', r)
          if (x) countUp(x, +x.dataset.x, 700)
        }
        if (v >= rv) r.classList.add('done-r')
      })
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  function countUp(el, to, dur) {
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const e = 1 - Math.pow(1 - t, 3)
      el.textContent = times(1 + (to - 1) * e)
      if (t < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  $('[data-replay-race]').addEventListener('click', runRace)
  $$('button', tabsEl).forEach((b) => b.setAttribute('aria-selected', 'false'))
  onView($('#race'), () => pickTab(raceTab))

  // 3. Real-time recheck race
  const rc = $('.rc')
  const edit = $('.rc-edit')
  const tracks = $$('.rc-track', rc)
  const verdict = $('.rc-verdict')
  let rcRaf
  function recheck() {
    cancelAnimationFrame(rcRaf)
    edit.textContent = '3'
    edit.classList.remove('typed')
    tracks.forEach((t) => { t.classList.remove('done'); $('.rc-fill', t).style.width = '0'; $('.rc-time', t).textContent = '0 ms' })
    verdict.innerHTML = '&nbsp;'
    setTimeout(() => {
      edit.textContent = '7'
      edit.classList.add('typed')
      const start = performance.now()
      const longest = Math.max(...tracks.map((t) => +t.dataset.ms))
      const tick = (now) => {
        const el = now - start
        tracks.forEach((t) => {
          const need = +t.dataset.ms
          const v = Math.min(el, need)
          $('.rc-fill', t).style.width = `${(v / need) * 100}%`
          $('.rc-time', t).textContent = v >= need ? `${ms(need)} ✓` : ms(v)
          if (v >= need) t.classList.add('done')
        })
        if (el >= 80.53 && verdict.textContent.trim() === '') verdict.innerHTML = 'Blood is done. <span class="muted">Cargo is still checking…</span>'
        if (el < longest) rcRaf = requestAnimationFrame(tick)
        else verdict.innerHTML = `<b>${times(7568 / 80.53)}×</b> faster to recheck after an edit`
      }
      rcRaf = requestAnimationFrame(tick)
    }, reduce ? 0 : 700)
  }
  $('[data-replay-recheck]').addEventListener('click', recheck)
  onView(rc, recheck, 0.5)
  $('.rc-table').innerHTML = `<table><thead><tr><th>Workflow</th><th style="text-align:right">Blood</th><th style="text-align:right">Cargo</th><th style="text-align:right">Blood vs Cargo</th></tr></thead><tbody>${
    D.compile.map((c) => {
      const x = c.rival / c.blood
      return `<tr class="${x < 1 ? 'slower' : ''}"><td>${esc(c.label)}${c.note ? ` <span class="muted">(${esc(c.note)})</span>` : ''}</td><td style="text-align:right">${ms(c.blood)}</td><td style="text-align:right">${ms(c.rival)}</td><td style="text-align:right"><b>${x >= 1 ? `${times(x)}× faster` : `${times(1 / x)}× slower`}</b></td></tr>`
    }).join('')}</tbody></table>`

  // 4. Diverging chart of every measured row
  const dv = $('.dv')
  const tip = $('.dv-tip')
  const LMAX = Math.log10(320)
  const LMIN = Math.log10(1 / 14)
  const zero = (0 - LMIN) / (LMAX - LMIN)
  const kind = (v) => (/qualified/.test(v) ? 'q' : /inconclusive/.test(v) ? 'i' : /provisional/.test(v) ? 'p' : 'd')
  dv.style.setProperty('--zero', `${zero * 100}%`)
  dv.innerHTML = D.rows.map((r, i) => {
    const l = Math.log10(r.rel)
    const w = Math.abs(l) / (LMAX - LMIN) * 100
    const left = r.rel >= 1
    return `<div class="dv-row ${left ? 'win' : 'loss'} k-${kind(r.verdict)}" role="listitem" data-i="${i}" style="--d:${i * 25}ms;--w:${w}%">
      <span class="dv-label">${esc(r.suite)}</span>
      <span class="dv-track"><span class="dv-bar"></span><span class="dv-val">${r.rel >= 1 ? times(r.rel) + '×' : times(1 / r.rel) + '× slower'}</span></span>
    </div>`
  }).join('') + `<div class="dv-axis"><span style="left:${zero * 100}%">same speed</span><span style="left:${((Math.log10(10) - LMIN) / (LMAX - LMIN)) * 100}%">10×</span><span style="left:${((Math.log10(100) - LMIN) / (LMAX - LMIN)) * 100}%">100×</span><span class="dv-far" style="left:${((Math.log10(0.1) - LMIN) / (LMAX - LMIN)) * 100}%">10× slower</span></div>`
  onView(dv, () => dv.classList.add('in'), 0.1)
  $$('.dv-filters .chip').forEach((c) => c.addEventListener('click', () => {
    $$('.dv-filters .chip').forEach((x) => x.setAttribute('aria-pressed', String(x === c)))
    const f = c.dataset.f
    $$('.dv-row', dv).forEach((row) => {
      const r = D.rows[+row.dataset.i]
      row.hidden = f === 'qualified' ? !/qualified/.test(r.verdict) : f === 'loss' ? r.rel >= 1 : false
    })
  }))
  dv.addEventListener('pointermove', (e) => {
    const row = e.target.closest('.dv-row')
    if (!row) { tip.hidden = true; return }
    const r = D.rows[+row.dataset.i]
    tip.innerHTML = `<b>${esc(r.suite)}</b><br>${esc(r.workload)}<br>Blood <b>${esc(r.blood)}</b> · ${esc(r.rival)}<br><span class="muted">${esc(r.verdict)} · ${esc(r.tier)}</span>${r.notes ? `<br><span class="muted">${esc(r.notes)}</span>` : ''}`
    tip.hidden = false
    const box = dv.getBoundingClientRect()
    tip.style.left = `${Math.min(e.clientX - box.left + 14, box.width - 330)}px`
    tip.style.top = `${e.clientY - box.top + 18}px`
  })
  dv.addEventListener('pointerleave', () => (tip.hidden = true))

  // 5. WebAssembly size squares
  const sz = $('.sz')
  sz.innerHTML = D.tabs.size.rows.map((r) => {
    const b = Math.round(r.blood / 1000)
    const ru = Math.round(r.rival / 1000)
    const sq = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="--d:${i * 9}ms"></i>`).join('')
    return `<div class="sz-row"><div class="sz-label">${esc(r.label)}</div>
      <div class="sz-pair"><div class="sz-line"><span class="sz-name">Blood</span><div class="sz-grid">${sq(b, 'b')}</div><span class="sz-v">${b} kB</span></div>
      <div class="sz-line"><span class="sz-name">Rust</span><div class="sz-grid">${sq(ru, 'r')}</div><span class="sz-v">${ru} kB</span></div></div>
      <div class="sz-x"><b>${times(r.rival / r.blood)}×</b> smaller</div></div>`
  }).join('')
  onView(sz, () => sz.classList.add('in'), 0.2)
})()
