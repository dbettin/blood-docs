// The changelog: shows the release picked in the row of versions, or named after `#`.
(() => {
  const tabs = [...document.querySelectorAll('.rel-pick a')], panels = [...document.querySelectorAll('.rel-panel')]
  const first = tabs[1] // the newest release; tabs[0] is what's coming next
  function show() {
    const id = location.hash.slice(1)
    // A heading inside a panel, such as #v0-0-22-highlights, opens that panel.
    const panel = document.getElementById(id)?.closest('.rel-panel') || document.querySelector(first.hash)
    for (const p of panels) p.hidden = p !== panel
    for (const t of tabs) t.setAttribute('aria-selected', String(t.hash === `#${panel.id}`))
    // A link to an older release picks a tab past the row's edge: scroll the row to bring it in.
    const tab = tabs.find((t) => t.hash === `#${panel.id}`), row = tab.parentElement
    const r = row.getBoundingClientRect(), b = tab.getBoundingClientRect()
    if (b.left < r.left || b.right > r.right) row.scrollLeft += b.left - r.left - (r.width - b.width) / 2
    if (id && id !== panel.id) document.getElementById(id).scrollIntoView()
  }
  for (const [i, t] of tabs.entries()) {
    // replaceState keeps the page where it is; following the link would scroll to the panel.
    t.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); history.replaceState(null, '', t.hash); show() })
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click() }
    })
  }
  addEventListener('hashchange', show)
  show()
})()
