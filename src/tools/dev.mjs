/* Zero-dependency local dev server for ShikaUI (serves static site + /api/*.mjs Vercel routes + loads .env). */
import http from 'node:http'
import { readFileSync, statSync } from 'node:fs'
import { extname, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { specs } from './spec.mjs'

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const HOST = '127.0.0.1'
const PORT = Number(process.env.PORT || 8000)
const Z_CAPSULE_SLUGS = new Set(specs.map((s) => s.id))

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
}

const API_MODULES = {
  '/api/registry': '../../api/registry.mjs',
  '/api/sponsor-checkout': '../../api/sponsor-checkout.mjs',
  '/api/dodo-webhook': '../../api/dodo-webhook.mjs',
  '/api/sponsor-claim': '../../api/sponsor-claim.mjs',
}

const BLOCKED_PREFIXES = ['/src/config/', '/src/engine/', '/src/lib/', '/src/tests/', '/src/tools/', '/.git/']
const BLOCKED_EXACT = new Set(['/.env', '/.env.local', '/vercel.json'])
const DIR_REDIRECTS = new Set(['/sponsor', '/sponsor/claim', '/z-capsule', '/z-sakuga', '/z-crayon', '/z-impact', '/terms', '/privacy-policy', '/refund-policy', '/pricing-policy', '/business-policies', '/license'])

function loadDotEnv() {
  let raw = ''
  try {
    raw = readFileSync(resolve(ROOT, '.env'), 'utf8')
  } catch {
    return
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim()
    if (key && process.env[key] === undefined) {
      process.env[key] = val
    }
  }
}

function readRawBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolveBody(Buffer.concat(chunks)))
    req.on('error', rejectBody)
  })
}

async function toWebRequest(req, fullUrl) {
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) {
    if (v === undefined) continue
    if (Array.isArray(v)) {
      for (const item of v) headers.append(k, item)
    } else {
      headers.set(k, v)
    }
  }
  const method = (req.method || 'GET').toUpperCase()
  const init = { method, headers }
  if (method !== 'GET' && method !== 'HEAD') {
    init.body = await readRawBody(req)
  }
  return new Request(fullUrl, init)
}

async function sendWebResponse(res, webRes) {
  const outHeaders = {}
  webRes.headers.forEach((value, key) => {
    outHeaders[key] = value
  })
  res.writeHead(webRes.status, outHeaders)
  const buf = Buffer.from(await webRes.arrayBuffer())
  res.end(buf)
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(text)
}

function resolveStaticFile(pathname) {
  let decoded
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  const rel = normalize(decoded).replace(/^[/\\]+/, '')
  const candidate = resolve(ROOT, rel)
  if (candidate !== ROOT && !candidate.startsWith(ROOT + '\\') && !candidate.startsWith(ROOT + '/')) {
    return null
  }
  try {
    const st = statSync(candidate)
    if (st.isDirectory()) {
      const idx = resolve(candidate, 'index.html')
      const idxStat = statSync(idx)
      return idxStat.isFile() ? idx : null
    }
    return st.isFile() ? candidate : null
  } catch {
    return null
  }
}

loadDotEnv()

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`)
  const pathname = reqUrl.pathname

  if (BLOCKED_EXACT.has(pathname) || BLOCKED_PREFIXES.some((p) => pathname.startsWith(p))) {
    sendText(res, 404, 'Not Found')
    return
  }

  if (DIR_REDIRECTS.has(pathname)) {
    res.writeHead(308, { Location: `${pathname}/` })
    res.end()
    return
  }

  const legacyMatch = pathname.match(/^\/([a-z0-9-]+)(?:\/([a-z0-9-]+\.js)?)?$/)
  if (legacyMatch && Z_CAPSULE_SLUGS.has(legacyMatch[1])) {
    const dest = legacyMatch[2] ? `/z-capsule/${legacyMatch[1]}/${legacyMatch[2]}` : `/z-capsule/${legacyMatch[1]}/`
    res.writeHead(308, { Location: dest })
    res.end()
    return
  }

  const regMatch = pathname.match(/^\/r\/([a-z0-9-]+)\.json$/)
  if (regMatch) {
    reqUrl.pathname = '/api/registry'
    reqUrl.searchParams.set('slug', regMatch[1])
  }
  const effectivePath = regMatch ? '/api/registry' : pathname
  const normalizedApi = effectivePath.endsWith('/') && effectivePath.length > 1 ? effectivePath.slice(0, -1) : effectivePath
  if (Object.hasOwn(API_MODULES, normalizedApi)) {
    try {
      const mod = await import(API_MODULES[normalizedApi])
      const method = (req.method || 'GET').toUpperCase()
      const handler = mod[method]
      if (typeof handler !== 'function') {
        sendText(res, 405, 'Method Not Allowed')
        return
      }
      const webReq = await toWebRequest(req, reqUrl.toString())
      const webRes = await handler(webReq)
      await sendWebResponse(res, webRes)
    } catch (err) {
      console.error('dev-server api error:', err)
      sendText(res, 500, 'Internal Server Error')
    }
    return
  }

  let mappedPath = pathname
  const siteAssetMatch = pathname.match(/^\/(assets|fonts|gallery|sounds)\/(.*)$/)
  if (pathname === '/' || pathname === '/index.html') {
    mappedPath = '/src/site/index.html'
  } else if (pathname === '/registry.json' || pathname === '/llms.txt') {
    mappedPath = `/src/site${pathname}`
  } else if (siteAssetMatch) {
    mappedPath = `/src/site/${siteAssetMatch[1]}/${siteAssetMatch[2]}`
  } else if (pathname === '/sponsor/' || pathname === '/sponsor/claim/' || pathname.startsWith('/sponsor/')) {
    mappedPath = `/src/site${pathname}`
  } else if (/^\/(terms|privacy-policy|refund-policy|pricing-policy|business-policies|license)(\/|$)/.test(pathname)) {
    mappedPath = `/src/site${pathname}`
  } else if (pathname === '/z-capsule/' || pathname.startsWith('/z-capsule/')) {
    mappedPath = `/packages${pathname}`
  } else if (pathname === '/z-sakuga/' || pathname.startsWith('/z-sakuga/')) {
    mappedPath = `/packages${pathname}`
  } else if (pathname === '/z-crayon/' || pathname.startsWith('/z-crayon/')) {
    mappedPath = `/packages${pathname}`
  } else if (pathname === '/z-impact/' || pathname.startsWith('/z-impact/')) {
    mappedPath = `/packages${pathname}`
  }

  const filePath = resolveStaticFile(mappedPath)
  if (!filePath) {
    sendText(res, 404, 'Not Found')
    return
  }

  const ext = extname(filePath).toLowerCase()
  const mime = MIME_TYPES[ext] || 'application/octet-stream'
  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(readFileSync(filePath))
})

server.listen(PORT, HOST, () => {
  console.log(`ShikaUI local dev server listening on http://${HOST}:${PORT} (mode=${process.env.DODO_PAYMENTS_MODE || 'live'})`)
})
