# Common Ground: food and movement planner

A student design prototype for **Common Ground**, a 2035 future-community concept for adults aged 60 and over that links everyday movement, meal planning and time with others. Shared with the project group and tutors for testing and feedback.

**Live page:** https://echo-yz.github.io/common-ground-planner/

- Educational planning only. Not medical advice and not an NHS service.
- Activity and food guidance is current UK public guidance (NHS, UK Chief Medical Officers, NHS Eatwell Guide). Sunday Table, Cooking Club and other community ideas are design concepts, not real services.
- Built with AI assistance as a prototype for discussion. It has not been tested with real participants.

## Privacy and what is counted

- Everything a person types stays in their browser. Nothing is saved or sent.
- The page counts **anonymous events only** (for example "reached step 3", "made a plan", "pressed Print", and answers to four optional fixed-choice feedback questions) using [GoatCounter](https://www.goatcounter.com/), which uses no cookies and keeps no IP addresses. GoatCounter also records the country, browser and device type, and time of each count.
- Age, sex, height, weight, health answers and plans are **never** sent.
- Nothing is counted if the browser sends Do Not Track or Global Privacy Control, and visitors can switch counting off on the page.
- A Content-Security-Policy in the page blocks requests to any other site.

## Where the counts go

Counts go to the GoatCounter site `future-community` (dashboard: https://future-community.goatcounter.com, visible only to the account owner). Event paths start with `/event/`, for example `/event/step/3-activity`, `/event/plan-made/own` or `/event/feedback/easy/yes`.

To change the site code, rebuild the page:

```
python3 tools/build.py <site-code> index.html
```

Running `python3 tools/build.py '' index.html` switches counting off.

## Food Match (game)

**Play:** https://echo-yz.github.io/common-ground-planner/food-match/

A gentle three-of-a-kind tile game on the Common Ground theme, designed with older players in mind: a poster-style cover with one big Play button, no timer, unlimited undo, a hint that always leads to a cleared table, tiles at least 56px wide on phones, a choice of 7 or 9 tray spaces, and 18 tables in two parts: twelve around the neighbourhood, then six taller tables in shapes inspired by classic mahjong-solitaire layouts. Colours follow a palette taken from Alphonse Mucha’s “Zodiac”. Every table is dealt from a hidden solution, so it can always be cleared.

- Files: `food-match/index.html`, `food-match/css/game.css`, `food-match/js/levels.js` (tables, tiles, icons), `food-match/js/game.js`. The game was called Table Match until December 2026; `table-match/` now only forwards to `food-match/`.
- Players, auto-saved games, stars, best scores and settings are kept in the browser only (`localStorage` key `cg-table-match`, kept from the old name so saves carry over). Several players can share one device; the Scores board ranks them locally. Scoring never uses time: 10 points a tile, plus bonuses for no hints, no undo and no Make room.
- Anonymous counts go to the same GoatCounter site, with paths starting `/food-match/` (for example `/food-match/start/warm-up`, `/food-match/won/sunday`; counts before the rename are under `/table-match/`). Do Not Track, Global Privacy Control and the shared “Stop counting my visits” switch are respected. Nothing is counted on local copies.
- Built with AI assistance as a prototype for discussion. Not tested with real players.

## Editing content

All rules and content (activity ideas, meals, safety rules, sources) are plain tables at the top of the `<script>` in `tools/template.html`. Edit there, then rebuild as above.

Typeface: Atkinson Hyperlegible Next by the Braille Institute, SIL Open Font License 1.1 (see `FONT-LICENSE-OFL.txt`).
