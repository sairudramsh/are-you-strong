import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/characters", "/about", "/privacy", "/terms"],
        disallow: [
          "/dashboard/",
          "/admin/",
          "/api/",
          "/onboarding/",
          "/awakening/",
          "/reset-password/",
          "/auth/",
        ],
      },
    ],
  };
}
