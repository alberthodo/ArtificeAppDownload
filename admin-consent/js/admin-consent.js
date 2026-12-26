// Dedicated PKCE session, isolated from desktop sign-in. Never accept a return URL from the browser.
import { createClient } from "@supabase/supabase-js";
const clientID = "1f14fb30-eebc-4c54-be88-70b68dbd23be";
const callback = "https://127.0.0.1:8443/api/callback";
const box = document.querySelector("section");
const query = new URLSearchParams(location.search);
const pending = "artifice-admin-pending";
const id =
  query.get("authorization_id") ||
  (query.has("code") && sessionStorage.getItem(pending));
const auth = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: sessionStorage,
      storageKey: "artifice-admin-auth",
      flowType: "pkce",
      detectSessionInUrl: false,
      autoRefreshToken: false,
    },
  },
).auth;
function text(message) {
  const p = document.createElement("p");
  p.textContent = message;
  box.append(p);
}
function fail() {
  box.replaceChildren();
  text("Unable to complete sign-in. Return to Artifice Admin and start again.");
}
function button(label, action, primary = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.className = primary ? "btn primary" : "btn";
  const icon = document.getElementById(label.split(" ").at(-1));
  if (icon instanceof HTMLTemplateElement)
    b.prepend(icon.content.cloneNode(true));
  b.onclick = async () => {
    for (const el of box.querySelectorAll("button")) el.disabled = true;
    try {
      await action();
    } catch {
      fail();
    }
  };
  box.append(b);
}
function value(result) {
  if (result.error || !result.data) throw Error("Sign-in unavailable");
  return result.data;
}
async function finish(data) {
  const to = new URL(data.redirect_url);
  if (
    to.origin + to.pathname !== callback ||
    to.username ||
    to.password ||
    to.hash ||
    !to.searchParams.get("state")
  )
    throw Error("Callback rejected");
  if (
    to.searchParams.has("code") &&
    value(await auth.mfa.getAuthenticatorAssuranceLevel()).currentLevel ===
      "aal2"
  ) {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(to.searchParams.get("code")),
    );
    const digest = Array.from(new Uint8Array(bytes), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    const session = value(await auth.getSession()).session;
    const response = await fetch(
      import.meta.env.VITE_SUPABASE_URL + "/functions/v1/admin-mfa-proof",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + session.access_token,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ digest }),
      },
    );
    if (!response.ok) throw Error("Verification unavailable");
    const { proof } = await response.json();
    if (!/^\d{10}\.[0-9a-f]{64}$/.test(proof)) throw Error("Invalid proof");
    to.searchParams.set("admin_mfa", proof);
  }
  sessionStorage.removeItem(pending);
  sessionStorage.removeItem("artifice-admin-auth");
  location.replace(to.href);
}
async function consent() {
  const result = value(await auth.oauth.getAuthorizationDetails(id));
  if (result.redirect_url) return finish(result);
  if (
    result.client.id !== clientID ||
    result.redirect_uri !== callback ||
    result.authorization_id !== id ||
    result.scope.split(" ").sort().join(" ") !== "email openid"
  )
    throw Error("Unrecognized request");
  box.replaceChildren();
  document.querySelector("h1").textContent = "Allow workspace access?";
  text("Signed in as " + result.user.email);
  text(
    "Allow Artifice Admin staging to verify your identity and email address for workspace access?",
  );
  button(
    "Allow access",
    async () =>
      finish(
        value(
          await auth.oauth.approveAuthorization(id, {
            skipBrowserRedirect: true,
          }),
        ),
      ),
    true,
  );
  button("Cancel", async () =>
    finish(
      value(
        await auth.oauth.denyAuthorization(id, { skipBrowserRedirect: true }),
      ),
    ),
  );
}
async function start() {
  if (!id || !/^[a-zA-Z0-9_-]{16,160}$/.test(id) || query.has("error"))
    throw Error("Invalid request");
  if (query.has("code")) {
    if (query.has("authorization_id") || sessionStorage.getItem(pending) !== id)
      throw Error("Unexpected state");
    history.replaceState(null, "", location.pathname);
    value(await auth.exchangeCodeForSession(query.get("code")));
  } else {
    sessionStorage.setItem(pending, id);
    history.replaceState(null, "", location.pathname);
  }
  box.replaceChildren();
  if (!value(await auth.getSession()).session) {
    text("Use the work account your organization invited.");
    for (const [provider, label] of [
      ["google", "Google"],
      ["azure", "Microsoft"],
    ]) {
      button("Continue with " + label, async () =>
        value(
          await auth.signInWithOAuth({
            provider,
            options: {
              scopes: "email",
              redirectTo: location.origin + "/sign-in-admin",
              queryParams: { prompt: "select_account" },
            },
          }),
        ),
      );
    }
    return;
  }
  const levels = value(await auth.mfa.getAuthenticatorAssuranceLevel());
  if (levels.nextLevel === "aal2" && levels.currentLevel !== "aal2") {
    const factor = value(await auth.mfa.listFactors()).totp[0];
    if (!factor) throw Error("Authenticator required");
    document.querySelector("h1").textContent = "Verify your identity";
    text("Enter the six-digit code from your authenticator app.");
    const input = document.createElement("input");
    input.setAttribute("aria-label", "Authenticator code");
    input.placeholder = "Six-digit authenticator code";
    input.autocomplete = "one-time-code";
    input.inputMode = "numeric";
    input.maxLength = 6;
    box.append(input);
    button(
      "Verify",
      async () => {
        value(
          await auth.mfa.challengeAndVerify({
            factorId: factor.id,
            code: input.value.trim(),
          }),
        );
        await consent();
      },
      true,
    );
    return;
  }
  await consent();
}
start().catch(fail);
