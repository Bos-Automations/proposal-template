# Client Proposal Template

A password-gated, e-signable client proposal site for custom integration
projects — built by [Adam Zell](https://bostonautomations.com) (Boston
Automations) for the Azione / Cinergy integrator community, based on the
proposal system behind a real Foresight golf-simulator project.

**What the client sees:** a beautiful, branded, private landing page — the
vision, the technology, itemized pricing focused on two simple commitments
(design fee + equipment lock-in), a timeline, project documents, and
draw-to-sign approval, on their phone or desktop, in light or dark mode.

**What you see:** every login (who, when, device, IP, location), every
"tell me more" click on your upsell teaser, and both signatures with the
approved amounts — stored in your own Supabase database.

## Features

- 🔒 Password gate: per-party shared passwords (client / partner / guest) +
  Google sign-in for your team, with magic `/join/<password>` links
- 📊 Access log (`/access-log`, team-only): login history with device,
  IP, and approximate location, plus interest signals
- ✍️ Two-step e-signature (design fee, then equipment lock-in) — amounts
  computed **in the database** so they can't be tampered with
- 💰 Two-step pricing model: fixed commitments up front, ranges/TBD for
  design-dependent items — no grand total pressure
- 🎬 Upsell teaser section with a no-pressure "tell me more" checkbox
- 🌗 Light/dark theme, mobile-first, noindex everywhere
- Stack: Next.js (App Router) · Tailwind CSS 4 · Supabase · Vercel

## Setup (summary — your AI assistant can drive all of this)

1. **Clone & install**: `npm install`
2. **Customize** `lib/site.ts` (company, client, passwords) and
   `lib/proposal.ts` (line items & the three key amounts). Search `TODO`.
3. **Supabase**: create a free project at supabase.com → SQL Editor → paste
   `supabase/schema.sql` (after replacing `__LOG_SECRET__` and syncing the
   seed values) → Run. Enable the Google auth provider for team sign-in.
4. **Env vars**: copy `.env.example` → `.env.local` and fill in; add the
   same four to Vercel.
5. **Deploy**: push to GitHub → import in Vercel (or `vercel --prod`).
6. **Domain**: add your subdomain in Vercel → Project → Domains, then have
   your DNS provider add the CNAME Vercel shows (usually
   `cname.vercel-dns.com`).
7. **Google sign-in**: in Supabase → Authentication → URL Configuration,
   add `https://<your-domain>/auth/callback` to Redirect URLs.

## Branding

- Colors live in `app/globals.css` under `@theme` (`--color-bared` is the
  accent — rename mentally to "accent"; swap the hex values to your brand).
- Logo: drop light/dark logo PNGs in `public/images/` and swap the text
  wordmarks in `app/page.tsx` and `app/login/page.tsx` for `<Image>` tags
  (use the `logo-on-dark` / `logo-on-light` classes for theme swapping).
- Fonts: `app/layout.tsx` (next/font).
- Hero: add `public/images/hero.jpg` (a rendering or photo of the client's
  space) and swap the gradient block in `app/page.tsx`.

## Important notes

- **Change every password** in `lib/site.ts` before sharing the link.
- The Terms & Conditions page is a **skeleton** — paste your own contract
  language and have your attorney review it.
- Amounts must match in two places: `lib/proposal.ts` and the
  `pricing_v2` seed in `supabase/schema.sql` (the database is the source
  of truth at signing time).
- This template stores a drawn signature with a timestamp, IP, and user
  agent. Whether that satisfies e-signature requirements for your
  contracts in your jurisdiction is a question for your attorney.

## Credit

Template by **Adam Zell, Boston Automations** —
[bostonautomations.com](https://bostonautomations.com) ·
adam@bostonautomations.com. Shared with the Azione / Cinergy community.
MIT licensed — use it, rebrand it, close more projects with it.
