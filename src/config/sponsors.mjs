import { readFileSync } from 'node:fs'

export const SITE_URL = 'https://shikaui.vercel.app'
export const REPO_URL = 'https://github.com/codewithevilxd/shikaui'
export const OWNER_HANDLE = 'codewithevilxd'
export const HERO_ORBIT_SLOTS = 6

function loadGeneratedSponsors() {
  try {
    const raw = readFileSync(new URL('./sponsors.generated.json', import.meta.url), 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const sponsorTiers = [
  {
    id: 'orbit-seat',
    name: 'Orbit Supporter Spot',
    price: 5,
    duration: 'One-time, permanent',
    description:
      'Five dollars, once. Your logo (or geometric emblem) sits permanently in the hero Orbit Ring around the ShikaUI 200 core, plus /sponsor, /z-capsule, and /z-sakuga.',
    perks: [
      'Featured in one of 6 Orbit slots flanking the hero 200 core (and permanently listed on /sponsor)',
      'Direct clickable link to your site, repo, or profile with referral attribution',
      'One-time payment — zero subscriptions, never rotated out',
    ],
    order: 1,
    enabled: true,
  },
]

export const sponsorsSectionConfig = {
  label: 'Orbit Supporters',
  heading: 'Sponsors',
  description:
    'ShikaUI ships zero-dependency web components free forever. Orbit supporters keep builds, sprites, and hosting running:',
  thanks: 'Thank you for backing indie tooling.',
  supportLabel: 'Claim Orbit Seat',
  supportNote: 'One-time · Permanent',
  tiers: sponsorTiers,
}

export const sponsorPageConfig = {
  title: 'Sponsor the work.',
  tagline: 'Take an Orbit Seat around ShikaUI.',
  description:
    'All 200 Z-Capsule and Z-Sakuga components are hand-crafted with bundled WOFF2 fonts, Trazo vector SVGs, Canvas Sakuga physics, and procedural Web Audio — free and open under MIT. Five dollars once puts your brand or profile permanently in the Orbit Ring.',
  whyHeading: 'What a seat does',
  why: [
    {
      label: 'Keeps all 200 controls MIT & free',
      description:
        'Single-file Web Components you copy cleanly into any HTML, React, or Vue app with zero lock-in or ads.',
    },
    {
      label: 'Funds custom art & sound craft',
      description:
        'Covers sprite tooling, WOFF2 bundling, Web Audio synth engineering, domain, and CDN bills.',
    },
    {
      label: 'Accelerates Vol. 03 drops',
      description:
        'Direct indie backing keeps new visual packs and experimental interactive components shipping.',
    },
  ],
  tierHeading: 'One tier, one price',
  stepsHeading: 'How it works',
  steps: [
    {
      label: 'Take an Orbit seat',
      description: 'Dodo hosted checkout takes about a minute. $5 once, nothing recurring.',
    },
    {
      label: 'Customize your badge',
      description:
        'Right after checkout, add your display name, site link, and square logo on /sponsor/claim/.',
    },
    {
      label: 'Go live across ShikaUI',
      description:
        'A GitHub commit triggers a deploy and your tile lands permanently beside the 200 core.',
    },
  ],
  ctaHeading: 'Ready when you are.',
  ctaDescription:
    'One payment, zero subscription. Your Orbit seat stays up as long as ShikaUI does.',
}

export const sponsorSupportLinks = [
  {
    id: 'buy-me-a-coffee',
    label: 'Buy me a coffee',
    href: 'https://buymeacoffee.com/codewithevilxd',
    icon: 'coffee',
    order: 1,
    enabled: true,
  },
  {
    id: 'github-repo',
    label: 'Star on GitHub',
    href: REPO_URL,
    icon: 'github',
    order: 2,
    enabled: true,
  },
]

// Hand-edited featured or gifted seats live here (`seat: 0..5` optional).
// Paid seats from `/api/dodo-webhook` merge automatically from `sponsors.generated.json`.
export const sponsorsConfig = []

export function getOrbitSeatProductId() {
  return process.env.DODO_ORBIT_SEAT_PRODUCT_ID ?? ''
}

export function getAllSponsors(generatedOverride) {
  const generated = Array.isArray(generatedOverride) ? generatedOverride : loadGeneratedSponsors()
  return [...sponsorsConfig, ...generated].sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
}

export function getEnabledSponsors(generatedOverride) {
  return getAllSponsors(generatedOverride).filter((sponsor) => sponsor.enabled !== false)
}

export function getEnabledSupportLinks() {
  return sponsorSupportLinks
    .filter((link) => link.enabled !== false)
    .sort((a, b) => a.order - b.order)
}

export function withSponsorReferral(url) {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('utm_source', new URL(SITE_URL).hostname)
    parsed.searchParams.set('utm_medium', 'orbit-sponsor')
    return parsed.toString()
  } catch {
    return url
  }
}

/**
 * Returns the exact 6 Hero Orbit Slots (`0..2` left wing, `3..5` right wing around the 200 core).
 * Occupied seats fill sequentially (respecting explicit `seat` 0..5 when unoccupied); empty spots become
 * claimable `+` Orbit tiles so the symmetric 3 + [200] + 3 wing layout always stays balanced.
 */
export function getHeroOrbitSlots(generatedOverride) {
  const sponsors = getEnabledSponsors(generatedOverride)
  const slots = new Array(HERO_ORBIT_SLOTS).fill(null)

  const unplaced = []
  for (const sp of sponsors) {
    if (
      typeof sp.seat === 'number' &&
      Number.isInteger(sp.seat) &&
      sp.seat >= 0 &&
      sp.seat < HERO_ORBIT_SLOTS &&
      !slots[sp.seat]
    ) {
      slots[sp.seat] = { occupied: true, slotIndex: sp.seat, sponsor: sp }
    } else {
      unplaced.push(sp)
    }
  }

  for (const sp of unplaced) {
    const freeIdx = slots.findIndex((s) => s === null)
    if (freeIdx === -1) break
    slots[freeIdx] = { occupied: true, slotIndex: freeIdx, sponsor: sp }
  }

  for (let i = 0; i < HERO_ORBIT_SLOTS; i++) {
    if (!slots[i]) {
      slots[i] = { occupied: false, slotIndex: i, sponsor: null }
    }
  }

  return slots
}

/**
 * Zero-dependency deterministic geometric SVG emblem for unclaimed/logoless sponsors.
 */
export function renderGeometricAvatarSvg(seed, name = 'Sponsor') {
  const str = String(seed || name || 'shika')
  let hash = 2166136261
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619) >>> 0
  }
  const palettes = [
    ['#FFC629', '#EA580C', '#17150F'],
    ['#38BDF8', '#2563EB', '#FFFFFF'],
    ['#FB7185', '#E11D48', '#FFFFFF'],
    ['#34D399', '#059669', '#FFFFFF'],
    ['#A78BFA', '#6D28D9', '#FFFFFF'],
    ['#FBBF24', '#B45309', '#FFFFFF'],
  ]
  const [c1, c2, fg] = palettes[hash % palettes.length]
  const initial = (String(name).trim()[0] || 'S').toUpperCase()
  const rot = (hash % 5) * 18 - 36
  const gid = `orb_${hash.toString(36)}`
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#${gid})"/><circle cx="32" cy="32" r="22" fill="none" stroke="${fg}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="6 4" transform="rotate(${rot} 32 32)"/><text x="32" y="40" text-anchor="middle" font-family="Gabarito,system-ui,sans-serif" font-size="26" font-weight="800" fill="${fg}">${initial.replace(/[^A-Z0-9]/g, 'S')}</text></svg>`
}
