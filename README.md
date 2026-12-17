# Kimbo Themes

Community colour themes for [Kimbo](https://github.com/lucatescari/kimbo-terminal).

Kimbo ships with four built-in themes: Kimbo Dark, Kimbo Light, Kimbo Classic Dark and Kimbo Classic Light. Every theme in this repo is an extra community theme you can install from the app.

## Installing themes

Open Kimbo and go to **Settings** (Cmd+,) > **Appearance**. The built-in themes and the ones you installed are listed under **Theme**: click a card to use it. The rest are in the **Community gallery**: click **Install** on a card to install and use it. Installed themes are saved to `~/Library/Application Support/kimbo/themes/`.

## Creating a theme

**With a coding agent:** clone or fork this repo, open it in Claude Code, Codex, Cursor or any agent that reads `AGENTS.md`, and ask for a theme, for example "make a dark theme from these colours" or "port my Ghostty theme". [AGENTS.md](AGENTS.md) tells the agent the format, which tokens to set and how to check the result. The rest of this section is the same information for doing it by hand.

A theme is a JSON file with five top-level fields: `name`, `base`, `author`, `version` and `tokens`. The `tokens` object maps token names to colours.

You only need to set the tokens you care about. Kimbo works out every token you leave out from the ones you set (the hover colour from your background, secondary text from your text colour, and so on), so a short theme still looks complete. Set a token when the derived colour is not the one you want.

### Example

```json
{
  "name": "Your Theme Name",
  "base": "dark",
  "author": "your-github-username",
  "version": "1.0.0",
  "tokens": {
    "bg": "#282a36",
    "chrome": "#21222c",
    "fg": "#f8f8f2",
    "accent": "#bd93f9",
    "cursor": "#f8f8f2",
    "selection": "#44475a",
    "border": "#44475a",
    "black": "#21222c",
    "red": "#ff5555",
    "green": "#50fa7b",
    "yellow": "#f1fa8c",
    "blue": "#bd93f9",
    "magenta": "#ff79c6",
    "cyan": "#8be9fd",
    "white": "#f8f8f2",
    "bright-black": "#6272a4"
  }
}
```

The tokens left out here, such as the other bright ANSI colours, are derived from the ones that are set.

### Fields

| Field | Notes |
|-------|-------|
| `name` | Display name, any string. |
| `base` | `"dark"` or `"light"`. Kimbo derives the tokens you leave out for this kind of theme. |
| `author` | Your GitHub username (no `@`, no URL). Shown as `@username`, linked to your GitHub profile. |
| `version` | Free-form; semver recommended. Shown next to the author on the card. |
| `tokens` | Token name to colour. Every value is `#RRGGBB`, or `#RRGGBBAA` with an alpha channel. |

### Required tokens

The app itself needs no token at all, but this repo asks for two: **`bg`** (the terminal and window background) and **`fg`** (text and icons). Everything else is derived from them, and they are what your gallery card shows. Every other token is optional.

Validation in this repo is stricter than the app in one more way: a token name that is not in the table below fails the check, so a typo is caught in review instead of shipping a colour nobody sees.

### What your card shows

The gallery card shows a small terminal preview drawn from four of your colours: `bg` as the ground, `fg` for the text, `accent` for the sample path and `cursor` for the cursor. The other sample text is `fg`, slightly dimmed. When you leave out `accent` or `cursor`, the card uses `fg` instead, which is also what Kimbo paints. Set `accent` to give your theme a signature colour: it is the main fill colour in Kimbo's interface, and the focused pane outline follows it.

### Tokens

The Kimbo Dark and Kimbo Light columns show the built-in themes' values. The old key column is the matching key in the old format.

<!-- BEGIN GENERATED KEYS -->

#### Surfaces

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `bg` | Terminal and window ground | `#121212` | `#FCFCFC` | `terminal.background` | yes |
| `chrome` | Title, tab and status bars | `#161616` | `#F6F6F5` | `titleBar.background` | no |
| `surface` | Dialogs, palette, find bar | `#1A1A1A` | `#FFFFFF` |  | no |
| `raised` | Fields, key caps, code | `#222222` | `#F1F1F0` |  | no |
| `hover` | Hover, selected row, active tab | `#262626` | `#EDEDEB` |  | no |
| `active` | Pressed, track, toggle off | `#2E2E2E` | `#E5E5E3` |  | no |
| `tab` | Active tab fill | `#262626` | `#EDEDEB` | `tab.activeBackground` | no |

#### Lines

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `line` | Hairline dividers | `#FFFFFF12` | `#00000012` |  | no |
| `line-strong` | Control and dialog edges | `#FFFFFF21` | `#00000021` |  | no |
| `border` | Chrome hairlines, pane dividers and the active tab outline | `#FFFFFF12` | `#00000012` | `panel.border` | no |

#### Text

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `fg` | Text and icons | `#F4F4F4` | `#0A0A0A` | `terminal.foreground` | yes |
| `fg-2` | Secondary text | `#A8A8A8` | `#525252` |  | no |
| `fg-3` | Labels, meta, placeholders | `#8A8A8A` | `#6B6B6B` |  | no |
| `tab-fg` | Active tab name | `#F4F4F4` | `#0A0A0A` | `tab.activeForeground` | no |
| `tab-fg-2` | Other tab names | `#A8A8A8` | `#525252` | `tab.inactiveForeground` | no |

#### Accent

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `accent` | Primary fill (same as ink) | `#F4F4F4` | `#0A0A0A` | `panel.activeBorder` | no |
| `on-accent` | Text on accent | `#121212` | `#FFFFFF` |  | no |

#### Find

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `match` | Find matches | `#FFFFFF24` | `#00000017` |  | no |
| `match-current` | Current match (inverted) | `#F4F4F4` | `#0A0A0A` |  | no |
| `on-match-current` | Text on the current match | `#121212` | `#FFFFFF` |  | no |

#### Overlays

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `scrim` | Behind dialogs, 6 px blur | `#00000080` | `#00000029` |  | no |
| `shadow` | Colour of the floating-layer shadow | `#0000008C` | `#0000001F` |  | no |

#### Terminal

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `cursor` | Block cursor fill (text under it uses bg) | `#F4F4F4` | `#0A0A0A` | `terminal.cursor` | no |
| `selection` | Terminal selection, drawn over the cell | `#F4F4F433` | `#0A0A0A1F` | `terminal.selectionBackground` | no |

#### ANSI colours

| Token | What it colours | Kimbo Dark | Kimbo Light | Old key | Required |
|---|---|---|---|---|---|
| `black` | ANSI 0 | `#2E2E2E` | `#525252` | `terminal.ansiBlack` | no |
| `red` | ANSI red, errors | `#E38C82` | `#B1433A` | `terminal.ansiRed` | no |
| `green` | ANSI green, success | `#A2CC9F` | `#3B7A3E` | `terminal.ansiGreen` | no |
| `yellow` | ANSI yellow, hashes | `#DCC793` | `#83661A` | `terminal.ansiYellow` | no |
| `blue` | ANSI blue, folders | `#A3B8D6` | `#3A5E91` | `terminal.ansiBlue` | no |
| `magenta` | ANSI magenta | `#C7AAD3` | `#7A4A8C` | `terminal.ansiMagenta` | no |
| `cyan` | ANSI cyan, HEAD | `#98C8C5` | `#2B716F` | `terminal.ansiCyan` | no |
| `white` | ANSI 7 | `#A8A8A8` | `#AAAAAA` | `terminal.ansiWhite` | no |
| `bright-black` | ANSI 8 | `#8A8A8A` | `#6B6B6B` | `terminal.ansiBrightBlack` | no |
| `bright-red` | ANSI 9 | `#E38C82` | `#B1433A` | `terminal.ansiBrightRed` | no |
| `bright-green` | ANSI 10 | `#A2CC9F` | `#3B7A3E` | `terminal.ansiBrightGreen` | no |
| `bright-yellow` | ANSI 11 | `#DCC793` | `#83661A` | `terminal.ansiBrightYellow` | no |
| `bright-blue` | ANSI 12 | `#A3B8D6` | `#3A5E91` | `terminal.ansiBrightBlue` | no |
| `bright-magenta` | ANSI 13 | `#C7AAD3` | `#7A4A8C` | `terminal.ansiBrightMagenta` | no |
| `bright-cyan` | ANSI 14 | `#98C8C5` | `#2B716F` | `terminal.ansiBrightCyan` | no |
| `bright-white` | ANSI 15 | `#F4F4F4` | `#C4C4C4` | `terminal.ansiBrightWhite` | no |
<!-- END GENERATED KEYS -->

## Coming from the old format

Themes used to have a `type` field and a `colors` object with VS Code style keys such as `terminal.background`. Kimbo still reads old theme files you already have installed, but this repo only accepts the new format.

To convert a theme:

1. Rename `type` to `base`.
2. Rename `colors` to `tokens`.
3. Rename each key using the table below, and keep its value.
4. Remove `tab.inactiveBackground`. Inactive tabs no longer have a fill, so it has no token.

<!-- BEGIN GENERATED MAPPING -->

| Old key | Token |
|---|---|
| `terminal.background` | `bg` |
| `titleBar.background` | `chrome` |
| `terminal.foreground` | `fg` |
| `panel.activeBorder` | `accent` |
| `terminal.cursor` | `cursor` |
| `terminal.selectionBackground` | `selection` |
| `tab.activeBackground` | `tab` |
| `tab.activeForeground` | `tab-fg` |
| `tab.inactiveForeground` | `tab-fg-2` |
| `panel.border` | `border` |
| `terminal.ansiBlack` | `black` |
| `terminal.ansiRed` | `red` |
| `terminal.ansiGreen` | `green` |
| `terminal.ansiYellow` | `yellow` |
| `terminal.ansiBlue` | `blue` |
| `terminal.ansiMagenta` | `magenta` |
| `terminal.ansiCyan` | `cyan` |
| `terminal.ansiWhite` | `white` |
| `terminal.ansiBrightBlack` | `bright-black` |
| `terminal.ansiBrightRed` | `bright-red` |
| `terminal.ansiBrightGreen` | `bright-green` |
| `terminal.ansiBrightYellow` | `bright-yellow` |
| `terminal.ansiBrightBlue` | `bright-blue` |
| `terminal.ansiBrightMagenta` | `bright-magenta` |
| `terminal.ansiBrightCyan` | `bright-cyan` |
| `terminal.ansiBrightWhite` | `bright-white` |
| `tab.inactiveBackground` | none, leave it out |
<!-- END GENERATED MAPPING -->

The new format has tokens that had no old key, such as `surface`, `fg-2` and `match`. You can leave them out, or set them to fine-tune the result.

## Submitting a theme

1. Fork this repo.
2. Add `themes/<your-theme-slug>.json`. Use lowercase letters and hyphens; the file name becomes the theme's slug in the app.
3. Check it locally with `node scripts/build-index.mjs`. It prints an error naming the file and the problem, or writes `index.json` when every theme is valid. Do not commit that `index.json`.
4. Open a pull request. CI validates every theme and fails if anything is missing or malformed.
5. When the pull request is merged, the workflow regenerates `index.json` on `main`. Do not edit it by hand.

### Try it in Kimbo first

In Kimbo, go to Settings > Appearance > **Import from file** and pick your JSON. Or copy it in by hand:

```bash
cp themes/your-theme.json ~/Library/Application\ Support/kimbo/themes/
```

Then restart Kimbo, open Settings > Appearance and select it. Import from file needs no restart.

## For maintainers

`theme-tokens.json` is the token contract. It is authored in [kimbo-terminal](https://github.com/lucatescari/kimbo-terminal) and copied here with `node scripts/sync-contract.mjs` (set `KIMBO_TERMINAL_PATH` if the checkout is not next to this one). After syncing, run `node scripts/gen-readme-table.mjs` to regenerate the tables above, and commit both files.
