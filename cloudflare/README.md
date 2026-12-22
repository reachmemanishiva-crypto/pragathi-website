# Hosting on Cloudflare (free plan)

Cloudflare builds the site from the `main` branch with `npx wrangler deploy`. That runs `build.mjs`, which copies the site into `dist/` and swaps the Netlify admin login for a GitHub one. `worker.js` handles the admin sign-in, short addresses such as `/about`, and missing pages.

## One-time setup

1. In Cloudflare, go to **Workers & Pages > Create** and import `pragathi-website` from GitHub. Keep the name `pragathi-website`, leave the build command empty and the deploy command as `npx wrangler deploy`.
2. In GitHub, create an OAuth app (**Settings > Developer settings > OAuth Apps**). Homepage: the site address. Callback: the site address followed by `/callback`.
3. In the Cloudflare project, under **Settings > Variables and Secrets**, add the app's client ID as `GITHUB_CLIENT_ID` and its client secret as the secret `GITHUB_CLIENT_SECRET`. Never put the client secret in this repository.

Anyone who edits content needs a GitHub account with write access to this repository.

When the site's address changes, update the callback in the GitHub OAuth app.
