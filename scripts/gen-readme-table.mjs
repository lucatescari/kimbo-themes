// Regenerates the token table and the old-key mapping in README.md from
// theme-tokens.json. Run this after syncing the contract; CI checks the result
// is committed.

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REQUIRED_TOKENS } from "./build-index.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const contract = JSON.parse(
  readFileSync(join(repoRoot, "theme-tokens.json"), "utf8"),
);

// Headings for the contract's groups. A group added to the contract without a
// label here still gets a heading, from its id.
const GROUP_LABELS = {
  surface: "Surfaces",
  line: "Lines",
  text: "Text",
  accent: "Accent",
  find: "Find",
  overlay: "Overlays",
  terminal: "Terminal",
  ansi: "ANSI colours",
};

const cell = (s) => String(s).replace(/\|/g, "\\|");
const code = (s) => (s ? `\`${s}\`` : "");

// Groups in the order they first appear in the contract.
const groups = [...new Set(contract.tokens.map((t) => t.group))];

const table = [];
for (const group of groups) {
  const label = GROUP_LABELS[group] ?? group.charAt(0).toUpperCase() + group.slice(1);
  table.push(`#### ${label}`, "");
  table.push(
    "| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |",
    "|---|---|---|---|---|---|",
  );
  for (const t of contract.tokens.filter((t) => t.group === group)) {
    table.push(
      `| \`${t.key}\` | ${cell(t.role)} | \`${t.dark}\` | \`${t.light}\` | ${code(t.legacyKey)} | ${
        REQUIRED_TOKENS.includes(t.key) ? "yes" : "no"
      } |`,
    );
  }
  table.push("");
}

const mapping = ["| Old key | Token |", "|---|---|"];
for (const t of contract.tokens.filter((t) => t.legacyKey)) {
  mapping.push(`| \`${t.legacyKey}\` | \`${t.key}\` |`);
}
for (const k of contract.legacyUnused) {
  mapping.push(`| \`${k}\` | none, leave it out |`);
}
mapping.push("");

const readmePath = join(repoRoot, "README.md");
const readme = readFileSync(readmePath, "utf8");

function replaceBlock(text, name, body) {
  const begin = `<!-- BEGIN GENERATED ${name} -->`;
  const end = `<!-- END GENERATED ${name} -->`;
  const s = text.indexOf(begin);
  const e = text.indexOf(end);
  if (s === -1 || e === -1) {
    console.error(`README.md is missing the ${begin} / ${end} markers.`);
    process.exit(1);
  }
  if (s > e) {
    console.error(`README.md has ${end} before ${begin}; the markers must appear in that order.`);
    process.exit(1);
  }
  return text.slice(0, s + begin.length) + "\n\n" + body + text.slice(e);
}

function stripBlock(text, name) {
  const begin = `<!-- BEGIN GENERATED ${name} -->`;
  const end = `<!-- END GENERATED ${name} -->`;
  return text.slice(0, text.indexOf(begin)) + text.slice(text.indexOf(end) + end.length);
}

const next = replaceBlock(
  replaceBlock(readme, "KEYS", table.join("\n")),
  "MAPPING",
  mapping.join("\n"),
);

// The README's example theme is hand-written, because a short sparse example
// reads better than a generated one. Nothing else keeps it honest, so check
// every token it sets exists in the contract. The pattern needs a full colour
// entry (key, colon, hex value) so prose that mentions a filename such as
// "index.json" does not count as a key.
const outside = stripBlock(stripBlock(next, "KEYS"), "MAPPING");
const ENTRY_RE = /"([A-Za-z][A-Za-z0-9.-]*)"\s*:\s*"#[0-9a-fA-F]{3,8}"/g;
const contractKeys = new Set(contract.tokens.map((t) => t.key));
const unknown = new Set();
let entries = 0;
for (const m of outside.matchAll(ENTRY_RE)) {
  entries++;
  if (!contractKeys.has(m[1])) unknown.add(m[1]);
}
if (unknown.size > 0) {
  console.error(
    `README.md's hand-written example uses tokens that are not in theme-tokens.json: ${[...unknown].join(", ")}`,
  );
  process.exit(1);
}
if (entries === 0) {
  console.error("README.md has no example theme outside the generated blocks; the check above would pass on nothing.");
  process.exit(1);
}

if (next === readme) {
  console.log("README token table already up to date.");
} else {
  writeFileSync(readmePath, next);
  console.log("README token table regenerated.");
}
