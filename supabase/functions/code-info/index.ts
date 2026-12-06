// What a code gives, for the tryartifice.com/redeem page, before anyone signs in.
// Read-only: it never uses the code up (that happens in the app, through redeem-code).
//
//   POST {code}  → {status: "ok", kind: "free_time", months}            free time (months null = no end)
//                  {status: "ok", kind: "discount", discount_pct}      a discount at checkout
//                  {status: "unknown" | "expired" | "used_up"}
//
// It doesn't say who a code is for (no label), and it's slowed per address so codes can't be guessed:
// a code is ARTF- and 8 of 31 letters and digits, about 850 billion possibilities.
// Deploy:  supabase functions deploy code-info --no-verify-jwt
import { admin, reply, fail } from "../_shared/plans.ts";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, apikey, authorization",
};
const out = (r: Response) => { for (const [k, v] of Object.entries(CORS)) r.headers.set(k, v); return r; };

const tries = new Map<string, number[]>(); // per function instance; enough to slow guessing
const LIMIT = 30;                          // lookups an hour per address

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return out(new Response(null, { status: 204 }));
  if (req.method !== "POST") return out(new Response("Method not allowed", { status: 405 }));
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (tries.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= LIMIT) return out(fail("Too many tries. Wait an hour, then try again.", 429));
  tries.set(ip, [...recent, now]);

  const { code } = await req.json().catch(() => ({}));
  const c = String(code ?? "").trim().toUpperCase();
  if (!/^ARTF-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(c)) return out(reply({ status: "unknown" }));
  const { data: row } = await admin().from("codes").select("kind, months, discount_pct, max_uses, uses, redeem_by").eq("code", c).maybeSingle();
  if (!row) return out(reply({ status: "unknown" }));
  if (row.redeem_by && now > new Date(row.redeem_by).getTime()) return out(reply({ status: "expired" }));
  if (row.uses >= row.max_uses) return out(reply({ status: "used_up" }));
  return out(reply(row.kind === "discount"
    ? { status: "ok", kind: "discount", discount_pct: row.discount_pct }
    : { status: "ok", kind: "free_time", months: row.months }));
});
