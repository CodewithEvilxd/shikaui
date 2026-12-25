/* Zero-bloat shadcn registry endpoint for ShikaUI (serves all 374 Z-Capsule, Z-Sakuga,
   Z-Crayon & Z-Impact controls at /r/<slug>.json with inline source content, keeping the source repo private). */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { REGISTRY_MAP } from '../src/lib/registry-map.mjs'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const PROD_ORIGIN = 'https://shikaui.vercel.app'
const SLUG_RE = /^[a-z0-9-]+$/
const SAFE_PATH_RE = /^packages\/(?:z-capsule|z-sakuga|z-crayon|z-impact)\/[a-z0-9-]+\/[a-z0-9-]+\.js$/

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
}

async function readComponentSource(entry, reqUrl) {
  if (!SAFE_PATH_RE.test(entry.path)) {
    throw new Error(`Invalid registry path for ${entry.name}`)
  }

  const isLocal = reqUrl.hostname === '127.0.0.1' || reqUrl.hostname === 'localhost'
  if (isLocal) {
    try {
      return readFileSync(resolve(ROOT, entry.path), 'utf8')
    } catch {
      // Fallback to canonical production CDN if file is unavailable locally
    }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000)
  try {
    const res = await fetch(`${PROD_ORIGIN}/${entry.path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/javascript,text/plain,*/*' },
    })
    if (!res.ok) {
      throw new Error(`Upstream ${res.status} for ${entry.path}`)
    }
    return await res.text()
  } finally {
    clearTimeout(timeout)
  }
}

export async function GET(request) {
  const reqUrl = new URL(request.url)
  const rawSlug = (reqUrl.searchParams.get('slug') || '').trim().toLowerCase()

  if (!rawSlug || !SLUG_RE.test(rawSlug)) {
    return Response.json(
      { error: 'Invalid registry item slug.' },
      { status: 400, headers: { ...JSON_HEADERS, 'Cache-Control': 'no-store' } },
    )
  }

  if (rawSlug === 'registry') {
    const allItems = Object.values(REGISTRY_MAP).map((entry) => ({
      name: entry.name,
      type: entry.type,
      title: entry.title,
      description: entry.description,
      author: entry.author,
      categories: entry.categories,
      files: [{ path: entry.path, type: 'registry:file', target: entry.target }],
      docs: entry.docs,
    }))
    return Response.json(
      {
        $schema: 'https://ui.shadcn.com/schema/registry.json',
        name: 'shikaui',
        homepage: `${PROD_ORIGIN}/`,
        items: allItems,
      },
      { status: 200, headers: JSON_HEADERS },
    )
  }

  if (!Object.hasOwn(REGISTRY_MAP, rawSlug)) {
    return Response.json(
      { error: `Unknown ShikaUI registry item: ${rawSlug}` },
      { status: 404, headers: { ...JSON_HEADERS, 'Cache-Control': 'public, max-age=60' } },
    )
  }

  const entry = REGISTRY_MAP[rawSlug]
  try {
    const content = await readComponentSource(entry, reqUrl)
    return Response.json(
      {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        name: entry.name,
        type: entry.type,
        title: entry.title,
        description: entry.description,
        author: entry.author,
        categories: entry.categories,
        files: [
          {
            path: entry.path,
            content,
            type: 'registry:file',
            target: entry.target,
          },
        ],
        docs: entry.docs,
      },
      { status: 200, headers: JSON_HEADERS },
    )
  } catch (error) {
    console.error('api/registry error:', rawSlug, error)
    return Response.json(
      { error: 'Unable to load component source right now.' },
      { status: 502, headers: { ...JSON_HEADERS, 'Cache-Control': 'no-store' } },
    )
  }
}

export async function HEAD(request) {
  const res = await GET(request)
  return new Response(null, { status: res.status, headers: res.headers })
}
