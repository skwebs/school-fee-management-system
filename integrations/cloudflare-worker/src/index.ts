export interface Env {
  NEXT_APP_API_KEY: string;
  GAS_WEB_APP_URL: string;
  GAS_SHARED_SECRET: string;
}

type HealthRequest = { action: "workspace.health" };

const json = (body: unknown, status = 200): Response =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return json({ ok: false, error: "Method not allowed." }, 405);
    }

    if (!env.NEXT_APP_API_KEY || !env.GAS_WEB_APP_URL || !env.GAS_SHARED_SECRET) {
      return json({ ok: false, error: "Bridge configuration is incomplete." }, 503);
    }

    const authorization = request.headers.get("Authorization");
    if (!authorization || authorization !== `Bearer ${env.NEXT_APP_API_KEY}`) {
      return json({ ok: false, error: "Unauthorized." }, 401);
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return json({ ok: false, error: "Invalid JSON request." }, 400);
    }

    if (
      typeof payload !== "object" ||
      payload === null ||
      !("action" in payload) ||
      (payload as { action?: unknown }).action !== "workspace.health"
    ) {
      return json({ ok: false, error: "Unsupported action." }, 400);
    }

    try {
      const upstream = await fetch(env.GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(payload as HealthRequest),
          secret: env.GAS_SHARED_SECRET,
        }),
        signal: AbortSignal.timeout(12_000),
      });

      if (!upstream.ok) {
        return json({ ok: false, error: "Google workspace service is unavailable." }, 502);
      }

      const result: unknown = await upstream.json();
      return json(result);
    } catch {
      return json({ ok: false, error: "Google workspace service could not be reached." }, 502);
    }
  },
};

export default worker;
