import { createServerClient } from "@supabase/ssr";

// Shape of the cookies @supabase/ssr hands back for writing.
type CookieToSet = { name: string; value: string; options?: Record<string, unknown> };

import { cookies } from "next/headers";

// Server-side client bound to the signed-in user's cookies (RLS applies).
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component: safe to ignore, middleware refreshes.
          }
        },
      },
    }
  );
}

// Anon client for public reads (no cookies needed).
export function createSupabaseAnonClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}
