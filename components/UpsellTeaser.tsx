"use client";

// The "big tell-me-more" section: an optional add-on you want the client
// excited about, with NO pricing and no commitment — just a checkbox that
// records interest (shown to your team on /access-log).
// TODO: rewrite the copy for your actual upsell.

import { useState } from "react";

export default function UpsellTeaser() {
  const [interested, setInterested] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = async (checked: boolean) => {
    setInterested(checked);
    if (checked && !saved) {
      setSaved(true); // record once per visit
      try {
        await fetch("/api/interest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ item: "upsell-package" }),
        });
      } catch {
        // interest capture is best-effort; never block the page
      }
    }
  };

  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-black">
      <div className="absolute inset-0 bg-gradient-to-r from-black via-ink/80 to-ink/40" />
      <div className="relative mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-bared">
          Optional Add-On · Worth Asking About
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold uppercase leading-tight tracking-tight text-paper sm:text-5xl">
          The Signature
          <span className="block text-bared">Upsell Package</span>
        </h2>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/80">
          {/* TODO: one irresistible paragraph about the add-on experience */}
          Describe the experience upgrade here — what this room becomes with
          the add-on, painted vividly enough that they can feel it.
        </p>
        <ul className="mt-8 grid max-w-2xl gap-3 text-paper/85 sm:grid-cols-3">
          {["Benefit one", "Benefit two", "Benefit three"].map((x) => (
            <li
              key={x}
              className="rounded-xl border border-paper/15 bg-paper/5 px-4 py-3 text-sm font-semibold"
            >
              {x}
            </li>
          ))}
        </ul>

        <div className="mt-10 max-w-2xl rounded-2xl border border-bared/40 bg-black/50 p-6 backdrop-blur-sm">
          <label className="flex cursor-pointer items-start gap-3 text-paper">
            <input
              type="checkbox"
              checked={interested}
              onChange={(e) => toggle(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#e63946]"
            />
            <span className="text-base font-semibold">
              Yes — tell me more
              <span className="mt-1 block text-sm font-normal text-paper/60">
                No pricing, no commitment today. We&apos;ll bring the full
                experience to your design review.
              </span>
            </span>
          </label>
          {interested && (
            <p className="mt-4 rounded-lg border border-fairway/40 bg-fairway/10 px-4 py-3 text-sm text-paper/90">
              🎬 Noted! We&apos;ll include it in your design review.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
