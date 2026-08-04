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

// Link-preview crawlers (Slack, iMessage, WhatsApp, …) follow shared links;
// they must not create sessions or pollute the access log.
const BOT_RE =
  /bot|slack|whatsapp|facebookexternalhit|discord|telegram|twitter|linkedin|preview|crawler|spider|curl\/|wget/i;

// Magic link: /join/<access-password> signs the visitor in and opens the
// proposal. Invalid codes fall through to the normal login screen.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const party = PASSWORDS[decodeURIComponent(code)];
  const origin = req.nextUrl.origin;

  if (!party || BOT_RE.test(req.headers.get("user-agent") ?? "")) {
    return NextResponse.redirect(new URL("/login", origin));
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

  const res = NextResponse.redirect(new URL("/", origin));
  res.cookies.set(COOKIE_NAME, createSessionValue(party, null), SESSION_COOKIE_OPTIONS);
  return res;
}
