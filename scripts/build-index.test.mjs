// Minimal test runner (no deps). Invoked via `node scripts/build-index.test.mjs`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIndex, contractTokenKeys, REQUIRED_TOKENS } from "./build-index.mjs";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Each test gets its own themes folder and removes it afterwards.
function withThemes(themes, fn) {
  const root = mkdtempSync(join(tmpdir(), "kimbo-themes-test-"));
  mkdirSync(join(root, "themes"));
  try {
    for (const [slug, theme] of Object.entries(themes)) {
      const body = typeof theme === "string" ? theme : JSON.stringify(theme, null, 2);
      writeFileSync(join(root, "themes", `${slug}.json`), body);
    }
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

// Valid theme fixture. Sets accent and cursor so the fallback tests below can
// tell a declared value from a derived one.
const validTheme = (overrides = {}, tokenOverrides = {}) => ({
  name: "Test Theme",
  base: "dark",
  author: "testuser",
  version: "1.0.0",
  tokens: {
    bg: "#000000",
    fg: "#ffffff",
    accent: "#d97757",
    cursor: "#ff00ff",
    blue: "#0000ff",
    ...tokenOverrides,
  },
  ...overrides,
});

function withoutToken(key) {
  const theme = validTheme();
  delete theme.tokens[key];
  return theme;
}

test("valid themes produce a valid index in the shape the app reads", () => {
  withThemes(
    {
      alpha: validTheme({ name: "Alpha" }),
      beta: validTheme({ name: "Beta", base: "light" }),
    },
    (root) => {
      const result = buildIndex(root);
      assert.equal(result.themes.length, 2);
      assert.ok(result.generated, "should have a generated timestamp");
      const alpha = result.themes.find((t) => t.slug === "alpha");
      // The exact key set matters: kimbo-config's CommunityThemeEntry reads
      // these fields, and `type` must stay even though themes now say `base`.
      assert.deepEqual(Object.keys(alpha), [
        "slug",
        "name",
        "type",
        "author",
        "version",
        "swatches",
        "download_url",
      ]);
      assert.equal(alpha.name, "Alpha");
      assert.equal(alpha.type, "dark");
      assert.equal(alpha.author, "testuser");
      assert.equal(alpha.version, "1.0.0");
      assert.deepEqual(alpha.swatches, {
        background: "#000000",
        foreground: "#ffffff",
        accent: "#d97757",
        cursor: "#ff00ff",
      });
      assert.equal(
        alpha.download_url,
        "https://raw.githubusercontent.com/lucatescari/kimbo-themes/main/themes/alpha.json",
      );
      assert.equal(result.themes.find((t) => t.slug === "beta").type, "light");
    },
  );
});

test("a theme with only bg and fg is valid", () => {
  withThemes(
    { minimal: { name: "Min", base: "light", author: "u", version: "1", tokens: { bg: "#FCFCFC", fg: "#0A0A0A" } } },
    (root) => assert.equal(buildIndex(root).themes.length, 1),
  );
});

test("8-digit hex values with alpha are accepted", () => {
  withThemes({ alpha: validTheme({}, { selection: "#F4F4F433" }) }, (root) => {
    assert.equal(buildIndex(root).themes.length, 1);
  });
});

test("missing accent falls back to fg, as the app derives it", () => {
  withThemes({ a: withoutToken("accent") }, (root) => {
    const s = buildIndex(root).themes[0].swatches;
    assert.equal(s.accent, "#ffffff");
    // Not the blue token: the app's accent never follows ANSI blue.
    assert.notEqual(s.accent, "#0000ff");
    assert.equal(s.cursor, "#ff00ff", "cursor is unaffected");
  });
});

test("missing cursor falls back to fg, as the app derives it", () => {
  withThemes({ c: withoutToken("cursor") }, (root) => {
    const s = buildIndex(root).themes[0].swatches;
    assert.equal(s.cursor, "#ffffff");
    assert.equal(s.accent, "#d97757", "accent is unaffected");
  });
});

test("missing bg fails", () => {
  withThemes({ nobg: withoutToken("bg") }, (root) => {
    assert.throws(() => buildIndex(root), /nobg: missing required token 'bg'/);
  });
});

test("missing fg fails", () => {
  withThemes({ nofg: withoutToken("fg") }, (root) => {
    assert.throws(() => buildIndex(root), /nofg: missing required token 'fg'/);
  });
});

test("an unknown token key fails, so typos are caught at review", () => {
  withThemes({ typo: validTheme({}, { "bright-gren": "#00ff00" }) }, (root) => {
    assert.throws(() => buildIndex(root), /typo: unknown token 'bright-gren'/);
  });
});

test("an old Kimbo 1 key inside tokens fails as unknown", () => {
  withThemes({ mixed: validTheme({}, { "terminal.ansiRed": "#ff0000" }) }, (root) => {
    assert.throws(() => buildIndex(root), /unknown token 'terminal\.ansiRed'/);
  });
});

test("bad hex values fail", () => {
  for (const bad of ["#fff", "ffffff", "#ggggga", "#1234567", "red", 16777215, null]) {
    withThemes({ badhex: validTheme({}, { red: bad }) }, (root) => {
      assert.throws(
        () => buildIndex(root),
        /badhex: token 'red' must be #RRGGBB or #RRGGBBAA/,
        `expected ${JSON.stringify(bad)} to be rejected`,
      );
    });
  }
});

test("an old-format file with a colors object is rejected with a pointer to the new format", () => {
  const old = {
    name: "Old",
    type: "dark",
    author: "testuser",
    version: "1.0.0",
    colors: {
      "terminal.background": "#000000",
      "terminal.foreground": "#ffffff",
      "terminal.ansiBlue": "#0000ff",
      "terminal.cursor": "#ff00ff",
    },
  };
  withThemes({ old }, (root) => {
    assert.throws(() => buildIndex(root), /old: uses the old 'colors' format.*'tokens'/);
  });
  // Adding tokens next to colors does not sneak the old object through.
  withThemes({ both: { ...validTheme(), colors: old.colors } }, (root) => {
    assert.throws(() => buildIndex(root), /old 'colors' format/);
  });
});

test("missing base fails, and the old 'type' field does not stand in for it", () => {
  withThemes({ nobase: validTheme({ base: undefined }) }, (root) => {
    assert.throws(() => buildIndex(root), /nobase: field 'base' must be "dark" or "light"/);
  });
  withThemes({ typeonly: validTheme({ base: undefined, type: "dark" }) }, (root) => {
    assert.throws(() => buildIndex(root), /typeonly: field 'base'/);
  });
});

test("an invalid base value fails", () => {
  withThemes({ purple: validTheme({ base: "purple" }) }, (root) => {
    assert.throws(() => buildIndex(root), /field 'base'/);
  });
});

test("a missing or non-object tokens field fails", () => {
  for (const tokens of [undefined, null, [], "bg"]) {
    withThemes({ notokens: validTheme({ tokens }) }, (root) => {
      assert.throws(() => buildIndex(root), /notokens: missing 'tokens' object/);
    });
  }
});

test("missing author fails", () => {
  withThemes({ broken: validTheme({ author: undefined }) }, (root) => {
    assert.throws(() => buildIndex(root), /author/);
  });
});

test("missing name or version fails", () => {
  withThemes({ noname: validTheme({ name: "" }) }, (root) => {
    assert.throws(() => buildIndex(root), /noname: missing or empty string field 'name'/);
  });
  withThemes({ nover: validTheme({ version: undefined }) }, (root) => {
    assert.throws(() => buildIndex(root), /nover: missing or empty string field 'version'/);
  });
});

test("invalid JSON fails with the slug", () => {
  withThemes({ garbled: "{ not json" }, (root) => {
    assert.throws(() => buildIndex(root), /garbled: invalid JSON/);
  });
});

test("themes are sorted alphabetically by slug", () => {
  withThemes(
    { zebra: validTheme(), apple: validTheme(), mango: validTheme() },
    (root) => {
      assert.deepEqual(buildIndex(root).themes.map((t) => t.slug), ["apple", "mango", "zebra"]);
    },
  );
});

test("an author that isn't a valid GitHub username is rejected", () => {
  withThemes({ sus: validTheme({ author: "foo/../bar" }) }, (root) => {
    assert.throws(() => buildIndex(root), /valid GitHub username/);
  });
});

test("edge-case usernames (hyphens, max length) are accepted", () => {
  withThemes(
    { hyphen: validTheme({ author: "some-user-39" }), maxlen: validTheme({ author: "a".repeat(39) }) },
    (root) => assert.equal(buildIndex(root).themes.length, 2),
  );
});

// The token list is read from theme-tokens.json, so the app, this validator
// and the README cannot disagree about which tokens exist.
test("token keys come from the contract, not a hardcoded list", () => {
  const contract = JSON.parse(readFileSync(join(repoRoot, "theme-tokens.json"), "utf8"));
  assert.equal(contract.version, 2);
  assert.deepEqual(contractTokenKeys(), contract.tokens.map((t) => t.key));
  for (const key of REQUIRED_TOKENS) {
    assert.ok(contractTokenKeys().includes(key), `required token '${key}' must be in the contract`);
  }
  assert.deepEqual(REQUIRED_TOKENS, ["bg", "fg"]);
});

// Every theme in this repo must pass, so a broken file fails the test run and
// not only the later index build.
test("every theme in themes/ validates", () => {
  const result = buildIndex(repoRoot);
  assert.ok(result.themes.length > 0);
});

// node:test runs the tests after this module finishes evaluating, so print
// the summary at exit, when the outcome is known.
process.on("exit", (code) => {
  if (code === 0) console.log("\nAll tests passed.");
});
