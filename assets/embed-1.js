/*! Blood Lab embed, version 1. https://blooddocs.dev/embed-lab.html
 *
 * Sites pin this file with an integrity hash, so it must never change. A new version goes in a
 * new file, embed-2.js, and this one stays as it is.
 *
 * It turns each element with `data-blood-lab` into a Lab in an iframe from lab.blooddocs.dev.
 * A <pre> becomes the Lab, with its text as the program. Any other element keeps its place: its
 * <pre> blocks, joined, are the program, and a Run button after it opens the Lab below. The
 * script reads the page's text and adds elements; it never writes HTML. The frame runs on the
 * Lab's own site, in a sandbox, and sends only its height back.
 */
(() => {
  const me = document.currentScript
  const opts = (me && me.dataset) || {}
  const LAB = new URL(opts.lab || 'https://lab.blooddocs.dev').origin
  const SANDBOX = 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'
  const frames = new Map()

  addEventListener('message', (e) => {
    if (e.origin !== LAB) return
    const f = frames.get(e.source)
    const d = e.data
    if (!f || !d || d.type !== 'blood-lab:height' || typeof d.height !== 'number' || !isFinite(d.height)) return
    f.style.height = `${Math.min(Math.max(Math.ceil(d.height), 120), 4000)}px`
  })

  const b64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  async function fragment(code, theme) {
    let h
    if (window.CompressionStream) {
      const packed = await new Response(new Blob([code]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()
      h = `z=${b64(new Uint8Array(packed))}`
    } else {
      h = `code=${encodeURIComponent(code)}`
    }
    const origin = location.origin && location.origin !== 'null' ? `&origin=${encodeURIComponent(location.origin)}` : ''
    return `${h}&theme=${encodeURIComponent(theme)}&fit${origin}`
  }

  async function frame(code, el) {
    const f = document.createElement('iframe')
    f.className = 'blood-lab'
    f.title = el.getAttribute('data-blood-lab-title') || 'Blood Lab: edit this program and run it'
    f.setAttribute('sandbox', SANDBOX)
    f.setAttribute('referrerpolicy', 'no-referrer')
    f.setAttribute('loading', 'lazy')
    // A first guess from the line count, until the Lab sends its real height.
    const lines = code.split('\n').length
    Object.assign(f.style, { display: 'block', width: '100%', maxWidth: '100vw', height: `${Math.min(lines * 23 + 110, 760)}px`, border: '0', margin: '1em 0', colorScheme: 'normal' })
    const theme = el.getAttribute('data-blood-lab-theme') || opts.theme || 'auto'
    f.src = `${LAB}/embed.html#${await fragment(code, theme)}`
    return f
  }

  const program = (el) => el.tagName === 'PRE'
    ? el.textContent
    : Array.from(el.querySelectorAll('pre'), (p) => p.textContent.replace(/\n+$/, '')).join('\n')

  async function mount(el) {
    if (el.bloodLab) return
    el.bloodLab = true
    const code = program(el).replace(/\n+$/, '')
    if (el.tagName === 'PRE') {
      const f = await frame(code, el)
      el.replaceWith(f)
      frames.set(f.contentWindow, f)
      return
    }
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'blood-lab-run'
    b.textContent = el.getAttribute('data-blood-lab-label') || 'Run in the Blood Lab'
    b.addEventListener('click', async () => {
      const f = await frame(code, el)
      f.setAttribute('loading', 'eager')
      // The Lab lines up with the block it came from, which can be wider than its parent, as a
      // table often is.
      new ResizeObserver(() => { f.style.width = `${el.getBoundingClientRect().width}px` }).observe(el)
      b.replaceWith(f)
      frames.set(f.contentWindow, f)
      f.focus()
    })
    el.after(b)
  }

  function scan(root = document) { root.querySelectorAll('[data-blood-lab]').forEach(mount) }
  window.BloodLab = { scan }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan())
  else scan()
})()
