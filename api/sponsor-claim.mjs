/* Claim form backend: decorates an existing unclaimed paid seat with display
   name, verified https URL, and magic-byte-checked square logo (PNG/JPEG/WebP).
   Never trusts the client: re-verifies payment directly with Dodo API. */

import { getOrbitSeatProductId } from '../src/config/sponsors.mjs'
import { checkRateLimit, getClientIp } from '../src/lib/rate-limit.mjs'
import {
  commitLogo,
  commitSponsorClaim,
  deleteLogoIfOrphaned,
  detectImageContentType,
  getDodoBase,
  isValidPaymentId,
  resolveClaimablePayment,
  validatePublicHttpUrl,
} from '../src/lib/sponsor-store.mjs'

const MAX_LOGO_BYTES = 512 * 1024
const ACCEPTED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const NO_SEAT_MESSAGE =
  'We could not match that to a paid seat. Check the details and try again.'

function errorJson(message, status, code) {
  return Response.json(
    code ? { error: message, code } : { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

async function dodoGet(path, apiKey) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000)
  try {
    return await fetch(`${getDodoBase()}${path}`, {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}` },
    })
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function listItems(data) {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object' && Array.isArray(data.items)) {
    return data.items
  }
  return []
}

function hasOrbitSeat(payment, productId) {
  if (!productId) return false
  const cart = payment?.product_cart
  return (
    Array.isArray(cart) &&
    cart.some((item) => item && item.product_id === productId)
  )
}

async function findPaidPaymentsByEmail(email, apiKey, productId) {
  const custRes = await dodoGet(`/customers?email=${encodeURIComponent(email)}&page_size=20`, apiKey)
  if (!custRes?.ok) return []
  const customers = listItems(await custRes.json().catch(() => null))
  const exactCustomer =
    customers.find((c) => String(c?.email ?? '').trim().toLowerCase() === email) ?? customers[0]
  const customerId = exactCustomer?.customer_id
  if (typeof customerId !== 'string') return []

  const payRes = await dodoGet(
    `/payments?customer_id=${encodeURIComponent(customerId)}&product_id=${encodeURIComponent(productId)}&status=succeeded&page_size=100`,
    apiKey,
  )
  if (!payRes?.ok) return []
  const payments = listItems(await payRes.json().catch(() => null))
    .filter((p) => isValidPaymentId(p?.payment_id))
    .sort((a, b) =>
      String(b.created_at ?? b.payment_time ?? '').localeCompare(
        String(a.created_at ?? a.payment_time ?? ''),
      ),
    )

  const verifiedIds = []
  for (const p of payments) {
    if (Array.isArray(p.product_cart)) {
      if (hasOrbitSeat(p, productId)) verifiedIds.push(p.payment_id)
      continue
    }
    const detailRes = await dodoGet(`/payments/${encodeURIComponent(p.payment_id)}`, apiKey)
    if (!detailRes?.ok) continue
    const detail = await detailRes.json().catch(() => null)
    if (detail?.status === 'succeeded' && hasOrbitSeat(detail, productId)) {
      verifiedIds.push(p.payment_id)
    }
  }
  return verifiedIds
}

async function verifyPayment(paymentId, apiKey, productId) {
  if (!apiKey || !productId) {
    return { error: 'Payments are not configured.', status: 503 }
  }
  if (!isValidPaymentId(paymentId)) {
    return { error: 'A valid payment id is required.', status: 400 }
  }
  const response = await dodoGet(`/payments/${encodeURIComponent(paymentId)}`, apiKey)
  if (!response) {
    return { error: 'The payment could not be verified. Try again.', status: 502 }
  }
  if (response.status === 404) {
    return { error: NO_SEAT_MESSAGE, status: 409, code: 'not-registered' }
  }
  if (!response.ok) {
    return { error: 'The payment could not be verified. Try again.', status: 502 }
  }
  const payment = await response.json().catch(() => null)
  if (!payment || typeof payment !== 'object') {
    return { error: 'The payment could not be verified. Try again.', status: 502 }
  }
  if (payment.status !== 'succeeded') {
    return { error: 'This payment has not completed yet.', status: 409 }
  }
  if (!hasOrbitSeat(payment, productId)) {
    return { error: NO_SEAT_MESSAGE, status: 409, code: 'not-registered' }
  }
  return null
}

export async function POST(request) {
  const ip = getClientIp(request)
  if (!checkRateLimit(ip)) {
    return errorJson('Too many requests. Please slow down.', 429)
  }

  let form
  try {
    form = await request.formData()
  } catch {
    return errorJson('Invalid form submission.', 400)
  }

  const paymentIdInput = String(form.get('paymentId') ?? '').trim()
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return errorJson('That email address does not look valid.', 400)
  }
  if (paymentIdInput && !isValidPaymentId(paymentIdInput)) {
    return errorJson('A valid payment id is required.', 400)
  }
  if (!paymentIdInput && !email) {
    return errorJson(
      'Add the email you paid with, or the payment id from your receipt.',
      400,
    )
  }

  const name = String(form.get('name') ?? '').trim().slice(0, 60)
  const rawUrl = String(form.get('url') ?? '').trim().slice(0, 300)
  let url
  if (rawUrl) {
    const validated = validatePublicHttpUrl(rawUrl)
    if (!validated) {
      return errorJson('Please enter a valid public https:// or http:// URL.', 400)
    }
    url = validated
  }

  const logo = form.get('logo')
  const isUploadedLogo =
    logo !== null &&
    typeof logo === 'object' &&
    typeof logo.arrayBuffer === 'function' &&
    typeof logo.size === 'number'
  if (logo !== null && !isUploadedLogo) {
    return errorJson('Invalid logo upload.', 400)
  }
  let logoUpload = null
  if (isUploadedLogo && logo.size > 0) {
    if (logo.size > MAX_LOGO_BYTES) {
      return errorJson('Logos must be 512KB or smaller.', 413)
    }
    const bytes = Buffer.from(await logo.arrayBuffer())
    const detectedType = detectImageContentType(bytes)
    if (!detectedType || !ACCEPTED_LOGO_TYPES.includes(detectedType)) {
      return errorJson('Logos must be PNG, JPEG or WebP.', 415)
    }
    logoUpload = { bytes, contentType: detectedType }
  }

  const apiKey = process.env.DODO_PAYMENTS_API_KEY
  const productId = getOrbitSeatProductId()
  if (!apiKey || !productId) {
    if (!productId) console.error('sponsor-claim: DODO_ORBIT_SEAT_PRODUCT_ID is not set')
    return errorJson('Payments are not configured.', 503)
  }

  let candidates
  if (paymentIdInput) {
    const paymentError = await verifyPayment(paymentIdInput, apiKey, productId)
    if (paymentError) {
      return errorJson(paymentError.error, paymentError.status ?? 409, paymentError.code)
    }
    candidates = [paymentIdInput]
  } else {
    candidates = await findPaidPaymentsByEmail(email, apiKey, productId)
    if (!candidates.length) {
      return errorJson(NO_SEAT_MESSAGE, 409, 'not-registered')
    }
  }

  const resolved = await resolveClaimablePayment(candidates)
  if (resolved === 'not-found') {
    return errorJson(
      'Payment confirmed, but this Orbit seat is not registered yet (webhook sync takes 30–60s, or webhook has not reached /api/dodo-webhook). Wait a moment and try again.',
      409,
      'not-registered',
    )
  }
  if (resolved === 'already-claimed') {
    return errorJson('This seat has already been claimed.', 409)
  }
  if (!resolved || !resolved.paymentId) {
    return errorJson('The claim could not be saved. Try again.', 502)
  }
  const paymentId = resolved.paymentId

  const patch = {}
  if (name) patch.name = name
  if (url) patch.url = url

  let committedLogo = null
  if (logoUpload) {
    committedLogo = await commitLogo(
      paymentId,
      logoUpload.bytes,
      logoUpload.contentType,
    )
    if (!committedLogo) {
      return errorJson('The logo could not be saved. Try again.', 502)
    }
    patch.logo = committedLogo.publicPath
  }

  const result = await commitSponsorClaim(paymentId, patch)
  if (result === 'committed' || result?.status === 'committed') {
    const payload =
      result && typeof result === 'object'
        ? { ok: true, claimedAt: result.claimedAt, expiresAt: result.expiresAt }
        : { ok: true }
    return Response.json(payload, { status: 200 })
  }

  if (committedLogo) {
    await deleteLogoIfOrphaned(committedLogo, paymentId)
  }

  switch (result) {
    case 'not-found':
      return errorJson(
        'The seat is not registered yet. It appears a minute or two after payment, then you can claim it.',
        409,
        'not-registered',
      )
    case 'already-claimed':
      return errorJson('This seat has already been claimed.', 409)
    default:
      return errorJson('The claim could not be saved. Try again.', 502)
  }
}
