// New sb_* keys are not JWTs; direct Data API callers must authenticate them
// through apikey only, not Authorization: Bearer.
export function createSupabaseApiKeyFetch(supabaseKey: string): typeof fetch {
  const isNewApiKey = supabaseKey.startsWith("sb_publishable_") || supabaseKey.startsWith("sb_secret_");

  return (input, init) => {
    if (!isNewApiKey) return fetch(input, init);

    const headers = new Headers(init?.headers);
    if (headers.get("authorization") === `Bearer ${supabaseKey}`) {
      headers.delete("authorization");
    }
    return fetch(input, { ...(init ?? {}), headers });
  };
}
