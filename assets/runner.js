// Shared by the playground and the tour: the highlighted editor, POST /api/build,
// and a worker that runs the wasm32-wasip1 module with WASI's fd_write and proc_exit and a 5 s limit.
window.BloodRunner = (() => {
  const KW = /\b(namespace|pub|priv|fn|struct|enum|type|where|service|layer|provide|needs|fails|fail|try|catch|match|if|else|is|let|for|in|while|loop|continue|break|return|test|assert|mut|move|view|linear|impl|trait|const|defer|true|false)\b/
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  // `code` and [text](slug) in lesson text; `base` is where the docs pages are.
  const inline = (s, base = '') => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\(([a-z0-9-]+)\)/g, `<a href="${base}$2.html">$1</a>`)
  function highlight(text) {
    return text.split(/("(?:[^"\\]|\\.)*"|\/\/[^\n]*|\b\d[\d_]*(?:\.\d+)?(?:[iuf]\d+)?\b|@\w+|\b[A-Z]\w*\b|\b\w+\b)/g).map((t) => {
      if (!t) return ''
      if (t[0] === '"') return `<span class="t-str">${esc(t)}</span>`
      if (t.startsWith('//')) return `<span class="t-com">${esc(t)}</span>`
      if (t[0] === '@') return `<span class="t-attr">${esc(t)}</span>`
      if (/^\d/.test(t)) return `<span class="t-num">${esc(t)}</span>`
      if (KW.test(t) && /^\w+$/.test(t)) return `<span class="t-kw">${t}</span>`
      if (/^[A-Z]/.test(t) || /^(u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|bool|str)$/.test(t)) return `<span class="t-ty">${t}</span>`
      return esc(t)
    }).join('') + '\n'
  }

  // A textarea over a highlighted <code>. Tab indents, ⌘/Ctrl+Enter calls onRun. Escape, then Tab,
  // moves on from the editor, so the keyboard is never stuck in it; a screen reader is told so.
  function editor(src, hl, onRun) {
    const paint = () => { hl.innerHTML = highlight(src.value) }
    src.addEventListener('input', paint)
    src.addEventListener('scroll', () => { hl.parentElement.scrollTop = src.scrollTop; hl.parentElement.scrollLeft = src.scrollLeft })
    const hint = document.createElement('span')
    hint.id = `${src.id}-keys`; hint.hidden = true
    hint.textContent = 'Tab indents. To leave the editor, press Escape, then Tab. Command or Control and Enter runs the program.'
    src.after(hint)
    src.setAttribute('aria-describedby', hint.id)
    let leaving = false
    src.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !leaving && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (!e.shiftKey) document.execCommand('insertText', false, '    ') }
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onRun() }
      if (!['Shift', 'Alt', 'Control', 'Meta'].includes(e.key)) leaving = e.key === 'Escape'
    })
    src.addEventListener('blur', () => { leaving = false })
    return { get: () => src.value, set: (v) => { src.value = v; src.scrollTop = 0; src.scrollLeft = 0; paint() } }
  }

  // { ok: true, wasm, ms } or { ok: false, text, refused }. `deps` names the packages the program
  // adds, comma-separated, such as `bloody_mcp`.
  async function build(source, deps = '') {
    const t0 = performance.now()
    let res
    try { res = await fetch('/api/build', { method: 'POST', body: source, headers: deps ? { 'X-Blood-Deps': deps } : {} }) } catch { res = null }
    if (res?.status === 503) return { ok: false, text: 'The compiler is busy with other programs. Try again in a few seconds.', refused: false }
    if (!res || !res.ok) return { ok: false, text: res ? await res.text() : 'The docs server could not be reached.', refused: !!res && res.status === 422 }
    return { ok: true, wasm: await res.arrayBuffer(), ms: performance.now() - t0 }
  }

  const WORKER = `onmessage = async (e) => {
    let mem, buf = ''
    const flush = () => { if (buf) { postMessage({ out: buf }); buf = '' } }
    class Exit { constructor(c) { this.code = c } }
    // WASI gathers each write from a list of (pointer, length) pairs.
    const text = new TextDecoder()
    const fd_write = (fd, iovs, n, written) => {
      const view = new DataView(mem.buffer)
      let total = 0
      for (let i = 0; i < n; i++) {
        const at = (iovs >>> 0) + i * 8, len = view.getUint32(at + 4, true)
        buf += text.decode(new Uint8Array(mem.buffer, view.getUint32(at, true), len), { stream: true })
        total += len
      }
      view.setUint32(written >>> 0, total, true)
      if (buf.length > 4096) flush()
      return 0
    }
    const imports = { env: new Proxy({}, { get: (t, k) => () => { throw new Error('the program called ' + String(k) + ', which the playground does not provide') } }),
      wasi_snapshot_preview1: new Proxy({ fd_write, proc_exit: (c) => { throw new Exit(c) } }, { get: (t, k) => t[k] || (() => 52) }) }
    try {
      const { instance } = await WebAssembly.instantiate(e.data, imports)
      mem = instance.exports.memory
      try { instance.exports._start(); flush(); postMessage({ code: 0 }) }
      catch (x) { flush(); if (x instanceof Exit) postMessage({ code: x.code }); else postMessage({ code: 101, err: String(x.message || x) }) }
    } catch (x) { postMessage({ code: -1, err: String(x.message || x) }) }
  }`
  let workerUrl
  // Runs the module; onOut gets stdout as it arrives. Resolves to { code, err, ms }.
  function run(wasm, onOut) {
    workerUrl ||= URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }))
    const t0 = performance.now()
    return new Promise((resolve) => {
      const w = new Worker(workerUrl)
      const finish = (code, err) => {
        if (!err && code === 101) err = 'the program stopped here (exit 101): a failed assert, an overflow, an index out of bounds or a broken contract'
        resolve({ code, err, ms: performance.now() - t0 })
      }
      const stop = setTimeout(() => { w.terminate(); finish(124, 'stopped after 5 seconds') }, 5000)
      w.onmessage = (e) => {
        if (e.data.out) { onOut(e.data.out); return }
        clearTimeout(stop); w.terminate(); finish(e.data.code, e.data.err)
      }
      w.postMessage(wasm, [wasm])
    })
  }

  return { esc, inline, highlight, editor, build, run }
})()
