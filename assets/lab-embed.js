// The Lab inside another site's page: embed.html, in an iframe that embed-1.js or the site itself
// adds. The program comes after `#z=`, deflate-raw in base64url as in the Lab's links, or after
// `#code=`, with the packages it adds after `&deps=`. `theme=light` or `theme=dark` sets the colours, and without it they follow the
// system. With `fit`, the editor is as tall as the program, and the page around the frame gets
// the height it needs, at `origin=` when that is a real origin. The frame keeps nothing: it
// reads no storage or cookies and takes no messages from the page around it.
(() => {
  const q = new URLSearchParams(location.hash.slice(1))
  const root = document.documentElement
  const theme = q.get('theme')
  const system = matchMedia('(prefers-color-scheme: dark)')
  const paint = () => { root.dataset.theme = theme === 'light' || theme === 'dark' ? theme : system.matches ? 'dark' : 'light' }
  paint()
  system.addEventListener('change', paint)
  const fit = q.has('fit')
  // The packages a program adds, as in a link from the Lab's Share button.
  const deps = q.get('deps') ?? ''
  root.classList.toggle('le-fit', fit)

  // The height goes only to the page the script named, or to any page when it named none: it's
  // the only thing the frame ever sends.
  const origin = (() => {
    const o = q.get('origin') ?? ''
    try { return new URL(o).origin === o ? o : '*' } catch { return '*' }
  })()
  const framed = window.parent !== window

  const b64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  const squeeze = (s, how) => new Response(new Blob([s]).stream().pipeThrough(how))
  const unpack = (z) => squeeze(Uint8Array.from(atob(z.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw')).text()
  const pack = async (code) => b64(new Uint8Array(await squeeze(code, new CompressionStream('deflate-raw')).arrayBuffer()))

  async function program() {
    if (q.has('z')) { try { return await unpack(q.get('z')) } catch { return null } }
    return q.get('code') ?? ''
  }

  addEventListener('DOMContentLoaded', async () => {
    const R = window.BloodRunner, $ = (id) => document.getElementById(id)
    const src = $('le-src'), hl = $('le-hl'), run = $('le-run'), reset = $('le-reset'), open = $('le-open')
    const output = $('le-output'), out = $('le-out'), status = $('le-status')
    const editor = src.parentElement, lab = open.href.replace(/#.*$/, '')

    let sent = 0
    const report = () => {
      if (!framed) return
      const h = Math.ceil(document.querySelector('.le').getBoundingClientRect().height)
      if (h !== sent) { sent = h; window.parent.postMessage({ type: 'blood-lab:height', height: h }, origin) }
    }
    // With `fit` the editor grows with the program, up to a limit, and scrolls past it.
    const size = () => {
      if (fit) { editor.style.height = '0px'; editor.style.height = `${Math.min(hl.parentElement.scrollHeight, 640)}px` }
      report()
    }
    new ResizeObserver(report).observe(document.querySelector('.le'))

    const original = (await program())?.replace(/\n+$/, '')
    if (original === undefined) {
      output.hidden = false
      out.className = 'play-out le-out err'
      out.textContent = "This embed's program couldn't be read. Part of its link may be missing."
      run.disabled = true
      size()
      return
    }

    let linkTimer = 0
    const relink = () => {
      clearTimeout(linkTimer)
      linkTimer = setTimeout(async () => {
        const code = ed.get()
        open.href = window.CompressionStream ? `${lab}#z=${await pack(code)}${deps ? `&deps=${encodeURIComponent(deps)}` : ''}` : `${lab}#code=${encodeURIComponent(code)}`
      }, 200)
    }
    const changed = () => { reset.hidden = ed.get() === original; relink(); size() }

    let runId = 0
    async function go() {
      if (run.disabled) return
      const id = ++runId
      run.disabled = true
      output.hidden = false
      out.className = 'play-out le-out'
      out.textContent = ''
      status.textContent = 'compiling…'
      const b = await R.build(ed.get(), deps)
      if (id !== runId) return
      if (!b.ok) {
        out.classList.add('err')
        out.textContent = b.text
        status.textContent = b.refused ? 'refused by the compiler' : 'failed'
        run.disabled = false
        return
      }
      const kb = (b.wasm.byteLength / 1024).toFixed(1)
      status.textContent = 'running…'
      const r = await R.run(b.wasm, (s) => { if (id === runId) { out.textContent += s; out.scrollTop = out.scrollHeight } })
      if (id !== runId) return
      if (r.err) { out.textContent += (out.textContent ? '\n' : '') + r.err; out.classList.add('err') }
      if (!out.textContent) { out.classList.add('idle'); out.dataset.hint = 'The program printed nothing.' }
      status.textContent = `${r.code === 0 ? 'done' : `exited with ${r.code}`} · ${kb} KB wasm · ${Math.round(b.ms)} ms`
      run.disabled = false
    }

    const ed = R.editor(src, hl, go)
    ed.set(original)
    src.addEventListener('input', changed)
    run.addEventListener('click', go)
    reset.addEventListener('click', () => { ed.set(original); changed(); src.focus() })
    changed()
    addEventListener('resize', size)
    document.fonts?.ready.then(size)
  })
})()
