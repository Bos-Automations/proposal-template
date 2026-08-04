import type { NextRequest } from "next/server";

// Visitor IP + approximate location from Vercel's request headers.
export function requestMeta(req: NextRequest) {
  const ip =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    null;

  const city = req.headers.get("x-vercel-ip-city");
  const region = req.headers.get("x-vercel-ip-country-region");
  const country = req.headers.get("x-vercel-ip-country");
  const geo =
    [city && decodeURIComponent(city), region, country]
      .filter(Boolean)
      .join(", ") || null;

  return { ip, geo, userAgent: req.headers.get("user-agent") };
}
