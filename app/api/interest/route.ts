import { NextRequest, NextResponse } from "next/server";
import { getSession, LOG_SECRET } from "@/lib/auth";
import { recordInterest } from "@/lib/supabase";
import { requestMeta } from "@/lib/request-meta";
import { PROPOSAL } from "@/lib/proposal";

// Items a visitor can raise their hand for (the "tell me more" teaser).
const KNOWN_ITEMS = new Set(["upsell-package"]);

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const item = String(body.item ?? "");
  if (!KNOWN_ITEMS.has(item)) {
    return NextResponse.json({ error: "Unknown item." }, { status: 400 });
  }

  const meta = requestMeta(req);
  await recordInterest({
    secret: LOG_SECRET,
    slug: PROPOSAL.slug,
    item,
    party: session.party,
    identity: session.identity,
    userAgent: meta.userAgent,
    ip: meta.ip,
    geo: meta.geo,
  });

  return NextResponse.json({ ok: true });
}
