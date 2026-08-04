import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  LOG_SECRET,
  SESSION_COOKIE_OPTIONS,
  createSessionValue,
} from "@/lib/auth";
import { logAccess } from "@/lib/supabase";
import { requestMeta } from "@/lib/request-meta";
import { PROPOSAL } from "@/lib/proposal";
import { SITE } from "@/lib/site";

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json(
      { error: "Supabase env vars are not configured." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const accessToken = String(body.accessToken ?? "");
  if (!accessToken) {
    return NextResponse.json({ error: "Missing token." }, { status: 400 });
  }

  // Ask Supabase Auth who this token belongs to.
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: supabaseKey, Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) {
    return NextResponse.json({ error: "Google sign-in failed." }, { status: 401 });
  }
  const user = (await userRes.json()) as { email?: string };
  const email = (user.email ?? "").toLowerCase();

  if (!email.endsWith(`@${SITE.teamDomain.toLowerCase()}`)) {
    return NextResponse.json(
      { error: `This Google account isn't part of the ${SITE.companyName} team.` },
      { status: 403 }
    );
  }

  const meta = requestMeta(req);
  await logAccess({
    secret: LOG_SECRET,
    slug: PROPOSAL.slug,
    party: "team",
    identity: email,
    userAgent: meta.userAgent,
    ip: meta.ip,
    geo: meta.geo,
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, createSessionValue("team", email), SESSION_COOKIE_OPTIONS);
  return res;
}
