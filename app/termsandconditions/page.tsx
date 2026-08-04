import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-bared">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-white/75">
        {children}
      </div>
    </section>
  );
}

// ============================================================
// TODO: REPLACE EVERYTHING BELOW WITH YOUR COMPANY'S ACTUAL
// STANDARD TERMS. The section headings mirror a typical
// integrator contract — paste your language under each one and
// have your attorney review before first client use.
// ============================================================

export default async function TermsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
      <Link
        href="/"
        className="text-sm font-semibold uppercase tracking-widest text-white/50 hover:text-bared"
      >
        ← Back to Proposal
      </Link>
      <h1 className="mt-6 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
        Terms &amp; Conditions
      </h1>
      <p className="mt-3 text-white/60">
        {SITE.companyName} — Standard Project Terms.
      </p>

      <Section title="Warranties">
        <p>
          [Your installation/workmanship warranty — duration, when it starts,
          what it covers, and how manufacturer warranties are handled.]
        </p>
      </Section>

      <Section title="Labor">
        <p>[How labor is estimated and billed; how add-ons are handled.]</p>
      </Section>

      <Section title="Payments">
        <p>
          [Design fee required to begin; accepted payment methods; invoice
          terms; late-payment policy.]
        </p>
      </Section>

      <Section title="Service & Support">
        <p>[Your service offering and any membership plans.]</p>
      </Section>

      <Section title="Change Orders">
        <p>[How scope changes are approved and billed.]</p>
      </Section>

      <Section title="Cancellation / Refund Policy">
        <p>[Restocking fees, returns, and cancellation terms.]</p>
      </Section>

      <Section title="Disclaimer & Limitation of Liability">
        <p>[Your standard disclaimer and liability cap language.]</p>
      </Section>

      <div className="mt-14 border-t border-white/10 pt-8 text-sm text-white/50">
        <p>
          Questions? Contact {SITE.ownerName} at{" "}
          <a href={`mailto:${SITE.email}`} className="text-bared">
            {SITE.email}
          </a>{" "}
          or{" "}
          <a href={SITE.phoneHref} className="text-bared">
            {SITE.phone}
          </a>
          .
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-semibold uppercase tracking-widest text-white/50 hover:text-bared"
        >
          ← Back to Proposal
        </Link>
      </div>
    </main>
  );
}
