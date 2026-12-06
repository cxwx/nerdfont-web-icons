# nerdfont-web-icons

Tampermonkey userscript that renders [Nerd Font](https://www.nerdfonts.com/) icons on web pages.

Nerd Font icons use Unicode Private Use Area codepoints (`U+E000–U+F8FF`, `U+F0000–U+FFFFD`). Websites don't load Nerd Fonts, so these characters show up as empty boxes on GitHub and elsewhere. This script wraps each such character in a span that applies a Nerd Font already installed on your machine — nothing else on the page is touched.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Chrome / Edge / Brave) or [Violentmonkey](https://violentmonkey.github.io/) (Firefox).
2. Open the install link and confirm:

   <https://raw.githubusercontent.com/cxwx/nerdfont-web-icons/main/nerdfont-icons.user.js>

3. Install a Nerd Font locally if you haven't — [Symbols Nerd Font](https://www.nerdfonts.com/#font-Downloads) (icons only) is recommended. Any other works too: edit the `NF` constant at the top of the script to list your font's family name.

Reload any page — icons render.

## Notes

- Zero network requests; it only uses fonts installed locally.
- Dynamically injected content (GitHub pjax, SPAs) is handled via MutationObserver.
- Runs on all sites; restrict it by changing `@match`, e.g. `*://github.com/*`.

## License

[MIT](LICENSE)
