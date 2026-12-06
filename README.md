# nerdfont-web-icons

**Render Nerd Font icons on web pages** — a Tampermonkey userscript that fixes the tofu boxes (`""`) you see on GitHub and other sites when a README or code block contains Nerd Font glyphs, e.g. from [folke/todo-comments.nvim](https://github.com/folke/todo-comments.nvim):

```lua
TODO = { icon = " ", color = "info" },
```

## Why this happens

Nerd Font icons live in the Unicode **Private Use Area** (`U+E000–U+F8FF` and `U+F0000–U+FFFFD`). These codepoints are not assigned by Unicode; a glyph only exists if the *current* font provides one.

- In a terminal it works because the terminal itself is set to a Nerd Font.
- On the web, sites like GitHub load their own font stacks and never include a Nerd Font — and the browser's last-resort font fallback does not pick up your locally installed fonts for PUA codepoints. Result: empty boxes.

## What the script does

- Scans all text nodes on every page and wraps each PUA character in a `<span>` that applies a locally installed Nerd Font (`Symbols Nerd Font`, falling back to `Hack Nerd Font`).
- The parent element's own font stack is kept as the last resort inside the span, so glyphs your Nerd Font lacks (e.g. codepoints belonging to a site's own legacy icon font) still resolve through the site's web fonts — no regressions.
- Everything else — typography, layout, selectable/copyable text — is left untouched.
- Handles dynamically injected content (GitHub pjax/Turbo, SPAs) via a debounced `MutationObserver`.
- Skips `script` / `style` / `textarea` / `contenteditable` / `svg` / `template`, and never processes the same text twice (idempotent).
- **Zero network requests** — it only references fonts already installed on your machine.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Chrome / Edge / Brave) or [Violentmonkey](https://violentmonkey.github.io/) (Firefox).
2. One-click install — open this URL and Tampermonkey will offer to install it:

   <https://raw.githubusercontent.com/cxwx/nerdfont-web-icons/main/nerdfont-icons.user.js>

   <details>
   <summary>Manual alternative</summary>

   Open the Tampermonkey dashboard → `+` (create new script) → paste the contents of
   [`nerdfont-icons.user.js`](nerdfont-icons.user.js) → save (⌘S / Ctrl+S).
   </details>
3. Make sure a Nerd Font is installed locally (see below), then reload any page.

### Fonts

| Priority | Family name       | Notes                                                                                     |
| -------- | ----------------- | ----------------------------------------------------------------------------------------- |
| 1        | `Symbols Nerd Font` | Icons-only font, pairs with any body font. Download as "NerdFontsSymbolsOnly" from [nerdfonts.com](https://www.nerdfonts.com/#font-Downloads) |
| 2        | `Hack Nerd Font`    | Second choice                                                                             |

Any other installed Nerd Font works too — edit the `NF` constant at the top of the script and list your family names (exact names can be checked in Font Book.app).

## Customization

- Runs on all sites (`@match *://*/*`). To restrict it, change to e.g. `@match *://github.com/*`.
- Covered codepoint ranges: `U+E000–U+F8FF` (BMP PUA) and `U+F0000–U+FFFFD` (Supplementary PUA-A) — what Nerd Fonts v3 uses.

## Known limitations

- Browser **tab titles** and PDF viewers render outside page CSS — a userscript can't touch those.
- Icon glyphs produced by CSS `::before` / `::after` (how FontAwesome etc. are normally used) are generated content, not DOM text nodes — they are neither affected nor needed.

## License

[MIT](LICENSE)
