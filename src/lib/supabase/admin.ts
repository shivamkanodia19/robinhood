import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _admin: SupabaseClient | null = null;
let downUntil = 0;

function unreachable(): Response {
  return Response.json({ message: "Database unreachable" }, { status: 500 });
}

/**
 * A database that is gone must not hold a page up. A failed connection answers
 * at once as an ordinary error, and the next minute of calls does not try again.
 */
export async function databaseFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  if (Date.now() < downUntil) return unreachable();
  try {
    return await fetch(input, { ...init, signal: AbortSignal.timeout(5000) });
  } catch {
    downUntil = Date.now() + 60_000;
    return unreachable();
  }
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  }
  if (!_admin) {
    _admin = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: databaseFetch },
    });
  }
  return _admin;
}
