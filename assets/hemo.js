// Hemo-chan, the blood drop character from Blood's website (github.com/anomalyco/blood, MIT).
// hemo.wasm is her rig, compiled from Blood: site/vendor/landing-base/public/wasm/blood_hemo_rig.wasm.
// Each step fills a buffer with Canvas 2D commands; replay() is ported from hemoCharacter.ts there.
const still = matchMedia('(prefers-reduced-motion: reduce)')
let compiled

const rgba = (r, g, b, a) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`

// `dress(c, part)`, if given, paints over a part of her right after its red fill, inside its
// outline and under her face. The rig fills her red parts in this order: two feet, two arms
// (parts 0 and 1) and her body (part 2).
function replay(c, cmds, len, dress) {
  let i = 0, red = 0
  const n = () => cmds[i++]
  const color = () => rgba(n(), n(), n(), n())
  const stops = (g) => { for (let left = n() | 0; left > 0; left--) g.addColorStop(n(), color()); return g }
  while (i < len) {
    switch (n() | 0) {
      case 1: c.save(); break
      case 2: c.restore(); break
      case 3: c.translate(n(), n()); break
      case 4: c.rotate(n()); break
      case 5: c.scale(n(), n()); break
      case 6: c.transform(n(), n(), n(), n(), n(), n()); break
      case 7: c.globalAlpha = n(); break
      case 8: c.beginPath(); break
      case 9: c.moveTo(n(), n()); break
      case 10: c.lineTo(n(), n()); break
      case 11: c.quadraticCurveTo(n(), n(), n(), n()); break
      case 12: c.bezierCurveTo(n(), n(), n(), n(), n(), n()); break
      case 13: c.ellipse(n(), n(), n(), n(), n(), 0, Math.PI * 2); break
      case 14: c.arc(n(), n(), n(), n(), n()); break
      case 15: c.closePath(); break
      case 16: c.clip(); break
      case 17: {
        c.fillStyle = color(); c.fill()
        if (dress && c.fillStyle === '#e85a58' && red++ >= 2) { c.save(); c.clip(); dress(c, red - 3); c.restore() }
        break
      }
      case 18: c.fillStyle = stops(c.createRadialGradient(n(), n(), n(), n(), n(), n())); c.fill(); break
      case 19: c.fillStyle = stops(c.createLinearGradient(n(), n(), n(), n())); c.fill(); break
      case 20: {
        const box = [n(), n(), n(), n()]
        c.fillStyle = stops(c.createLinearGradient(n(), n(), n(), n()))
        c.fillRect(...box)
        break
      }
      case 21: c.strokeStyle = color(); c.lineWidth = n(); break
      case 22: c.stroke(); break
      case 23: c.strokeStyle = color(); c.lineWidth = n(); c.stroke(); break
      default: return
    }
  }
}

// Draws her in a canvas that fills `slot`. She watches the mouse and reacts to a click.
// Returns { tap, look, mouth, wear }. tap() makes her react. look({ x, y, near }) has her watch a
// point, in pixels from her middle, instead of the mouse, until look(null). mouth(open) opens
// her mouth in a round "o", from 0 to 1. wear(dress) dresses her, as replay() says, until
// wear(null). Once she's drawn, `slot` sends a "hemo" event that bubbles up, with the same
// object as its detail. Rejects if the rig can't load.
// `wasm` is hemo.wasm's address. The pages pass the copy with its hash in the name, which
// browsers keep; without it the plain file beside this one is used.
export async function mount(slot, wasm = new URL('hemo.wasm', import.meta.url)) {
  compiled ||= fetch(wasm).then((r) => { if (!r.ok) throw new Error(`hemo.wasm: ${r.status}`); return r.arrayBuffer() }).then((b) => WebAssembly.compile(b))
  const rig = (await WebAssembly.instantiate(await compiled, {})).exports
  rig.__wasm_call_ctors?.()
  rig.blood_hemo_init(((Math.random() * 0xfffffffe) >>> 0) + 1)

  const canvas = document.createElement('canvas'), c = canvas.getContext('2d')
  canvas.setAttribute('aria-hidden', 'true')
  slot.append(canvas)
  let dx = 0, dy = 0, near = 0, hover = 0, last = 0, visible = true, aim = null
  const tap = () => { if (!still.matches) rig.blood_hemo_tap(performance.now() / 1000) }
  const look = (at) => { aim = at }
  const mouth = (open) => rig.blood_hemo_speak(open, .1, open > 0 ? 1 : 0)
  let dress = null
  const wear = (d) => { dress = d; delete canvas.dataset.still }
  slot.addEventListener('click', tap)
  new IntersectionObserver((es) => { visible = es.at(-1).isIntersecting }).observe(slot)
  addEventListener('pointermove', (e) => {
    if (!visible || still.matches || e.pointerType === 'touch') return
    const r = slot.getBoundingClientRect()
    if (!r.width) return
    dx = e.clientX - r.left - r.width / 2
    dy = e.clientY - r.top - r.height * .57
    const x = Math.max(0, Math.min(1, (1.85 - Math.hypot(dx, dy) / r.width) / 1.14))
    near = x * x * (3 - 2 * x)
    hover = 1
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { dx = dy = near = hover = 0 })

  const frame = (now) => {
    requestAnimationFrame(frame)
    const dt = Math.min(.05, (now - last) / 1000)
    last = now
    const px = Math.round(canvas.clientWidth * devicePixelRatio)
    if (!visible || !px) return
    // With reduced motion one drawing is enough until the size changes.
    if (still.matches && canvas.width === px && canvas.dataset.still) return
    if (still.matches) canvas.dataset.still = '1'; else delete canvas.dataset.still
    if (canvas.width !== px) canvas.width = canvas.height = px
    const k = px / 160
    c.setTransform(k, 0, 0, k, 30 * k, 40 * k)
    c.clearRect(-30, -40, 160, 160)
    c.lineCap = c.lineJoin = 'round'
    const len = aim ? rig.blood_hemo_step(dt, aim.x, aim.y, 1, aim.near ?? 0, still.matches ? 1 : 0)
      : rig.blood_hemo_step(dt, dx, dy, hover, near, still.matches ? 1 : 0)
    replay(c, new Float32Array(rig.memory.buffer, rig.blood_hemo_cmd_ptr() >>> 0, len), len, dress)
  }
  requestAnimationFrame(frame)
  // A page can dress every Hemo-chan in it, even ones it didn't mount, by listening for this.
  const her = { tap, look, mouth, wear }
  slot.dispatchEvent(new CustomEvent('hemo', { bubbles: true, detail: her }))
  return her
}
