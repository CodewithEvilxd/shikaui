/* Dodo Payments webhook: the sole path that mints an Orbit Supporter seat.
   Verifies Standard Webhooks HMAC-SHA256 signature (`DODO_WEBHOOK_KEY`),
   checks `payment.succeeded` + `DODO_ORBIT_SEAT_PRODUCT_ID`, then commits a
   claimed:false record into `config/sponsors.generated.json` via GitHub API.
   Returns 500 on missing config or transient GitHub failures so Dodo retries. */

import { getOrbitSeatProductId } from '../src/config/sponsors.mjs'
import {
  commitSponsor,
  isValidPaymentId,
  verifyStandardWebhookSignature,
} from '../src/lib/sponsor-store.mjs'

export async function POST(request) {
  const webhookKey = process.env.DODO_WEBHOOK_KEY
  if (!webhookKey) {
    console.error('dodo-webhook: DODO_WEBHOOK_KEY is not set')
    return new Response('Webhook is not configured.', { status: 500 })
  }

  const rawBody = await request.text()
  const verified = verifyStandardWebhookSignature(
    rawBody,
    {
      'webhook-id': request.headers.get('webhook-id') ?? '',
      'webhook-signature': request.headers.get('webhook-signature') ?? '',
      'webhook-timestamp': request.headers.get('webhook-timestamp') ?? '',
    },
    webhookKey,
  )
  if (!verified) {
    console.error('dodo-webhook: signature verification failed')
    return new Response('Invalid signature.', { status: 400 })
  }

  let payload
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return new Response('Invalid payload.', { status: 400 })
  }

  if (payload?.type !== 'payment.succeeded') {
    return new Response(null, { status: 200 })
  }

  const data = payload.data
  const paymentId = data?.payment_id
  if (!data || !isValidPaymentId(paymentId) || data.status !== 'succeeded') {
    return new Response(null, { status: 200 })
  }

  const productId = getOrbitSeatProductId()
  if (!productId) {
    console.error('dodo-webhook: DODO_ORBIT_SEAT_PRODUCT_ID is not set')
    return new Response('Could not record the sponsor.', { status: 500 })
  }

  if (!data.product_cart?.some((item) => item?.product_id === productId)) {
    console.error(`dodo-webhook: payment ${paymentId} is not for the Orbit seat product`)
    return new Response(null, { status: 200 })
  }

  const result = await commitSponsor({
    paymentId,
    name: data.customer?.name?.trim().slice(0, 60) || 'Orbit Supporter',
    preferredSeat: data.metadata?.preferred_seat,
    date:
      typeof data.created_at === 'string' && data.created_at.length >= 10
        ? data.created_at.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
  })

  if (!result) {
    return new Response('Could not record the sponsor.', { status: 500 })
  }

  return Response.json({ ok: true, result }, { status: 200 })
}
