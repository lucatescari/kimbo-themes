# Instructions for coding agents

Read by Claude Code (via `CLAUDE.md`), Codex, Cursor, Copilot, Gemini CLI and
other agents. Most people open this repo to make a colour theme for
[Kimbo](https://github.com/lucatescari/kimbo-terminal), a macOS terminal, and
send it in as a pull request. Help them do that.

## Making a theme

1. **Ask for what to start from**, if the person has not said: a few colours,
   a mood or a name ("warm autumn", "a light theme in sage green"), an
   image, or a theme from another app (VS Code, iTerm2, Ghostty, Alacritty,
   kitty, WezTerm). Also ask for their GitHub username, which goes in
   `author`. Do not guess it.
2. **Read `theme-tokens.json`.** It lists every token a theme may set, what
   each one colours, Kimbo Dark's and Kimbo Light's values, and how Kimbo
   works out a token the theme leaves out. Two themes in `themes/` are good
   examples: `dracula.json` (dark) and `solarized-light.json` (light).
3. **Write `themes/<slug>.json`.** The slug is lowercase letters, digits and
   hyphens, and becomes the theme's id in the app. Pick one that no file in
   `themes/` uses yet and that does not start with `kimbo-`, which the
   built-in themes use.
4. **Check it**: `node scripts/build-index.mjs`. It names the file and the
   problem, or writes `index.json` when every theme is valid. Then
   `git checkout -- index.json`: CI rebuilds it after the merge, and it must
   never be committed by hand.
5. **Tell the person how to try it** before they open the pull request: in
   Kimbo, Settings (⌘,) > Appearance > **Import from file**, and pick the
   JSON.

## The format

```json
{
  "name": "Display Name",
  "base": "dark",
  "author": "github-username",
  "version": "1.0.0",
  "tokens": {
    "bg": "#1a1b26",
    "fg": "#c0caf5",
    "accent": "#7aa2f7"
  }
}
```

- `base` is `"dark"` or `"light"` and must match how light `bg` is.
- `author` is a GitHub username: no `@`, no URL.
- Every colour is `#RRGGBB` or `#RRGGBBAA`.
- `bg` and `fg` are required here. Any token name not in
  `theme-tokens.json` fails the check.
- Do not use the old format (`type` and a `colors` object with keys like
  `terminal.background`). The README's "Coming from the old format" maps
  the old keys to tokens, which also helps when converting a VS Code theme.

## What to set

Set few tokens and let Kimbo work out the rest. It derives every token left
out from `bg`, `fg` and `base` the same way it builds its own themes, so the
interface stays consistent. A good theme usually sets:

- `bg`, `fg`: the ground and the text.
- `accent`: the theme's signature colour. It fills primary buttons, toggles
  and the focused pane outline, and it is what people remember the theme
  by. Left out, it is `fg`.
- `cursor` and `selection`. The selection is painted under the text, so an
  opaque colour is fine; keep the text readable on it.
- The ANSI colours: `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`,
  and when the source has them `black`, `white` and the `bright-` variants.
  Bright colours left out reuse the normal ones.

Set the interface tokens (`chrome`, `surface`, `raised`, `hover`, `tab`,
`border`, `fg-2` and the rest) only to match a source theme exactly or when
the derived colour looks wrong.

## Quality

- `fg` on `bg` should reach a contrast ratio of at least 7:1, and each ANSI
  colour at least 3:1 against `bg`. Work the ratios out and adjust before
  writing the file.
- On a light theme, pick ANSI colours dark enough to read: the yellow of a
  dark theme is usually unreadable on white.
- When porting a theme someone else made, keep its name and credit it in
  the pull request, and check that its licence allows the port.

## The pull request

One theme per pull request: the new file in `themes/` and nothing else.
Its description says where the colours come from.

## Maintaining this repo

`theme-tokens.json` is authored in kimbo-terminal; never edit it here.
`node scripts/sync-contract.mjs` copies it, then
`node scripts/gen-readme-table.mjs` regenerates the README tables. Run
`node scripts/build-index.test.mjs` after changing a script.
