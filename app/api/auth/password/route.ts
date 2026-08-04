import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  LOG_SECRET,
  PASSWORDS,
  SESSION_COOKIE_OPTIONS,
  createSessionValue,
} from "@/lib/auth";
import { logAccess } from "@/lib/supabase";
import { requestMeta } from "@/lib/request-meta";
import { PROPOSAL } from "@/lib/proposal";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = String(body.password ?? "").trim();

  // Small constant delay to blunt brute-force guessing.
  await new Promise((r) => setTimeout(r, 400));

  const party = PASSWORDS[password];
  if (!party) {
    return NextResponse.json(
      { error: "That password isn't right — please check your invite." },
      { status: 401 }
    );
  }

  const meta = requestMeta(req);
  await logAccess({
    secret: LOG_SECRET,
    slug: PROPOSAL.slug,
    party,
    identity: null,
    userAgent: meta.userAgent,
    ip: meta.ip,
    geo: meta.geo,
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, createSessionValue(party, null), SESSION_COOKIE_OPTIONS);
  return res;
}
