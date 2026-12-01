# Gate 2 atlas: sources for every name, date and route

Draft for `atlas.json` (Gate 2, "Africa and its neighbours, 1100–1600"). Production crew, 27 Nov 2026. **AI-assisted draft (self-review only); independent review pending.**

Source: UNESCO *General History of Africa* IV, ed. D. T. Niane (full edition, 1984). All page numbers are **book** pages. Each one was checked against the OCR text (`show.py`) or the page image (figures), not only against the reading notes (partA–G).

## General

- **Schema:** the same as Gate 1's `atlas.json`: title, subtitle, note, credit, regions, seas, rivers, lakes, routes, people.
  - English only. Following the brief, `fr` is given only for region names whose French form is obvious.
  - The title, subtitle and note have `en` only. `atlas.js` falls back to `en`.
- **Seas, rivers, lakes:** copied unchanged from Gate 1. A script checked that they are identical.
- **Coordinates (Beyond the book):** every `ll` is an approximate modern position from general geographic knowledge, not from the book.
  - The book gives no coordinates.
  - Region labels are placed where they can be read, not on a point, as in Gate 1's note. I checked them for overlaps in a rendering on Gate 1's `atlas.jpg`.
- **Spelling:** names follow the book, without diacritics or the 'ayn apostrophe. So the book's 'Alwa is written Alwa, and Sunni 'Ali is written Sunni Ali.
  - Gate 1 wrote "Ifriqiya". Vol. IV spells it **Ifrikiya** (pp. 15, 78, 80), and I follow vol. IV. The council may want the two gates to agree.
- **Avoiding anachronism and modern borders:**
  - No borders are drawn.
  - "Kongo" (the kingdom) is used, not "Congo".
  - "Great Zimbabwe" is used, not "Zimbabwe", which is the modern state.
  - "Benin" is placed at Benin City (Edo), east of Ife, so it cannot be read as the modern Republic of Benin.
  - The coast is labelled "East African coast", not "Swahili coast". The caption takes the book's own wording (see the regions table).
  - The note tells visitors that not every name on the map existed at the same time.

## Title, subtitle, note, credit

| Field | Text | Basis |
|---|---|---|
| title | Kingdoms, cities and routes | Crew wording, after the approved Gate 2 brief (take-aways 1–2). Not from the book. |
| subtitle | Africa and its neighbours, 1100–1600 | Gate 1's pattern. Dates from the Gate 2 brief. |
| note | Names, approximate positions, dates are the book's, routes after the book's maps | Adapted from Gate 1's note. The figures behind the routes are cited below. |
| credit | Gate 1 credit + "routes after figs 6.11, 15.1, 18.1 and 26.5 of the UNESCO volume" | Figures on pp. 155, 378, 458–459 and 663. |

## Regions (28)

| Name | Caption (`sub.en`) | Pages | Notes file |
|---|---|---|---|
| Sahara | golden age of the caravans, 1100–1500 | 615 ("between 1100 and 1500… the golden age of trans-Saharan trade") | G |
| Portugal | takes Ceuta in 1415 | 99 | A |
| Granada | Nasrid amirate, 1232–1492 | 96 (founded 1232); 645 n. 28 (fall in 1492); also 675 | A, G |
| Maghrib (fr Maghreb) | Almohads 1147–1269, then Marinids and Zayyanids | 57 (Almohad era 1147–1269); 78 (Marinids take Marrakesh 1269); 80 (Zayyanids 1235–1554, Marinids c. 1250–1472) | A |
| Ifrikiya | Hafsids of Tunis, 1228–1574 | 80 | A |
| Egypt (fr Égypte) | Ayyubids from 1171 · Mamluks 1250–1517 | 371 (regime of 1171); 379 (last Ayyubid killed 1250); 397 (Ottomans 1517) | D |
| Arabia (fr Arabie) | (none) | 2 and elsewhere. A neighbour; Mecca was the pilgrims' goal (pp. 8, 149, 194) | A |
| Nubia (fr Nubie) | Mukurra and Alwa · Funj sultanate 1504 | 399 (two kingdoms); 406–407 (Funj sultanate 1504) | E |
| Ethiopia (fr Éthiopie) | Solomonid kings from 1270 | 430 (end of the Zagwe in 1270); 423 | E |
| Adal | Muslim state at Harar, from the late 14th c. | 427 (Walasma princes exiled from Ifat at the end of the 14th c. found new centres at Harar); 439 (headquarters on the Harar plateau); 425 (chapter title names Adal) | E |
| Takrur (fr Tekrour) | height late 11th–mid-12th c. | 120 (zenith between the end of the 11th c. and the middle of the 12th); 161 (later a province of Mali) | B |
| Mali | from 1235 · height in the 14th c. | 118 (victory of 1235, "the birth date of Mali"); 7, 9 and 161 (height in the 14th c.) | A, B |
| Songhay (fr Songhaï) | capital Gao · askiyas 1492–1592 | 187 (Gao capital from the 12th c.); 193 (askiya dynasty 1492–1592, as the book dates it) | B |
| Mossi | took Timbuktu c. 1337, Walata 1480 | 212 (Timbuktu c. 1337); 213 (Walata 1480) | C |
| Hausaland (fr Pays haoussa) | Kano, Katsina, Zazzau | 267–275 | C |
| Kanem | Sefuwa kings from the late 11th c. | 239 (end of Zaghawa rule, second half of the 11th c.); 238 | C |
| Bornu | Sefuwa centre from the late 14th c. | 244 (Sefuwa forced to leave Kanem at the end of the 14th c.); 260 (Bornu as centre, Kaka capital) | C |
| Ife | first Yoruba state, by tradition | 348 (Ife's claims to be the first Yoruba state; the Oduduwa legend); 12–13 | A, D |
| Benin (fr Bénin) | a kingdom perhaps by the 12th c. | 351 ("perhaps in the twelfth century"; Ife-line dynasty "probably around 1300", by tradition) | D |
| Kitara | Bachwezi of tradition · Bigo 1350–1500 | 503–504 (Posnansky dates Bigo 1350–1500; Ogot "accept[s] the historicity of the Bachwezi"); 505 (Ndahura c. 1344–71) | F |
| East African coast (fr Côte d'Afrique orientale) | Swahili civilization forms, 12th–15th c. | 455 (12th–15th c. as the "formation" of the Swahili ethnic community and the "heyday of Swahili civilization") | E |
| Kilwa | coins from the late 12th c. · peak 14th c. | 466 (coins from the Shirazi accession, end of the 12th c., after Chittick); 463 (trade at its height in the 14th c.) | E |
| Kongo | founded 13th–14th c. (probably) | 572 ("probable that these kingdoms were founded between the thirteenth and fourteenth centuries") | F |
| Luba | a kingdom before 1500 | 569 ("vaguely estimated" to have emerged before 1500) | F |
| Mwene Mutapa | from the late 15th c. | 548 (after Great Zimbabwe's abandonment, Mutota the first Mwene Mutapa); 10 (royal title, "Benametapa") | A, F |
| Great Zimbabwe | a state by 1300 · abandoned late 15th c. | 533 (by 1300 the foundations of a state); 548 (apogee at the start of the 15th c.; abandoned towards the end of the 15th c.) | F |
| Mapungubwe | hilltop rulers (book: 15th c.) | 530 (in the 15th c. a small group of wealthy rulers occupied the hilltop); 531; 677 | F, G |
| Madagascar | last arrivals from Asia, 13th–15th c. | 601 (last immigrants from Asia, landing at the Bay of Antongil, 13th–15th c.) | G |

## Routes (14, in the order of the `routes` array)

The renderer draws routes without names. Points are [lon, lat].

**Trans-Saharan routes of the 14th century.** These follow the book's **Fig. 6.11, "Main trans-Saharan routes in the 14th century" (D. T. Niane), p. 155**, which I read from the page image. The text supports them on p. 203 (Songhay route list) and pp. 615–616 (termini; Ibn Battuta's caravan).

| # | Waypoints | Basis |
|---|---|---|
| 1 | Tlemcen – Sijilmasa – Teghazza – Walata – Niani | Fig. 6.11; p. 616 (Ibn Battuta's caravan: Sijilmasa, Teghazza after 25 days, Walata, then 24 days to Niani/"Malli"); p. 615 (Tlemcen and Sijilmasa among the northern termini). Fig. 6.11 also marks Taoudeni on this line. I left it out because the book says Taoudeni replaced Teghazza only after 1583–6 (p. 196). |
| 2 | Marrakesh – Wadane – Takrur | Fig. 6.11; p. 203 (route via Wadane to the Dar'a). The Takrur end is placed on the middle Senegal (the book gives no exact site: p. 123 n. 11). |
| 3 | Kayrawan – Wargla – Tuat – Timbuktu | Fig. 6.11; p. 615 (Wargla a northern terminus; Tuat "just as important"); p. 203 (Teghazza–Tuat route) |
| 4 | Tunis – Ghadames – Tadmekka | Fig. 6.11 (the Tunis line); p. 203 ("Gao–Tadmekka–Ghadames to the Libyan and Tunisian coasts"); p. 615 (Ghadames) |
| 5 | Gao – Tadmekka – Ghat – Zawila (Fezzan) – Awjila – Cairo | Fig. 6.11 (Gao–Cairo arc); p. 203 ("Gao–Tadmekka–Ghat to Libya and Egypt"); Fig. 15.1, p. 378 (Awjila–Cairo, "routes linking the Nile valley with western and Sudanese Africa") |
| 6 | Tripoli – Zawila – Bilma (Kawar) – Kanem | Fig. 6.11 (Tripoli–Fezzan); pp. 247–251 (Kanem at the southern end of the Fezzan–Kawar route); p. 623 |
| 7 | Gao – Kano – Bornu – Darfur – (Darb al-Arba'in) – Asyut | Fig. 6.11 (Kano–Kanem–Darfur–Nile line); p. 203 ("Gao–Hausa–Kanem–Bornu to the Nile valley"); Fig. 15.1 (Darb al-Arba'in to the Nile near Manfalut). The vertices between Darfur and Asyut are unnamed points drawn along that track. |
| 8 | Begho – Kano | Fig. 6.11; pp. 624–625 (Begho; the forest "a filter, not a barrier") |
| 9 | Ife – Kano | Fig. 6.11; p. 623 |
| 10 | Cairo – Sinai – Medina – Mecca | Fig. 6.11 (Cairo–Mecca line); pilgrimages of Mansa Musa (pp. 147–149) and Askiya Muhammad (p. 194). The Sinai vertices are unnamed. |

**Nile and Red Sea.** These follow the book's **Fig. 15.1, "The Near East during the Mamluk period" (J. C. Garcin), p. 378**, which I read from the page image.

| # | Waypoints | Basis |
|---|---|---|
| 11 | Aden – Red Sea (west side) – 'Aydhab – Qus – Nile – Cairo – Alexandria | Fig. 15.1, "spice route until 1360"; p. 375 (spices from 'Aydhab by caravan to Qus, then down the Nile to Alexandria); p. 390 (route abandoned in the 1360s) |
| 12 | Bab al-Mandab – Jeddah – Tur – Suez – Cairo | Fig. 15.1, "spice route after 1380"; p. 390 (El Tur after 1380); p. 392 (Jeddah, 1425) |

**Indian Ocean coast.** This follows the book's **Fig. 18.1, "Internal and transoceanic trade in the coastal towns of East Africa between the 12th and 15th centuries" (V. V. Matveiev), pp. 458–459**, which I read from the page image.

| # | Waypoints | Basis |
|---|---|---|
| 13 | Aden – Zeila – Cape Gardafui – Mogadishu – Brava – Lamu/Pate – Malindi – Mombasa – Zanzibar – Kilwa – Sofala | Fig. 18.1; p. 428 (Ibn Battuta sailed down the coast from the Red Sea to Kilwa); pp. 428–429 (Zeila, Mogadishu); p. 465 (Sofala's gold areas under Kilwa in the 14th c.; cloth shipped from Mombasa and Kilwa to Sofala); pp. 653–655 (Karimi merchants at Aden; Sofala gold marketed at Kilwa) |

**Portuguese coastal route, 15th century.** This follows the book's **Fig. 26.5, "The Portuguese encirclement of Africa in the 15th century" (J. Devisse), p. 663**, which I read from the page image. The figure has dated points but no line, so the line is mine.

| # | Waypoints and dates | Pages |
|---|---|---|
| 14 | Lisbon and Lagos | 670 (Lagos company, 1444) |
| | Cape Bojador, 1434 | 666 |
| | Arguin, 1448 | 670 |
| | Cape Verde (islands settled 1462) | 319 |
| | El Mina (fort begun 1481) | 325 |
| | São Tomé (occupied 1472) | 669 |
| | Congo mouth, 1483 | 668 (Diogo Cão); 667 |
| | Cape of Good Hope, 24 July 1488 | 659; 590 |
| | Mossel Bay, 1497 | 590 |
| | Mozambique, 2 March 1498 | 659 |
| | Mombasa, 7 April 1498 | 659 |

The line ends at Mombasa because p. 659 names Mozambique and Mombasa, then says the ships left for India guided by Ibn Masdjid. **Beyond the book:** da Gama took his pilot at Malindi. The book does not say so, so the route does not go there.

## People (11)

| id | Place shown | ll (approx.) | Pages |
|---|---|---|---|
| sundiata | Niani | −8.38, 11.37 | 9 (Niani his capital); 136, 145 (tradition: he made Niani the capital) |
| mansa-musa | Timbuktu, where his architect built a great mosque | −3.0, 16.77 | 149–150 (Ishak al-Tuedjin built a great mosque, *djinguereber*, at Timbuktu); 212 (minaret credited to him by the *Ta'rikh al-Sudan*) |
| askiya-muhammad | Gao, capital of Songhay | 0.05, 16.27 | 187 (Gao capital from the 12th c.); 193–195 |
| zera-yakob | Debre-Birhan, his new capital | 39.53, 9.68 | 453–454 |
| ewuare | Edo (Benin) | 5.62, 6.34 | 352 (he rebuilt the capital and named it Edo, by Benin tradition) |
| ibn-khaldun | Tunis, where he was born | 10.17, 36.8 | 114 (born in Tunis, 1332) |
| ibn-battuta | Kilwa, which he visited in 1331 | 39.51, −8.96 | 468, 534 (Kilwa, 1331); 543 |
| amina | Zaria | 7.7, 11.07 (offset) | 275 (by "historical tradition" she fortified Zaria and Kufena; the capital is named after her sister Zaria) |
| bakwa-turunku | Turunku | ≈7.6, 10.8 (offset) | 274–275 (Bakwa, a ruler of Turunku, end of the 15th c.) |
| nimi-a-lukeni | Mbanza Kongo | 14.24, −6.27 | 573 (by tradition he conquered the Ambundu chiefdom of Mbanza Kongo); 572 |
| dunama-dibbalemi | Kanem, ruled from Djimi | 15.4, 14.3 | 244 (Djimi the Sefuwa capital for three centuries); 243, 254 |

## For the council: choices and open points

1. **Ibn Battuta at Kilwa, not Niani.** He also stayed nine months at Niani in 1352–3 (pp. 130, 151, 616). I chose Kilwa for regional balance, since Sundiata already stands at Niani. The portrait should cover both journeys.
2. **Dunama's marker** sits in Kanem north-east of Lake Chad. The book does not locate Djimi, or Zamtam (his burial place, "north-west of Lake Chad", p. 254).
3. **Turunku's position** is an approximate modern village site south of Zaria (Beyond the book; check). The book does not give Bakwa's sex, title or dates (p. 275), so the atlas gives only the place.
4. **Mapungubwe is dated by the book to the 15th c.** (p. 530; ch. 27 says "at least 11th–15th c.", p. 677).
   - **Beyond the book:** current scholarship dates the hilltop capital to about 1220–1290.
   - The caption is marked "(book: 15th c.)", and the plate or portrait text should carry a Beyond-the-book note. The same applies to the Great Zimbabwe chronology (brief: "now dated").
5. **Songhay's "askiyas 1492–1592"** are the book's dates (p. 193), although Tondibi is 1591 (p. 196). Keep or soften.
6. **Mossi:** the book warns that the "Mossi" of the chronicles may not be the same people as the later Volta kingdoms (p. 211). So the caption gives the raids only, and the label is placed in the Volta basin.
7. **Kitara:** "Bachwezi of tradition" marks the Bachwezi as tradition. The chapter's author accepts them as historical (p. 503), but this is debated.
8. **Notes error found:** partG says da Gama "was guided from Malindi by Ibn Majid (p. 659)". The page names Mombasa, not Malindi (see route 14). The plates and portraits drafts should not repeat this.
9. **Ife and Benin** are both in the forest belt, and both labels are pushed off their points (Ife west, Benin into the delta) so they stay readable beside Ewuare's marker.
