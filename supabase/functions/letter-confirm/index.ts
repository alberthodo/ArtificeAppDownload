// Join the monthly letter, step 2: the link in the confirm email lands here.
// Marks the address confirmed, adds it to the Resend audience the letters are sent to,
// then sends the person to the Letters page, which thanks them.
//
//   GET ?t=<token>  → 302 to SITE_URL/letters?joined=1 (or ?joined=0 if the link is old or used)
//
// Deploy:  supabase functions deploy letter-confirm --no-verify-jwt
// Needs:   RESEND_API_KEY, RESEND_LETTERS_AUDIENCE_ID, SITE_URL
import { admin, siteUrl } from "../_shared/plans.ts";

async function hash(s: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const go = (ok: boolean) => new Response(null, { status: 302, headers: { location: `${siteUrl()}/letters?joined=${ok ? 1 : 0}` } });

Deno.serve(async (req: Request) => {
  const t = new URL(req.url).searchParams.get("t") ?? "";
  if (!/^[0-9a-f]{48}$/.test(t)) return go(false);
  const db = admin();
  const { data: row } = await db.from("letter_subscribers").select("email").eq("token_hash", await hash(t)).maybeSingle();
  if (!row) return go(false);

  const key = Deno.env.get("RESEND_API_KEY"), audience = Deno.env.get("RESEND_LETTERS_AUDIENCE_ID");
  if (!key || !audience) return go(false);
  const added = await fetch(`https://api.resend.com/audiences/${audience}/contacts`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ email: row.email, unsubscribed: false }),
  });
  if (!added.ok) return go(false);
  await db.from("letter_subscribers").update({ status: "confirmed", confirmed_at: new Date().toISOString(), token_hash: null }).eq("email", row.email);
  return go(true);
});
