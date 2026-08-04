import Link from "next/link";
import { redirect } from "next/navigation";
import InvestmentSection from "@/components/InvestmentSection";
import UpsellTeaser from "@/components/UpsellTeaser";
import ThemeToggle from "@/components/ThemeToggle";
import { getSession } from "@/lib/auth";
import { PROPOSAL } from "@/lib/proposal";
import { SIGNING_PARTIES, SITE } from "@/lib/site";
import { getAgreements, type SignatureRecord } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "#vision", label: "The Vision" },
  { href: "#investment", label: "Investment" },
  { href: "#timeline", label: "Timeline" },
  { href: "#documents", label: "Documents" },
];

function toSignedState(r: SignatureRecord | null) {
  return r
    ? {
        signerName: r.signer_name,
        signedAt: r.signed_at,
        total: Number(r.total),
        selectedOptions: r.selected_options ?? [],
      }
    : null;
}

export default async function ProposalPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const agreements = await getAgreements(PROPOSAL.slug);
  const fullyApproved = Boolean(agreements.design && agreements.product);

  return (
    <main>
      {/* ---------- Header ---------- */}
      <header className="fixed inset-x-0 top-0 z-50 bg-night/90 backdrop-blur-md shadow-lg shadow-black/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          {/* TODO: swap for your logo (see README §Branding) */}
          <span className="font-heading text-lg font-extrabold uppercase tracking-tight text-white">
            {SITE.companyName}
          </span>
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Sections">
            {NAV.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium tracking-wide text-white/85 transition-colors hover:text-bared"
              >
                {l.label}
              </a>
            ))}
            {session.party === "team" && (
              <Link
                href="/access-log"
                className="rounded-lg border border-bared/40 px-3 py-1.5 text-sm font-semibold tracking-wide text-bared transition-colors hover:bg-bared/10"
              >
                Access Log
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a
              href="#approve"
              className="rounded-lg bg-bared px-4 py-2 font-heading text-xs font-bold uppercase tracking-widest text-paper transition-colors hover:bg-bared-dark"
            >
              {fullyApproved
                ? "Approved ✓"
                : agreements.design
                  ? "Step 2 →"
                  : "Approve"}
            </a>
          </div>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      {/* TODO: add a hero image at public/images/hero.jpg and swap the
          gradient block below for an <Image fill> like the README shows. */}
      <section className="relative flex min-h-[80vh] items-end overflow-hidden bg-gradient-to-br from-ink via-night to-black">
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-40 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-bared">
            Prepared exclusively for
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold uppercase leading-tight tracking-tight text-paper sm:text-6xl">
            {SITE.clientName}
            <span className="block text-paper/80">{SITE.projectTitle}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-paper/75">
            {/* TODO: one-sentence vision statement for this project */}
            A custom project designed and built for {SITE.propertyAddress}.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#investment"
              className="rounded-xl bg-bared px-7 py-3.5 font-heading text-sm font-bold uppercase tracking-widest text-paper transition-colors hover:bg-bared-dark"
            >
              View the Proposal
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Letter ---------- */}
      <section id="vision" className="mx-auto max-w-4xl px-5 py-20 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-bared">
          A Note From {SITE.ownerName.split(" ")[0]}
        </p>
        <h2 className="mt-3 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Let&apos;s build it.
        </h2>
        <div className="mt-6 space-y-4 text-lg leading-relaxed text-white/75">
          {/* TODO: personal letter to the client — 2–3 short paragraphs. */}
          <p>
            Thank you for welcoming us into your home. This page is your
            complete proposal: the vision, the design approach, and a
            transparent look at the investment — with the two decisions that
            matter right now front and center.
          </p>
          <p>
            When you&apos;re ready, sign at the bottom and we&apos;ll move
            straight into the formal design phase.
          </p>
          <p className="pt-2 font-heading text-base font-bold uppercase tracking-wide text-white">
            — {SITE.ownerName}, {SITE.companyName}
          </p>
        </div>
      </section>

      {/* ---------- Investment + Sign ---------- */}
      <InvestmentSection
        canSign={SIGNING_PARTIES.includes(session.party)}
        initialDesign={toSignedState(agreements.design)}
        initialProduct={toSignedState(agreements.product)}
      />

      {/* ---------- Upsell teaser (optional — delete if not needed) ---------- */}
      <UpsellTeaser />

      {/* ---------- Timeline ---------- */}
      <section id="timeline" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-bared">
          The Path to {SITE.targetCompletion}
        </p>
        <h2 className="mt-3 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Project Timeline
        </h2>
        <div className="mt-10 space-y-0">
          {/* TODO: adjust steps/timing for your project */}
          {[
            {
              step: "1",
              title: "Approve & Begin",
              body: "Sign the design agreement to put the project in motion, and lock in the equipment package by the deadline.",
              when: "Now",
            },
            {
              step: "2",
              title: "Formal Design Phase",
              body: "Site measurements and a complete drawing set — the exact construction documents your builder needs. Final pricing for remaining equipment is confirmed here.",
              when: "Weeks 1–2",
            },
            {
              step: "3",
              title: "Construction & Pre-Wire",
              body: "The room is prepared per the design documents while equipment ships.",
              when: "Weeks 3–8",
            },
            {
              step: "4",
              title: "Installation & Handoff",
              body: "Professional installation, calibration, and a full walkthrough of your finished space.",
              when: "Weeks 9–12",
            },
          ].map((t, i, arr) => (
            <div key={t.step} className="relative flex gap-6 pb-10">
              {i < arr.length - 1 && (
                <span className="absolute left-6 top-14 h-full w-px bg-white/10" />
              )}
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-bared/50 bg-night font-heading text-lg font-extrabold text-bared">
                {t.step}
              </div>
              <div className="pt-1">
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="font-heading text-lg font-bold uppercase tracking-wide text-white">
                    {t.title}
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-widest text-white/40">
                    {t.when}
                  </span>
                </div>
                <p className="mt-2 max-w-2xl leading-relaxed text-white/65">
                  {t.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Documents ---------- */}
      <section id="documents" className="border-t border-white/10 bg-panel/60">
        <div className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-bared">
            The Fine Print, Made Clear
          </p>
          <h2 className="mt-3 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            Project Documents
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/termsandconditions"
              className="group rounded-2xl border border-white/10 bg-night p-6 transition-colors hover:border-bared/50"
            >
              <div className="text-2xl">📄</div>
              <h3 className="mt-3 font-heading text-base font-bold uppercase tracking-wide text-white group-hover:text-bared">
                Terms &amp; Conditions
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Our standard project terms — warranties, payments, service,
                and policies.
              </p>
              <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-bared">
                Read →
              </span>
            </Link>
            <Link
              href="/responsibility-matrix"
              className="group rounded-2xl border border-white/10 bg-night p-6 transition-colors hover:border-bared/50"
            >
              <div className="text-2xl">🤝</div>
              <h3 className="mt-3 font-heading text-base font-bold uppercase tracking-wide text-white group-hover:text-bared">
                Responsibility Matrix
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Exactly who does what — client, builder, manufacturer, and us.
              </p>
              <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-bared">
                Read →
              </span>
            </Link>
            {/* TODO: add a manufacturer warranty link card here if relevant */}
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-12 text-center lg:px-8">
          <span className="font-heading text-xl font-extrabold uppercase tracking-tight text-white">
            {SITE.companyName}
          </span>
          <p className="max-w-md text-sm text-white/55">{SITE.companyTagline}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/70">
            <a href={SITE.phoneHref} className="hover:text-bared">
              {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`} className="hover:text-bared">
              {SITE.email}
            </a>
            <a
              href={SITE.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-bared"
            >
              {SITE.website.replace("https://", "")}
            </a>
          </div>
          <p className="text-xs text-white/35">
            Prepared for {SITE.clientName} · {SITE.propertyAddress} ·{" "}
            {SITE.quoteRef}
          </p>
        </div>
      </footer>
    </main>
  );
}
