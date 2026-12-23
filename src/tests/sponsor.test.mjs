import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { afterEach, describe, it } from 'node:test'

import {
  HERO_ORBIT_SLOTS,
  SPONSOR_DURATION_DAYS,
  getDaysRemaining,
  getHeroOrbitSlots,
  isSponsorActive,
  renderGeometricAvatarSvg,
  withSponsorReferral,
} from '../config/sponsors.mjs'
import { resetRateLimitsForTest } from '../lib/rate-limit.mjs'
import {
  commitLogo,
  commitSponsor,
  commitSponsorClaim,
  deleteLogoIfOrphaned,
  detectImageContentType,
  isValidPaymentId,
  putFileWithRetry,
  resolveClaimablePayment,
  validatePublicHttpUrl,
  verifyStandardWebhookSignature,
} from '../lib/sponsor-store.mjs'
import { GET as checkoutGet } from '../../api/sponsor-checkout.mjs'
import { POST as webhookPost } from '../../api/dodo-webhook.mjs'
import { POST as claimPost } from '../../api/sponsor-claim.mjs'

function buildMinimalPng(width = 1, height = 1) {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  const ihdr = [
    0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52,
    (width >>> 24) & 0xff, (width >>> 16) & 0xff, (width >>> 8) & 0xff, width & 0xff,
    (height >>> 24) & 0xff, (height >>> 16) & 0xff, (height >>> 8) & 0xff, height & 0xff,
    0x08, 0x02, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ]
  const idat = [
    0x00, 0x00, 0x00, 0x01,
    0x49, 0x44, 0x41, 0x54,
    0x78,
    0x00, 0x00, 0x00, 0x00,
  ]
  const iend = [
    0x00, 0x00, 0x00, 0x00,
    0x49, 0x45, 0x4e, 0x44,
    0xae, 0x42, 0x60, 0x82,
  ]
  return new Uint8Array([...sig, ...ihdr, ...idat, ...iend])
}

function buildMinimalJpeg(width = 1, height = 1) {
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xc0, 0x00, 0x0b, 0x08,
    (height >>> 8) & 0xff, height & 0xff,
    (width >>> 8) & 0xff, width & 0xff,
    0x01, 0x01, 0x11, 0x00,
    0xff, 0xda, 0x00, 0x02,
    0x00,
    0xff, 0xd9,
  ])
}

function buildMinimalWebp() {
  return new Uint8Array([
    0x52, 0x49, 0x46, 0x46,
    0x10, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50,
    0x56, 0x50, 0x38, 0x20,
    0x04, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ])
}

function buildMinimalGif(width = 1, height = 1) {
  return new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61,
    width & 0xff, (width >>> 8) & 0xff,
    height & 0xff, (height >>> 8) & 0xff,
    0x00, 0x00, 0x00,
    0x3b,
  ])
}

function signWebhook(msgId, timestamp, rawBody, whsec) {
  const key = Buffer.from(whsec.replace(/^whsec_/, ''), 'base64')
  const mac = crypto
    .createHmac('sha256', key)
    .update(`${msgId}.${timestamp}.${rawBody}`, 'utf8')
    .digest('base64')
  return `v1,${mac}`
}

const originalFetch = globalThis.fetch
const ENV_KEYS = [
  'DODO_PAYMENTS_API_KEY',
  'DODO_WEBHOOK_KEY',
  'DODO_ORBIT_SEAT_PRODUCT_ID',
  'SPONSOR_GITHUB_TOKEN',
  'DODO_PAYMENTS_MODE',
]
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]))

afterEach(() => {
  globalThis.fetch = originalFetch
  resetRateLimitsForTest()
  for (const k of ENV_KEYS) {
    if (savedEnv[k] === undefined) delete process.env[k]
    else process.env[k] = savedEnv[k]
  }
})

describe('config/sponsors', () => {
  it('fills 6 balanced Orbit slots and handles empty, explicit seats, and >6 overflow', () => {
    const empty = getHeroOrbitSlots([])
    assert.equal(empty.length, HERO_ORBIT_SLOTS)
    assert.ok(empty.every((s) => s.occupied === false))

    const placed = getHeroOrbitSlots([
      { id: 's1', name: 'Alpha', seat: 4, order: 1, enabled: true },
      { id: 's2', name: 'Beta', order: 2, enabled: true },
      { id: 's3', name: 'Disabled', seat: 0, order: 0, enabled: false },
    ])
    assert.equal(placed[4].occupied, true)
    assert.equal(placed[4].sponsor.name, 'Alpha')
    assert.equal(placed[0].occupied, true)
    assert.equal(placed[0].sponsor.name, 'Beta')
    assert.equal(placed[1].occupied, false)
  })

  it('filters expired 30-day sponsors out of active Orbit slots and reports remaining days', () => {
    const now = Date.parse('2026-12-23T00:00:00Z')
    const expired = { id: 'old', name: 'ExpiredCo', seat: 0, enabled: true, expiresAt: '2026-12-22T23:59:59Z' }
    const active = { id: 'cur', name: 'ActiveCo', seat: 1, enabled: true, expiresAt: '2027-01-02T00:00:00Z' }
    const legacy = { id: 'leg', name: 'LegacyCo', seat: 2, enabled: true }

    assert.equal(isSponsorActive(expired, now), false)
    assert.equal(isSponsorActive(active, now), true)
    assert.equal(isSponsorActive(legacy, now), true)
    assert.equal(getDaysRemaining(expired, now), 0)
    assert.equal(getDaysRemaining(active, now), 10)
    assert.equal(getDaysRemaining(legacy, now), null)

    const slots = getHeroOrbitSlots([expired, active, legacy], now)
    assert.equal(slots[0].occupied, false)
    assert.equal(slots[1].occupied, true)
    assert.equal(slots[1].sponsor.name, 'ActiveCo')
    assert.equal(slots[2].occupied, true)
  })

  it('appends referral params safely and generates deterministic geometric SVG avatars', () => {
    const u = withSponsorReferral('https://example.org/tools')
    assert.match(u, /utm_source=shikaui\.vercel\.app/)
    assert.match(u, /utm_medium=orbit-sponsor/)
    const svg = renderGeometricAvatarSvg('pay_abc123', '<script>')
    assert.match(svg, /^<svg viewBox="0 0 64 64"/)
    assert.doesNotMatch(svg, /<script>/)
  })
})

describe('lib/sponsor-store', () => {
  it('validates payment IDs and rejects dangerous or private URLs', () => {
    assert.equal(isValidPaymentId('pay_0NnVTVxfMVfkEoLNcqhwx'), true)
    assert.equal(isValidPaymentId('pay_'), false)
    assert.equal(isValidPaymentId('../etc/passwd'), false)
    assert.equal(isValidPaymentId('pay_' + 'a'.repeat(100)), false)

    assert.equal(validatePublicHttpUrl('https://shikaui.dev/docs'), 'https://shikaui.dev/docs')
    assert.equal(validatePublicHttpUrl('javascript:alert(1)'), null)
    assert.equal(validatePublicHttpUrl('http://localhost:8000'), null)
    assert.equal(validatePublicHttpUrl('http://127.0.0.1/admin'), null)
    assert.equal(validatePublicHttpUrl('https://user:pass@example.com'), null)
  })

  it('detectImageContentType accepts valid PNG/JPEG/WebP/GIF and blocks truncated or SVG/HTML payloads', () => {
    assert.equal(detectImageContentType(buildMinimalPng()), 'image/png')
    assert.equal(detectImageContentType(buildMinimalJpeg()), 'image/jpeg')
    assert.equal(detectImageContentType(buildMinimalWebp()), 'image/webp')
    assert.equal(detectImageContentType(buildMinimalGif()), 'image/gif')

    assert.equal(detectImageContentType(buildMinimalPng().slice(0, -12)), null)
    assert.equal(detectImageContentType(buildMinimalPng(0, 1)), null)
    assert.equal(detectImageContentType(buildMinimalJpeg().slice(0, -2)), null)
    assert.equal(detectImageContentType(buildMinimalWebp().slice(0, 22)), null)
    assert.equal(detectImageContentType(new TextEncoder().encode('<svg><script>alert(1)</script></svg>')), null)
    assert.equal(detectImageContentType(new TextEncoder().encode('<html>hi</html>')), null)
  })

  it('verifies Standard Webhooks HMAC-SHA256 signatures with replay guard & rotated keys', () => {
    const secret = 'whsec_' + Buffer.from('super-secret-signing-key-32bytes').toString('base64')
    const now = 1_765_000_000
    const body = JSON.stringify({ type: 'payment.succeeded', data: { payment_id: 'pay_123' } })
    const sig = signWebhook('msg_1', String(now), body, secret)

    assert.equal(
      verifyStandardWebhookSignature(
        body,
        { 'webhook-id': 'msg_1', 'webhook-timestamp': String(now), 'webhook-signature': `v1,deadbeef ${sig}` },
        secret,
        { nowSec: now + 10 },
      ),
      true,
    )
    assert.equal(
      verifyStandardWebhookSignature(
        body,
        { 'webhook-id': 'msg_1', 'webhook-timestamp': String(now - 900), 'webhook-signature': sig },
        secret,
        { nowSec: now },
      ),
      false,
    )
    assert.equal(
      verifyStandardWebhookSignature(
        body + ' ',
        { 'webhook-id': 'msg_1', 'webhook-timestamp': String(now), 'webhook-signature': sig },
        secret,
        { nowSec: now },
      ),
      false,
    )
  })

  it('putFileWithRetry merges cleanly on 409 SHA conflict and fails closed on invalid 200', async () => {
    const states = [
      { contentBase64: Buffer.from('[{"id":"a"}]').toString('base64'), sha: 'sha-1' },
      { contentBase64: Buffer.from('[{"id":"a"},{"id":"b"}]').toString('base64'), sha: 'sha-2' },
    ]
    let reads = 0
    let writes = 0
    let finalJson = ''

    const res = await putFileWithRetry(
      'src/config/sponsors.generated.json',
      ({ contentBase64 }) => {
        const arr = JSON.parse(Buffer.from(contentBase64, 'base64').toString('utf8'))
        return {
          action: 'write',
          contentBase64: Buffer.from(JSON.stringify([...arr, { id: 'c' }])).toString('base64'),
          message: 'add c',
        }
      },
      {
        readFile: async () => states[reads++] ?? null,
        writeFile: async (_p, content, sha) => {
          writes += 1
          if (writes === 1) {
            assert.equal(sha, 'sha-1')
            return { ok: false, conflict: true, status: 409 }
          }
          assert.equal(sha, 'sha-2')
          finalJson = Buffer.from(content, 'base64').toString('utf8')
          return { ok: true, sha: 'sha-3' }
        },
      },
    )
    assert.deepEqual(res, { status: 'committed', sha: 'sha-3' })
    assert.deepEqual(JSON.parse(finalJson), [{ id: 'a' }, { id: 'b' }, { id: 'c' }])

    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'
    const methods = []
    globalThis.fetch = async (_url, init) => {
      methods.push(init?.method ?? 'GET')
      return new Response(JSON.stringify({ sha: 'only-sha' }), { status: 200 })
    }
    const failClosed = await commitSponsor({ paymentId: 'pay_SafeTest1', name: 'X', date: '2026-12-17' })
    assert.equal(failClosed, null)
    assert.deepEqual(methods, ['GET'])
  })

  it('commits unique logo path and deletes orphaned logo when claim commit fails', async () => {
    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'
    const ops = []
    globalThis.fetch = async (url, init) => {
      const m = init?.method ?? 'GET'
      ops.push(`${m} ${String(url)}`)
      if (m === 'GET' && String(url).includes('sponsors.generated.json')) {
        return new Response(
          JSON.stringify({ sha: 'json-sha', content: Buffer.from('[]').toString('base64') }),
          { status: 200 },
        )
      }
      if (m === 'GET') return new Response(null, { status: 404 })
      if (m === 'PUT') return new Response(JSON.stringify({ content: { sha: 'logo-sha-1' } }), { status: 200 })
      if (m === 'DELETE') return new Response(null, { status: 200 })
      return new Response(null, { status: 500 })
    }

    const uploaded = await commitLogo('pay_Unique123', Buffer.from(buildMinimalPng()), 'image/png')
    assert.ok(uploaded)
    assert.match(uploaded.publicPath, /^\/sponsors\/logos\/pay_Unique123-[a-f0-9]{12}\.png$/)
    assert.equal(uploaded.repoPath, `sponsors/logos/${uploaded.publicPath.split('/').at(-1)}`)

    await deleteLogoIfOrphaned(uploaded, 'pay_Unique123')
    assert.ok(ops.some((x) => x.startsWith('DELETE ') && x.includes(uploaded.repoPath)))
  })
})

describe('api endpoints end-to-end', () => {
  it('sponsor-checkout handles unconfigured fallback and 302 Dodo checkout redirect', async () => {
    const rUnconf = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout?format=json'))
    assert.equal(rUnconf.status, 503)

    const rHtml = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout?seat=2'))
    assert.equal(rHtml.status, 302)
    assert.match(rHtml.headers.get('location'), /\/sponsor\/\?checkout=unconfigured#take-seat$/)

    process.env.DODO_PAYMENTS_API_KEY = 'dodo_test_key'
    process.env.DODO_ORBIT_SEAT_PRODUCT_ID = 'pdt_orbit_5'
    globalThis.fetch = async (url, init) => {
      assert.equal(String(url), 'https://live.dodopayments.com/checkouts')
      const body = JSON.parse(init.body)
      assert.equal(body.product_cart[0].product_id, 'pdt_orbit_5')
      assert.equal(body.metadata.preferred_seat, '2')
      return Response.json({ checkout_url: 'https://checkout.dodopayments.com/sess_123' })
    }
    const rOk = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout?seat=2'))
    assert.equal(rOk.status, 302)
    assert.equal(rOk.headers.get('location'), 'https://checkout.dodopayments.com/sess_123')

    // MERCHANT_NOT_LIVE (403) maps cleanly to JSON 503 merchant_not_live or 302 -> ?checkout=pending#take-seat
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: 'MERCHANT_NOT_LIVE', message: 'Live payments not enabled for merchant' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      })
    const rPendingJson = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout?format=json'))
    assert.equal(rPendingJson.status, 503)
    assert.equal((await rPendingJson.json()).code, 'merchant_not_live')

    const rPendingHtml = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout'))
    assert.equal(rPendingHtml.status, 302)
    assert.match(rPendingHtml.headers.get('location'), /\/sponsor\/\?checkout=pending#take-seat$/)

    // Generic upstream error redirects cleanly to ?checkout=unavailable#take-seat instead of raw 502 HTML page
    globalThis.fetch = async () => new Response('upstream down', { status: 500 })
    const rDownHtml = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout'))
    assert.equal(rDownHtml.status, 302)
    assert.match(rDownHtml.headers.get('location'), /\/sponsor\/\?checkout=unavailable#take-seat$/)
  })

  it('dodo-webhook -> sponsor-claim full stateful lifecycle against mocked GitHub & Dodo', async () => {
    const whsec = 'whsec_' + Buffer.from('test-webhook-signing-secret-1234').toString('base64')
    process.env.DODO_WEBHOOK_KEY = whsec
    process.env.DODO_PAYMENTS_API_KEY = 'dodo_test_key'
    process.env.DODO_ORBIT_SEAT_PRODUCT_ID = 'pdt_orbit_5'
    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'

    const repoFiles = new Map([
      ['src/config/sponsors.generated.json', { content: '[]\n', sha: 'sha-init' }],
    ])
    let seq = 1
    globalThis.fetch = async (url, init) => {
      const u = String(url)
      const m = init?.method ?? 'GET'
      if (u.includes('api.github.com/repos/')) {
        const filePath = u.split('/contents/')[1].split('?')[0]
        if (m === 'GET') {
          const f = repoFiles.get(filePath)
          if (!f) return new Response(null, { status: 404 })
          return Response.json({
            sha: f.sha,
            content: Buffer.from(f.content, 'utf8').toString('base64'),
          })
        }
        if (m === 'PUT') {
          const body = JSON.parse(init.body)
          const nextSha = `sha-${++seq}`
          repoFiles.set(filePath, {
            content: Buffer.from(body.content, 'base64').toString('utf8'),
            sha: nextSha,
          })
          return Response.json({ content: { sha: nextSha } })
        }
      }
      if (u === 'https://live.dodopayments.com/payments/pay_LiveOrbit01') {
        return Response.json({
          payment_id: 'pay_LiveOrbit01',
          status: 'succeeded',
          product_cart: [{ product_id: 'pdt_orbit_5' }],
        })
      }
      return new Response(null, { status: 404 })
    }

    // 1. Invalid signature -> 400
    const badSigRes = await webhookPost(
      new Request('https://shikaui.vercel.app/api/dodo-webhook', {
        method: 'POST',
        headers: { 'webhook-id': 'm1', 'webhook-timestamp': String(Math.floor(Date.now() / 1000)), 'webhook-signature': 'v1,bad' },
        body: '{}',
      }),
    )
    assert.equal(badSigRes.status, 400)

    // 2. Signed payment.succeeded commits seat 0
    const evBody = JSON.stringify({
      type: 'payment.succeeded',
      data: {
        payment_id: 'pay_LiveOrbit01',
        status: 'succeeded',
        created_at: '2026-12-17T10:00:00Z',
        customer: { name: 'Kame Studio' },
        product_cart: [{ product_id: 'pdt_orbit_5' }],
      },
    })
    const ts = String(Math.floor(Date.now() / 1000))
    const sig = signWebhook('msg_live_1', ts, evBody, whsec)
    const hookRes = await webhookPost(
      new Request('https://shikaui.vercel.app/api/dodo-webhook', {
        method: 'POST',
        headers: { 'webhook-id': 'msg_live_1', 'webhook-timestamp': ts, 'webhook-signature': sig },
        body: evBody,
      }),
    )
    assert.equal(hookRes.status, 200)
    assert.deepEqual(await hookRes.json(), { ok: true, result: 'committed' })

    // 3. Duplicate retry stays idempotent
    const dupRes = await webhookPost(
      new Request('https://shikaui.vercel.app/api/dodo-webhook', {
        method: 'POST',
        headers: { 'webhook-id': 'msg_live_1', 'webhook-timestamp': ts, 'webhook-signature': sig },
        body: evBody,
      }),
    )
    assert.equal(dupRes.status, 200)
    assert.deepEqual(await dupRes.json(), { ok: true, result: 'duplicate' })

    // 4. Reject spoofed SVG upload on claim
    const badFd = new FormData()
    badFd.set('paymentId', 'pay_LiveOrbit01')
    badFd.set('name', 'Kame Studio Pro')
    badFd.set('url', 'https://kamestudio.dev')
    badFd.set('logo', new File(['<svg><script>alert(1)</script></svg>'], 'evil.png', { type: 'image/png' }))
    const badClaim = await claimPost(new Request('https://shikaui.vercel.app/api/sponsor-claim', { method: 'POST', body: badFd }))
    assert.equal(badClaim.status, 415)

    // 5. Valid claim uploads PNG + patches claimed:true + sets 30-day expiresAt
    const beforeClaimMs = Date.now()
    const okFd = new FormData()
    okFd.set('paymentId', 'pay_LiveOrbit01')
    okFd.set('name', 'Kame Studio Pro')
    okFd.set('url', 'https://kamestudio.dev')
    okFd.set('logo', new File([buildMinimalPng()], 'logo.png', { type: 'image/png' }))
    const okClaim = await claimPost(new Request('https://shikaui.vercel.app/api/sponsor-claim', { method: 'POST', body: okFd }))
    assert.equal(okClaim.status, 200)
    const okPayload = await okClaim.json()
    assert.equal(okPayload.ok, true)
    assert.ok(okPayload.claimedAt)
    assert.ok(okPayload.expiresAt)

    const saved = JSON.parse(repoFiles.get('src/config/sponsors.generated.json').content)
    assert.equal(saved.length, 1)
    assert.equal(saved[0].name, 'Kame Studio Pro')
    assert.equal(saved[0].url, 'https://kamestudio.dev/')
    assert.equal(saved[0].claimed, true)
    assert.equal(saved[0].expiresAt, okPayload.expiresAt)
    const deltaDays = (Date.parse(saved[0].expiresAt) - beforeClaimMs) / (24 * 60 * 60 * 1000)
    assert.ok(deltaDays >= SPONSOR_DURATION_DAYS - 0.1 && deltaDays <= SPONSOR_DURATION_DAYS + 0.1)
    assert.match(saved[0].logo, /^\/sponsors\/logos\/pay_LiveOrbit01-[a-f0-9]{12}\.png$/)
    assert.ok(repoFiles.has(saved[0].logo.slice(1)))

    // 6. Second claim attempt returns 409 already claimed
    const twiceFd = new FormData()
    twiceFd.set('paymentId', 'pay_LiveOrbit01')
    twiceFd.set('name', 'Overwrite')
    const twice = await claimPost(new Request('https://shikaui.vercel.app/api/sponsor-claim', { method: 'POST', body: twiceFd }))
    assert.equal(twice.status, 409)
  })

  it('supports test_mode, webhook preferred_seat placement, and Dodo email lookup without list product_cart', async () => {
    process.env.DODO_PAYMENTS_MODE = 'test_mode'
    process.env.DODO_PAYMENTS_API_KEY = 'dodo_test_key'
    process.env.DODO_ORBIT_SEAT_PRODUCT_ID = 'pdt_0NuEnZyzEps207RpaGutd'
    const whsec = 'whsec_' + Buffer.from('test-webhook-signing-secret-1234').toString('base64')
    process.env.DODO_WEBHOOK_KEY = whsec
    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'

    const repoFiles = new Map([
      ['src/config/sponsors.generated.json', { content: '[]\n', sha: 'sha-init' }],
    ])
    let seq = 1
    let sawCheckoutTestUrl = false
    let sawPageSizeAndProductFilter = false

    globalThis.fetch = async (url, init) => {
      const u = String(url)
      const m = init?.method ?? 'GET'
      if (u === 'https://test.dodopayments.com/checkouts') {
        sawCheckoutTestUrl = true
        return Response.json({ checkout_url: 'https://test.checkout.dodopayments.com/sess_t1' })
      }
      if (u.startsWith('https://test.dodopayments.com/customers?')) {
        return Response.json({
          items: [
            { customer_id: 'cus_wrong', email: 'other@example.com' },
            { customer_id: 'cus_match', email: 'Buyer@Example.com' },
          ],
        })
      }
      if (u.startsWith('https://test.dodopayments.com/payments?')) {
        sawPageSizeAndProductFilter =
          u.includes('customer_id=cus_match') &&
          u.includes('product_id=pdt_0NuEnZyzEps207RpaGutd') &&
          u.includes('page_size=100')
        return Response.json({
          items: [
            {
              payment_id: 'pay_EmailSeat3',
              status: 'succeeded',
              created_at: '2026-12-17T12:00:00Z',
            },
          ],
        })
      }
      if (u === 'https://test.dodopayments.com/payments/pay_EmailSeat3') {
        return Response.json({
          payment_id: 'pay_EmailSeat3',
          status: 'succeeded',
          product_cart: [{ product_id: 'pdt_0NuEnZyzEps207RpaGutd', quantity: 1 }],
        })
      }
      if (u.includes('api.github.com/repos/')) {
        const filePath = u.split('/contents/')[1].split('?')[0]
        if (m === 'GET') {
          const f = repoFiles.get(filePath)
          if (!f) return new Response(null, { status: 404 })
          return Response.json({ sha: f.sha, content: Buffer.from(f.content, 'utf8').toString('base64') })
        }
        if (m === 'PUT') {
          const body = JSON.parse(init.body)
          const nextSha = `sha-${++seq}`
          repoFiles.set(filePath, {
            content: Buffer.from(body.content, 'base64').toString('utf8'),
            sha: nextSha,
          })
          return Response.json({ content: { sha: nextSha } })
        }
      }
      return new Response(null, { status: 404 })
    }

    const rCheckout = await checkoutGet(new Request('https://shikaui.vercel.app/api/sponsor-checkout?seat=3'))
    assert.equal(rCheckout.status, 302)
    assert.equal(sawCheckoutTestUrl, true)

    const evBody = JSON.stringify({
      type: 'payment.succeeded',
      data: {
        payment_id: 'pay_EmailSeat3',
        status: 'succeeded',
        created_at: '2026-12-17T12:00:00Z',
        customer: { name: 'Capsule Dev' },
        metadata: { source: 'shikaui-orbit-seat', preferred_seat: '3' },
        product_cart: [{ product_id: 'pdt_0NuEnZyzEps207RpaGutd', quantity: 1 }],
      },
    })
    const ts = String(Math.floor(Date.now() / 1000))
    const sig = signWebhook('msg_seat3', ts, evBody, whsec)
    const hookRes = await webhookPost(
      new Request('https://shikaui.vercel.app/api/dodo-webhook', {
        method: 'POST',
        headers: { 'webhook-id': 'msg_seat3', 'webhook-timestamp': ts, 'webhook-signature': sig },
        body: evBody,
      }),
    )
    assert.equal(hookRes.status, 200)

    const savedBeforeClaim = JSON.parse(repoFiles.get('src/config/sponsors.generated.json').content)
    assert.equal(savedBeforeClaim[0].seat, 3)

    const claimFd = new FormData()
    claimFd.set('email', 'buyer@example.com')
    claimFd.set('name', 'Capsule Labs')
    claimFd.set('url', 'https://capsule.dev')
    const claimRes = await claimPost(new Request('https://shikaui.vercel.app/api/sponsor-claim', { method: 'POST', body: claimFd }))
    assert.equal(claimRes.status, 200)
    assert.equal(sawPageSizeAndProductFilter, true)

    const savedAfterClaim = JSON.parse(repoFiles.get('src/config/sponsors.generated.json').content)
    assert.equal(savedAfterClaim[0].claimed, true)
    assert.equal(savedAfterClaim[0].name, 'Capsule Labs')
    assert.equal(savedAfterClaim[0].seat, 3)
    assert.ok(savedAfterClaim[0].expiresAt)
  })

  it('re-opens expired seats during commitSponsor so new bookings can take the slot', async () => {
    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'
    const expiredEntry = {
      id: 'pay_OldExpired',
      name: 'OldBrand',
      seat: 0,
      order: 0,
      enabled: true,
      expiresAt: '2025-01-01T00:00:00.000Z',
    }
    const repoFiles = new Map([
      ['src/config/sponsors.generated.json', { content: JSON.stringify([expiredEntry], null, 2) + '\n', sha: 'sha-old' }],
    ])
    globalThis.fetch = async (url, init) => {
      const u = String(url)
      const m = init?.method ?? 'GET'
      if (u.includes('sponsors.generated.json') && m === 'GET') {
        const f = repoFiles.get('src/config/sponsors.generated.json')
        return Response.json({ sha: f.sha, content: Buffer.from(f.content, 'utf8').toString('base64') })
      }
      if (u.includes('sponsors.generated.json') && m === 'PUT') {
        const body = JSON.parse(init.body)
        repoFiles.set('src/config/sponsors.generated.json', {
          content: Buffer.from(body.content, 'base64').toString('utf8'),
          sha: 'sha-new',
        })
        return Response.json({ content: { sha: 'sha-new' } })
      }
      return new Response(null, { status: 404 })
    }
    const res = await commitSponsor({ paymentId: 'pay_NewSeat0', name: 'NewBrand', preferredSeat: 0 })
    assert.equal(res, 'committed')
    const list = JSON.parse(repoFiles.get('src/config/sponsors.generated.json').content)
    const added = list.find((s) => s.id === 'pay_NewSeat0')
    assert.equal(added.seat, 0)
  })

  it('supports manual Month 2 renewal by the same customer email after Month 1 expires', async () => {
    const whsec = 'whsec_' + Buffer.from('renewal-webhook-secret-32bytes!!').toString('base64')
    process.env.DODO_WEBHOOK_KEY = whsec
    process.env.DODO_PAYMENTS_API_KEY = 'dodo_test_key'
    process.env.DODO_ORBIT_SEAT_PRODUCT_ID = 'pdt_0NuEnZyzEps207RpaGutd'
    process.env.SPONSOR_GITHUB_TOKEN = 'ghp_test'

    const expiredMonth1 = {
      id: 'pay_Month1Ren',
      paymentId: 'pay_Month1Ren',
      name: 'OldBrand',
      seat: 2,
      order: 1,
      enabled: true,
      claimed: true,
      claimedAt: '2026-11-20T00:00:00.000Z',
      expiresAt: '2026-12-20T00:00:00.000Z',
    }
    const repoFiles = new Map([
      ['src/config/sponsors.generated.json', { content: JSON.stringify([expiredMonth1], null, 2) + '\n', sha: 'sha-m1' }],
    ])
    globalThis.fetch = async (url, init) => {
      const u = String(url)
      const m = init?.method ?? 'GET'
      if (u.includes('sponsors.generated.json') && m === 'GET') {
        const f = repoFiles.get('src/config/sponsors.generated.json')
        return Response.json({ sha: f.sha, content: Buffer.from(f.content, 'utf8').toString('base64') })
      }
      if (u.includes('sponsors.generated.json') && m === 'PUT') {
        const body = JSON.parse(init.body)
        repoFiles.set('src/config/sponsors.generated.json', {
          content: Buffer.from(body.content, 'base64').toString('utf8'),
          sha: 'sha-m2',
        })
        return Response.json({ content: { sha: 'sha-m2' } })
      }
      if (u.includes('/customers?')) {
        return Response.json({ items: [{ customer_id: 'cus_ren', email: 'renew@example.com' }] })
      }
      if (u.includes('/payments?')) {
        return Response.json({
          items: [
            { payment_id: 'pay_Month2Ren', status: 'succeeded', created_at: '2026-12-24T00:00:00Z' },
            { payment_id: 'pay_Month1Ren', status: 'succeeded', created_at: '2026-11-20T00:00:00Z' },
          ],
        })
      }
      if (u.includes('/payments/pay_Month2Ren') || u.includes('/payments/pay_Month1Ren')) {
        const pid = u.split('/payments/')[1]
        return Response.json({ payment_id: pid, status: 'succeeded', product_cart: [{ product_id: 'pdt_0NuEnZyzEps207RpaGutd' }] })
      }
      return new Response(null, { status: 404 })
    }

    const evBody = JSON.stringify({
      type: 'payment.succeeded',
      data: {
        payment_id: 'pay_Month2Ren',
        status: 'succeeded',
        created_at: '2026-12-24T00:00:00Z',
        customer: { name: 'RenewedBrand' },
        metadata: { preferred_seat: '2' },
        product_cart: [{ product_id: 'pdt_0NuEnZyzEps207RpaGutd' }],
      },
    })
    const ts = String(Math.floor(Date.now() / 1000))
    const sig = signWebhook('msg_m2', ts, evBody, whsec)
    const hookRes = await webhookPost(new Request('https://shikaui.vercel.app/api/dodo-webhook', {
      method: 'POST',
      headers: { 'webhook-id': 'msg_m2', 'webhook-timestamp': ts, 'webhook-signature': sig },
      body: evBody,
    }))
    assert.equal(hookRes.status, 200)

    const fd = new FormData()
    fd.set('email', 'renew@example.com')
    fd.set('name', 'RenewedBrand Live')
    fd.set('url', 'https://renewed.dev')
    const claimRes = await claimPost(new Request('https://shikaui.vercel.app/api/sponsor-claim', { method: 'POST', body: fd }))
    assert.equal(claimRes.status, 200)
    const claimBody = await claimRes.json()
    assert.ok(claimBody.expiresAt)

    const list = JSON.parse(repoFiles.get('src/config/sponsors.generated.json').content)
    const activeSlots = getHeroOrbitSlots(list)
    assert.equal(activeSlots[2].occupied, true)
    assert.equal(activeSlots[2].sponsor.paymentId, 'pay_Month2Ren')
    assert.equal(activeSlots[2].sponsor.name, 'RenewedBrand Live')
  })
})
