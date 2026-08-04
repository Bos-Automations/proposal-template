// Session + access-gate helpers. Server-only.
// SECRETS: set SESSION_SECRET and LOG_SECRET in .env.local and in
// Vercel project env vars (see README). Dev fallbacks below are for
// local experimentation only — production deploys must set real ones.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { PASSWORDS, PARTY_LABELS, type Party } from "./site";

const SESSION_SECRET = process.env.SESSION_SECRET ?? "dev-only-session-secret";
export const LOG_SECRET = process.env.LOG_SECRET ?? "dev-only-log-secret";

export { PASSWORDS, PARTY_LABELS };
export type { Party };

export const COOKIE_NAME = "proposal_auth";
const SESSION_DAYS = 30;

export type Session = { party: Party; identity: string | null };

const VALID_PARTIES: Party[] = ["client", "partner", "guest", "team"];

function hmac(payload: string) {
  return createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
}

export function createSessionValue(party: Party, identity: string | null) {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${party}|${identity ?? ""}|${exp}`;
  return `${Buffer.from(payload).toString("base64url")}.${hmac(payload)}`;
}

export function verifySessionValue(value: string | undefined): Session | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return null;
  let payload: string;
  try {
    payload = Buffer.from(value.slice(0, dot), "base64url").toString();
  } catch {
    return null;
  }
  const sig = value.slice(dot + 1);
  const expected = hmac(payload);
  if (
    sig.length !== expected.length ||
    !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return null;
  }
  const [party, identity, exp] = payload.split("|");
  if (Number(exp) < Date.now()) return null;
  if (!VALID_PARTIES.includes(party as Party)) return null;
  return { party: party as Party, identity: identity || null };
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySessionValue(store.get(COOKIE_NAME)?.value);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DAYS * 24 * 60 * 60,
};
