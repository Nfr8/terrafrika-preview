# Gate 2 drafts: crew review (27 Nov 2026)

*Production Crew (Claude). Self-review only; independent review pending (Codex on the PR, then the founder and, later, a historian, F-008). Moved from `drafts/` to `walls/` on 27 Nov, when the Gate 2 room started showing them on its walls (branch `gate2-room`, private preview; not public until the founder approves).*

## What is here
| File | What | Drafted by |
|---|---|---|
| `plates.json`, `plates-sources.md` | 20 plates (the book's figures, Gate 1 schema, English) | helper agent |
| `portraits.json`, `portraits-sources.md` | 11 written portraits, "figures of the age" (text only, D-019) | helper agent |
| `atlas.json`, `atlas-sources.md` | 28 regions, 14 routes from the book's maps, the 11 figures | helper agent |
| `../research/events-catalogue.md` | 15 events. All are now built as journeys (`journeys.json`) | helper agent |
| `../research/image-candidates.md` | About 110 image candidates; licence seen for 17 | helper agent |

## Checks done by the crew
- **Page references:** an automatic pass compared every capitalised name in the three `*-sources.md` files with the OCR text of the cited page (±1).
  - Result: 594 of 740 names found (80%).
  - The misses sampled were possessives ("Ife's", "Musa's"), photo credits (Werner Forman, Rapho), names given only in "Beyond the book" lines, and two names the OCR splits. None of the sampled misses was a wrong page.
  - A full line-by-line check is still owed for the plates' captions.
- **Flags raised by the helpers, and what was done:**
  1. **Bakwa Turunku and Ewuare, "Beyond the book" lines:** these rested on sources nobody on the crew has read (popular lists of Zazzau rulers; Egharevba's chronology). **Removed.** They can return with a cited source.
  2. **Ewuare, "Benin was the first coastal state the Portuguese visited":** checked; it is on p. 351. **Kept.**
  3. **Da Gama:** p. 659 names Mombasa (7 April 1498), then the departure for India with Ibn Masdjid. The atlas route ends at Mombasa. **Our merged reading notes (partG) wrongly said "from Malindi": corrected.**
  4. **Mapungubwe:** the book dates the hilltop rulers to the 15th century (p. 530; "at least 11th–15th c.", p. 677). The atlas caption says "(book: 15th c.)". **Beyond the book, to check with a source before any wall text:** newer research dates Mapungubwe earlier. The same applies to the Great Zimbabwe chronology, which the journey already flags.
  5. **Plate and figure numbers clash (fixed 27 Nov):** Gate 2 passes its own label, "In the book," + "plate 2.1" / "fig. 10.3" (French: "Dans le livre," + "planche" / "fig."). the drafts write `"fig": "plate 2.1"` or `"fig. 10.3"`, because the book numbers plates and figures separately. Gate 1's code prints "In the book, fig. X", so the label must be changed when Gate 2's walls are built (`gate.js`, `atlas.js`). **Open, for the build.**
  6. **Lalibela:** the book has one sentence (p. 2) and four plates, and never says "rock-hewn". The plate texts must not say it either. The journey keeps to the book.

## Open points for the council and the founder
- **Image licences:** only 17 of about 110 candidates had their licence seen; Wikimedia Commons could not be reached from the workspace.
  - Benin objects at the Met, Cleveland and Brooklyn all give 1897 provenance lines. Showing them needs the founder's Benin decision (provenance stated) and the Editorial and Compliance holds.
  - A Codex task with an allowlist, as for Gate 1, is the way to verify the rest.
- **Region label positions** (e.g. "Great Zimbabwe" at 26°E): they are placed for readability, as in Gate 1. Check them on the rendered atlas.
- **Spelling between gates:** Ifrikiya (vol. IV) against Ifriqiya (Gate 1).
- **French:** not yet written for the drafts (the journeys already have French). F-012 human review is still deferred.

## French (27 Nov)
- The crew (Claude) wrote the French for the 20 plates, 11 written portraits and the atlas (regions, people, note, credit): AI-assisted translation, human review pending (F-012). Names keep the book's spellings (Sunni 'Ali, Mukurra, Kasr Ibrim, Gao-Sane).
- The atlas person `dunama-dibbalemi` did not match the portrait id `dunama`, so Dunama was missing from the atlas: fixed.
