# Gate 2 plates: sources and choices

Draft by the production crew (Claude), 27 Nov 2026. **Self-review only; independent review pending.**
Source: UNESCO, *General History of Africa* IV, full edition, ed. D. T. Niane, 1984 (book pages; PDF page = book page + 24). Every sentence of every `note` was checked against the book's OCR text with `show.py`, not only against the reading notes (partA–partG.md). Captions come from the plate pages; credits from the book's "Acknowledgements for plates" (pp. xv–xvi). Coordinates (`ll`) are ours, not the book's.

## The walk and why

1–2. **Two maps first** (Palermo, Majorca): the book itself opens with al-Idrisi (pp. 5–6), and the two charts show how the Mediterranean pictured Africa before Portuguese ships came. They set up take-away 2 (links to the world).
3–20. **Then anticlockwise round the continent**, starting in the north-west as briefed:
- Maghrib (3–4): Almohads, then Marinids.
- Sahel, west to east (5–8): Mali, Songhay, Kanem (with the Hausa link).
- Atlantic coast and forest, west to east (9–13): Sierra Leone, Owo (Ife style), Benin, Igbo-Ukwu.
- Central and southern Africa (14–15): Sanga, Great Zimbabwe.
- Madagascar (16), then north up the east coast (17 Kilwa).
- The Horn and the Nile (18–20): Lalibela, Faras, and Cairo, where pilgrims from Kanem, Mali and Songhay passed. The loop closes near the Mediterranean, where it began.

The Sahel row and the coast row each run west to east, so the walk steps back west once, from Lake Chad to Sierra Leone. We accepted that to keep each zone together.

**Regions:** every region in the brief is covered. Hausa has no plate or figure that can be checked (Fig. 11.1, p. 287, cannot be read in the OCR), so plate 8 carries the Hausa link in its last sentence.

**Kinds of evidence (take-away 4):**
- written: plates 1, 2, 5, 8, 20;
- oral tradition: plates 6, 11, 12, 14;
- archaeology: plates 5, 7, 11, 13, 14, 15;
- with the doubts the book itself raises: plates 7, 10, 11, 13.

**Women:** plate 7 (Hawa, d. 1140) is the one plate that names a woman. **The Atlantic slave trade:** plate 9.

## Decisions to check (crew flags)

1. **`fig` values.** Gate 1 used bare numbers. Here the book numbers its photographs ("plates") and its maps and drawings ("figs") separately, and the numbers clash. For example, Fig. 2.1 is a map but Plate 2.1 is Tinmallal; Fig. 26.1 and Plate 26.1 also differ. So `fig` holds "plate 2.1" or "fig. 10.3". `js/gate.js` and `js/atlas.js` print "In the book, fig. {fig}", which would read "In the book, fig. plate 2.1". The Gate 2 label should become "In the book," followed by the value. That is a code change for Tech; I did not make it.
2. **Plate credits missing from `research/plates-in-the-book.md`.** Its copy of the acknowledgements stops at "Werner Forman Archive, W. Forman,". The book goes on (p. xvi, OCR in full.txt):
   - "Werner Forman Archive, W. Forman, B. Forman and P. Dark, *Benin art*, London, 1960, 14.4" (the OCR reads "144");
   - "Wiet, G. and Hautecoeur, L., *Les Mosquées du Caire*, Paris, 1932, 15.1–15.3";
   - "Zimbabwe, Department of Information, Harare (cover)".

   The partD notes say "none found" for plates 15.1–15.3, but the credit is there. Plate 20 uses it.
3. **Overlapping credits.** Plates 12.6–12.8 are credited twice, to Dapper (1668) and to the Werner Forman Archive / Fagg (1970). Plate 9 gives both.
4. **No `fr` block.** Gate 1 plates carry `fr`, but the brief says English only, so this file has none.
5. **Sensitive items:**
   - Plate 6 is a sacred shrine.
   - Plate 7 is a gravestone.
   - Plate 16 is a tomb entrance.
   - Plates 18 (Lalibela) and 20 (a mosque) are living places of worship.
   - Plate 12 (Benin) was probably looted in 1897; its beyond note covers this.

   I did not choose any plate that shows human remains: not 6.3–6.5, 14.14 or 22.3–22.4.
6. **Images.** No image is cleared. Every credit names a third party, not UNESCO (Rights Register A-006, A-030; L-010, L-011).

## Plate by plate

Page numbers are book pages. "S1, S2…" are the sentences of the `note`, in order.

### 1. Al-Idrisi's world — Plate 1.1 (ch. 1)
- Caption: p. 5. Credit: p. xv ("Royal Library (reference no. BN/GE AA 2004)").
- S1 (Geography, 1154, Roger II, all knowledge of the world): p. 6; also p. 61.
- S2 (Italy discovered Africa; merchants' interest in "this eldorado", paraphrased): p. 6.
- S3 (Ibn Khaldun still relied on Ptolemy and al-Idrisi): p. 636.
- Beyond: only later manuscript copies survive (Harley and Woodward, *History of Cartography* 2.1). The book does not date this copy.
- ll: Palermo, Roger II's court (p. 6 says "the court of the Christian king, Roger of Sicily").
- Why: the book opens with this image. It is the clearest picture of how the 12th-century Muslim world saw Africa, and it ties in with the Ibn Khaldun portrait. Open question: which library holds it, and which copy it is (see partA Gaps).

### 2. A sea chart of 1413 — Plate 12.1 (ch. 12)
- Caption: p. 302 (the plate runs over pp. 302–3). Credit: p. xv (Bibliothèque Nationale, Paris).
- S1 (Majorcans, Arab science through Jewish emigrants, first great sea charts): p. 639.
- S2 (Dulcert 1339, "Rex Melli" rich in gold): p. 639. (Mansa Musa with a gold nugget in 1375): p. 148 n. 62.
- S3 (little interest in Africa as such; traders behind the "Muslim curtain"): p. 639. This is the one quote used from ch. 26: 2 words, marked.
- Beyond: Viladestes was a Majorcan cartographer (*History of Cartography* 1). The book gives only his name and the date, so the Majorca coordinates rest on outside knowledge.
- Why: the brief asks for it. Before the Portuguese voyages, it is Europe's view of Africa. The book's text does not discuss the chart itself, so the note draws on ch. 26's account of Majorcan mapmaking.

### 3. Tinmallal — Plate 2.1 (ch. 2)
- Caption: p. 25. Credit: p. xv (Arbey).
- S1 (Ibn Tumart moves to Tinmallal in 1123): p. 26. (He dies in 1130 and is buried there): p. 32. "Atlas": p. 26 ("the peoples of the Atlas").
- S2 ('Abd al-Mu'min turns the sect into an empire): pp. 32–43, as summarised in the partA notes. (Built the mosque): p. 59. (Enlarged it): p. 39.
- S3 (Marinids take Marrakesh in 1269; an Almohad "power" at Tinmallal 1269–75; the "return to the starting-point"): p. 56.
- ll: Tinmel, Morocco (approx.).
- Why: the birthplace of the Almohads, who were the Maghrib's great attempt at unity. The building is from the 12th century, inside the gate's period.

### 4. The Bou Inania madrasa — Plate 4.1 (ch. 4)
- Caption: p. 86. Credit: p. xv (Unesco, Dominique Roger).
- S1 (Marinids take Fez in 1248 and make it their capital): p. 85. (Fez at its height in the mid-14th century): p. 109.
- S2 (madrasa plan): p. 66. (Training officials): pp. 105–6 (partB). (Maliki rite in the madrasas): p. 90.
- S3 (Abu 'Inan's madrasa; the most monumental): p. 109 (Abu 'Inan 1349–58, see Plates 4.1–4.2) and p. 66 ("the most monumental", 1350–7).
- S4 (Ibn Khaldun in Abu 'Inan's service at Fez): p. 114.
- ll: Fez el-Bali (approx.).
- Why: a 14th-century building of the Marinid state, and a link to the Ibn Khaldun portrait. It stands for learning in the Maghrib after the Almohads.

### 5. Niani — Plate 6.7 (ch. 6)
- Caption: p. 137. Credit: p. xv (Filipowiak 1979).
- S1 (Sundiata chose Niani; on the Sankarani; at the edge of the forest): p. 136.
- S2 (al-'Umari on clay houses; ceilings of beams and reeds): pp. 144–5.
- S3 (Guinean-Polish mission since 1968; Arab quarter, royal villa, stone-house foundations, mosque and mihrab): p. 144.
- S4 (ruins 25 km to Sidikila; hamlets of trade clans): p. 145.
- ll: Niani, Guinea (approx.).
- Why: the capital of Mali, shown through archaeology. Archaeology and Arabic writing appear together here.

### 6. The Kamablon of Kangaba — Plate 7.1 (ch. 7)
- Caption: p. 175. Credit: p. xv (J. Bazin).
- S1 (Keyla, Diabate griots, keepers of Keita traditions): p. 127 n. 28; also p. 127.
- S2 (re-roofing every seven years; recital of Sundiata's history and Mali's origin): p. 127 n. 28; p. 146.
- S3 (objects of Sundiata kept there): p. 146.
- S4 (relics in small museums for initiates): p. 133 n. 41. That note is general, about the Mandingo.
- ll: Kangaba, Mali (approx.).
- Why: the one plate in the book that shows oral tradition as a living practice. It pairs with the Sundiata portrait. It is a sacred place: present it with respect.

### 7. A woman's gravestone at Gao — Plate 8.2 (ch. 8)
- Caption: p. 190. The book queries the name "Hawa [?]". The inscription's opening formula is left out rather than quoted. Credit: p. xv (IFAN / Viré 1959).
- S1: p. 190.
- S2 (the Dia Kossoi converts in 1019; the Songhay keep their old religion): p. 188.
- S3 (stelae names differ from the Ta'rikhs; "brought into the region from outside"): p. 188. The book's "they" could mean the names or the stones; the partB reader took it as the stones. Check this.
- S4 (centralised empire, unlike the federations of Ghana and Mali): p. 196; also p. 187.
- ll: Gao-Saney, about 5 km east of Gao (approx.).
- Why: the only plate in the volume that names a woman of the period, and dated evidence of early Islam at Gao. I chose it over Stela 8.1 for that reason.

### 8. Lake Chad in Ibn Said's map — Fig. 10.3 (ch. 10)
- Caption: p. 242. Credit: the caption itself ("carried out by the author of this chapter", i.e. D. Lange). Text figures have no separate credit.
- S1 (a modern reconstruction): p. 242, caption.
- S2 (Ibn Said's information refers to Dunama Dibalami's reign, c. 1210–48): p. 252. (Ibn Fatima stayed in Kanem in his reign): p. 243.
- S3 (fleet from the lakeside arsenal; peoples around the lake unsubjugated): p. 253.
- S4 (Kanem-Bornu's political organisation a model for the Hausa, Kotoko and Bagirmi): p. 248.
- ll: Lake Chad (approx.). The site of Djimi is not given.
- Why: chs 9–11 have no photographic plates. This is the best checkable figure for Kanem, and it pairs with the Dunama Dibbalemi portrait. It is a 20th-century drawing, and the note says so.

### 9. An ivory from the Sierra Leone coast — Plate 12.6 (ch. 12)
- Caption: p. 309. Credit: pp. xv–xvi (both Dapper 1668 and Werner Forman Archive / Fagg 1970 are listed for 12.6–12.8).
- S1 (Bulom boats, fishing, wood sculpture, ivory carving; "see Plate 12.6"): p. 310.
- S2 (Portuguese ship Sierra Leone rice north by the end of the 15th century): p. 310.
- S3 (Gambia 1446): p. 314. (Cape Verde settled 1462; peopled mostly by slaves bought in Senegambia and upper Guinea): p. 319.
- S4 (1582: 13,700 slaves; about 3,000 a year exported in the second half of the 16th century; Spanish America from 1530–40): p. 319.
- Beyond: what "Afro-Portuguese ivories" means (Bassani and Fagg, *Africa and the Renaissance*, 1988).
- ll: the Bulom Shore, Sierra Leone (approx.).
- Why: a coast-and-contact plate, and the start of the Atlantic slave trade told plainly, as the commission asks. I chose 12.6 over the ship ivories 12.7–12.8 because the text links 12.6 to the Bulom, while the book does not say where 12.7–12.8 were carved (such pieces can come from Benin too).

### 10. A terracotta head from Owo — Plate 14.1 (ch. 14)
- Caption: p. 349. Credit: p. xv (*Nigeria, its archaeology and early history*, 1978).
- S1 (Ife's first phase from about the 11th century; naturalistic heads): p. 348.
- S2 (related heads in Yoruba towns; Owo in a 15th-century context): p. 350.
- S3 (Ife influence or a shared religious trait; Ife one centre among several): p. 350.
- S4 ("it is said" that Ewuare conquered Akure and Owo): p. 353.
- ll: Owo, Nigeria.
- Why: the book has no Ife object among its plates, and this is the nearest, in the Ife style. The book's own point (Ife as one centre among several) is a historian's view, and the note says so.

### 11. The walls of Benin — Plate 14.2 (ch. 14)
- Caption: p. 355. Credit: p. xv (Connah 1975).
- S1 (tradition: Ewuare takes the throne by ousting and killing his brother; rebuilds the city, names it Edo; ditch and rampart): p. 352.
- S2 (archaeology confirms the 15th-century wall and palace rebuilding; "see Plate 14.2"): p. 354.
- S3 (town chiefs, palace departments, a large kingdom): pp. 352–3.
- S4 (the author suspects "a conquest of Benin by an alien power"): p. 352.
- ll: Benin City.
- Why: the Ewuare plate. Tradition and archaeology agree here. There is no provenance problem.

### 12. A Benin plaque — Plate 14.3 (ch. 14)
- Caption: p. 356. Credit: p. xv (Forman, Forman and Dark, Hamlyn, 1960).
- S1–S2 (pre-16th-century brass hammered, not cast; lost-wax important only with European brass in the 16th century): p. 354.
- S3 (tradition: the Oba asked the Oni for a sculptor): p. 361.
- S4 (works in the British Museum, Berlin and Brussels; "crimes committed to strip it of its artistic masterpieces", paraphrased): p. 12.
- Beyond: the 1897 British capture of Benin City and the plaques' dispersal; the usual 16th–17th-century dating (Plankensteiner 2007; Hicks 2020). The book gives no date, owner or provenance.
- ll: Benin City.
- Why: the founder decided that Benin works are included with their provenance stated (Gate 2 brief, decision 3). Note that ch. 14's art section (pp. 354–61) reads as an editorial insert and partly contradicts Ryder (partD Gaps). S3 comes from that section.

### 13. The roped pot of Igbo-Ukwu — Plate 14.5 with Fig. 14.3 (ch. 14)
- Caption: p. 359. Credit: p. xv (Shaw 1970).
- S1 (found in 1939, explored in 1959 by Shaw): p. 361.
- S2 (about 800 bronze pieces, unlike those of Ife and Benin): p. 361.
- S3 (radiocarbon: 9th century; two centuries before Ife and Benin; "stateless" Ibo society): p. 362.
- S4 (one date 1445 ± 70; "a conundrum ... still to be solved"): p. 362.
- ll: Igbo-Ukwu, Nigeria.
- Why: it shows a dating debate openly. It was excavated, not looted. Its credit drawing also shows how it was cast. I used the book's spelling "Ibo" in S3.

### 14. A Kisalian flagon — Plate 22.2 (ch. 22)
- Caption: p. 565. Credit: p. xv (de Maret, MRAC).
- S1 (Sanga, the main site for early metalworking; chronology awaits research): pp. 564, 566.
- S2 (cross-shaped copper ingots as money; Lualaba lakes to the middle Zambezi; copper belt, 9th–12th centuries): pp. 566–8.
- S3 (from the 15th century, social differentiation and the growth of chiefdoms): p. 566.
- S4 (Luba founded by Kongolo; "vaguely estimated" before 1500): p. 568.
- ll: as Gate 1's Sanga plate (Lake Kisale area). The book names neither Upemba nor Kisale, so the place label is just "Sanga".
- Why: central Africa, and the one plate that is not a burial (22.3–22.4 show human remains). It is an excavated object (de Maret).

### 15. The Great Enclosure — Plate 21.3 (ch. 21)
- Caption: p. 541 (garbled in the OCR; the full caption is from the list of plates, p. xiii). Credit: p. xv (Garlake 1973).
- S1 ("an essentially African development", paraphrased): p. 532.
- S2 (first valley buildings in the 13th or 14th century; the Great Enclosure built progressively in the following century): p. 540.
- S3 (7.3 m high, 5.5 m thick, 52 m of chevron pattern; "see Plate 21.3"): p. 540.
- S4 (14th-century imports; the coastal trade had reached inland): p. 540.
- ll: Great Zimbabwe.
- Why: the brief names Great Zimbabwe, and it is the volume's cover. I chose the wall over the conical tower (21.5) because the text describes the wall in detail, while it calls the tower's meaning unknown. The partF Gaps flag a dating conflict between pp. 532 and 535; S2 follows p. 540.

### 16. A coral tomb gate at Boina — Plate 24.2 (ch. 24)
- Caption: p. 606. Credit: p. xv (P. Vérin).
- S1 (trading settlements in the north-western bays, Boina among them, part of Swahili seafaring culture): p. 607.
- S2 (rice and soapstone out; Indian pearls, cloth and Chinese ceramics in): p. 607.
- S3 (the Antalaotse, a commercial bourgeoisie in city-states modelled on the East African coast): p. 608 and n. 34.
- S4 (continued despite European competition from the 16th century): p. 607.
- ll: Bay of Boina, north-west Madagascar. The exact site is approximate and must be checked.
- Why: Madagascar, and it links the island to the Swahili coast (the next plate). It is a tomb entrance, not remains. I did not choose Plate 24.1, which is a 19th-century engraving, nor 24.3, a drawing of a reconstruction.

### 17. The Great Mosque of Kilwa — Plate 18.3 (ch. 18)
- Caption: p. 470. Credit: p. xv (Bernheim / Agence Rapho, 1979).
- S1 (northern part of the Great Mosque among the 13th-century buildings; coral blocks in lime mortar): p. 470.
- S2 (14th-century growth; domes and vaults "then only to be found at Kilwa"): p. 470. (Kilwa the main trading centre): p. 463.
- S3 (rebuilt under Sulayman ibn Muhammad al-Malik al-'Adil, 1412–42; "see Plate 18.3"): p. 471.
- S4 (Bantu-speaking base): p. 455. (Against Strandes's view of Persian and Arab builders): pp. 475–6.
- ll: Kilwa Kisiwani.
- Why: named in the brief. The Kilwa film could be linked from this plate (Gate 2 brief). I left out the fort plates 18.4–18.5 because the fort is mainly Portuguese and later (partE, beyond the book).

### 18. St George's, Lalibela — Plate 17.1 (ch. 17)
- Caption: p. 442. Credit: p. xv (Gerster / Agence Rapho, 1979).
- S1 (King Lalibela, c. 1181–c. 1221; "New Jerusalem"; cut off from Alexandria and "the cradle of Christianity"): p. 2.
- S2 (African form of Christianity, original art, characteristic style of churches): p. 2.
- S3 (Zagwe revival in the 12th century): p. 431. (Zagwe to Solomonids in 1270): pp. 423, 430.
- S4: checked. The OCR text of the whole book names Lalibela only on pp. 2 and 442–3 (captions).
- Beyond: Lalibela was a Zagwe king (the book never says so); the rock churches, Roha, UNESCO listing 1978 (UNESCO World Heritage List).
- ll: Lalibela.
- Why: named in the brief, and the most famous monument of Christian Ethiopia. The text says little about it, so the beyond note carries more than usual. A living church.

### 19. Faras behind walls — Plate 16.1 (ch. 16)
- Caption: p. 409. Credit: p. xv (Michałowski 1962).
- S1 (Nubia faded rather than being conquered; Egypt from the north and Arab nomads): p. 398. (Nomads the bigger danger): p. 406.
- S2 (walls and watchtowers, "see Plate 16.1"; landward and southward orientation; raiders from the desert): p. 405.
- S3 (Dongola cathedral becomes a mosque, 29 May 1317): p. 404.
- S4 (a bishop in office at Kasr Ibrim in 1372): p. 408.
- Beyond: Faras flooded by Lake Nasser; paintings moved to Warsaw and Khartoum (National Museum in Warsaw). The book mentions the High Dam campaigns (pp. 398–9), but not the flooding of Faras.
- ll: Faras (as in Gate 1).
- Why: Nubia in this period, and the text points to this very plate. It continues Gate 1's Faras plate (the bishops' portraits) into the age of decline.

### 20. Djawhar al-Lala's mosque, Cairo — Plate 15.3 (ch. 15)
- Caption: p. 386. Credit: p. xvi (Wiet and Hautecoeur 1932; see flag 2).
- S1 (Sunni Islam took its final form; most African Muslims drew their principles from it): p. 371.
- S2 (Abbasid caliph in Cairo from 1262; "particularly among African Muslims", his presence added lustre to the sultan's glory): p. 387.
- S3 (princes of Kanem, Mali and Songhay on their way to the holy places): p. 371. (What Cairo noticed most: a Maliki madrasa at Fustat founded by the ruler of Kanem, and Mansa Musa's gold in 1324): p. 382.
- S4 (African pilgrims especially numerous towards the mid-15th century; their own "pilgrimage amir", paraphrased): p. 393.
- ll: near the Citadel, Cairo (approx.; check the exact site).
- Why: Egypt in the period. The caption ties a Cairo mosque to a man of Ethiopian origin, which links it to plate 18, and the note gathers the African pilgrims who end the walk. I chose it over the tombs of Qaytbay (15.1) and al-Ghuri (15.2) for that reason. The text does not discuss Djawhar or his mosque.

## Plates considered and left out
- Hasan minaret, Rabat (2.3): a third Maghrib plate would have meant dropping a region.
- Bou Inania door panel (4.2): a second Bou Inania view.
- Mali terracottas (6.11–6.16): no find-site or holder is given, and objects of this kind were widely looted (partB). Do not use them without a provenance check.
- Nomoli figures (12.2–12.5): grave goods, and the date of their accession in Paris is unclear.
- Tsoede bronze (14.15): the book gives no date or holder.
- Ethiopian manuscripts (17.5–17.7): sacred books. A possible substitute for plate 18 if the council wants a dated 15th-century object.
- The conical tower (21.5) and the soapstone bird (21.4): the book calls the tower's meaning unknown, and the bird has a removal and repatriation history to check.
- Africans on Indian Ocean boats (26.1): the book itself calls it weak evidence (p. 656). A substitute if a third inter-continental plate is wanted.


## Council fix (PR #18)
- Plate 5: Niani as Sundiata's capital is now attributed to tradition, as followed by the book (pp. 136, 145); the location of the capital at Niani follows Delafosse's reading of al-'Umari and Ibn Battuta (p. 136).
