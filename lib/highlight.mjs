// Small tokenizers for the languages the docs show: Blood, shell and plain text.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const KEYWORDS = new Set(`namespace pub priv fn struct enum type where service layer bundle provide needs fails
fail try catch match if else is let for in while loop continue break return test assert mut move view linear
impl trait const default from requires ensures scope fork all race race_ok defer errdefer extern dyn self Self
true false and or`.split(/\s+/))

const BUILTIN_TYPES = new Set('u8 u16 u32 u64 i8 i16 i32 i64 f16 f32 f64 bool str buf simd'.split(' '))

const span = (cls, text) => `<span class="t-${cls}">${esc(text)}</span>`

// Blood string with $name and ${expr} interpolation.
function bloodString(src, i) {
  let out = ''
  let j = i + 1
  let buf = '"'
  const flush = () => { if (buf) { out += span('str', buf); buf = '' } }
  while (j < src.length) {
    const c = src[j]
    if (c === '\\') { buf += src.slice(j, j + 2); j += 2; continue }
    if (c === '"') { buf += c; j++; break }
    if (c === '$' && src[j + 1] === '$') { buf += '$$'; j += 2; continue }
    if (c === '$' && src[j + 1] === '{') {
      flush()
      let depth = 1
      let k = j + 2
      while (k < src.length && depth > 0) {
        if (src[k] === '{') depth++
        else if (src[k] === '}') depth--
        k++
      }
      out += span('interp', '${') + blood(src.slice(j + 2, k - 1)) + span('interp', '}')
      j = k
      continue
    }
    if (c === '$' && /[A-Za-z_]/.test(src[j + 1] || '')) {
      flush()
      let k = j + 1
      while (k < src.length && /[A-Za-z0-9_]/.test(src[k])) k++
      out += span('interp', src.slice(j, k))
      j = k
      continue
    }
    buf += c
    j++
  }
  flush()
  return [out, j]
}

export function blood(src) {
  let out = ''
  let i = 0
  let prevSignificant = ''
  while (i < src.length) {
    const rest = src.slice(i)
    let m
    if ((m = rest.match(/^\/\/[^\n]*/))) { out += span('com', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^r(#*)"[\s\S]*?"\1/))) { out += span('str', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^"""[\s\S]*?"""/))) { out += span('str', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^[bc]"(\\.|[^"\\])*"/))) { out += span('str', m[0]); i += m[0].length; continue }
    if (rest[0] === '"') { const [h, j] = bloodString(src, i); out += h; i = j; continue }
    if ((m = rest.match(/^'(\\.|[^'\\])'/))) { out += span('str', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^@[A-Za-z_][\w.]*/))) { out += span('attr', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^\?\d+/))) { out += span('attr', m[0]); i += m[0].length; continue }
    if ((m = rest.match(/^(0x[0-9a-fA-F_]+|0b[01_]+|\d[\d_]*(\.\d+)?)(u8|u16|u32|u64|i8|i16|i32|i64|f32|f64)?/))) {
      out += span('num', m[0]); i += m[0].length; prevSignificant = 'num'; continue
    }
    if ((m = rest.match(/^\.([A-Z][A-Za-z0-9_]*)/)) && !/[A-Za-z0-9_)\]]/.test(prevSignificant.slice(-1))) {
      out += esc('.') + span('variant', m[1]); i += m[0].length; prevSignificant = m[1]; continue
    }
    if ((m = rest.match(/^r#[A-Za-z_]\w*/))) { out += esc(m[0]); i += m[0].length; prevSignificant = m[0]; continue }
    if ((m = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))) {
      const w = m[0]
      const after = src.slice(i + w.length)
      if (KEYWORDS.has(w)) out += span('kw', w)
      else if (BUILTIN_TYPES.has(w)) out += span('ty', w)
      else if (/^[A-Z]/.test(w)) out += span('ty', w)
      else if (/^\s*[(<{]/.test(after) && /^\s*\(/.test(after)) out += span('fn', w)
      else out += esc(w)
      i += w.length
      prevSignificant = w
      continue
    }
    if ((m = rest.match(/^(=>|->|\?\?|\.\.=|\.\.|==|!=|<=|>=|&&|\|\||[+\-*/%=<>!?|&^~])/))) {
      out += span('op', m[0]); i += m[0].length; prevSignificant = m[0]; continue
    }
    if (!/\s/.test(rest[0])) prevSignificant = rest[0]
    out += esc(rest[0])
    i++
  }
  return out
}

export function shell(src) {
  return src.split('\n').map((line) => {
    const m = line.match(/^(\s*)(.*?)(\s+#.*)?$/)
    if (!m) return esc(line)
    const [, ws, body, comment] = m
    if (body.startsWith('#')) return span('com', line)
    const words = body.split(/(\s+)/)
    let first = true
    const html = words.map((w) => {
      if (/^\s+$/.test(w) || w === '') return w
      if (first) { first = false; return span('fn', w) }
      if (/^-/.test(w)) return span('attr', w)
      if (/^(&&|\||;|>)$/.test(w)) { first = w !== '>'; return span('op', w) }
      if (/^["'].*["']$/.test(w)) return span('str', w)
      return esc(w)
    }).join('')
    return ws + html + (comment ? span('com', comment) : '')
  }).join('\n')
}

export function highlight(code, lang) {
  if (lang === 'blood') return blood(code)
  if (lang === 'sh' || lang === 'shell' || lang === 'console') return shell(code)
  return esc(code)
}
