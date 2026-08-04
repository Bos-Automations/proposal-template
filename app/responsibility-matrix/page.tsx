import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Responsibility Matrix",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// ● = Responsible  ◐ = Supports / coordinates  — = Not involved
// TODO: rename the parties and rewrite the rows for your project.
const PARTIES = ["Client", "Builder / GC", "Manufacturer", "Integrator"];

type Row = { item: string; note?: string; marks: [string, string, string, string] };
type Group = { title: string; rows: Row[] };

const GROUPS: Group[] = [
  {
    title: "Design & Planning",
    rows: [
      { item: "Design pack (drawings, elevations, specs)", marks: ["—", "—", "●", "◐"] },
      { item: "Design approvals & option selections", marks: ["●", "—", "—", "◐"] },
      {
        item: "Overall project management & coordination",
        note: "Single point of contact across all parties",
        marks: ["—", "◐", "◐", "●"],
      },
    ],
  },
  {
    title: "Construction",
    rows: [
      { item: "Structural work & room preparation", marks: ["◐", "●", "—", "—"] },
      { item: "Backing / blocking per design documents", marks: ["—", "●", "—", "◐"] },
      { item: "Building permits", note: "Costs are the client's responsibility", marks: ["●", "◐", "—", "—"] },
    ],
  },
  {
    title: "Electrical & Cabling",
    rows: [
      { item: "Power outlets per design documents", marks: ["—", "●", "—", "◐"] },
      { item: "Low-voltage cabling & network", marks: ["—", "◐", "—", "●"] },
    ],
  },
  {
    title: "Equipment & Installation",
    rows: [
      { item: "Equipment supply per this proposal", marks: ["—", "—", "●", "◐"] },
      { item: "Installation, calibration & commissioning", marks: ["—", "—", "●", "◐"] },
      { item: "Site readiness verification before install", marks: ["—", "◐", "—", "●"] },
    ],
  },
  {
    title: "After the Install",
    rows: [
      { item: "First-line service & support", marks: ["—", "—", "—", "●"] },
      { item: "Manufacturer warranty service", marks: ["—", "—", "●", "◐"] },
    ],
  },
];

function Mark({ v }: { v: string }) {
  if (v === "●")
    return <span className="inline-block h-3.5 w-3.5 rounded-full bg-bared" aria-label="Responsible" />;
  if (v === "◐")
    return (
      <span
        className="inline-block h-3.5 w-3.5 rounded-full border-2 border-bared/70 bg-bared/25"
        aria-label="Supports"
      />
    );
  return <span className="text-white/25" aria-label="Not involved">—</span>;
}

export default async function ResponsibilityMatrixPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <main className="mx-auto max-w-5xl px-5 py-16 lg:px-8">
      <Link
        href="/"
        className="text-sm font-semibold uppercase tracking-widest text-white/50 hover:text-bared"
      >
        ← Back to Proposal
      </Link>
      <h1 className="mt-6 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
        Responsibility Matrix
      </h1>
      <p className="mt-3 max-w-2xl text-white/60">
        This matrix outlines the division of responsibilities so there are no
        surprises — everyone knows exactly what they own.
      </p>

      <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/70">
        <span className="flex items-center gap-2">
          <span className="inline-block h-3.5 w-3.5 rounded-full bg-bared" />
          Responsible
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-bared/70 bg-bared/25" />
          Supports / coordinates
        </span>
        <span className="flex items-center gap-2">
          <span className="text-white/25">—</span> Not involved
        </span>
      </div>

      <div className="mt-10 space-y-10">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-white">
              {g.title}
            </h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="bg-white/[0.04] text-left">
                    <th className="px-4 py-3 font-heading text-xs font-bold uppercase tracking-widest text-white/70">
                      Scope Item
                    </th>
                    {PARTIES.map((h) => (
                      <th
                        key={h}
                        className="w-28 px-3 py-3 text-center font-heading text-xs font-bold uppercase tracking-wider text-white/70"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {g.rows.map((r) => (
                    <tr key={r.item} className="bg-panel/50">
                      <td className="px-4 py-3 text-white/85">
                        {r.item}
                        {r.note && (
                          <span className="mt-0.5 block text-xs text-white/45">
                            {r.note}
                          </span>
                        )}
                      </td>
                      {r.marks.map((m, i) => (
                        <td key={i} className="px-3 py-3 text-center">
                          <Mark v={m} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      <Link
        href="/"
        className="mt-8 inline-block text-sm font-semibold uppercase tracking-widest text-white/50 hover:text-bared"
      >
        ← Back to Proposal
      </Link>
    </main>
  );
}
