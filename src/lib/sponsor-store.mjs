/* Persistence, binary image validation, URL safety & Standard Webhooks HMAC
   verification for ShikaUI Orbit Sponsors. Commits sponsor seats and uploaded logos
   to GitHub via the Contents API with optimistic SHA concurrency (409/422 retry).
   Zero external npm dependencies — pure Node builtins + Web Fetch. */

import crypto from 'node:crypto'
import { SPONSOR_DURATION_DAYS, isSponsorActive } from '../config/sponsors.mjs'

const BRANCH = 'main'
const SPONSORS_JSON_PATH = 'src/config/sponsors.generated.json'
const LOGO_DIR = 'sponsors/logos'
const MAX_PUT_ATTEMPTS = 3

export const PAYMENT_ID_RE = /^pay_[a-zA-Z0-9]+$/
const MAX_PAYMENT_ID_LENGTH = 100

function getStoreConfig() {
  const token = process.env.SPONSOR_GITHUB_TOKEN ?? ''
  const owner = process.env.SPONSOR_REPO_OWNER || 'codewithevilxd'
  const repo = process.env.SPONSOR_REPO_NAME || 'shikaui'
  return {
    token,
    owner,
    repo,
    apiBase: `https://api.github.com/repos/${owner}/${repo}/contents`,
  }
}

export function getDodoBase() {
  const mode = String(process.env.DODO_PAYMENTS_MODE ?? '').trim().toLowerCase()
  return mode === 'test' || mode === 'test_mode' || mode === 'sandbox'
    ? 'https://test.dodopayments.com'
    : 'https://live.dodopayments.com'
}

export function isValidPaymentId(value) {
  return (
    typeof value === 'string' &&
    value.length <= MAX_PAYMENT_ID_LENGTH &&
    PAYMENT_ID_RE.test(value)
  )
}

/** Validates external sponsor URLs (strict http/https, blocks loopback/local hosts & credentials). */
export function validatePublicHttpUrl(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim().slice(0, 300)
  if (!trimmed) return null
  const parsed = typeof URL.parse === 'function' ? URL.parse(trimmed) : (() => {
    try { return new URL(trimmed) } catch { return null }
  })()
  if (!parsed) return null
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
  if (parsed.username || parsed.password) return null
  const host = parsed.hostname.toLowerCase()
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0' ||
    host.startsWith('127.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host === '[::1]' ||
    host === '::1'
  ) {
    return null
  }
  return parsed.toString()
}

/**
 * Zero-dependency Standard Webhooks HMAC-SHA256 verification (matches Dodo Payments webhooks).
 * Supports `whsec_<base64>` secret format, +/- 300s timestamp replay guard, and
 * space-delimited rotated signatures (`v1,<base64>`).
 */
export function verifyStandardWebhookSignature(
  rawBody,
  headers,
  secret,
  { nowSec = Math.floor(Date.now() / 1000), toleranceSec = 300 } = {},
) {
  if (!secret || typeof rawBody !== 'string') return false
  const msgId = headers['webhook-id'] ?? ''
  const msgTimestamp = headers['webhook-timestamp'] ?? ''
  const msgSignature = headers['webhook-signature'] ?? ''
  if (!msgId || !msgTimestamp || !msgSignature) return false

  const tsNum = Number(msgTimestamp)
  if (!Number.isFinite(tsNum) || !Number.isInteger(tsNum)) return false
  if (Math.abs(nowSec - tsNum) > toleranceSec) return false

  const rawSecret = secret.startsWith('whsec_') ? secret.slice(6) : secret
  let keyBytes
  try {
    keyBytes = Buffer.from(rawSecret, 'base64')
  } catch {
    return false
  }
  if (keyBytes.length === 0) return false

  const signedContent = `${msgId}.${msgTimestamp}.${rawBody}`
  const expectedSig = crypto
    .createHmac('sha256', keyBytes)
    .update(signedContent, 'utf8')
    .digest()

  const signatures = String(msgSignature).trim().split(/\s+/)
  for (const part of signatures) {
    const [version, b64] = part.split(',')
    if (version !== 'v1' || !b64) continue
    let candidate
    try {
      candidate = Buffer.from(b64, 'base64')
    } catch {
      continue
    }
    if (
      candidate.length === expectedSig.length &&
      crypto.timingSafeEqual(candidate, expectedSig)
    ) {
      return true
    }
  }
  return false
}

function readUint32BE(bytes, offset) {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  )
}

function readUint32LE(bytes, offset) {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  )
}

function isValidPng(bytes) {
  if (
    bytes.length < 45 ||
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47 ||
    bytes[4] !== 0x0d ||
    bytes[5] !== 0x0a ||
    bytes[6] !== 0x1a ||
    bytes[7] !== 0x0a
  ) {
    return false
  }
  if (
    readUint32BE(bytes, 8) !== 13 ||
    bytes[12] !== 0x49 ||
    bytes[13] !== 0x48 ||
    bytes[14] !== 0x44 ||
    bytes[15] !== 0x52
  ) {
    return false
  }
  const width = readUint32BE(bytes, 16)
  const height = readUint32BE(bytes, 20)
  if (width === 0 || height === 0) return false

  let offset = 8
  let sawIdat = false
  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset)
    const nextOffset = offset + 12 + length
    if (nextOffset > bytes.length) return false
    const t0 = bytes[offset + 4]
    const t1 = bytes[offset + 5]
    const t2 = bytes[offset + 6]
    const t3 = bytes[offset + 7]
    if (t0 === 0x49 && t1 === 0x44 && t2 === 0x41 && t3 === 0x54) {
      sawIdat = true
    } else if (t0 === 0x49 && t1 === 0x45 && t2 === 0x4e && t3 === 0x44) {
      return length === 0 && sawIdat
    }
    offset = nextOffset
  }
  return false
}

function isValidJpeg(bytes) {
  if (bytes.length < 16 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return false
  }
  let offset = 2
  let hasSof = false
  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) return false
    while (offset < bytes.length && bytes[offset] === 0xff) offset += 1
    if (offset >= bytes.length) return false
    const marker = bytes[offset]
    offset += 1
    if (marker === 0x00 || marker === 0xd9) return false
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue
    if (offset + 2 > bytes.length) return false
    const segmentLength = (bytes[offset] << 8) | bytes[offset + 1]
    if (segmentLength < 2 || offset + segmentLength > bytes.length) return false

    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    if (isSof) {
      if (segmentLength < 7) return false
      const height = (bytes[offset + 3] << 8) | bytes[offset + 4]
      const width = (bytes[offset + 5] << 8) | bytes[offset + 6]
      if (width === 0 || height === 0) return false
      hasSof = true
    }
    offset += segmentLength
    if (marker === 0xda) {
      if (!hasSof) return false
      for (let i = offset; i + 1 < bytes.length; i += 1) {
        if (bytes[i] === 0xff) {
          if (bytes[i + 1] === 0x00) {
            i += 1
            continue
          }
          if (bytes[i + 1] === 0xd9) return true
        }
      }
      return false
    }
  }
  return false
}

function isValidWebp(bytes) {
  if (
    bytes.length < 20 ||
    bytes[0] !== 0x52 ||
    bytes[1] !== 0x49 ||
    bytes[2] !== 0x46 ||
    bytes[3] !== 0x46 ||
    bytes[8] !== 0x57 ||
    bytes[9] !== 0x45 ||
    bytes[10] !== 0x42 ||
    bytes[11] !== 0x50
  ) {
    return false
  }
  const riffSize = readUint32LE(bytes, 4)
  if (riffSize < 12 || 8 + riffSize > bytes.length) return false
  const isVp8Prefix =
    bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38
  const fourth = bytes[15]
  if (!isVp8Prefix || (fourth !== 0x20 && fourth !== 0x4c && fourth !== 0x58)) {
    return false
  }
  const chunkSize = readUint32LE(bytes, 16)
  return chunkSize > 0 && 20 + chunkSize <= 8 + riffSize
}

function isValidGif(bytes) {
  if (
    bytes.length < 14 ||
    bytes[0] !== 0x47 ||
    bytes[1] !== 0x49 ||
    bytes[2] !== 0x46 ||
    bytes[3] !== 0x38 ||
    (bytes[4] !== 0x37 && bytes[4] !== 0x39) ||
    bytes[5] !== 0x61
  ) {
    return false
  }
  const width = bytes[6] | (bytes[7] << 8)
  const height = bytes[8] | (bytes[9] << 8)
  return width > 0 && height > 0 && bytes[bytes.length - 1] === 0x3b
}

/** Validates image magic bytes and container structure without native binaries. */
export function detectImageContentType(bytes) {
  if (!(bytes instanceof Uint8Array)) return null
  if (isValidPng(bytes)) return 'image/png'
  if (isValidJpeg(bytes)) return 'image/jpeg'
  if (isValidWebp(bytes)) return 'image/webp'
  if (isValidGif(bytes)) return 'image/gif'
  return null
}

async function githubFetch(path, init) {
  const { token, apiBase } = getStoreConfig()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000)
  return fetch(`${apiBase}/${path}`, {
    ...init,
    signal: controller.signal,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init?.headers ?? {}),
    },
  }).finally(() => clearTimeout(timeout))
}

async function readRemoteFile(path) {
  const { token } = getStoreConfig()
  if (!token) return null
  try {
    const response = await githubFetch(`${path}?ref=${BRANCH}`)
    if (response.status === 404) {
      return { contentBase64: null, sha: undefined }
    }
    if (!response.ok) return null
    const body = await response.json()
    if (typeof body?.content !== 'string' || typeof body?.sha !== 'string') {
      return null
    }
    return { contentBase64: body.content, sha: body.sha }
  } catch {
    return null
  }
}

function parseSponsorsContent(contentBase64) {
  if (contentBase64 === null) return []
  try {
    const decoded = Buffer.from(contentBase64, 'base64').toString('utf-8')
    const sponsors = JSON.parse(decoded)
    return Array.isArray(sponsors) ? sponsors : null
  } catch {
    return null
  }
}

async function readSponsorsFile() {
  const remote = await readRemoteFile(SPONSORS_JSON_PATH)
  if (!remote) return null
  const sponsors = parseSponsorsContent(remote.contentBase64)
  if (!sponsors) return null
  return { sponsors, sha: remote.sha }
}

async function putFile(path, contentBase64, sha, message) {
  try {
    const response = await githubFetch(path, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: contentBase64,
        branch: BRANCH,
        ...(sha ? { sha } : {}),
      }),
    })
    if (response.ok) {
      const body = await response.json().catch(() => null)
      return { ok: true, sha: body?.content?.sha }
    }
    return {
      ok: false,
      conflict: response.status === 409 || response.status === 422,
      status: response.status,
    }
  } catch {
    return { ok: false, conflict: false, status: 0 }
  }
}

export async function putFileWithRetry(path, transform, options = {}) {
  const maxAttempts = options.maxAttempts ?? MAX_PUT_ATTEMPTS
  const readFile = options.readFile ?? readRemoteFile
  const writeFile = options.writeFile ?? putFile

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const remote = await readFile(path)
    if (!remote) return { status: 'failed' }
    const decision = transform(remote)
    if (decision.action === 'abort') {
      return { status: 'aborted', result: decision.result }
    }
    const written = await writeFile(
      path,
      decision.contentBase64,
      remote.sha,
      decision.message,
    )
    if (written.ok) return { status: 'committed', sha: written.sha }
    if (!written.conflict) return { status: 'failed' }
  }
  return { status: 'failed' }
}

export async function commitSponsor(input) {
  const outcome = await putFileWithRetry(SPONSORS_JSON_PATH, ({ contentBase64 }) => {
    const sponsors = parseSponsorsContent(contentBase64)
    if (!sponsors) return { action: 'abort', result: null }
    if (sponsors.some((s) => s.paymentId === input.paymentId)) {
      return { action: 'abort', result: 'duplicate' }
    }
    const activeSponsors = sponsors.filter((s) => isSponsorActive(s))
    const takenSeats = new Set(activeSponsors.map((s) => s.seat))
    const rawPreferred = input.preferredSeat
    const preferred =
      rawPreferred !== undefined && rawPreferred !== null && rawPreferred !== ''
        ? Number(rawPreferred)
        : NaN
    let seat =
      Number.isInteger(preferred) && preferred >= 0 && preferred < 6 && !takenSeats.has(preferred)
        ? preferred
        : 0
    if (seat === 0 && takenSeats.has(0)) {
      while (takenSeats.has(seat)) seat += 1
    }

    const maxOrder = sponsors.reduce(
      (max, s) => (typeof s.order === 'number' && s.order > max ? s.order : max),
      0,
    )

    const entry = {
      id: input.paymentId,
      name: input.name,
      date: input.date,
      seat,
      order: Math.max(sponsors.length + 1, maxOrder + 1),
      enabled: true,
      paymentId: input.paymentId,
      claimed: false,
    }

    const next = [...sponsors, entry]
    return {
      action: 'write',
      contentBase64: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64'),
      message: `Add Orbit sponsor seat #${seat + 1} for ${input.name}`,
    }
  })

  if (outcome.status === 'committed') return 'committed'
  if (outcome.status === 'aborted') return outcome.result
  return null
}

export async function resolveClaimablePayment(candidates) {
  const file = await readSponsorsFile()
  if (!file) return null
  for (const paymentId of candidates) {
    const entry = file.sponsors.find((s) => s.paymentId === paymentId)
    if (entry && !entry.claimed) return { paymentId }
  }
  const anyKnown = candidates.some((paymentId) =>
    file.sponsors.some((s) => s.paymentId === paymentId),
  )
  return anyKnown ? 'already-claimed' : 'not-found'
}

export async function commitSponsorClaim(paymentId, patch, nowMs = Date.now()) {
  let meta = null
  const outcome = await putFileWithRetry(SPONSORS_JSON_PATH, ({ contentBase64 }) => {
    const sponsors = parseSponsorsContent(contentBase64)
    if (!sponsors) return { action: 'abort', result: null }
    const entry = sponsors.find((s) => s.paymentId === paymentId)
    if (!entry) return { action: 'abort', result: 'not-found' }
    if (entry.claimed) return { action: 'abort', result: 'already-claimed' }

    const claimedAt = new Date(nowMs).toISOString()
    const expiresAt = new Date(nowMs + SPONSOR_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
    meta = { claimedAt, expiresAt }

    const next = sponsors.map((s) =>
      s.paymentId === paymentId
        ? { ...s, ...patch, claimed: true, claimedAt, expiresAt }
        : s,
    )
    return {
      action: 'write',
      contentBase64: Buffer.from(JSON.stringify(next, null, 2) + '\n').toString('base64'),
      message: `Claim 30-day Orbit sponsor seat for ${patch.name ?? entry.name}`,
    }
  })

  if (outcome.status === 'committed') return { status: 'committed', ...meta }
  if (outcome.status === 'aborted') return outcome.result
  return null
}

const LOGO_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

export function logoExtension(contentType) {
  return LOGO_EXTENSIONS[contentType] ?? null
}

export async function commitLogo(paymentId, bytes, contentType) {
  if (!isValidPaymentId(paymentId)) return null
  const ext = logoExtension(contentType)
  if (!ext) return null
  const uploadId = crypto.randomUUID().replace(/-/g, '').slice(0, 12)
  const filename = `${paymentId}-${uploadId}.${ext}`
  const repoPath = `${LOGO_DIR}/${filename}`
  const contentBase64 = Buffer.from(bytes).toString('base64')
  const outcome = await putFileWithRetry(repoPath, () => ({
    action: 'write',
    contentBase64,
    message: `Add Orbit sponsor logo for ${paymentId}`,
  }))
  if (outcome.status !== 'committed') return null
  return {
    publicPath: `/sponsors/logos/${filename}`,
    repoPath,
    sha: outcome.sha,
  }
}

export async function deleteLogoIfOrphaned(logo, paymentId) {
  const { token } = getStoreConfig()
  if (!token || !logo?.sha) return
  try {
    const file = await readSponsorsFile()
    if (!file) return
    const inUse = file.sponsors.some(
      (s) => s.paymentId === paymentId && s.claimed && s.logo === logo.publicPath,
    )
    if (inUse) return
    await githubFetch(logo.repoPath, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Remove orphaned Orbit sponsor logo for ${paymentId}`,
        sha: logo.sha,
        branch: BRANCH,
      }),
    })
  } catch {
    // Best-effort cleanup; claim failure still surfaces to caller.
  }
}
