import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession, LOG_SECRET, PARTY_LABELS, type Party } from "@/lib/auth";
import { getAccessLog, getInterest } from "@/lib/supabase";
import { PROPOSAL } from "@/lib/proposal";

export const metadata: Metadata = {
  title: "Access Log",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const INTEREST_LABELS: Record<string, string> = {
  "upsell-package": "Upsell Package — Tell Me More",
};

function deviceLabel(ua: string | null) {
  if (!ua) return "—";
  if (/iPhone/i.test(ua)) return "iPhone";
  if (/iPad/i.test(ua)) return "iPad";
  if (/Android/i.test(ua)) return "Android";
  if (/Macintosh/i.test(ua)) return "Mac";
  if (/Windows/i.test(ua)) return "Windows";
  return "Other";
}

// TODO: change the timezone if you're not on the US East Coast
const fmtTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const PARTY_STYLES: Record<string, string> = {
  client: "bg-fairway/15 text-fairway",
  partner: "bg-[#4a86e8]/15 text-[#7aa7f0]",
  guest: "bg-[#c9a227]/15 text-[#d9b64a]",
  team: "bg-bared/15 text-bared-soft",
};

const ALL_PARTIES: Party[] = ["client", "partner", "guest", "team"];

export default async function AccessLogPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.party !== "team") redirect("/");

  const [rows, interest] = await Promise.all([
    getAccessLog(LOG_SECRET, PROPOSAL.slug),
    getInterest(LOG_SECRET, PROPOSAL.slug),
  ]);

  const counts: Record<string, { count: number; last: string | null }> = {};
  for (const p of ALL_PARTIES) {
    const partyRows = rows.filter((r) => r.party === p);
    counts[p] = { count: partyRows.length, last: partyRows[0]?.created_at ?? null };
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-16 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="text-sm font-semibold uppercase tracking-widest text-white/50 hover:text-bared"
        >
          ← Back to Proposal
        </Link>
        <div className="flex items-center gap-4 text-sm text-white/50">
          {session.identity && <span>{session.identity}</span>}
          <a href="/api/auth/logout" className="hover:text-bared">
            Sign out
          </a>
        </div>
      </div>

      <h1 className="mt-6 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
        Access Log
      </h1>
      <p className="mt-2 text-white/60">
        Every login to this proposal, newest first. Team eyes only.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ALL_PARTIES.map((p) => (
          <div key={p} className="rounded-2xl border border-white/10 bg-panel p-5">
            <div className="text-xs font-bold uppercase tracking-widest text-white/50">
              {PARTY_LABELS[p]}
            </div>
            <div className="mt-2 font-heading text-3xl font-extrabold text-white">
              {counts[p].count}
              <span className="ml-2 text-sm font-semibold text-white/40">
                login{counts[p].count === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1 text-xs text-white/45">
              {counts[p].last
                ? `Last: ${fmtTime.format(new Date(counts[p].last!))}`
                : "No logins yet"}
            </div>
          </div>
        ))}
      </div>

      {interest.length > 0 && (
        <div className="mt-8 rounded-2xl border border-bared/30 bg-bared/5 p-5">
          <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-bared">
            🎬 Interest Signals
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {interest.map((i, idx) => (
              <li key={idx} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-white">
                  {INTEREST_LABELS[i.item] ?? i.item}
                </span>
                <span className="text-white/55">
                  — {PARTY_LABELS[i.party as Party] ?? i.party ?? "unknown"}
                  {i.identity ? ` (${i.identity})` : ""} ·{" "}
                  {fmtTime.format(new Date(i.created_at))}
                  {i.geo ? ` · ${i.geo}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="bg-white/[0.04] text-left">
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                When
              </th>
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                Who
              </th>
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                Account
              </th>
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                Device
              </th>
              <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                Location / IP
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-white/45">
                  No logins recorded yet.
                </td>
              </tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className="bg-panel/50">
                <td className="px-4 py-3 text-white/85">
                  {fmtTime.format(new Date(r.created_at))}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      PARTY_STYLES[r.party] ?? "bg-white/10 text-white/70"
                    }`}
                  >
                    {PARTY_LABELS[r.party as Party] ?? r.party}
                  </span>
                </td>
                <td className="px-4 py-3 text-white/60">{r.identity ?? "—"}</td>
                <td className="px-4 py-3 text-white/60">{deviceLabel(r.user_agent)}</td>
                <td className="px-4 py-3 text-white/60">
                  {r.geo ?? "—"}
                  {r.ip && (
                    <span className="mt-0.5 block font-mono text-xs text-white/40">
                      {r.ip}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
