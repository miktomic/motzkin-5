---
title: Changing and releasing the pages
type: operation
created: 2026-12-26
updated: 2026-12-26
sources:
  - code: index.html
  - code: app.js
  - code: nav.js
  - code: i18n.js
  - code: sources.json
  - code: garage/garage.js
  - code: garage/index.html
verified_at: a698978
---

What the files are is in [[page-overview]].

## Run it

Serve the repository's folder with any web server, for example `python3 -m http.server`, and open it on `localhost`. Opening `index.html` as a file does not work.

On `localhost` only, both pages offer `window.__m` for tests (`app.js:465`, `garage/garage.js:501`).

## Release

GitHub Pages publishes `main` at motzkin5.org. A merge is a release, usually visible within a minute or two.

> ⚠️ Everything in the repository is public, on GitHub and on the site, including `docs/`. No personal details, contract terms or private contacts.

> ⚠️ Keep `CNAME`: it ties the site to motzkin5.org.

## Version numbers

> ⚠️ When a script changes, raise its `?v=` everywhere it is imported or linked, including the `modulepreload` lines in `index.html`. Otherwise browsers can mix old and new files. Find every place with `grep -rn "name.js?v="`.

> ⚠️ `model.json` (`index.html:11`) and `sources.json` (`nav.js:60`) carry a `?v=` too. A new number for `sources.json` changes `nav.js`, so raise that one as well.

## Texts in three languages

- Building page: `say('English text')` looks up Hebrew and Russian in `i18n.js`. A missing text shows in English.
- Garage: `T('English','Russian')`, with Hebrew in `HE` in `garage/garage.js`, keyed by the English text.

> ⚠️ In the garage's Hebrew keys every number is written `#` and comes back as `$1`, `$2`. Missing keys show in English without an error; on `localhost` they collect in `__m.MISS`.

> ⚠️ Ranges and sizes such as 4–5 or 3 × 4 turn around inside Hebrew. Wrap them in `ltr()` on the building page or `iso()` in the garage.

## The printed parking list

"Print this list" fills `#paper` with the ranking on screen, and the print styles in `garage/index.html` hide the rest. It has to fit one A4 sheet with 28 rows.

## Before merging

- Look at both pages in all three languages, at computer and phone size.
- Keep the menu small on phones: new controls go in the part that opens with the arrow (`#extra`), and the map credits stay visible.
- When a new plan or table is used, add it to `sources.json`.
