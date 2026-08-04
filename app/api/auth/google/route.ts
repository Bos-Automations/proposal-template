import { NextRequest, NextResponse } from "next/server";

// Kick off Supabase's Google OAuth flow; the token comes back to /auth/callback.
export async function GET(req: NextRequest) {
  const supabaseUrl = process.env.SUPABASE_URL;
  if (!supabaseUrl) {
    return NextResponse.json(
      { error: "SUPABASE_URL is not configured." },
      { status: 500 }
    );
  }
  const origin = req.nextUrl.origin;
  const url = new URL(`${supabaseUrl}/auth/v1/authorize`);
  url.searchParams.set("provider", "google");
  url.searchParams.set("redirect_to", `${origin}/auth/callback`);
  return NextResponse.redirect(url);
}
