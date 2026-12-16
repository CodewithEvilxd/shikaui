/* Creates a Dodo hosted checkout session for a $5 Orbit Supporter Spot and
   redirects the visitor directly (302) without bundling any client SDK. */

import { getOrbitSeatProductId } from '../config/sponsors.mjs'
import { checkRateLimit, getClientIp } from '../lib/rate-limit.mjs'
import { getDodoBase } from '../lib/sponsor-store.mjs'

function unconfiguredResponse(request) {
  const url = new URL(request.url)
  const wantsJson =
    url.searchParams.get('format') === 'json' ||
    (request.headers.get('accept') || '').includes('application/json')
  if (wantsJson) {
    return Response.json(
      { error: 'Sponsor checkout is not configured yet.', code: 'unconfigured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  const fallback = new URL('/sponsor/?checkout=unconfigured#take-seat', url.origin)
  return Response.redirect(fallback.toString(), 302)
}

export async function GET(request) {
  const ip = getClientIp(request)
  if (!checkRateLimit(ip)) {
    return Response.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } },
    )
  }

  const apiKey = process.env.DODO_PAYMENTS_API_KEY
  const productId = getOrbitSeatProductId()
  if (!apiKey || !productId) {
    return unconfiguredResponse(request)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000)

  try {
    const reqUrl = new URL(request.url)
    const seatHint = reqUrl.searchParams.get('seat')?.trim()
    const returnUrl = new URL('/sponsor/claim/', reqUrl.origin).toString()

    const response = await fetch(`${getDodoBase()}/checkouts`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product_cart: [{ product_id: productId, quantity: 1 }],
        return_url: returnUrl,
        metadata: {
          source: 'shikaui-orbit-seat',
          ...(seatHint && /^[0-5]$/.test(seatHint) ? { preferred_seat: seatHint } : {}),
        },
      }),
    })

    if (!response.ok) {
      const text = await response.text().catch(() => '')
      console.error(`sponsor-checkout: dodo responded ${response.status}`, text)
      return new Response('Checkout could not be created. Try again.', {
        status: 502,
        headers: { 'Cache-Control': 'no-store' },
      })
    }

    const data = await response.json()
    if (!data?.checkout_url) {
      return new Response('Checkout could not be created. Try again.', {
        status: 502,
        headers: { 'Cache-Control': 'no-store' },
      })
    }

    return new Response(null, {
      status: 302,
      headers: {
        Location: data.checkout_url,
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    console.error('sponsor-checkout:', error)
    return new Response('Checkout could not be created. Try again.', {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
    })
  } finally {
    clearTimeout(timeout)
  }
}
