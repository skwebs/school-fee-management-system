import "server-only";

import { z } from "zod";

const bridgeResponseSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    status: z.literal("connected"),
    folderName: z.string(),
    templateName: z.string(),
    requiredSheets: z.array(z.string()),
  }),
  z.object({
    ok: z.literal(false),
    error: z.string(),
  }),
]);

export type GoogleBridgeHealth =
  | { status: "not_configured"; message: string }
  | { status: "connected"; folderName: string; templateName: string }
  | { status: "error"; message: string };

export async function checkGoogleBridgeHealth(): Promise<GoogleBridgeHealth> {
  const url = process.env.GOOGLE_BRIDGE_URL;
  const apiKey = process.env.GOOGLE_BRIDGE_API_KEY;

  if (!url || !apiKey) {
    return {
      status: "not_configured",
      message: "Configure GOOGLE_BRIDGE_URL and GOOGLE_BRIDGE_API_KEY on the Next.js server.",
    };
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "workspace.health" }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      return { status: "error", message: "The Google bridge rejected the health check or is unavailable." };
    }

    const parsed = bridgeResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return { status: "error", message: "The Google bridge returned an invalid response." };
    }

    if (!parsed.data.ok) {
      return { status: "error", message: parsed.data.error };
    }

    return {
      status: "connected",
      folderName: parsed.data.folderName,
      templateName: parsed.data.templateName,
    };
  } catch {
    return { status: "error", message: "Could not reach the Google bridge. Verify its URL, deployment, and server secret." };
  }
}
