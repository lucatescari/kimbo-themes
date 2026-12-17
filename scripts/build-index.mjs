// Generates index.json at the repo root by scanning themes/*.json.
// Validates every theme against the token format (theme-tokens.json): name,
// base (dark|light), author, version and a tokens object whose keys all exist
// in the contract and whose values are #RRGGBB or #RRGGBBAA.
//
// Usage:
//   node scripts/build-index.mjs [repoRoot]        -> writes index.json to <repoRoot>
//   import { buildIndex } from "./build-index.mjs" -> returns the index object

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The token list comes from theme-tokens.json, which is authored in
// kimbo-terminal and synced here by scripts/sync-contract.mjs. Reading it
// instead of hardcoding keys means the app, this validator and the README
// cannot drift apart about which tokens exist.
let _tokenKeys = null;
export function contractTokenKeys() {
  if (_tokenKeys === null) {
    const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
    const contract = JSON.parse(
      readFileSync(join(repoRoot, "theme-tokens.json"), "utf8"),
    );
    _tokenKeys = contract.tokens.map((t) => t.key);
  }
  return _tokenKeys;
}

// The app derives every token a theme leaves out, so it needs none. This repo
// asks for the two everything else is derived from, so a gallery card always
// shows the theme's own ground and text colour.
export const REQUIRED_TOKENS = ["bg", "fg"];

const HEX_RE = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/;

const RAW_URL_BASE =
  "https://raw.githubusercontent.com/lucatescari/kimbo-themes/main/themes";

// GitHub username rules: alphanumeric + single hyphens, cannot start/end
// with a hyphen, max 39 chars. Enforced here so malicious themes can't slip
// in a string that expands into a surprising URL via string interpolation
// at the card's author link (e.g. "foo/../bar" or "//other.com").
const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function validateTheme(slug, theme) {
  if (theme === null || typeof theme !== "object" || Array.isArray(theme)) {
    throw new Error(`${slug}: theme file must be a JSON object`);
  }
  if ("colors" in theme) {
    throw new Error(
      `${slug}: uses the old 'colors' format, which this repo no longer accepts. ` +
        `Use 'base' and a 'tokens' object instead (see README, "Coming from the old format").`,
    );
  }
  if (typeof theme.name !== "string" || theme.name.length === 0) {
    throw new Error(`${slug}: missing or empty string field 'name'`);
  }
  if (theme.base !== "dark" && theme.base !== "light") {
    throw new Error(`${slug}: field 'base' must be "dark" or "light" (got ${JSON.stringify(theme.base)})`);
  }
  if (typeof theme.author !== "string" || theme.author.length === 0) {
    throw new Error(`${slug}: missing or empty string field 'author' (GitHub username)`);
  }
  if (!GITHUB_USERNAME_RE.test(theme.author)) {
    throw new Error(
      `${slug}: field 'author' must be a valid GitHub username ` +
        `(alphanumeric + hyphens, no leading/trailing hyphen, max 39 chars; got ${JSON.stringify(theme.author)})`,
    );
  }
  if (typeof theme.version !== "string" || theme.version.length === 0) {
    throw new Error(`${slug}: missing or empty string field 'version'`);
  }
  const tokens = theme.tokens;
  if (tokens === null || typeof tokens !== "object" || Array.isArray(tokens)) {
    throw new Error(`${slug}: missing 'tokens' object`);
  }
  // Unknown keys fail here, although the app only warns about them, so a
  // typo is caught at review instead of shipping a colour nobody sees.
  const known = new Set(contractTokenKeys());
  for (const [key, value] of Object.entries(tokens)) {
    if (!known.has(key)) {
      throw new Error(`${slug}: unknown token '${key}' (not in theme-tokens.json)`);
    }
    if (typeof value !== "string" || !HEX_RE.test(value)) {
      throw new Error(
        `${slug}: token '${key}' must be #RRGGBB or #RRGGBBAA (got ${JSON.stringify(value)})`,
      );
    }
  }
  for (const key of REQUIRED_TOKENS) {
    if (!(key in tokens)) {
      throw new Error(`${slug}: missing required token '${key}'`);
    }
  }
}

export function buildIndex(repoRoot) {
  const themesDir = join(repoRoot, "themes");
  const files = readdirSync(themesDir).filter((f) => f.endsWith(".json")).sort();
  const themes = [];
  for (const file of files) {
    const slug = file.replace(/\.json$/, "");
    const raw = readFileSync(join(themesDir, file), "utf8");
    let theme;
    try {
      theme = JSON.parse(raw);
    } catch (e) {
      throw new Error(`${slug}: invalid JSON (${e.message})`);
    }
    validateTheme(slug, theme);
    const t = theme.tokens;
    themes.push({
      slug,
      name: theme.name,
      // The app's index reader expects `type`; it carries the theme's base.
      type: theme.base,
      author: theme.author,
      version: theme.version,
      swatches: {
        background: t.bg,
        foreground: t.fg,
        // The app's accent and cursor both derive from fg when a theme
        // leaves them out (see `derive` in theme-tokens.json), so the card
        // shows exactly what the installed theme paints.
        accent: t.accent ?? t.fg,
        cursor: t.cursor ?? t.fg,
      },
      download_url: `${RAW_URL_BASE}/${slug}.json`,
    });
  }
  return {
    generated: new Date().toISOString(),
    themes,
  };
}

// Run as a CLI when invoked directly.
const __filename = fileURLToPath(import.meta.url);
const invokedAsCli = process.argv[1] && resolve(process.argv[1]) === __filename;
if (invokedAsCli) {
  const repoRoot = process.argv[2] ? resolve(process.argv[2]) : resolve(dirname(__filename), "..");
  const index = buildIndex(repoRoot);
  writeFileSync(join(repoRoot, "index.json"), JSON.stringify(index, null, 2) + "\n");
  console.log(`Wrote index.json (${index.themes.length} themes)`);
}
