// The Lab: an editor that fills the window beside its output, a list of examples and the
// programs you saved, and links that carry a program to someone else.
(() => {
  const EXAMPLES = {
    'Hello': ['Print three greetings', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let names: Vec<str> = ["ada", "bo", "cam"]
    for n in names {
        std.sys.Stdio.write_out("hello, $n\\n")?
    }
}`],
    'Pattern matching': ['Areas with an enum and match', `@derive(Copy) pub enum Shape { Circle(f64), Rect(f64, f64) }

fn area(s: Shape) -> f64 {
    match s {
        .Circle(r) => 3.14159 * r * r
        .Rect(w, h) => w * h
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let shapes: Vec<Shape> = [.Circle(1.0), .Rect(2.0, 3.0)]
    for s in shapes {
        std.sys.Stdio.write_out("area: \${area(s)}\\n")?
    }
}`],
    'Typed failures': ['An error the caller must handle', `pub struct TooBig { n: u64 }

fn halve(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } }
    n / 2
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let xs: Vec<u64> = [10, 500, 42]
    for x in xs {
        let line = try { "\${halve(x)?}" } catch { TooBig { n } => "\${n} is too big" }
        std.sys.Stdio.write_out("$line\\n")?
    }
}`],
    'Overflow traps': ['Stops instead of wrapping', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let x: u8 = 250
    for i in 0..10u8 {
        std.sys.Stdio.write_out("\${x} + \${i}\\n")?
        let _ = x + i // traps with integer_overflow at 250 + 6
    }
}`],
    'Comprehensions': ['Filter and square a list', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let xs: Vec<u64> = [1, 2, 3, 4, 5, 6, 7, 8]
    let evens = [x * x for x in xs if x % 2 == 0]
    let total = evens.fold(0u64) { acc, x => acc + x }
    std.sys.Stdio.write_out("squares of evens add up to $total\\n")?
}`],
    'Reading a file': ['Refused by the compiler', `pub fn main() needs { std.sys.Stdio, std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Stdio.write_out(std.sys.Fs.read_text("/etc/passwd")?)?
}`],
  }
  const PARTS = [['Basics', ['Hello', 'Pattern matching', 'Comprehensions']], ['Errors', ['Typed failures', 'Overflow traps', 'Reading a file']]]
  const names = PARTS.flatMap((p) => p[1])
  const S = window.BloodStage, { esc, highlight } = window.BloodRunner
  const $ = (id) => document.getElementById(id)
  const reset = $('play-reset'), name = $('play-name'), src = $('play-src'), saveBtn = $('play-save'), shareBtn = $('play-share')

  // `#tour=errors` was the tour inside the Lab.
  if (location.hash.startsWith('#tour=')) { location.replace(`tour/#${location.hash.slice(6)}`); return }

  S.theme($('play-theme'))
  // Every Hemo-chan in the Lab wears the lab coat, including the one in the top bar.
  document.addEventListener('hemo', (e) => e.detail.wear(S.coat))

  // Everything stays in this browser. `play` is the program that's open, unsaved edits by key and
  // the last programs a docs page and a shared link sent. `play-saved` is the saved programs, newest
  // first, read again before each change in case another tab changed them. A program from a link,
  // and one saved from it, can add packages, such as `bloody_mcp`.
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) ?? sessionStorage.getItem(k) ?? 'null') } catch { return null } }
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }
  const DOCS = 'From the docs', LINK = 'From a link', NEW = 'New program'
  const BLANK = `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("hello\\n")?
}`
  let state = { cur: names[0], drafts: {}, docs: '', link: '', linkName: '', linkDeps: '', ...read('play') }
  let saved = read('play-saved') ?? []
  const savedOf = (k) => (k.startsWith('s:') ? saved.find((p) => p.id === k.slice(2)) : undefined)
  const title = (k) => (k.startsWith('s:') ? savedOf(k)?.name ?? 'Untitled' : k === LINK ? state.linkName || LINK : k)
  const original = (k = state.cur) => (k === DOCS ? state.docs : k === NEW ? BLANK : k === LINK ? state.link : k.startsWith('s:') ? savedOf(k)?.code ?? '' : EXAMPLES[k]?.[1] ?? '')
  const depsOf = (k = state.cur) => (k === LINK ? state.linkDeps : savedOf(k)?.deps) ?? ''
  const exists = (k) => k === DOCS || k === NEW || k === LINK || !!savedOf(k) || !!EXAMPLES[k]
  const keep = () => {
    if (ed.get() === original()) delete state.drafts[state.cur]; else state.drafts[state.cur] = ed.get()
    write('play', state)
  }

  const { ed, go, stop, clear } = S.program({
    src, hl: $('play-hl'), button: $('play-run'), out: $('play-out'), status: $('play-status'),
    mood: S.mascot($('play-hemo')).mood, onStart: () => keep(), deps: () => depsOf(),
  })
  function paint() {
    const p = savedOf(state.cur), same = ed.get() === original()
    name.textContent = title(state.cur)
    reset.disabled = same
    saveBtn.disabled = !!p && same
    saveBtn.lastChild.textContent = p && same ? 'Saved' : 'Save'
    $('play-file').textContent = file()
    const deps = $('play-deps')
    deps.hidden = !depsOf()
    deps.textContent = ` · adds ${depsOf().split(',').join(', ')}`
  }
  function load(k) {
    stop()
    state.cur = k
    ed.set(state.drafts[k] ?? original())
    paint()
    clear('Press Run to compile this program to WebAssembly and run it here.')
    write('play', state)
  }
  let typing = 0
  src.addEventListener('input', () => { paint(); clearTimeout(typing); typing = setTimeout(keep, 400) })
  addEventListener('pagehide', keep)
  reset.addEventListener('click', () => { delete state.drafts[state.cur]; load(state.cur); src.focus() })

  // A short note at the bottom of the window, with an optional button.
  const toastEl = $('play-toast')
  let toastTimer = 0
  function toast(text, act, onAct) {
    toastEl.innerHTML = `<span>${esc(text)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`
    toastEl.querySelector('button')?.addEventListener('click', () => { toastEl.hidden = true; onAct() })
    toastEl.hidden = false
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true }, act ? 6000 : 2600)
  }

  // Saved programs
  const store = () => write('play-saved', saved) || (toast("This browser didn't keep it: its storage is full or turned off."), false)
  const refresh = () => { saved = read('play-saved') ?? [] }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const saving = $('play-saving'), saveName = $('play-save-name')
  const saveDlg = S.dialog(saveBtn, saving, () => {
    saveName.value = state.cur === DOCS || state.cur === NEW ? 'Untitled' : title(state.cur)
    const code = ed.get().replace(/\n+$/, ''), shown = code.split('\n').slice(0, 6).join('\n')
    $('play-save-code').innerHTML = highlight(shown)
    $('play-save-lines').textContent = `${lines(code)}${shown.length < code.length ? ', the first 6 shown' : ''}`
    setTimeout(() => saveName.select())
    return saveName
  })
  function save() {
    refresh()
    const p = savedOf(state.cur)
    if (!p) { saveDlg.open(); return }
    p.code = ed.get(); p.at = Date.now()
    saved = [p, ...saved.filter((q) => q !== p)]
    if (store()) { delete state.drafts[state.cur]; keep(); paint(); toast(`Saved “${p.name}”`) }
  }
  $('play-save-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const n = saveName.value.trim()
    if (!n) return
    refresh()
    const p = { id: newId(), name: n, code: ed.get(), at: Date.now(), deps: depsOf() }
    saved.unshift(p)
    if (!store()) { saved.shift(); return }
    delete state.drafts[state.cur]
    state.cur = `s:${p.id}`
    keep(); paint(); saveDlg.close(false); src.focus()
    toast(`Saved “${n}”`)
  })
  $('play-save-cancel').addEventListener('click', () => saveDlg.close())
  saveBtn.addEventListener('click', save)
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 's' && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) { e.preventDefault(); if (saving.hidden && menuEl.hidden && sharing.hidden) save() }
  })
  addEventListener('storage', (e) => { if (e.key === 'play-saved') { refresh(); paint(); if (!menuEl.hidden) list() } })

  // The list of programs: what you saved, then the examples.
  const menuEl = $('play-menu'), savedEl = $('play-saved')
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000)
    if (m < 1) return 'just now'
    if (m < 60) return `${m} min ago`
    if (m < 60 * 24) return `${Math.round(m / 60)} h ago`
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: m > 60 * 24 * 300 ? 'numeric' : undefined })
  }
  const lines = (code) => { const n = code.split('\n').length; return `${n} line${n === 1 ? '' : 's'}` }
  const ICON = {
    rename: '<path d="M10.5 2.5l3 3L6 13H3v-3z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    delete: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.6a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  }
  const act = (a, label, n) => `<button type="button" class="pl-act" data-act="${a}" aria-label="${label} ${esc(n)}" title="${label}"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">${ICON[a]}</svg></button>`
  function list() {
    savedEl.innerHTML = saved.length
      ? saved.map((p) => `<li class="pl-row" data-k="s:${p.id}"><button type="button" class="pl-open" data-open="s:${p.id}"><span class="tm-title"><span class="pl-name">${esc(p.name)}</span><small>${ago(p.at)} · ${lines(p.code)}</small></span></button><span class="pl-acts">${act('rename', 'Rename', p.name)}${act('copy', 'Duplicate', p.name)}${act('delete', 'Delete', p.name)}</span></li>`).join('')
      : '<li class="pl-empty">Nothing saved yet. Press Save, or ⌘S, and the program stays in this browser until you delete it.</li>'
    menuEl.querySelectorAll('[data-open]').forEach((b) => { if (b.dataset.open === state.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
  }
  $('play-examples').innerHTML = PARTS.map(([part, ns]) => `<section><h3>${part}</h3><ol>${ns.map((n) => `<li><button type="button" data-open="${esc(n)}"><span class="tm-title">${esc(n)}<small>${esc(EXAMPLES[n][0])}</small></span></button></li>`).join('')}</ol></section>`).join('')
  const pick = $('play-pick')
  const menu = S.dialog(pick, menuEl, () => { refresh(); list(); return menuEl.querySelector('[data-open][aria-current]') ?? menuEl.querySelector('[data-open]') })
  pick.addEventListener('click', () => (menuEl.hidden ? menu.open() : menu.close()))
  function open(k) { keep(); load(k); menu.close(false); src.focus() }
  function rename(row) {
    const p = savedOf(row.dataset.k)
    if (!p) return
    const input = document.createElement('input')
    input.className = 'pl-input'; input.value = p.name; input.maxLength = 80; input.setAttribute('aria-label', 'New name')
    row.classList.add('editing')
    row.querySelector('.pl-open').replaceWith(input)
    input.focus(); input.select()
    let done = false
    const finish = (ok) => {
      if (done) return
      done = true
      const n = input.value.trim()
      refresh()
      const q = savedOf(row.dataset.k)
      if (ok && n && q && n !== q.name) { q.name = n; store(); paint() }
      list()
      menuEl.querySelector(`[data-k="${row.dataset.k}"] .pl-open`)?.focus()
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true) }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false) }
    })
    input.addEventListener('blur', () => finish(true))
  }
  // A new program replaces the last one you started and didn't save, with a way back.
  $('play-new').addEventListener('click', () => {
    keep()
    const draft = state.drafts[NEW]
    delete state.drafts[NEW]
    load(NEW); menu.close(false); src.focus()
    const s = src.value.lastIndexOf('hello')
    src.setSelectionRange(s, s + 5)
    if (draft !== undefined) toast('Started a new program', 'Undo', () => { state.drafts[NEW] = draft; if (state.cur === NEW) load(NEW); else write('play', state) })
  })
  menuEl.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]')
    if (o) { open(o.dataset.open); return }
    const b = e.target.closest('[data-act]')
    if (!b) return
    const row = b.closest('.pl-row'), k = row.dataset.k
    if (b.dataset.act === 'rename') { rename(row); return }
    refresh()
    const p = savedOf(k)
    if (!p) { list(); return }
    if (b.dataset.act === 'copy') {
      const q = { id: newId(), name: `${p.name} copy`, code: state.cur === k ? ed.get() : state.drafts[k] ?? p.code, at: Date.now(), deps: p.deps }
      saved.unshift(q)
      if (store()) { list(); menuEl.querySelector(`[data-k="s:${q.id}"] .pl-open`)?.focus() }
      return
    }
    const wasOpen = state.cur === k
    if (wasOpen) keep()
    const at = saved.indexOf(p), draft = state.drafts[k]
    saved.splice(at, 1)
    if (!store()) return
    delete state.drafts[k]
    if (wasOpen) load(names[0])
    list()
    ;(savedEl.querySelectorAll('.pl-open')[Math.min(at, saved.length - 1)] ?? menuEl.querySelector('[data-open]'))?.focus()
    toast(`Deleted “${p.name}”`, 'Undo', () => {
      refresh()
      saved.splice(Math.min(at, saved.length), 0, p)
      if (!store()) return
      if (draft !== undefined) state.drafts[k] = draft
      if (wasOpen) { keep(); load(k) }
      if (!menuEl.hidden) list()
    })
  })
  menuEl.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
    const items = [...menuEl.querySelectorAll('[data-open]')], at = items.indexOf(document.activeElement)
    if (at < 0) return
    e.preventDefault()
    items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus()
  })

  // Sharing. A link carries the program as deflate-raw in base64url after `#z=`, its name after
  // `&n=` and the packages it adds after `&deps=`. `&run` runs it as it opens, which is what a
  // badge links to. Browsers without CompressionStream make the older `#code=` link that docs
  // pages use, which always runs.
  const b64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  const squeeze = (s, how) => new Response(new Blob([s]).stream().pipeThrough(how))
  const pack = async (code) => b64(new Uint8Array(await squeeze(code, new CompressionStream('deflate-raw')).arrayBuffer()))
  const unpack = (z) => squeeze(Uint8Array.from(atob(z.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw')).text()
  const shareName = () => (state.cur === DOCS || state.cur === NEW || state.cur === LINK && !state.linkName ? '' : title(state.cur))
  async function link() {
    const base = location.origin + location.pathname, code = ed.get(), n = shareName()
    if (!window.CompressionStream) return `${base}#code=${encodeURIComponent(code)}`
    return `${base}#z=${await pack(code)}${n ? `&n=${encodeURIComponent(n)}` : ''}${depsOf() ? `&deps=${depsOf()}` : ''}`
  }
  const BADGE = 'https://blooddocs.dev/assets/lab-badge.svg'
  const badge = (url) => `[![Lab results](${BADGE})](${url.includes('#z=') ? `${url}&run` : url})`
  const file = () => `${(shareName() || 'main').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'main'}.blood`
  async function copy(text) {
    try {
      // Safari only copies while the click is still being handled, so it gets the text as a promise.
      if (window.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': Promise.resolve(text).then((t) => new Blob([t], { type: 'text/plain' })) })])
      else await navigator.clipboard.writeText(await text)
      return true
    } catch {
      try { await navigator.clipboard.writeText(await text); return true } catch { return false }
    }
  }
  const sharing = $('play-sharing'), linkEl = $('play-link'), copied = $('play-copied')
  const shareDlg = S.dialog(shareBtn, sharing, () => linkEl)
  const said = (text, bad = false) => { copied.textContent = text; copied.classList.toggle('bad', bad) }
  shareBtn.addEventListener('click', async () => {
    const url = link()
    said('')
    linkEl.value = ''
    shareDlg.open()
    const ok = await copy(url)
    linkEl.value = await url
    linkEl.focus(); linkEl.select()
    said(ok ? 'Link copied to your clipboard' : '')
  })
  linkEl.addEventListener('focus', () => linkEl.select())
  $('play-copy-link').addEventListener('click', async () => {
    linkEl.select()
    const ok = (await copy(linkEl.value)) || document.execCommand('copy')
    said(ok ? 'Link copied to your clipboard' : 'Select the link and copy it', !ok)
  })
  $('play-copy-md').addEventListener('click', async () => {
    const n = shareName()
    const md = `\`\`\`blood\n${ed.get().replace(/\n+$/, '')}\n\`\`\`\n\n[${n ? `Run “${n}”` : 'Run it'} in the Blood Lab](${linkEl.value})\n`
    const ok = await copy(md)
    said(ok ? 'Markdown copied to your clipboard' : "This browser wouldn't copy it", !ok)
  })
  $('play-copy-badge').addEventListener('click', async () => {
    const ok = await copy(badge(linkEl.value))
    said(ok ? 'Badge copied to your clipboard. Paste it into a README.' : "This browser wouldn't copy it", !ok)
  })
  $('play-download').addEventListener('click', () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([ed.get()], { type: 'text/plain' }))
    a.download = file()
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    said(`Downloaded ${file()}`)
  })
  const native = $('play-native')
  native.hidden = !navigator.share || !matchMedia('(hover: none)').matches
  native.addEventListener('click', () => navigator.share({ title: shareName() || 'Blood program', url: linkEl.value }).catch(() => {}))

  // A Run button on a docs page links here with the program after `#code=`, and runs it. A shared
  // link has it after `#z=` and waits for Run, unless it ends with `&run`.
  async function arrive() {
    const h = location.hash.slice(1)
    let raw = ''
    try { raw = decodeURIComponent(h) } catch {}
    if (raw.startsWith('code=')) {
      state.docs = raw.slice(5)
      delete state.drafts[DOCS]
      history.replaceState(null, '', location.pathname)
      load(DOCS)
      go()
      return
    }
    const q = new URLSearchParams(h)
    if (q.has('z')) {
      history.replaceState(null, '', location.pathname)
      try {
        state.link = await unpack(q.get('z'))
        state.linkName = q.get('n') ?? ''
        state.linkDeps = q.get('deps') ?? ''
        delete state.drafts[LINK]
        load(LINK)
        if (q.has('run')) go()
        return
      } catch { toast("This link's program couldn't be read. Part of the link may be missing.") }
    }
    load(exists(state.cur) ? state.cur : names[0])
  }
  arrive()
  addEventListener('hashchange', () => { if (location.hash.length > 1) { keep(); arrive() } })
})()
