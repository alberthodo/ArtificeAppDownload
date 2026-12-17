// Redeem an access code: free time (a "code" plan) or a discount used at
// checkout. 5 tries an hour per person.
//
// Deploy: supabase functions deploy redeem-code
import { admin, ensureEntitlement, token, who, reply, fail } from "../_shared/plans.ts";

const tries = new Map<string, number[]>(); // per function instance; enough to slow guessing

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const db = admin();
  const user = await who(req, db);
  if (!user) return fail("Sign in to Artifice again.", 401);
  const now = Date.now();
  const recent = (tries.get(user.id) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 5) return fail("Too many tries. Wait an hour, then try again.", 429);
  tries.set(user.id, [...recent, now]);

  const { code } = await req.json().catch(() => ({}));
  if (typeof code !== "string" || code.trim().length < 6) return fail("That doesn't look like a code. Check it and try again.");
  await ensureEntitlement(db, user.id);
  const { data: c, error } = await db.rpc("apply_access_code", { p_code: code, p_user: user.id });
  if (error) return fail(error.message.replace(/^.*?: /, ""), 400);

  return reply({ token: await token(db, user.id), kind: c.kind, label: c.label, months: c.months, discount_pct: c.discount_pct });
});
