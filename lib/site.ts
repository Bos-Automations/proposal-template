// ============================================================
// SITE CONFIG — this is the single place to customize the
// proposal for your company and your client. Every page pulls
// from here. Search the repo for "TODO" to find everything
// that needs your attention.
// ============================================================

export const SITE = {
  // TODO: your company
  companyName: "Your Company Name",
  companyTagline: "Luxury technology integration for exceptional homes.",
  website: "https://example.com",
  phone: "555-555-5555",
  phoneHref: "tel:+15555555555",
  email: "you@example.com",
  ownerName: "Your Name",

  // TODO: the Google Workspace domain your team signs in with
  // (only emails ending in @<this domain> get team access + the access log)
  teamDomain: "example.com",

  // TODO: your client & project
  clientName: "The Sample Family",
  propertyAddress: "123 Main Street, Anytown, USA",
  projectTitle: "Custom Golf Simulator",
  quoteRef: "Manufacturer Quote #000000",
  targetCompletion: "This Season",

  // Deadlines shown on the page (edit or remove where used)
  productDeadline: "the end of the month",
};

// ============================================================
// ACCESS PARTIES — who can open the page, with what password,
// and how they're labeled in the access log.
// TODO: change every password before you share the link!
// The "team" party has no password — it signs in with Google.
// ============================================================

export type Party = "client" | "partner" | "guest" | "team";

export const PARTY_LABELS: Record<Party, string> = {
  client: "Client",
  partner: "Partner", // e.g. the manufacturer rep
  guest: "Guest", // e.g. a colleague or peer group
  team: "Our Team",
};

// password → party
export const PASSWORDS: Record<string, Exclude<Party, "team">> = {
  CHANGE_ME_client: "client",
  CHANGE_ME_partner: "partner",
  CHANGE_ME_guest: "guest",
};

// Parties allowed to sign the agreements (everyone else views read-only)
export const SIGNING_PARTIES: Party[] = ["client", "team"];
