/* Creates a Dodo hosted checkout session for a $5 Orbit Supporter Spot and
   redirects the visitor directly (302) without bundling any client SDK. */

import { getOrbitSeatProductId } from '../src/config/sponsors.mjs'
import { checkRateLimit, getClientIp } from '../src/lib/rate-limit.mjs'
import { getDodoBase } from '../src/lib/sponsor-store.mjs'

function wantsJsonResponse(request) {
  const url = new URL(request.url)
  return (
    url.searchParams.get('format') === 'json' ||
    (request.headers.get('accept') || '').includes('application/json')
  )
}

function checkoutFallbackResponse(request, { status, code, message, queryValue }) {
  if (wantsJsonResponse(request)) {
    return Response.json(
      { error: message, code },
      { status, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  const url = new URL(request.url)
  const fallback = new URL(`/sponsor/?checkout=${encodeURIComponent(queryValue)}#take-seat`, url.origin)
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
    return checkoutFallbackResponse(request, {
      status: 503,
      code: 'unconfigured',
      message: 'Sponsor checkout is not configured yet.',
      queryValue: 'unconfigured',
    })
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
      let errCode = ''
      try { errCode = JSON.parse(text)?.code || '' } catch {}
      console.error(`sponsor-checkout: dodo responded ${response.status}`, text)
      const isNotLive = response.status === 403 && errCode === 'MERCHANT_NOT_LIVE'
      return checkoutFallbackResponse(request, {
        status: isNotLive ? 503 : 502,
        code: isNotLive ? 'merchant_not_live' : 'checkout_unavailable',
        message: isNotLive
          ? 'Live payments are not enabled for this merchant yet.'
          : 'Checkout could not be created. Try again.',
        queryValue: isNotLive ? 'pending' : 'unavailable',
      })
    }

    const data = await response.json()
    if (!data?.checkout_url) {
      return checkoutFallbackResponse(request, {
        status: 502,
        code: 'checkout_unavailable',
        message: 'Checkout could not be created. Try again.',
        queryValue: 'unavailable',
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
    return checkoutFallbackResponse(request, {
      status: 502,
      code: 'checkout_unavailable',
      message: 'Checkout could not be created. Try again.',
      queryValue: 'unavailable',
    })
  } finally {
    clearTimeout(timeout)
  }
}
