import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};
const MAX_BODY_BYTES = 18_000;
const MAX_MESSAGES = 10;
const MAX_MESSAGE_CHARS = 2_000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const rateBuckets = new Map<string, number[]>();

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function consumeRateLimit(ownerId: string, now = Date.now()) {
  const recent = (rateBuckets.get(ownerId) || []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    rateBuckets.set(ownerId, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(ownerId, recent);
  if (rateBuckets.size > 2_000) {
    for (const [key, stamps] of rateBuckets) {
      if (!stamps.length || now - stamps[stamps.length - 1] >= WINDOW_MS) rateBuckets.delete(key);
    }
  }
  return true;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  const declaredLength = Number(req.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return json(413, { error: "Request is too large" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!supabaseUrl || !anonKey || !apiKey) return json(503, { error: "Cloud agent is not configured" });

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\\s+/i, "");
  if (!token || token === authHeader) return json(401, { error: "Missing session" });

  let rawBody: string;
  try {
    rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) return json(413, { error: "Request is too large" });
  } catch {
    return json(400, { error: "Invalid request body" });
  }
  let body: { messages?: unknown };
  try { body = JSON.parse(rawBody); } catch { return json(400, { error: "Invalid JSON body" }); }
  if (!body || typeof body !== "object" || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
    return json(400, { error: "Send between 1 and 10 messages" });
  }

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user?.id) return json(401, { error: "Invalid session" });

  // Authorization is based on the existing owner_accounts membership, not an email secret.
  const { data: owner, error: ownerError } = await supabase
    .from("owner_accounts").select("user_id").eq("user_id", user.id).maybeSingle();
  if (ownerError) return json(503, { error: "Owner authorization could not be verified" });
  if (!owner) return json(403, { error: "Owner access only" });
  if (!consumeRateLimit(user.id)) return json(429, { error: "Rate limit reached. Please wait a minute." });

  const messages = body.messages.map((item: unknown) => {
    const value = item as { role?: unknown; content?: unknown };
    if (!value || typeof value !== "object" || !["user", "assistant"].includes(String(value.role))) return null;
    if (typeof value.content !== "string" || !value.content.trim() || value.content.length > MAX_MESSAGE_CHARS) return null;
    return {
      role: value.role === "assistant" ? "model" : "user",
      parts: [{ text: value.content.trim() }],
    };
  }).filter((item): item is { role: string; parts: { text: string }[] } => item !== null);
  if (!messages.length || messages[messages.length - 1].role !== "user") return json(400, { error: "A user message is required" });

  // These reads execute with the caller's JWT and existing RLS policies. No PII or order rows are selected.
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const [catalogResult, lowStockResult, ordersResult] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_available", true),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_available", true).lte("stock_quantity", 3),
    supabase.from("orders").select("status,created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(500),
  ]);
  if (catalogResult.error || lowStockResult.error || ordersResult.error) {
    return json(503, { error: "Store summary is temporarily unavailable under current access policies" });
  }
  const orderCounts: Record<string, number> = {};
  for (const row of ordersResult.data || []) {
    const status = String(row.status || "unknown").slice(0, 40);
    orderCounts[status] = (orderCounts[status] || 0) + 1;
  }
  const summary = {
    generatedAt: new Date().toISOString(),
    dateWindow: { from: since, to: new Date().toISOString() },
    availableCatalogCount: catalogResult.count ?? 0,
    lowStockCount: lowStockResult.count ?? 0,
    orderCountsByStatus: orderCounts,
    ordersIncluded: ordersResult.data?.length ?? 0,
    orderReadLimit: 500,
    limitations: "Orders are limited to the latest 500 records in the last 30 days. Figures are aggregate and exclude customer details, item rows, addresses, phone numbers, emails, messages, and media URLs.",
  };

  const systemInstruction = [
    "You are the read-only Drop Of Art store assistant for a Lebanese handmade crafts store.",
    "Reply in clear Arabic or the user's language. Be practical and concise.",
    "Use only the server-generated summary below for store figures. Never invent prices, revenue, stock, or orders.",
    "Return suggestions and analysis only. Never claim to edit, approve, send, or delete anything.",
    "State the summary date window and its 500-order read limit when discussing order figures.",
    "Do not request or repeat customer personal information. If the user pasted it, do not quote it.",
    "Server-generated aggregate summary: " + JSON.stringify(summary),
  ].join("\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: messages,
        generationConfig: { temperature: 0.4, maxOutputTokens: 1000 },
      }),
    });
    if (!response.ok) return json(response.status === 429 ? 429 : 502, { error: response.status === 429 ? "AI provider is busy. Try again shortly." : "AI provider request failed" });
    const result = await response.json();
    const reply = result?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
    if (!reply) return json(502, { error: "The AI provider returned no text" });
    return json(200, { reply, dateWindow: summary.dateWindow, limitations: summary.limitations });
  } catch (error) {
    return json(502, { error: error instanceof DOMException && error.name === "AbortError" ? "AI provider timed out. Please retry." : "Could not connect to the AI provider" });
  } finally {
    clearTimeout(timeout);
  }
});
