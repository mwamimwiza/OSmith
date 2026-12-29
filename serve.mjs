#!/usr/bin/env node
// Standalone web server for OSmith.
// Serves the built app (dist/) with no dependency other than Node.js, so the
// app can be shared on a local network without Docker.
//
// Usage:
//   node serve.mjs [--port 8080] [--host 0.0.0.0] [folder]
// Environment variables PORT and HOST are also read.

import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const argv = process.argv.slice(2)

function flagValue(name) {
  const i = argv.indexOf(name)
  return i !== -1 ? argv[i + 1] : undefined
}

const folderArg = argv.find((a, i) => !a.startsWith('-') && argv[i - 1] !== '--port' && argv[i - 1] !== '--host')
const root = resolve(here, folderArg || 'dist')
const port = Number(flagValue('--port') || process.env.PORT || 8080)
const host = flagValue('--host') || process.env.HOST || '0.0.0.0'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
}

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.map'])

if (!existsSync(join(root, 'index.html'))) {
  console.error(`No index.html in ${root}. Run "npm run build" first.`)
  process.exit(1)
}

function safePath(urlPath) {
  let decoded
  try {
    decoded = decodeURIComponent(urlPath)
  } catch {
    return null
  }
  if (decoded.includes('\0')) return null
  const full = resolve(join(root, decoded))
  if (full !== root && !full.startsWith(root + sep)) return null
  return full
}

function send(res, status, headers, body) {
  res.writeHead(status, headers)
  res.end(body)
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain' }, 'Method Not Allowed')
    return
  }

  let pathname
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname
  } catch {
    send(res, 400, { 'Content-Type': 'text/plain' }, 'Bad Request')
    return
  }

  let file = safePath(pathname)
  if (!file) {
    send(res, 403, { 'Content-Type': 'text/plain' }, 'Forbidden')
    return
  }

  // Folders serve their index.html. Unknown paths fall back to the app shell,
  // except missing build files under /assets/, which are a real 404.
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (!existsSync(file) || !statSync(file).isFile()) {
    if (pathname.startsWith('/assets/')) {
      send(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not Found')
      return
    }
    file = join(root, 'index.html')
  }

  const ext = extname(file).toLowerCase()
  const isAsset = pathname.startsWith('/assets/')
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
  }

  if (req.method === 'HEAD') {
    send(res, 200, headers)
    return
  }

  const acceptsGzip = /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))
  if (acceptsGzip && COMPRESSIBLE.has(ext)) {
    try {
      const stream = createReadStream(file)
      const chunks = []
      stream.on('data', (c) => chunks.push(c))
      stream.on('end', () => {
        const body = gzipSync(Buffer.concat(chunks), { level: 6 })
        send(res, 200, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': body.length, Vary: 'Accept-Encoding' }, body)
      })
      stream.on('error', () => send(res, 500, { 'Content-Type': 'text/plain' }, 'Internal Server Error'))
    } catch {
      send(res, 500, { 'Content-Type': 'text/plain' }, 'Internal Server Error')
    }
    return
  }

  const size = statSync(file).size
  res.writeHead(200, { ...headers, 'Content-Length': size })
  const stream = createReadStream(file)
  stream.on('error', () => res.destroy())
  stream.pipe(res)
})

function lanAddresses() {
  const list = []
  for (const entries of Object.values(networkInterfaces())) {
    for (const e of entries || []) {
      if (e.family === 'IPv4' && !e.internal) list.push(e.address)
    }
  }
  return list
}

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Try: npm start -- --port 8081`)
  } else {
    console.error(err.message)
  }
  process.exit(1)
})

server.listen(port, host, () => {
  const shown = host === '0.0.0.0' || host === '::' ? 'all network interfaces' : host
  console.log('OSmith - standalone web server')
  console.log(`Folder : ${root}`)
  console.log(`Listen : ${shown}, port ${port}`)
  console.log(`Local  : http://localhost:${port}/`)
  for (const ip of lanAddresses()) console.log(`Network: http://${ip}:${port}/`)
  console.log('Press Ctrl+C to stop.')
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0))
  })
}
