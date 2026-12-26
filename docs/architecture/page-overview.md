---
title: How the pages fit together
type: architecture
created: 2026-12-26
updated: 2026-12-26
sources:
  - code: index.html
  - code: app.js
  - code: nav.js
  - code: model.json
  - code: garage/index.html
  - code: garage/garage.js
verified_at: a698978
---

There are two pages, the building (`index.html`) and the parking garage (`garage/`). Both are plain files drawn with three.js. There is no build step and no server code. How to change and release them is in [[change-and-release]].

## The building page

`index.html` holds the styles and asks for `model.json` and `surround.json` before any script has arrived (`index.html:11`). `app.js` waits for that data (`app.js:21`), then builds everything on screen.

| File | What it does |
|---|---|
| `app.js` | State, geometry, camera, walking, room labels, menu |
| `nav.js` | Links, small map, view by floor, arrival tour, source document list |
| `interior.js` | Surfaces, furniture, shower cabins, baked room light |
| `lobby.js`, `lobby-walk.js` | The two street entrances, and where a person can walk in them |
| `look.js` | Colours of the outside walls, planting on the lot |
| `outside.js` | Daylight and evening light around the building |
| `surround.js`, `street.js`, `surround.json` | Streets and neighbouring buildings |
| `i18n.js` | Hebrew and Russian texts |
| `model.json` | Floors, plans, rooms, apartment areas, lights |
| `sources.json` | The documents the model was made from, listed on the page |
| `gi/` | Light worked out in advance, as pictures |

`st` in `app.js:126` is the one place that says what is on screen: the mode (building, floors, apartment, walk), the apartment, the floor, furniture, hour and season.

Plan units are centimetres: x runs toward Motzkin Street, y toward the west. The garage uses metres instead.

## Links

- `?apt=16` opens an apartment, `?entrance=motzkin` or `?entrance=hayun` a street entrance (`nav.js:44`).
- The garage takes `?apt=` and `?floor=`. The apartment decides which side's elevator the ranking uses (`garage/garage.js:299`).

> ⚠️ The building page can show an apartment only because none was picked (`st.auto`). Don't pass that one to the garage or treat it as the visitor's choice (`app.js:301`).

## Areas and sockets

Each entry in `area` in `model.json` is [with walls, net, balcony or terrace], in m². The first and third come from the architect's table of 7 December 2026.

> ⚠️ The middle (net) number in `area` is older than the other two and is not shown. On floor 10 it is larger than the area with walls, so don't start showing it without a new source.

Socket and light counts are in `POINTS` (`app.js:288`). They come from the technical specification, which gives counts per kind of room.

> ⚠️ Where the sockets go is not known, so none are drawn on the walls. Don't add guessed positions.

> ⚠️ The plans name the main bedroom only in two of the duplexes. Elsewhere bedroom labels say 4–5 sockets on purpose (`app.js:289`).

## Neutral for every resident

> ⚠️ The pages are for all residents. Nothing in the texts, the data or these docs may show who owns or will live in an apartment.
