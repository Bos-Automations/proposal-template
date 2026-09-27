// Server-only Supabase REST helpers (never import from client components).
// Reads go through the safe `proposal_signature_status` view; writes go
// through security-definer RPCs that validate input and compute amounts
// in the database. Direct table access is blocked by RLS.
//
// SET IN .env.local AND VERCEL ENV:
//   SUPABASE_URL=https://<your-project-ref>.supabase.co
//   SUPABASE_ANON_KEY=<your publishable key>

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;

function requireEnv() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "Missing SUPABASE_URL / SUPABASE_ANON_KEY — add them to .env.local (and Vercel env). See README."
    );
  }
  return {
    url: SUPABASE_URL,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
  };
}

export type SignatureRecord = {
  agreement_type: string;
  signer_name: string;
  signed_at: string;
  total: number;
  selected_options: string[];
};

export type Agreements = {
  design: SignatureRecord | null;
  product: SignatureRecord | null;
};

export async function getAgreements(slug: string): Promise<Agreements> {
  try {
    const { url, headers } = requireEnv();
    const res = await fetch(
      `${url}/rest/v1/proposal_signature_status?proposal_slug=eq.${slug}&select=agreement_type,signer_name,signed_at,total,selected_options&order=signed_at.desc`,
      { headers, cache: "no-store" }
    );
    if (!res.ok) {
      console.error("getAgreements failed:", res.status, await res.text());
      return { design: null, product: null };
    }
    const rows = (await res.json()) as SignatureRecord[];
    return {
      design: rows.find((r) => r.agreement_type === "design") ?? null,
      product: rows.find((r) => r.agreement_type === "product") ?? null,
    };
  } catch (err) {
    console.error("getAgreements error:", err);
    return { design: null, product: null };
  }
}

export async function signAgreement(args: {
  secret: string;
  slug: string;
  agreement: "design" | "product";
  includeAddon: boolean;
  signerName: string;
  signerEmail: string;
  signatureImage: string;
  userAgent: string | null;
}) {
  const { url, headers } = requireEnv();
  const res = await fetch(`${url}/rest/v1/rpc/sign_agreement`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_secret: args.secret,
      p_slug: args.slug,
      p_agreement: args.agreement,
      p_include_addon: args.includeAddon,
      p_signer_name: args.signerName,
      p_signer_email: args.signerEmail || null,
      p_signature_image: args.signatureImage,
      p_user_agent: args.userAgent,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`sign_agreement failed (${res.status}): ${text}`);
  }
  const rows = await res.json();
  return rows[0] as {
    id: string;
    signed_at: string;
    total: number;
    agreement_type: string;
  };
}

export async function logAccess(args: {
  secret: string;
  slug: string;
  party: string;
  identity: string | null;
  userAgent: string | null;
  ip?: string | null;
  geo?: string | null;
}) {
  try {
    const { url, headers } = requireEnv();
    await fetch(`${url}/rest/v1/rpc/log_proposal_access`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_secret: args.secret,
        p_slug: args.slug,
        p_party: args.party,
        p_identity: args.identity,
        p_user_agent: args.userAgent,
        p_ip: args.ip ?? null,
        p_geo: args.geo ?? null,
      }),
    });
  } catch (err) {
    console.error("logAccess failed:", err);
  }
}

export type AccessLogRow = {
  party: string;
  identity: string | null;
  user_agent: string | null;
  ip: string | null;
  geo: string | null;
  created_at: string;
};

export async function getAccessLog(
  secret: string,
  slug: string
): Promise<AccessLogRow[]> {
  const { url, headers } = requireEnv();
  const res = await fetch(`${url}/rest/v1/rpc/get_proposal_access_log`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_secret: secret, p_slug: slug }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("getAccessLog failed:", res.status, await res.text());
    return [];
  }
  return (await res.json()) as AccessLogRow[];
}

export async function recordInterest(args: {
  secret: string;
  slug: string;
  item: string;
  party: string | null;
  identity: string | null;
  userAgent: string | null;
  ip?: string | null;
  geo?: string | null;
}) {
  try {
    const { url, headers } = requireEnv();
    await fetch(`${url}/rest/v1/rpc/record_proposal_interest`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_secret: args.secret,
        p_slug: args.slug,
        p_item: args.item,
        p_party: args.party,
        p_identity: args.identity,
        p_user_agent: args.userAgent,
        p_ip: args.ip ?? null,
        p_geo: args.geo ?? null,
      }),
    });
  } catch (err) {
    console.error("recordInterest failed:", err);
  }
}

export type InterestRow = {
  item: string;
  party: string | null;
  identity: string | null;
  geo: string | null;
  created_at: string;
};

export async function getInterest(
  secret: string,
  slug: string
): Promise<InterestRow[]> {
  const { url, headers } = requireEnv();
  const res = await fetch(`${url}/rest/v1/rpc/get_proposal_interest`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_secret: secret, p_slug: slug }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("getInterest failed:", res.status, await res.text());
    return [];
  }
  return (await res.json()) as InterestRow[];
}
