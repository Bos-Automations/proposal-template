# Instructions for Claude (or any AI assistant) working in this repo

This is a **client proposal template**. Your job is to turn it into a
finished, branded, deployed proposal for the user's client. The user may be
non-technical — do the work for them, explain as you go, and verify
everything yourself before telling them something is done.

## Customization checklist (in order)

1. `lib/site.ts` — company info, client info, team Google domain,
   access passwords (generate memorable ones like `<project>_client`),
   and which parties may sign.
2. `lib/proposal.ts` — the three key amounts (DESIGN_FEE, PRODUCT_BASE,
   ADDON_PRICE), PM_FEE, the proposal slug, and every category/line item
   from the user's real quote. Use `fixed` / `range` / `tbd` price kinds.
3. `supabase/schema.sql` — replace `__LOG_SECRET__` with the generated
   LOG_SECRET, and sync the seed block (slug, client, pricing_v2) with
   steps 1–2. **The database computes signature amounts — it must match.**
4. Branding — pull colors from the user's website, update `@theme` in
   `app/globals.css`, swap wordmarks for logo images if provided, rewrite
   all `TODO` copy in `app/page.tsx` (hero, letter, timeline) in the
   company's voice.
5. `app/termsandconditions/page.tsx` — paste the user's real terms.
   If they don't have any, draft a reasonable set and clearly tell the
   user an attorney must review before client use.
6. `app/responsibility-matrix/page.tsx` — rewrite parties and rows for
   the actual project.
7. `components/UpsellTeaser.tsx` — rewrite for their real upsell, or
   remove `<UpsellTeaser />` from `app/page.tsx`.

## Rules

- `npm run build` must exit 0 before any deploy.
- Never put client quotes, recordings, or dealer pricing in the repo —
  keep source materials in `assets-src/` (gitignored).
- Never show the user's cost/dealer pricing on the page — client pricing only.
- Secrets live in `.env.local` and Vercel env vars only.
- After deploying, verify the live site yourself (login works, wrong
  password rejected, signature flow works end-to-end, then delete your
  test rows from Supabase: `client_proposal_signatures`,
  `proposal_access_log`, `proposal_interest`).
- The site must stay noindex (it already is — don't remove that).
