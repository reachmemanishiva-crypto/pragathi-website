// Copies the public site files into dist/ and swaps the Netlify-only parts
// for Cloudflare ones. The files in the repository stay as Netlify needs them.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const OUT = "dist";
const PRIVATE = [/^cloudflare\//, /^\./, /^README\.md$/, /^netlify\.toml$/, /^wrangler\.jsonc$/, /\.gs$/, /\/\.gitkeep$/];

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\0").filter(f => f && !PRIVATE.some(p => p.test(f)));

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const f of files) await cp(f, `${OUT}/${f}`);

const edit = async (file, from, to) => {
  const text = await readFile(`${OUT}/${file}`, "utf8");
  if (!from.test(text)) throw new Error(`${file}: expected text not found: ${from}`);
  await writeFile(`${OUT}/${file}`, text.replace(from, to));
};

// Admin login: GitHub through cloudflare/worker.js instead of Netlify Identity.
await cp("cloudflare/admin.html", `${OUT}/admin/index.html`);
await edit("admin/config.yml", /name: git-gateway\n/, "name: github\n  repo: reachmemanishiva-crypto/pragathi-website\n  auth_scope: public_repo\n");
// No Netlify badge here, so the WhatsApp button can sit at its normal height on phones.
await edit("styles.css", /bottom:calc\(76px \+ env\(safe-area-inset-bottom,0px\)\)\} \/\* clears the Netlify badge \*\//, "bottom:calc(16px + env(safe-area-inset-bottom,0px))}");

await cp("cloudflare/_headers", `${OUT}/_headers`);
await cp("cloudflare/_redirects", `${OUT}/_redirects`);
console.log(`Built ${files.length} files into ${OUT}/`);
