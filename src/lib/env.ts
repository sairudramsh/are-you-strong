import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

export interface PublicEnvStatus {
  supabaseConfigured: boolean;
  missingVars: string[];
  siteUrl: string;
}

/**
 * Inspects public Supabase env availability without exposing secrets or faking persistence.
 * Safe to call in Server Components and Route Handlers.
 */
export function getPublicEnvStatus(): PublicEnvStatus {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  });

  const missingVars: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    missingVars.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    missingVars.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return {
    supabaseConfigured: parsed.success && missingVars.length === 0,
    missingVars,
    siteUrl:
      (parsed.success && parsed.data.NEXT_PUBLIC_SITE_URL) ||
      "http://localhost:3000",
  };
}
