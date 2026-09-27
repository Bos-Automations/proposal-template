import { NextRequest, NextResponse } from "next/server";
import { signAgreement } from "@/lib/supabase";
import { getSession, LOG_SECRET } from "@/lib/auth";
import { PROPOSAL } from "@/lib/proposal";
import { SIGNING_PARTIES, SITE } from "@/lib/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Your session expired — please refresh and sign in again." },
        { status: 401 }
      );
    }
    if (!SIGNING_PARTIES.includes(session.party)) {
      return NextResponse.json(
        { error: `Signing is reserved for the client. Questions? Contact ${SITE.email}.` },
        { status: 403 }
      );
    }
    const body = await req.json();
    const agreement =
      body.agreement === "product" ? "product" : body.agreement === "design" ? "design" : null;
    const includeAddon = Boolean(body.includeAddon);
    const signerName = String(body.signerName ?? "").trim().slice(0, 200);
    const rawEmail = String(body.signerEmail ?? "").trim().slice(0, 320);
    const signatureImage = String(body.signatureImage ?? "");

    if (!agreement) {
      return NextResponse.json({ error: "Unknown agreement." }, { status: 400 });
    }
    if (signerName.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (rawEmail && !EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { error: "That email address doesn't look right — please check it." },
        { status: 400 }
      );
    }
    if (!signatureImage.startsWith("data:image/png;base64,")) {
      return NextResponse.json(
        { error: "Please draw your signature before submitting." },
        { status: 400 }
      );
    }
    if (signatureImage.length > 400_000) {
      return NextResponse.json({ error: "Signature image too large." }, { status: 400 });
    }

    // Amounts are computed and validated inside the database RPC.
    const row = await signAgreement({
      secret: LOG_SECRET,
      slug: PROPOSAL.slug,
      agreement,
      includeAddon,
      signerName,
      signerEmail: rawEmail,
      signatureImage,
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      ok: true,
      id: row.id,
      signedAt: row.signed_at,
      total: Number(row.total),
      agreement: row.agreement_type,
    });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes("already signed")
        ? "This agreement has already been signed — refresh the page to see it."
        : "Something went wrong saving your signature. Please try again.";
    console.error(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
