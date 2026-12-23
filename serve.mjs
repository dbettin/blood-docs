// Serves dist/ for previews: node serve.mjs [port]
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { join, extname, normalize } from 'node:path'

const dist = join(new URL('.', import.meta.url).pathname, 'dist')
const port = Number(process.env.PORT || process.argv[2] || 4321)
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' }

// Playground: compile a program to wasm32-wasip1 and return the module. The browser runs it in a
// worker with two imports (write, proc_exit), so user code never runs on this machine. The package
// has caps [.Stdio] and no FFI symbols, so it can't declare C imports or reach files or the network.
const PLAY = process.env.PLAY_DIR || join(homedir(), 'workspace', 'scratch', 'play')
const BLOOD = process.env.BLOOD || join(homedir(), '.blood', 'bin', 'blood')
let queue = Promise.resolve()
function compile(code) {
  const run = async () => {
    await mkdir(PLAY, { recursive: true })
    await writeFile(join(PLAY, 'package.blood'), 'Package {\n    name: "play"\n    entry: "play.main"\n    caps: [.Stdio]\n    ffi: Ffi { common: Link { ld_flags: ["--allow-undefined"] } }\n}\n')
    await writeFile(join(PLAY, 'main.blood'), 'namespace play\n\n' + code.replace(/^\s*namespace [\w.]+;?\s*$/m, ''))
    return new Promise((resolve) => {
      execFile(BLOOD, ['build', 'play.main', '--target', 'wasm32-wasip1', '-o', 'play.wasm'], { cwd: PLAY, timeout: 60000, maxBuffer: 1 << 20, env: { ...process.env, NO_COLOR: '1' } }, async (err, stdout, stderr) => {
        const log = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '')
          // The server adds two lines (namespace + blank); report the user's own line numbers.
          .replace(/main\.blood:(\d+)/g, (_, n) => `main.blood:${Math.max(1, n - 2)}`)
          .replace(/^(\s*)(\d+)( \|)/gm, (_, sp, n, bar) => `${sp}${Math.max(1, n - 2)}${bar}`)
        if (err) return resolve({ ok: false, log: err.killed ? 'compile timed out after 60 s' : log })
        resolve({ ok: true, wasm: await readFile(join(PLAY, 'play.wasm')) })
      })
    })
  }
  const p = queue.then(run, run)
  queue = p.catch(() => {})
  return p
}

createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/build') {
    let body = ''
    for await (const chunk of req) { body += chunk; if (body.length > 32768) break }
    if (body.length > 32768) { res.writeHead(413); return res.end('program too long (32 KB max)') }
    const r = await compile(body)
    if (!r.ok) { res.writeHead(422, { 'content-type': 'text/plain; charset=utf-8' }); return res.end(r.log) }
    res.writeHead(200, { 'content-type': 'application/wasm', 'cache-control': 'no-store' })
    return res.end(r.wasm)
  }
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  if (path.endsWith('/')) path += 'index.html'
  if (!extname(path)) path += '.html'
  // Agents that ask for Markdown get the page's .md twin.
  if (path.endsWith('.html') && /text\/markdown/.test(req.headers.accept || '')) path = path === '/index.html' ? '/llms.txt' : path.replace(/\.html$/, '.md')
  try {
    const body = await readFile(join(dist, path))
    res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream', 'cache-control': 'no-cache' })
    res.end(body)
  } catch {
    res.writeHead(404, { 'content-type': 'text/html' })
    res.end('<p>Not found. <a href="/">Back to the docs</a></p>')
  }
}).listen(port, () => console.log(`serving dist/ on :${port}`))
