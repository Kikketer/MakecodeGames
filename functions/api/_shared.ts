export type PagesEnv = {
  INGEST_URL?: string;
  INGEST_SECRET?: string;
  CF_ACCESS_CLIENT_ID?: string;
  CF_ACCESS_CLIENT_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  CLICK_IP_LIMIT?: string;
  CLICK_GLOBAL_LIMIT?: string;
  CLICK_WINDOW_SECONDS?: string;
  CLICK_SHUTDOWN_SECONDS?: string;
};

export type PagesContext = {
  request: Request;
  env: PagesEnv;
};

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function jsonError(error: string, status: number, extra?: Record<string, unknown>) {
  return Response.json({ error, ...extra }, { status });
}

export async function verifyTurnstile(token: string, secret?: string): Promise<boolean> {
  if (!secret) return true;
  if (!token) return false;
  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export function ingestBase(env: PagesEnv): string | null {
  if (!env.INGEST_URL || !env.INGEST_SECRET) return null;
  return env.INGEST_URL.replace(/\/$/, "");
}

export function ingestHeaders(env: PagesEnv): Record<string, string> {
  return {
    Authorization: `Bearer ${env.INGEST_SECRET ?? ""}`,
    "CF-Access-Client-Id": env.CF_ACCESS_CLIENT_ID ?? "",
    "CF-Access-Client-Secret": env.CF_ACCESS_CLIENT_SECRET ?? "",
  };
}

export function upstreamResponse(upstream: Response): Response {
  const headers = new Headers(upstream.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export async function proxyMultipart(
  context: PagesContext,
  path: string,
  providedForm?: FormData,
): Promise<Response> {
  let incoming: FormData;
  if (providedForm) {
    incoming = providedForm;
  } else {
    try {
      incoming = await context.request.formData();
    } catch {
      return jsonError("Invalid form data", 400);
    }
  }

  const token = incoming.get("turnstileToken");
  if (!(await verifyTurnstile(typeof token === "string" ? token : "", context.env.TURNSTILE_SECRET_KEY))) {
    return jsonError("Human verification required", 403);
  }

  const base = ingestBase(context.env);
  if (!base) {
    return jsonError("Compile service is not configured (INGEST_URL / INGEST_SECRET missing).", 503);
  }

  const outgoing = new FormData();
  for (const [key, value] of incoming.entries()) {
    if (key !== "turnstileToken") outgoing.append(key, value);
  }

  try {
    const upstream = await fetch(`${base}${path}`, {
      method: "POST",
      body: outgoing,
      headers: ingestHeaders(context.env),
    });
    return upstreamResponse(upstream);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unknown error", 502);
  }
}
