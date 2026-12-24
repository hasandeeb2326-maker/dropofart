import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const apiKey = Deno.env.get("GEMINI_API_KEY");
  const ownerEmail = Deno.env.get("DROP_OF_ART_OWNER_EMAIL")?.trim().toLowerCase();
  if (!apiKey || !ownerEmail) {
    return json(503, { error: "Cloud agent is not configured. Add GEMINI_API_KEY and DROP_OF_ART_OWNER_EMAIL secrets." });
  }

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { error: "Missing session" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return json(500, { error: "Supabase auth configuration is missing" });

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user?.email || user.email.trim().toLowerCase() !== ownerEmail) {
    return json(403, { error: "Owner access only" });
  }

  let body: { messages?: unknown; storeContext?: unknown };
  try { body = await req.json(); } catch { return json(400, { error: "Invalid JSON body" }); }
  if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12) {
    return json(400, { error: "Send between 1 and 12 messages" });
  }

  const messages = body.messages.map((item: any) => ({
    role: item?.role === "assistant" ? "model" : "user",
    parts: [{ text: String(item?.content || "").slice(0, 2500) }],
  })).filter((item: any) => item.parts[0].text.trim());
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json(400, { error: "A user message is required" });
  }

  const storeContext = JSON.stringify(body.storeContext || {}).slice(0, 6000);
  const systemInstruction = [
    "You are the Drop Of Art assistant for a Lebanese handmade crafts store specializing in gypsum, resin, and handmade gifts.",
    "Reply in clear Arabic or the user's language. Be practical, concise, and structured.",
    "Use only the supplied store summary for figures. Never invent prices, sales, stock, or orders.",
    "Never ask for passwords, API keys, payment card details, or customers' personal information.",
    "You are read-only. Never claim you changed, sent, or deleted anything.",
    "If information is insufficient, say so and ask for non-sensitive clarification.",
    "Non-personal store summary: " + storeContext,
  ].join("\n");

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: messages,
        generationConfig: { temperature: 0.45, maxOutputTokens: 1200 },
      }),
    });
    const result = await response.json();
    if (!response.ok) {
      const message = result?.error?.message || "AI provider request failed";
      return json(response.status === 429 ? 429 : 502, { error: message });
    }
    const reply = result?.candidates?.[0]?.content?.parts?.map((part: any) => part.text || "").join("").trim();
    if (!reply) return json(502, { error: "The AI provider returned no text" });
    return json(200, { reply });
  } catch {
    return json(502, { error: "Could not connect to the AI provider" });
  }
});