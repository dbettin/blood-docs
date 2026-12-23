// Finds the Blood code blocks in a page, so the build can render them and the verifier can test them.
//
// A fence's info string is `blood` plus optional words:
//   ```blood                     checked: compiled and its tests run
//   ```blood show                shown only (fragments, manifests)
//   ```blood refused=live_view   must be refused with that diagnostic code
//   ```blood title="main.blood"  a file name for the block's header
// Lines starting with `#> ` are compiled but hidden on the page.

import { createHash } from 'node:crypto'

export function parseInfo(info) {
  const words = (info || '').trim()
  const lang = words.split(/\s+/)[0] || ''
  const title = (words.match(/title="([^"]*)"/) || [])[1] || ''
  const refused = (words.match(/refused="([^"]+)"|refused=([\w,]+)/) || []).slice(1).find(Boolean) || ''
  const show = /\bshow\b/.test(words)
  const mode = lang !== 'blood' ? 'none' : refused ? 'refused' : show ? 'show' : 'check'
  return { lang, title, refused, mode }
}

export const visible = (code) => code.split('\n').filter((l) => !l.startsWith('#> ') && l !== '#>').join('\n')
export const compiled = (code) => code.split('\n').map((l) => (l.startsWith('#> ') ? l.slice(3) : l === '#>' ? '' : l)).join('\n')

export const snippetId = (slug, code) =>
  `${slug}-${createHash('sha256').update(compiled(code)).digest('hex').slice(0, 10)}`

export function extract(slug, markdown) {
  const out = []
  const re = /^```([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm
  let m
  while ((m = re.exec(markdown))) {
    const info = parseInfo(m[1])
    if (info.mode === 'check' || info.mode === 'refused') {
      out.push({ ...info, code: m[2].replace(/\n$/, ''), id: snippetId(slug, m[2].replace(/\n$/, '')) })
    }
  }
  return out
}
