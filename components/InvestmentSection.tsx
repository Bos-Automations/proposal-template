"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ADDON_PRICE,
  CATEGORIES,
  DESIGN_FEE,
  PM_FEE,
  PRODUCT_BASE,
  fmt,
  fmtPrice,
} from "@/lib/proposal";
import { SITE } from "@/lib/site";
import SignaturePad from "./SignaturePad";

type SignedState = {
  signerName: string;
  signedAt: string;
  total: number;
  selectedOptions?: string[];
} | null;

function SignedCard({
  title,
  signed,
  note,
}: {
  title: string;
  signed: NonNullable<SignedState>;
  note?: string;
}) {
  return (
    <div className="rounded-2xl border border-fairway/40 bg-fairway/10 p-6 text-center">
      <div className="text-3xl">✅</div>
      <h4 className="mt-2 font-heading text-lg font-extrabold uppercase tracking-wide text-white">
        {title} — Approved
      </h4>
      <p className="mt-2 text-sm text-white/75">
        Signed by <strong>{signed.signerName}</strong> on{" "}
        {new Date(signed.signedAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}{" "}
        — {fmt(signed.total)}.
      </p>
      {note && <p className="mt-2 text-sm text-white/55">{note}</p>}
    </div>
  );
}

function SignForm({
  agreement,
  buttonLabel,
  amount,
  confirmText,
  onSigned,
  extra,
  includeAddon,
}: {
  agreement: "design" | "product";
  buttonLabel: string;
  amount: number;
  confirmText: React.ReactNode;
  onSigned: (s: NonNullable<SignedState>) => void;
  extra?: React.ReactNode;
  includeAddon: boolean;
}) {
  const [signerName, setSignerName] = useState("");
  const [signerEmail, setSignerEmail] = useState("");
  const [signatureImage, setSignatureImage] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (signerName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!signatureImage) {
      setError("Please draw your signature.");
      return;
    }
    if (!agreed) {
      setError("Please review and accept the Terms & Conditions.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agreement,
          includeAddon,
          signerName: signerName.trim(),
          signerEmail: signerEmail.trim(),
          signatureImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else {
        onSigned({
          signerName: signerName.trim(),
          signedAt: data.signedAt,
          total: data.total,
        });
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {extra}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${agreement}-name`}
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/60"
          >
            Full Name *
          </label>
          <input
            id={`${agreement}-name`}
            type="text"
            value={signerName}
            onChange={(e) => setSignerName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-bared"
          />
        </div>
        <div>
          <label
            htmlFor={`${agreement}-email`}
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/60"
          >
            Email (optional)
          </label>
          <input
            id={`${agreement}-email`}
            type="email"
            value={signerEmail}
            onChange={(e) => setSignerEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder-white/30 outline-none transition-colors focus:border-bared"
          />
        </div>
      </div>

      <div className="mt-4">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-white/60">
          Signature *
        </span>
        <SignaturePad typedName={signerName} onChange={setSignatureImage} />
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-white/70">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#e63946]"
        />
        <span>{confirmText}</span>
      </label>

      {error && (
        <p className="mt-4 rounded-lg border border-bared/40 bg-bared/10 px-4 py-3 text-sm text-bared-soft">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={submitting}
        className="mt-5 w-full rounded-xl bg-bared py-4 font-heading text-sm font-bold uppercase tracking-widest text-paper transition-colors hover:bg-bared-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Saving…" : `${buttonLabel} — ${fmt(amount)}`}
      </button>
    </div>
  );
}

export default function InvestmentSection({
  initialDesign,
  initialProduct,
  canSign,
}: {
  initialDesign: SignedState;
  initialProduct: SignedState;
  canSign: boolean;
}) {
  const router = useRouter();
  const [designSigned, setDesignSigned] = useState<SignedState>(initialDesign);
  const [productSigned, setProductSigned] = useState<SignedState>(initialProduct);
  // Product package configuration (locked once signed)
  const [includeAddon, setIncludeAddon] = useState<boolean>(
    initialProduct ? (initialProduct.selectedOptions ?? []).includes("addon") : true
  );

  const productTotal = PRODUCT_BASE + (includeAddon ? ADDON_PRICE : 0);

  return (
    <>
      {/* ---------- Investment ---------- */}
      <section id="investment" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-bared">
          The Investment
        </p>
        <h2 className="mt-3 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
          Two Simple Steps to Start
        </h2>
        <p className="mt-4 max-w-3xl text-white/70">
          Only two decisions matter right now: the design that unlocks
          everything ({fmt(DESIGN_FEE)}), and locking in your equipment
          package before {SITE.productDeadline}. Every other component below
          is an estimate or TBD — finalized in your design, so you only ever
          commit to real, engineered numbers.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Line items */}
          <div className="space-y-8">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.title}
                className="overflow-hidden rounded-2xl border border-white/10 bg-panel"
              >
                <div className="border-b border-white/10 bg-white/[0.03] px-5 py-3">
                  <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-white/90">
                    {cat.title}
                  </h3>
                  {cat.note && (
                    <p className="mt-0.5 text-xs text-white/45">{cat.note}</p>
                  )}
                </div>
                <ul className="divide-y divide-white/5">
                  {cat.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-white">
                            {item.qty > 1 ? `${item.qty} × ` : ""}
                            {item.name}
                          </span>
                          {item.optional && (
                            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white/60">
                              Optional
                            </span>
                          )}
                          {item.deadline && (
                            <span className="rounded-full bg-bared/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-bared-soft">
                              {item.deadline}
                            </span>
                          )}
                          {item.price.kind === "free" && (
                            <span className="rounded-full bg-fairway/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-fairway">
                              Free Gift
                            </span>
                          )}
                        </div>
                        {item.detail && (
                          <p className="mt-1 text-sm leading-relaxed text-white/55">
                            {item.detail}
                          </p>
                        )}
                        {item.price.kind === "tbd" && item.price.note && (
                          <p className="mt-1 text-xs text-white/40">
                            {item.price.note}
                          </p>
                        )}
                      </div>
                      <span
                        className={`shrink-0 pt-0.5 font-heading text-sm font-bold ${
                          item.price.kind === "tbd"
                            ? "text-white/40"
                            : "text-white/90"
                        }`}
                      >
                        {fmtPrice(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Your Design, Engineering & Project Management */}
            <div className="overflow-hidden rounded-2xl border border-bared/30 bg-panel">
              <div className="border-b border-bared/20 bg-bared/10 px-5 py-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-white/90">
                  {SITE.companyName} — Design, Engineering &amp; Project
                  Management
                </h3>
              </div>
              <div className="flex items-start justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-sm leading-relaxed text-white/70">
                    {/* TODO: describe your PM/coordination value */}
                    Your single point of contact from signature to completion —
                    coordinating every trade, managing the design, construction
                    readiness, scheduling, and final installation so the
                    project comes together on time and exactly to spec.
                  </p>
                </div>
                <span className="shrink-0 pt-0.5 font-heading text-sm font-bold text-white/90">
                  {fmt(PM_FEE)}
                </span>
              </div>
            </div>
          </div>

          {/* Next-steps card */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-white/10 bg-panel p-6 shadow-xl shadow-black/30">
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-white/70">
                Your Next Steps
              </h3>

              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-white">
                    1 · Design &amp; Consultation
                  </span>
                  <span className="font-heading text-lg font-extrabold text-bared">
                    {fmt(DESIGN_FEE)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-white/50">
                  The only payment needed to move forward today.
                </p>
                {designSigned && (
                  <p className="mt-2 text-xs font-bold uppercase tracking-wide text-fairway">
                    ✓ Approved
                  </p>
                )}
              </div>

              <div className="mt-3 rounded-xl border border-bared/30 bg-bared/5 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-white">
                    2 · Lock In the Equipment
                  </span>
                  <span className="font-heading text-lg font-extrabold text-bared">
                    {fmt(productTotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-white/50">
                  The core package{includeAddon ? " with the add-on" : ""}.
                  Sign and pay by{" "}
                  <strong className="text-white/75">{SITE.productDeadline}</strong>.
                </p>
                {productSigned && (
                  <p className="mt-2 text-xs font-bold uppercase tracking-wide text-fairway">
                    ✓ Approved
                  </p>
                )}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-white/45">
                All remaining equipment is estimated or TBD and will be
                finalized in your design — you&apos;ll approve those numbers
                before anything is ordered. Applicable sales tax is added at
                invoicing.
              </p>

              <a
                href="#approve"
                className="mt-5 block rounded-xl bg-bared py-3 text-center font-heading text-sm font-bold uppercase tracking-widest text-paper transition-colors hover:bg-bared-dark"
              >
                {designSigned && productSigned ? "View Approvals ↓" : "Approve ↓"}
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* ---------- Approve & Sign ---------- */}
      <section id="approve" className="border-t border-white/10 bg-ink/60">
        <div className="mx-auto max-w-3xl px-5 py-20 lg:px-8">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.25em] text-bared">
            Ready When You Are
          </p>
          <h2 className="mt-3 text-center text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
            Two Signatures, One Great Project
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-center text-white/70">
            Approve the design to put the project in motion, and lock in your
            equipment by {SITE.productDeadline}. Each is a separate, simple
            sign-off.
          </p>

          {!canSign ? (
            <div className="mt-10 rounded-2xl border border-white/10 bg-panel p-8 text-center">
              <p className="text-white/70">
                You&apos;re viewing this proposal as a guest. Signing is
                reserved for the client.
              </p>
              <p className="mt-2 text-sm text-white/50">
                Questions? Contact {SITE.ownerName} at{" "}
                <a href={`mailto:${SITE.email}`} className="text-bared">
                  {SITE.email}
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="mt-10 space-y-8">
              {/* Step 1: Design */}
              <div className="rounded-2xl border border-white/10 bg-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-lg font-extrabold uppercase tracking-wide text-white">
                    Step 1 · Design &amp; Consultation
                  </h3>
                  <span className="font-heading text-xl font-extrabold text-bared">
                    {fmt(DESIGN_FEE)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  Starts the formal design phase — measurements, drawings, and
                  construction documents.
                </p>
                <div className="mt-5">
                  {designSigned ? (
                    <SignedCard
                      title="Design & Consultation"
                      signed={designSigned}
                      note={`${SITE.ownerName} will send the design invoice and schedule the site visit.`}
                    />
                  ) : (
                    <SignForm
                      agreement="design"
                      buttonLabel="Approve Design"
                      amount={DESIGN_FEE}
                      includeAddon={includeAddon}
                      confirmText={
                        <>
                          I approve the Design &amp; Consultation for{" "}
                          <strong className="text-white">{fmt(DESIGN_FEE)}</strong>{" "}
                          and agree to the {SITE.companyName}{" "}
                          <a
                            href="/termsandconditions"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-bared underline underline-offset-2 hover:text-bared-soft"
                          >
                            Terms &amp; Conditions
                          </a>
                          . Remaining equipment pricing is finalized with the
                          design.
                        </>
                      }
                      onSigned={(s) => {
                        setDesignSigned(s);
                        router.refresh();
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Step 2: Product */}
              <div className="rounded-2xl border border-bared/30 bg-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-lg font-extrabold uppercase tracking-wide text-white">
                    Step 2 · Lock In the Equipment
                  </h3>
                  <span className="font-heading text-xl font-extrabold text-bared">
                    {fmt(productTotal)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  The core equipment package
                  {includeAddon ? " with the optional add-on" : ""}. Sign and
                  pay by{" "}
                  <strong className="text-white/85">{SITE.productDeadline}</strong>.
                </p>
                <div className="mt-5">
                  {productSigned ? (
                    <SignedCard
                      title="Equipment Package"
                      signed={productSigned}
                      note={`${SITE.ownerName} will send the equipment invoice.`}
                    />
                  ) : (
                    <SignForm
                      agreement="product"
                      buttonLabel="Lock It In"
                      amount={productTotal}
                      includeAddon={includeAddon}
                      extra={
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/75">
                          <input
                            type="checkbox"
                            checked={includeAddon}
                            onChange={(e) => setIncludeAddon(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[#e63946]"
                          />
                          <span>
                            Include the{" "}
                            <strong className="text-white">
                              Optional Add-On Feature
                            </strong>{" "}
                            ({fmt(ADDON_PRICE)}).
                          </span>
                        </label>
                      }
                      confirmText={
                        <>
                          I approve the equipment package for{" "}
                          <strong className="text-white">{fmt(productTotal)}</strong>{" "}
                          and agree to the {SITE.companyName}{" "}
                          <a
                            href="/termsandconditions"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-bared underline underline-offset-2 hover:text-bared-soft"
                          >
                            Terms &amp; Conditions
                          </a>
                          .
                        </>
                      }
                      onSigned={(s) => {
                        setProductSigned(s);
                        router.refresh();
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
