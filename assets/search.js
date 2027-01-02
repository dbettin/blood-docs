// The search dialog of the docs, the tour and the Lab: the docs' pages and Vials' packages, from
// the top bar's search button, / or ⌘K.
(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  // Search: a dialog over the page, with a combobox. Tab stays in it, Escape closes it, focus goes
  // back to what opened it, and the page behind is inert. A screen reader hears how many matched.
  const search = $('.search')
  // The docs' root, from the logo's link: the page's own folder, except on 404.html, which any
  // address can show.
  const docs = new URL('.', new URL($('a.brand')?.getAttribute('href') || '', location.href))
  const input = $('.search input')
  const list = $('.search-results')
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
    const es = await fetch(new URL('assets/search.json', docs)).then((r) => r.json()).catch(() => [])
    index = es.map((e) => ({ ...e, lt: e.t.toLowerCase(), lx: e.x.toLowerCase(), ls: e.u.includes('#') ? '' : e.s.toLowerCase(), item: e.u.startsWith('std-') && e.u.includes('#') }))
    run() // for anything typed while the index loaded
    // Packages from Vials come second: Blood's own rank like a heading, and the community's below the docs.
    const vials = 'https://vials.blooddocs.dev/'
    const ps = await fetch(`${vials}assets/search.json`).then((r) => r.json()).catch(() => [])
    index = index.concat(ps.map((e) => ({ ...e, u: new URL(e.u, vials).href, s: `Package · ${e.s}`, lt: e.t.toLowerCase(), lx: e.x.toLowerCase(), ls: '', less: e.s.startsWith('Community') ? 24 : 1 })))
    run()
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
    list.innerHTML = scored.slice(0, SHOWN).map(([, e], i) => {
      const at = e.lx.indexOf(words[0])
      const snip = at > 40 ? '…' + e.x.slice(at - 30, at + 110) : e.x.slice(0, 140)
      return `<li role="none"><a role="option" id="sr-${i}" tabindex="-1" aria-selected="${i === 0}" href="${new URL(e.u, docs).href}"><span class="where">${escHtml(e.s)}</span><br>${mark(e.t, words)}<span class="snip">${mark(snip, words)}</span></a></li>`
    }).join('')
    note.hidden = !q || (scored.length > 0 && scored.length <= SHOWN)
    note.innerHTML = scored.length ? `${scored.length - SHOWN} more. Add a word to narrow it down.` : 'No results. Try a keyword such as <b>needs</b>, <b>linear</b> or <b>fork</b>.'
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
      if (score) scored.push([score + (e.u.includes('#') ? 0 : 2) - (e.less || 0), e])
    }
    scored.sort((a, b) => b[0] - a[0])
    show(scored, q, words)
  }
  const move = (d) => {
    const items = $$('[role="option"]', list)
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
  // A result on this page only moves to its heading, under the box, so following any result closes it.
  // A click that opens a new tab leaves it open.
  list?.addEventListener('click', (e) => { if (e.target.closest('a[href]') && !(e.metaKey || e.ctrlKey || e.shiftKey)) close(false) })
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
    else if (e.key === 'Enter') { const a = $('[aria-selected="true"]', list); if (a?.href) { e.preventDefault(); close(false); location.href = a.href } }
  })
})()
