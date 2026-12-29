// The home page's "Really fast" section, modeled on blood-lang.org's #bench band:
// one tab per suite, the headline result stamped on the left, and Blood's time
// drawn inside the rival's (the rival is the full 100% track).
(() => {
  const root = document.getElementById('bench')
  const data = JSON.parse(document.getElementById('bench-data').textContent)
  const tabs = root.querySelector('.fast-tabs')
  const chart = root.querySelector('.fast-chart')
  const stamp = document.getElementById('fast-x')
  const text = document.getElementById('fast-text')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const num = (v) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2))
  const val = (v, size) => (size ? `${num(v / 1000)} KB` : `${num(v)} ms`)

  const heads = data.headlines.filter((h) => data.tabs[h.id])
  let current = 0
  let seen = false

  tabs.innerHTML = heads.map((h, i) =>
    `<button role="tab" type="button" aria-selected="${i === 0}" data-i="${i}">${esc(h.tab)}</button>`).join('')

  function show(i, animate) {
    current = i
    const h = heads[i]
    const size = h.id === 'size'
    const rows = data.tabs[h.id].rows.filter((r) => !r.tie)
    const top = data.tabs[h.id].rows[h.headline]
    tabs.querySelectorAll('button').forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1 })
    stamp.textContent = `${(top.rival / top.blood).toFixed(2)}×`
    text.textContent = h.text.replace(/^faster /, size ? 'smaller ' : 'faster ')
    chart.innerHTML = `
      <div class="fr fr-head"><span>${esc(h.rows)}</span><span class="fr-key"><b>Blood</b><span>${esc(h.rival)}</span></span><span class="fr-gain"></span><span class="fr-v">Blood</span><span class="fr-v">${esc(h.rival)}</span></div>
      ${rows.map((r) => {
        const pct = (100 * r.blood) / r.rival
        return `<div class="fr"><span class="fr-l">${esc(r.label)}</span>
          <span class="fr-track"><i style="--w:${pct.toFixed(2)}%"></i></span>
          <span class="fr-gain">${(r.rival / r.blood).toFixed(2)}× ${size ? 'smaller' : 'faster'}</span>
          <span class="fr-v fr-blood">${val(r.blood, size)}</span><span class="fr-v">${val(r.rival, size)}</span></div>`
      }).join('')}
      ${data.tabs[h.id].rows.some((r) => r.tie) ? `<p class="fr-note">${data.tabs[h.id].rows.filter((r) => r.tie).length} more were inconclusive. <a href="benchmarks.html#race">see them all</a></p>` : ''}`
    if (animate && !reduce) {
      chart.classList.remove('go')
      void chart.offsetWidth
    }
    if (seen || reduce) chart.classList.add('go')
  }

  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b) show(Number(b.dataset.i), true)
  })
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const n = (current + (e.key === 'ArrowRight' ? 1 : heads.length - 1)) % heads.length
    show(n, true)
    tabs.children[n].focus()
  })

  show(0, false)
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return
    seen = true
    chart.classList.add('go')
    io.disconnect()
  }, { threshold: 0.3 }).observe(root)
})()
