// ============================================================
// PRICING & LINE ITEMS — the two-step commitment model.
//
// The client is asked to make exactly two decisions:
//   Step 1 — Design fee (fixed): the only payment required to
//            move the project forward today.
//   Step 2 — Product lock-in (fixed, optionally with an add-on):
//            the equipment commitment, often with a deadline.
// Everything else is shown as a fixed price, an estimated
// range, or TBD — so no grand total appears on the page.
//
// IMPORTANT: the same numbers must be seeded into Supabase
// (see supabase/schema.sql, `pricing_v2`) because signature
// amounts are computed in the database, not trusted from the
// browser. If you change DESIGN_FEE / PRODUCT_BASE / ADDON
// here, update the seed values there too.
// ============================================================

export const DESIGN_FEE = 1000; // TODO
export const PRODUCT_BASE = 10000; // TODO: core equipment package
export const ADDON_PRICE = 2000; // TODO: optional add-on inside step 2
export const PRODUCT_FULL = PRODUCT_BASE + ADDON_PRICE;
export const PM_FEE = 5000; // TODO: your design/engineering/PM fee (flat)

export const PROPOSAL = {
  slug: "sample-project", // TODO: must match the row seeded in Supabase
};

export type Price =
  | { kind: "fixed"; amount: number }
  | { kind: "range"; min: number; max: number }
  | { kind: "tbd"; note?: string }
  | { kind: "free" };

export type LineItem = {
  id: string;
  name: string;
  detail?: string;
  qty: number;
  price: Price;
  optional?: boolean;
  deadline?: string;
};

export type Category = { title: string; note?: string; items: LineItem[] };

export function fmt(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  });
}

function fmtWhole(n: number) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function fmtPrice(p: Price): string {
  switch (p.kind) {
    case "fixed":
      return fmt(p.amount);
    case "range":
      return `${fmtWhole(p.min)} – ${fmtWhole(p.max)}`;
    case "tbd":
      return "TBD";
    case "free":
      return "FREE";
  }
}

// TODO: replace these sample categories/items with your real quote,
// keeping the shape. Use kind:"fixed" for firm numbers, kind:"range"
// for estimates, kind:"tbd" for design-dependent items.
export const CATEGORIES: Category[] = [
  {
    title: "Design & Engineering",
    items: [
      {
        id: "design-fee",
        name: "Custom Design & Consultation",
        detail:
          "The step that starts everything: site measurements, drawings, and construction documents. This is the only payment required to move the project forward today.",
        qty: 1,
        price: { kind: "fixed", amount: DESIGN_FEE },
      },
    ],
  },
  {
    title: "Core Equipment Package",
    note: "Sign for this package by the deadline to lock in current pricing.",
    items: [
      {
        id: "core-1",
        name: "Primary Equipment System",
        detail: "The heart of the project — describe the hero product here.",
        qty: 1,
        price: { kind: "fixed", amount: 8000 },
      },
      {
        id: "core-2",
        name: "Software / License",
        detail: "Describe the license and why locking in now matters.",
        qty: 1,
        price: { kind: "fixed", amount: 2000 },
      },
      {
        id: "addon",
        name: "Optional Add-On Feature",
        detail:
          "An optional upgrade inside the package. Give it a deadline if the manufacturer has one.",
        qty: 1,
        price: { kind: "fixed", amount: ADDON_PRICE },
        optional: true,
        deadline: "Limited availability",
      },
    ],
  },
  {
    title: "Additional Equipment",
    note: "Estimates — finalized with the design.",
    items: [
      {
        id: "est-1",
        name: "Estimated Item",
        detail: "An item you can only price as a range right now.",
        qty: 1,
        price: { kind: "range", min: 2500, max: 3800 },
      },
      {
        id: "tbd-1",
        name: "Design-Dependent Item",
        detail: "An item that cannot be priced until the design is complete.",
        qty: 1,
        price: { kind: "tbd", note: "Depends on final design" },
      },
    ],
  },
  {
    title: "Installation & Delivery",
    items: [
      {
        id: "install",
        name: "Professional Installation",
        qty: 1,
        price: { kind: "fixed", amount: 2500 },
      },
      {
        id: "shipping",
        name: "Shipping, Handling & Insurance",
        qty: 1,
        price: { kind: "fixed", amount: 500 },
      },
    ],
  },
];
