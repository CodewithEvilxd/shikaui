import { readFileSync } from 'node:fs'

export const SITE_URL = 'https://shikaui.vercel.app'
export const REPO_URL = 'https://github.com/codewithevilxd/shikaui'
export const PUBLIC_PROFILE_URL = 'https://github.com/CodewithEvilxd'
export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/@rajdevxd/shikaui'
export const SUPPORT_EMAIL = 'btwitznishantgaurav@gmail.com'
export const OPERATOR_NAME = 'Nishant Gaurav (codewithevilxd)'
export const OWNER_HANDLE = 'codewithevilxd'
export const HERO_ORBIT_SLOTS = 6
export const SPONSOR_DURATION_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

export function isSponsorActive(sponsor, nowMs = Date.now()) {
  if (!sponsor || sponsor.enabled === false) return false
  if (sponsor.expiresAt) {
    const exp = Date.parse(sponsor.expiresAt)
    if (Number.isFinite(exp) && exp <= nowMs) return false
  }
  return true
}

export function getDaysRemaining(sponsor, nowMs = Date.now()) {
  if (!sponsor?.expiresAt) return null
  const exp = Date.parse(sponsor.expiresAt)
  if (!Number.isFinite(exp)) return null
  return Math.max(0, Math.ceil((exp - nowMs) / DAY_MS))
}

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
    name: 'Orbit Supporter Pass (1 Month)',
    price: 5,
    duration: '30 days · Manual renewal',
    description:
      'Five dollars for 30 days. Your logo (or geometric emblem) orbits the ShikaUI 200 core, plus /sponsor, /z-capsule, and /z-sakuga. No auto-renewal — renew anytime after expiry to keep your slot.',
    perks: [
      'Featured in 1 of 6 Orbit slots flanking the hero 200 core for 30 full days',
      'Direct clickable link to your site, repo, or profile with referral attribution',
      'Zero auto-charge or subscription — manually renew for another 30 days anytime',
    ],
    order: 1,
    enabled: true,
  },
]

export const sponsorsSectionConfig = {
  label: 'Orbit Supporters',
  heading: 'Sponsors',
  description:
    'ShikaUI ships zero-dependency web components free forever. Monthly Orbit supporters keep builds, sprites, and hosting running:',
  thanks: 'Thank you for backing indie tooling.',
  supportLabel: 'Book Orbit Seat',
  supportNote: '$5 / 30 days · Renew anytime',
  tiers: sponsorTiers,
}

export const sponsorPageConfig = {
  title: 'Sponsor the work.',
  tagline: 'Take an Orbit Seat for 30 days.',
  description:
    'All 200 Z-Capsule and Z-Sakuga components are hand-crafted with bundled WOFF2 fonts, Trazo vector SVGs, Canvas Sakuga physics, and procedural Web Audio — free and open under MIT. Five dollars books an Orbit seat for 30 days with manual renewal.',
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
  tierHeading: 'One pass, 30 days',
  stepsHeading: 'How it works',
  steps: [
    {
      label: 'Book a 30-day Orbit seat',
      description: 'Dodo hosted checkout takes about a minute. $5 for 30 days, zero auto-charge.',
    },
    {
      label: 'Customize your badge',
      description:
        'Right after checkout, add your display name, site link, and square logo on /sponsor/claim/.',
    },
    {
      label: 'Live for 30 days · Renew anytime',
      description:
        'Your tile goes live in 1–2 minutes for 30 full days. After expiry, the slot opens unless you renew.',
    },
  ],
  ctaHeading: 'Ready when you are.',
  ctaDescription:
    'One $5 payment gives you 30 days with zero auto-charge. Renew manually anytime to keep your spot in Orbit.',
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
    id: 'npm-package',
    label: 'View on npm',
    href: NPM_PACKAGE_URL,
    icon: 'npm',
    order: 2,
    enabled: true,
  },
  {
    id: 'github-profile',
    label: 'GitHub Profile',
    href: PUBLIC_PROFILE_URL,
    icon: 'github',
    order: 3,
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

export function getEnabledSponsors(generatedOverride, nowMs = Date.now()) {
  return getAllSponsors(generatedOverride).filter((sponsor) => isSponsorActive(sponsor, nowMs))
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
export function getHeroOrbitSlots(generatedOverride, nowMs = Date.now()) {
  const sponsors = getEnabledSponsors(generatedOverride, nowMs)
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
