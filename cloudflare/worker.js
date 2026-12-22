// Runs only for addresses that aren't a file in the site:
//   /auth, /callback  GitHub sign-in for the admin panel
//   /about            redirects to /about.html
//   anything else     the "Page not found" page
//
// Needs GITHUB_CLIENT_ID and the secret GITHUB_CLIENT_SECRET (see README.md here).

const COOKIE = "__Host-admin-state";
const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/auth") return startSignIn(url, env);
    if (url.pathname === "/callback") return finishSignIn(request, url, env);
    return missingPage(url, env);
  },
};

function startSignIn(url, env) {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return new Response("Admin sign-in is not set up yet.", { status: 503 });
  }
  const state = crypto.randomUUID();
  const target = new URL("https://github.com/login/oauth/authorize");
  target.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/callback`,
    scope: "public_repo",
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.href,
      "Cache-Control": "no-store",
      "Set-Cookie": `${COOKIE}=${state}; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}

async function finishSignIn(request, url, env) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookies = (request.headers.get("Cookie") ?? "").split(/;\s*/);
  if (!code || !state || !cookies.includes(`${COOKIE}=${state}`)) {
    return signInResult("error", { message: "Sign-in was cancelled or expired. Please try again." });
  }
  try {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
    });
    const { access_token: token, error_description: message } = await response.json();
    if (token) return signInResult("success", { token, provider: "github" });
    return signInResult("error", { message: message || "GitHub did not complete the sign-in." });
  } catch {
    return signInResult("error", { message: "Could not reach GitHub. Please try again." });
  }
}

// Decap CMS opens sign-in in a popup: say hello, wait for the reply, then hand over the result.
// Messages only go to this same site.
function signInResult(status, content) {
  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`).replaceAll("<", "\\u003c");
  const html = `<!DOCTYPE html><meta charset="utf-8"><title>Signing in</title>
<p>${status === "success" ? "Signed in. This window will close." : "Sign-in did not finish. Close this window and try again."}</p>
<script>
addEventListener("message", e => {
  if (e.origin === location.origin && e.source === opener && e.data === "authorizing:github") opener.postMessage(${message}, location.origin);
});
opener?.postMessage("authorizing:github", location.origin);
</script>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Set-Cookie": clearCookie },
  });
}

async function missingPage(url, env) {
  if (/^\/[\w-]+\/?$/.test(url.pathname)) {
    const page = new URL(`${url.pathname.replace(/\/$/, "")}.html`, url);
    if ((await env.ASSETS.fetch(new Request(page, { method: "HEAD" }))).ok) {
      page.search = url.search;
      return Response.redirect(page.href, 301);
    }
  }
  const notFound = await env.ASSETS.fetch(new URL("/404.html", url));
  return new Response(notFound.body, { status: 404, headers: notFound.headers });
}
