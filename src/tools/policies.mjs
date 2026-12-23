/* Generates all 6 professional legal & business policy pages required for
   Dodo Payments merchant verification and transparent customer self-service:
   /terms/, /privacy-policy/, /refund-policy/, /pricing-policy/, /business-policies/, /license/ */

import { read, put } from './files.mjs'
import {
  NPM_PACKAGE_URL,
  OPERATOR_NAME,
  PUBLIC_PROFILE_URL,
  SITE_URL,
  SUPPORT_EMAIL,
  sponsorTiers,
} from '../config/sponsors.mjs'

const LAST_UPDATED = 'December 23, 2026'
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

export const POLICY_PAGES = [
  { slug: 'terms', label: 'Terms' },
  { slug: 'privacy-policy', label: 'Privacy' },
  { slug: 'refund-policy', label: 'Refunds' },
  { slug: 'pricing-policy', label: 'Pricing' },
  { slug: 'business-policies', label: 'Policies' },
  { slug: 'license', label: 'License' },
]

export function renderPolicyFooterLinks(prefix = '') {
  return [
    `<a href="${prefix}terms/">Terms</a>`,
    `<a href="${prefix}privacy-policy/">Privacy</a>`,
    `<a href="${prefix}refund-policy/">Refunds</a>`,
    `<a href="${prefix}pricing-policy/">Pricing</a>`,
    `<a href="${prefix}business-policies/">Policies</a>`,
    `<a href="${prefix}license/">License</a>`,
    `<a href="mailto:${SUPPORT_EMAIL}">Contact</a>`,
  ].join('\n    ')
}

function renderPolicyShell({ slug, title, desc, eyebrow, h1Html, lead, tldr, bodyHtml }) {
  const depth = '../'
  const tabs = POLICY_PAGES.map((p) => {
    const cur = p.slug === slug ? ' aria-current="page"' : ''
    return `<a class="pol-tab" href="${depth}${p.slug}/"${cur}><span class="para-in">${esc(p.label)}</span></a>`
  }).join('\n    ')

  const tldrHtml =
    tldr && tldr.length
      ? `<div class="pol-tldr" role="note" aria-label="Summary">
    <span class="pol-tldr-k">At a glance</span>
    <ul>
     ${tldr.map((line) => `<li>${line}</li>`).join('\n     ')}
    </ul>
   </div>`
      : ''

  return `<!doctype html>
<html lang="en">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(title)}</title>
 <meta name="description" content="${esc(desc)}">
 <link rel="icon" type="image/webp" href="${depth}gallery/nano/nb-shikaui-logo.webp">
 <script>try{if(localStorage.getItem('shika_theme')==='night')document.documentElement.dataset.day='night'}catch(e){}</script>
 <link rel="stylesheet" href="${depth}gallery/sponsor.css?v=15">
</head>
<body>
 <nav class="sp-nav" aria-label="Policy navigation">
  <div class="sp-nav-in">
   <a class="sp-brand" href="${depth}" aria-label="ShikaUI Home"><img src="${depth}gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354"></a>
   <div class="sp-nav-r">
    <a class="sp-nav-link" href="${depth}"><span class="para-in">Home</span></a>
    <a class="sp-nav-link sp-nav-opt" href="${depth}sponsor/"><span class="para-in">Sponsor</span></a>
    <a class="sp-nav-link sp-nav-opt" href="${depth}z-capsule/"><span class="para-in">Z-Capsule</span></a>
    <a class="sp-nav-link sp-nav-opt" href="${depth}z-sakuga/"><span class="para-in">Z-Sakuga</span></a>
    <button class="sp-theme-btn" type="button" data-sp-theme aria-pressed="false"><span class="para-in">Night Ink</span></button>
   </div>
  </div>
 </nav>
 <main class="pol-page">
  <div class="pol-tabs" role="navigation" aria-label="Legal and policy pages">
   ${tabs}
  </div>
  <header class="pol-head">
   <div class="pol-meta-row">
    <span class="sp-tag-dark"><span class="para-in">${esc(eyebrow)}</span></span>
    <span class="pol-updated">Last updated: ${LAST_UPDATED}</span>
   </div>
   <h1 class="pol-h1">${h1Html}</h1>
   <p class="pol-lead">${lead}</p>
  </header>
  ${tldrHtml}
  <article class="pol-card">
   ${bodyHtml}
  </article>
  <aside class="pol-contact-box" aria-label="Contact support">
   <div>
    <strong>Questions about this policy or an Orbit Seat?</strong>
    <p>Operated by ${esc(OPERATOR_NAME)} &middot; Typical reply within 24&ndash;48 hours.</p>
   </div>
   <a class="pol-mail" href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>
  </aside>
  <footer class="sp-foot">
   <span>&copy; 2026 ShikaUI &middot; ${esc(OPERATOR_NAME)} &middot; MIT Open Source</span>
   <nav class="sp-foot-links" aria-label="Policy links">
    ${renderPolicyFooterLinks(depth)}
   </nav>
  </footer>
 </main>
 <script defer src="${depth}gallery/sponsor.js?v=7"></script>
</body>
</html>
`
}

export function generatePolicyPages(totalControls, zCapsuleCount, zSakugaCount, orbitSlotsCount) {
  const activeTier = sponsorTiers.find((t) => t.enabled !== false) || sponsorTiers[0]
  const price = activeTier.price
  const mitText = read('LICENSE').trim()

  // 1. Terms & Conditions (/terms/)
  put(
    'src/site/terms/index.html',
    renderPolicyShell({
      slug: 'terms',
      title: 'Terms & Conditions · ShikaUI',
      desc: 'Terms & Conditions governing free MIT ShikaUI Web Components and paid 30-day renewable Orbit Supporter Passes.',
      eyebrow: 'LEGAL · TERMS OF SERVICE',
      h1Html: 'Terms &amp; <span class="sp-hl">Conditions</span>',
      lead: `These Terms &amp; Conditions govern your use of <strong>ShikaUI</strong> (${SITE_URL}), including all ${totalControls} open-source Web Components and the optional 1-month (30-day) Orbit Supporter Pass.`,
      tldr: [
        `All ${totalControls} Z-Capsule &amp; Z-Sakuga Web Components are free for personal and commercial projects under the MIT License.`,
        `An Orbit Supporter Pass is a <strong>$${price} USD one-time payment for 30 days</strong> of featured placement — zero auto-renewal.`,
        'After 30 days, the slot expires and opens back up automatically unless you manually renew for another month.',
        'Payments, invoices, taxes, and refunds are processed by <strong>Dodo Payments</strong> as Merchant of Record.',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Operator &amp; Acceptance</h2>
    <p>ShikaUI is an independent developer product built and operated by <strong>${esc(OPERATOR_NAME)}</strong>, an individual creator based in India. By browsing ${SITE_URL}, installing our component packages, or booking an Orbit Supporter Pass, you agree to these Terms &amp; Conditions and our <a href="../privacy-policy/">Privacy Policy</a>.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Free Component Library</h2>
    <p>All ${zCapsuleCount} <strong>Z-Capsule</strong> UI controls and ${zSakugaCount} <strong>Z-Sakuga</strong> Canvas VFX controls are published free of charge under the <a href="../license/">MIT License</a> via our public registry (<code>/r/*.json</code>) and npm package (<a href="${NPM_PACKAGE_URL}" target="_blank" rel="noopener noreferrer">@rajdevxd/shikaui</a>). The components are provided &ldquo;as is&rdquo; without warranties of any kind.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">03</span> Orbit Supporter Pass ($${price} / 30 Days)</h2>
    <p>ShikaUI offers up to <strong>${orbitSlotsCount} featured Hero Orbit slots</strong> (plus listing on <a href="../sponsor/">/sponsor/</a>) for <strong>$${price} USD per 30-day period</strong>:</p>
    <ul>
     <li>Each pass lasts exactly <strong>30 calendar days</strong> (1 month) starting from the moment you claim and publish your badge on <a href="../sponsor/claim/">/sponsor/claim/</a>.</li>
     <li>This is a <strong>one-time payment per month with zero auto-renewal</strong> or recurring subscription. Your card/UPI is never charged again automatically.</li>
     <li>When your 30-day period expires, your tile automatically steps out and the slot re-opens. To stay listed, manually book and renew for another 30 days on <a href="../sponsor/">/sponsor/</a>.</li>
     <li>Each paid pass may be claimed once with an optional display name, HTTPS link, and square logo (PNG, JPEG, or WebP, max 512 KB). It does not grant ownership, equity, or roadmap control over ShikaUI.</li>
    </ul>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">04</span> Payments &amp; Taxes</h2>
    <p>All paid checkouts are processed securely by <strong>Dodo Payments</strong>, acting as our Merchant of Record. Dodo Payments handles payment collection (card and UPI where supported), currency conversion, receipts, and any applicable VAT, GST, or sales taxes. Pricing details are listed on our <a href="../pricing-policy/">Pricing Details</a> page.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">05</span> Sponsor Content &amp; Acceptable Use</h2>
    <p>By submitting a brand name, URL, or logo, you confirm that you own or have permission to display those materials. You agree not to submit malware, phishing pages, illegal goods/services, adult or hateful content, or misleading redirects. We reserve the right to reject or remove violating placements under our <a href="../business-policies/">Business Policies</a>.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">06</span> Limitation of Liability &amp; Changes</h2>
    <p>To the maximum extent permitted by applicable law, ShikaUI and ${esc(OPERATOR_NAME)} shall not be liable for indirect, incidental, or consequential damages arising from use of the free components or downtime of external hosting services. Our total liability for any paid Orbit Supporter Spot is capped at the amount you actually paid (USD $${price}).</p>
    <p>We may update these Terms periodically to reflect new features or legal requirements. Material updates will be reflected by the &ldquo;Last updated&rdquo; date above. These Terms are governed by the laws of India.</p>
   </section>`,
    }),
  )

  // 2. Privacy Policy (/privacy-policy/)
  put(
    'src/site/privacy-policy/index.html',
    renderPolicyShell({
      slug: 'privacy-policy',
      title: 'Privacy Policy · ShikaUI',
      desc: 'Privacy Policy explaining what data ShikaUI collects, how Dodo Payments handles checkout, and how to request data removal.',
      eyebrow: 'LEGAL · PRIVACY POLICY',
      h1Html: 'Privacy <span class="sp-hl">Policy</span>',
      lead: 'ShikaUI is built to collect as little personal data as possible. No advertising trackers, no analytics cookies, and zero selling of visitor or sponsor data.',
      tldr: [
        'Browsing the component gallery requires <strong>no account, no login, and no tracking cookies</strong>.',
        'Card and UPI payment details are handled entirely by <strong>Dodo Payments</strong> — ShikaUI never sees or stores them.',
        'Your checkout email is used <strong>solely to verify your paid Orbit seat</strong> and is never shown publicly.',
        'You can request removal or correction of your sponsor badge anytime at <a href="mailto:' + SUPPORT_EMAIL + '">' + SUPPORT_EMAIL + '</a>.',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Who We Are</h2>
    <p>This Privacy Policy applies to <strong>ShikaUI</strong> (${SITE_URL}), operated by <strong>${esc(OPERATOR_NAME)}</strong>. For privacy inquiries or deletion requests, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Information We Collect</h2>
    <ul>
     <li><strong>Public browsing:</strong> No signup is required. We do not set third-party advertising or cross-site tracking cookies.</li>
     <li><strong>Local browser preferences:</strong> Your browser stores only your Day/Night theme choice (<code>shika_theme</code>) and, if you visit <code>/sponsor/claim/</code>, a temporary form draft (<code>shikaui:sponsor-claim-draft</code>) locally inside <code>localStorage</code> so you do not lose edits. This draft is cleared automatically after claiming.</li>
     <li><strong>Sponsor checkout &amp; verification:</strong> When you purchase a $${price} Orbit Supporter Spot, <strong>Dodo Payments</strong> collects your billing email and payment method. When you claim your seat, your email or Payment ID is checked directly against the Dodo Payments API to confirm ownership. We do <strong>not</strong> publish your email address.</li>
     <li><strong>Public sponsor badge fields:</strong> If you choose to submit them on <code>/sponsor/claim/</code>, your display name, website URL, and uploaded square logo (PNG, JPEG, or WebP up to 512 KB) are displayed publicly on ShikaUI.</li>
     <li><strong>Abuse protection:</strong> API endpoints apply transient in-memory IP rate limiting solely to prevent spam and abuse. IP logs are not persisted into a user database.</li>
    </ul>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">03</span> How We Use Information</h2>
    <ul>
     <li>To verify completed Orbit Supporter Spot payments and prevent duplicate or unauthorized seat claims.</li>
     <li>To render your chosen brand tile, link, and logo inside the Orbit Ring and sponsor wall.</li>
     <li>To validate uploaded images (magic-byte file checks) and block unsafe or malicious links.</li>
     <li>To respond to customer support, refund, or removal requests sent to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</li>
    </ul>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">04</span> Third-Party Service Providers</h2>
    <p>We rely only on essential infrastructure providers to deliver ShikaUI:</p>
    <ul>
     <li><strong>Dodo Payments:</strong> Merchant of Record for checkout processing, receipts, taxes, webhooks, and refunds.</li>
     <li><strong>Vercel:</strong> Static site hosting, CDN delivery, and serverless API execution.</li>
     <li><strong>GitHub (private storage):</strong> Hosts the sponsor ledger and logo assets committed upon seat claim.</li>
     <li><strong>npm:</strong> Distributes the public <code>@rajdevxd/shikaui</code> MIT component package.</li>
    </ul>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">05</span> Data Retention &amp; Your Rights</h2>
    <p>Public sponsor details remain displayed for your active <strong>30-day term</strong> unless you ask us to update or remove them earlier, after which expired tiles are automatically hidden from the live site. Unclaimed payment verification references (Payment IDs) are kept only as needed to let buyers claim their seat and reconcile support inquiries. You may request access, correction, or removal of your sponsor badge at any time by emailing <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> from your checkout email address.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">06</span> Security &amp; Children&rsquo;s Privacy</h2>
    <p>All traffic uses HTTPS encryption, webhook payloads are verified with Standard Webhooks HMAC-SHA256 signatures, and uploaded logo files are checked for valid image headers to block executable/SVG payloads. ShikaUI is a developer tool not directed at children under 13, and we do not knowingly collect data from children.</p>
   </section>`,
    }),
  )

  // 3. Refund & Cancellation Policy (/refund-policy/)
  put(
    'src/site/refund-policy/index.html',
    renderPolicyShell({
      slug: 'refund-policy',
      title: 'Refund & Cancellation Policy · ShikaUI',
      desc: 'Clear 7-day refund eligibility and anytime cancellation/removal rules for ShikaUI Orbit Supporter Spots.',
      eyebrow: 'LEGAL · REFUNDS & CANCELLATION',
      h1Html: 'Refund &amp; <span class="sp-hl">Cancellation</span>',
      lead: `Orbit Supporter Passes are a <strong>$${price} USD one-time payment for 30 days</strong> with zero auto-renewal. Below is our straightforward refund, expiry, and renewal policy.`,
      tldr: [
        '<strong>Full refund within 7 days</strong> if your 30-day Orbit seat has not yet been claimed/published, if you were charged twice, or if a technical issue prevents placement.',
        `Once a 30-day Orbit badge is published live, the $${price} monthly placement fee is <strong>non-refundable</strong> for that active term.`,
        'There are <strong>no subscriptions to cancel</strong> — nothing auto-renews after 30 days.',
        'To stay listed past 30 days, renew manually for another $5. Email <a href="mailto:' + SUPPORT_EMAIL + '">' + SUPPORT_EMAIL + '</a> anytime for removal.',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Expiry &amp; Manual Renewal (No Auto-Charge)</h2>
    <p>Every paid Orbit Supporter Pass runs for <strong>30 calendar days</strong> (1 month) from the date it is claimed and published. We do not use auto-renewing subscriptions, so you will never be charged automatically again. Once 30 days pass, your listing expires and the seat opens up unless you choose to purchase a fresh 30-day renewal.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Refund Eligibility (7-Day Window)</h2>
    <p>You are eligible for a <strong>100% refund within 7 calendar days</strong> of purchase in any of the following cases:</p>
    <ul>
     <li>You have <strong>not yet claimed or published</strong> your Orbit seat on <a href="../sponsor/claim/">/sponsor/claim/</a>.</li>
     <li>A <strong>duplicate payment</strong> occurred for the same order.</li>
     <li>A <strong>technical error</strong> on ShikaUI prevented your verified seat from deploying to the live site within 48 hours of claiming.</li>
    </ul>
    <p>Once your customized 30-day Orbit badge, link, and/or logo is successfully published live on ShikaUI, the digital placement service is fulfilled and the $${price} fee is <strong>non-refundable</strong> for that month (except where required by applicable consumer law).</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">03</span> Cancellation &amp; Early Badge Removal</h2>
    <p>If you later decide you no longer want your brand displayed before the 30 days end, email us from your checkout email address and we will remove your tile, link, and uploaded logo from ShikaUI within 24&ndash;48 hours. Voluntary removal after publication does not entitle a refund unless covered by Section 02 above.</p>
    <p>If a submitted logo or link violates our <a href="../business-policies/">Acceptable Use Policy</a> (e.g., malware, phishing, or illegal content), we may remove it immediately without refund.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">04</span> How to Request a Refund</h2>
    <p>Email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> with the subject line <code>ShikaUI Refund Request</code> and include:</p>
    <ul>
     <li>Your <strong>checkout email address</strong></li>
     <li>Your Dodo Payments <strong>Payment ID</strong> (starts with <code>pay_</code>) or receipt</li>
     <li>A brief note explaining the reason for the request</li>
    </ul>
    <p>We review and reply within <strong>24&ndash;48 hours</strong>. Approved refunds are issued back to the original payment method through <strong>Dodo Payments</strong> and typically appear within <strong>5&ndash;10 business days</strong> depending on your bank or card issuer.</p>
   </section>`,
    }),
  )

  // 4. Pricing Details (/pricing-policy/)
  put(
    'src/site/pricing-policy/index.html',
    renderPolicyShell({
      slug: 'pricing-policy',
      title: 'Pricing Details · ShikaUI',
      desc: 'Transparent pricing breakdown for ShikaUI: 200 free MIT Web Components and a $5 USD / 30-day renewable Orbit Supporter Pass.',
      eyebrow: 'BILLING · TRANSPARENT PRICING',
      h1Html: 'Pricing <span class="sp-hl">Details</span>',
      lead: 'Zero hidden fees, zero surprise charges, and zero auto-renewals. Every UI control ships free under MIT — only the optional 30-day featured Orbit sponsor pass is paid.',
      tldr: [
        `<strong>${totalControls} Web Components (${zCapsuleCount} Z-Capsule + ${zSakugaCount} Z-Sakuga):</strong> Free forever ($0, MIT).`,
        `<strong>Orbit Supporter Pass:</strong> <strong>$${price} USD for 30 days</strong> (max ${orbitSlotsCount} featured Hero slots, manual renewal).`,
        '<strong>Taxes &amp; currency:</strong> Calculated transparently at checkout by Dodo Payments before you pay.',
        '<strong>Payment methods:</strong> Credit/Debit Cards and UPI (where available via Dodo Payments).',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Complete Pricing Table</h2>
    <div class="pol-table-wrap">
     <table class="pol-table">
      <thead>
       <tr>
        <th>Offering</th>
        <th>Price</th>
        <th>Billing</th>
        <th>What&rsquo;s Included</th>
       </tr>
      </thead>
      <tbody>
       <tr>
        <td><strong>Z-Capsule UI Suite</strong></td>
        <td><strong>$0 USD</strong></td>
        <td>Free forever</td>
        <td>${zCapsuleCount} standalone Shadow DOM Web Components, bundled fonts, Trazo SVGs &amp; Web Audio SFX under MIT.</td>
       </tr>
       <tr>
        <td><strong>Z-Sakuga VFX Suite</strong></td>
        <td><strong>$0 USD</strong></td>
        <td>Free forever</td>
        <td>${zSakugaCount} Canvas-physics VFX controls &amp; 38 Katakana SFX words under MIT.</td>
       </tr>
       <tr>
        <td><strong>Orbit Supporter Pass</strong></td>
        <td><strong>$${price} USD</strong></td>
        <td>30 days &middot; Manual renewal</td>
        <td>1 of ${orbitSlotsCount} featured tiles flanking the homepage 200 core + listing on <code>/sponsor/</code> for 30 days, clickable link with referral attribution, and optional square logo (or auto monogram).</td>
       </tr>
      </tbody>
     </table>
    </div>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Taxes, Receipts &amp; Currency</h2>
    <p>The listed Orbit Supporter Pass price is <strong>$${price} USD per 30 days</strong>. Any applicable GST, VAT, or local sales tax is computed and displayed upfront on the Dodo Payments checkout screen prior to payment confirmation. Official tax receipts/invoices are emailed automatically by Dodo Payments immediately after checkout.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">03</span> Manual Renewal (No Auto-Charge)</h2>
    <p>ShikaUI does not auto-charge your card or UPI. After your 30-day term finishes, your slot automatically opens again; simply book a fresh $${price} pass anytime to put your brand back in Orbit for another 30 days. See our <a href="../refund-policy/">Refund &amp; Cancellation Policy</a> for refund eligibility.</p>
    <p style="margin-top:16px"><a class="sp-btn-pri sp-btn-sm" href="../sponsor/"><span class="para-in">View Orbit Seats ($${price}/mo) &#8599;</span></a></p>
   </section>`,
    }),
  )

  // 5. Business, Delivery & Content Policies (/business-policies/)
  put(
    'src/site/business-policies/index.html',
    renderPolicyShell({
      slug: 'business-policies',
      title: 'Business & Delivery Policies · ShikaUI',
      desc: 'Digital delivery & fulfillment timeline, acceptable use rules, source distribution notice, and contact details for ShikaUI.',
      eyebrow: 'COMPLIANCE · BUSINESS POLICIES',
      h1Html: 'Business <span class="sp-hl">Policies</span>',
      lead: 'All additional operational policies for ShikaUI: digital fulfillment, sponsor link moderation, open-source package distribution, and customer support.',
      tldr: [
        '<strong>100% Digital Product:</strong> No physical shipping — Orbit Seat claiming is available immediately after payment.',
        '<strong>Deployment SLA:</strong> Verified sponsor badges typically go live automatically within <strong>1&ndash;2 minutes</strong> (max 48 hours if manual review is needed).',
        `<strong>Private Repo Notice:</strong> All ${totalControls} MIT components are publicly downloadable via npm and <code>/r/*.json</code>; the site backend repo stays private for security.`,
        '<strong>Direct Support:</strong> Reach <a href="mailto:' + SUPPORT_EMAIL + '">' + SUPPORT_EMAIL + '</a> for billing, badge updates, or abuse reports.',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Digital Delivery &amp; Fulfillment Policy</h2>
    <p>ShikaUI sells strictly <strong>digital sponsorship placement</strong> — no physical goods are shipped.</p>
    <ul>
     <li>Immediately after completing your $${price} checkout on Dodo Payments, you are redirected to <a href="../sponsor/claim/">/sponsor/claim/</a> (you can also revisit it anytime using your checkout email or <code>pay_</code> Payment ID).</li>
     <li>Once you submit your display name, link, and optional square logo, our server verifies payment directly with Dodo Payments, validates your URL and image headers, and activates a <strong>30-day placement window</strong>.</li>
     <li>Your badge deploys automatically and typically appears live on ShikaUI within <strong>1&ndash;2 minutes</strong>, remaining visible for 30 calendar days. After expiry, the seat opens back up unless you manually renew.</li>
    </ul>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Acceptable Use &amp; Link Moderation Policy</h2>
    <p>We welcome personal portfolios, open-source repositories, SaaS products, indie apps, developer tools, agencies, and public social profiles. We <strong>do not</strong> accept:</p>
    <ul>
     <li>Malware, spyware, browser-hijacking scripts, phishing sites, or credential-harvesting forms.</li>
     <li>Illegal goods or services, adult/explicit material, hate speech, harassment, or violent extremism.</li>
     <li>Fraudulent financial schemes, counterfeit products, or deceptive impersonation of third parties.</li>
     <li>Private/local network URLs, non-HTTPS schemes, or obfuscated redirect chains (blocked automatically by server validation).</li>
    </ul>
    <p>To report a violating sponsor link, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> with the subject <code>ShikaUI Abuse Report</code>.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">03</span> Public Distribution &amp; Private Repository Policy</h2>
    <p>All <strong>${totalControls} standalone ShikaUI Web Components</strong> (${zCapsuleCount} Z-Capsule + ${zSakugaCount} Z-Sakuga) are publicly accessible under the <a href="../license/">MIT License</a> through:</p>
    <ul>
     <li>Live interactive showcase &amp; docs: <a href="${SITE_URL}">${SITE_URL}</a></li>
     <li>Public shadcn-compatible registry API: <a href="../r/registry.json">/r/registry.json</a> (and <code>/r/&lt;slug&gt;.json</code>)</li>
     <li>Public npm package: <a href="${NPM_PACKAGE_URL}" target="_blank" rel="noopener noreferrer">@rajdevxd/shikaui</a></li>
    </ul>
    <p>The internal Git repository hosting website backend routes (<code>/api/*</code>), deployment config, and sponsor ledger is kept <strong>private</strong> for operational and security hygiene. Public developer profile: <a href="${PUBLIC_PROFILE_URL}" target="_blank" rel="noopener noreferrer">github.com/CodewithEvilxd</a>.</p>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">04</span> Customer Support &amp; Grievance Contact</h2>
    <p>If you need help installing a component, updating an existing sponsor logo/link, resolving a payment issue, or filing a grievance:</p>
    <ul>
     <li><strong>Operator:</strong> ${esc(OPERATOR_NAME)} (Individual Indie Creator, India)</li>
     <li><strong>Support Email:</strong> <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></li>
     <li><strong>Response Time:</strong> Within 1&ndash;2 business days (typically 24&ndash;48 hours)</li>
     <li><strong>Merchant of Record (Billing &amp; Receipts):</strong> Dodo Payments</li>
    </ul>
   </section>`,
    }),
  )

  // 6. MIT License (/license/)
  put(
    'src/site/license/index.html',
    renderPolicyShell({
      slug: 'license',
      title: 'MIT License · ShikaUI',
      desc: 'MIT License covering all 200 standalone ShikaUI Web Components (Z-Capsule and Z-Sakuga).',
      eyebrow: 'OPEN SOURCE · MIT LICENSE',
      h1Html: 'MIT <span class="sp-hl">License</span>',
      lead: `All ${totalControls} ShikaUI Web Components published via <a href="${NPM_PACKAGE_URL}" target="_blank" rel="noopener noreferrer">@rajdevxd/shikaui</a> and <code>/r/*.json</code> are licensed under the permissive MIT License.`,
      tldr: [
        'Free to use, modify, copy, and distribute in personal and commercial projects.',
        'Include the copyright notice and MIT License text in distributed copies.',
        'Bundled webfonts retain their respective SIL Open Font License (OFL) notices inside each component file.',
      ],
      bodyHtml: `
   <section class="pol-sec">
    <h2><span class="pol-num">01</span> Full License Text</h2>
    <pre class="pol-pre">${esc(mitText)}</pre>
   </section>
   <section class="pol-sec">
    <h2><span class="pol-num">02</span> Third-Party Font Notices</h2>
    <p>ShikaUI bundles open-source webfonts (Anton, Archivo Black, JetBrains Mono, Space Grotesk, Caveat Brush, Kaushan Script, Gabarito, Geist, and Geist Mono) under their respective SIL Open Font Licenses. License texts ship inside each component package and inside <code>@rajdevxd/shikaui</code> under <code>src/site/fonts/*-OFL.txt</code>.</p>
   </section>`,
    }),
  )
}
