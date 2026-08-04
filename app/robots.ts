import type { MetadataRoute } from "next";

// Private client proposal — keep out of search engines.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
