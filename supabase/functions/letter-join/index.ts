// Join the monthly "Building Artifice" letter, step 1: send a confirm link to the address.
// Called from the website's letter form (Letters, each letter, What's new); no Supabase sign-in.
//
//   POST {email, source?}  → {sent: true} or {already: true}; errors carry {message}
//
// Nothing is added to the list until the person clicks the link (letter-confirm).
// Deploy:  supabase functions deploy letter-join --no-verify-jwt
// Needs:   RESEND_API_KEY, LETTERS_EMAIL_FROM (e.g. "Artifice <letters@tryartifice.com>"), SITE_URL
import { admin, siteUrl, reply, fail } from "../_shared/plans.ts";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, apikey, authorization",
};
const out = (r: Response) => { for (const [k, v] of Object.entries(CORS)) r.headers.set(k, v); return r; };

async function hash(s: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const token = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return out(new Response(null, { status: 204 }));
  if (req.method !== "POST") return out(new Response("Method not allowed", { status: 405 }));
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const source = ["letters", "letter", "changelog"].includes(body.source) ? body.source : null;
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email) || email.length > 254) return out(fail("That email address doesn't look right."));

  const db = admin();
  const { data: row } = await db.from("letter_subscribers").select("status, sent_at").eq("email", email).maybeSingle();
  if (row?.status === "confirmed") return out(reply({ already: true }));
  // one confirm email a minute per address, so the form can't be used to flood someone's inbox
  if (row?.sent_at && Date.now() - new Date(row.sent_at).getTime() < 60_000) return out(reply({ sent: true }));

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return out(fail("Sign-up isn't open yet.", 503));
  const t = token();
  // the project's public address (inside a function, req.url can be an internal one)
  const link = `${(Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "")}/functions/v1/letter-confirm?t=${t}`;
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("LETTERS_EMAIL_FROM") ?? "Artifice <info@tryartifice.com>",
      to: [email],
      subject: "Confirm the Artifice letter",
      text: `Click to confirm, and you'll get the Building Artifice letter once a month:\n\n${link}\n\nDidn't ask for this? Ignore this email and nothing happens.\n\n${siteUrl()}/letters`,
    }),
  });
  if (!sent.ok) return out(fail("We couldn't send the email. Check the address and try again.", 502));
  await db.from("letter_subscribers").upsert(
    { email, status: "pending", token_hash: await hash(t), source, sent_at: new Date().toISOString() },
    { onConflict: "email" },
  );
  return out(reply({ sent: true }));
});
