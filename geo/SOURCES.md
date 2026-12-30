# Geography data sources

| File | Source | License |
|---|---|---|
| geo/maps.js (US) | US Census Bureau cartographic boundaries 2017, via us-atlas 3.0.1 | Public domain (packaging ISC) |
| geo/maps.js, geo/today.json (world) | Natural Earth 1:50m, via world-atlas 2.0.2 | Public domain (packaging ISC) |
| tools/geo-countries.js | Countries, continents, capitals and notes written for HW-quest | GPL-3.0 (this repo) |
| geo/flags.js | flag-icons 7.9.0 (Panayiotis Lipiridis) | MIT |
| geo/hist/*.json | historical-basemaps by André Ourednik, commit 2bc211e, simplified | GPL-3.0 |
| geo/earth-4096.jpg, geo/earth-2048.jpg | NASA Blue Marble (Visible Earth), taken from the copy in the three-globe 2.45.7 npm package (example/img/earth-blue-marble.jpg) because eoimages.gsfc.nasa.gov couldn't be reached from the build machine | Public domain (NASA) |
| geo/lib/d3-array.min.js, d3-geo.min.js | d3 (Mike Bostock) 3.2.5 / 3.1.2 | ISC |
| geo/lib/topojson-client.min.js | topojson-client 3.1.0 | ISC |
| geo/cards.js | Place cards and geography words written for HW-quest by Claude from the reference works listed on each card (built by tools/build-cards.js from tools/cards/) | GPL-3.0 (this repo) |
| geo/more.js | Longer card stories written for HW-quest by Claude; every part lists its own sources in the app (built by tools/build-cards.js from tools/cards-more/) | GPL-3.0 (this repo) |

## How the place cards are written

- Each bullet has two reading levels: grades 3–5 and grades 6–12. K–2 gets the 3–5 wording with read-aloud.
- Each card lists its sources. They are standard references (Britannica, UNESCO, the Smithsonian, major museums and university teaching sites, and a few well-known books). Batch 1 was written from those references as general knowledge; it has not yet had a separate line-by-line check of every fact against two sources. The dispute cards were checked against current news and UN records in December 2026. In batch 2 the key numbers on the hard-history cards (Trail of Tears, Wounded Knee, the Armenian genocide, Roman slavery) were checked against a second source (National Park Service, Smithsonian, US Holocaust Memorial Museum, Scheidel's research on Roman slavery); the Roman slavery figure was corrected.
- December 18, 2026 review of all 189 cards: every date, number and claim at both reading levels was read line by line against standard references. 22 items were corrected or reworded. Web-checked this round: the 1816 bombardment of Algiers (1,083 freed under the treaty, over 3,000 by some counts), the 1544 Bay of Naples raid (about 7,000 taken, not 4,000), enslaved Africans brought to Spanish America (more than 2 million, per Borucki, Eltis and Wheat; the card had said hundreds of thousands), and Afonso I of Kongo's reign (sources differ, so "about"). Other fixes: Hittite iron (the "only they knew" idea is doubted), Piye's conquest of Egypt (about 728 BC), when Meroë became the royal center (debated), the 1912 Republic of China and Puyi dates, zero (Brahmagupta 628, after the Gupta era), the Armenian genocide range (600,000 to 1.5 million), "first global trade network" marked as historians' framing, London removed from Celtic names (its origin is uncertain), Niani's location (debated), Songtsen Gampo in 641, Venice "helped develop" banking, Swahili speakers, the 1967 Australian referendum, Toussaint Louverture's role, Thonburi before Bangkok, Tangut decipherment, the Khazar capital in the 960s, and the date of Alexandria. Items not web-checked one by one were checked against the reviewer's knowledge of the listed references, not against two live sources each.
- Dates long ago are estimates. Cards say "about" before 500 BC and where historians disagree.
- Hard-history cards (field `hh`) use plain, accurate words and no violent pictures.
- Dispute cards report each side's claims and the facts behind them, and do not take a side.

## History lessons (history/lessons.js)

Batch 2 (malil, ottomanl, abbasidl, silkroadl, mughall): sources listed in each lesson's src line (UNESCO, Metropolitan Museum of Art essays, EBSCO Research Starters, USHMM, British Library, Library of Congress). Contested points are written as debates in the viewpoints (Abu Bakr II voyage, Ottoman decline, naming 1915, the "golden age" label, Marco Polo, Aurangzeb, British drain).
- Written for kids by Claude at two reading levels from the sources listed on each lesson (SlaveVoyages database, Royal Museums Greenwich, NPS, the State Department Office of the Historian, UNESCO, major museums and standard histories). Key numbers were checked against those references; December 18, 2026 web checks: Iceland 1627 (about 400 captured per most accounts, nearly 500 in some) and US tribute to Algiers (about a fifth of the federal budget in some years, kept as "by one estimate"). Lessons join the hourly card-verification rounds for a full two-source check.

## Barbary and slavery recheck (Dec 18, at Dave's request)
- Europeans enslaved in Barbary: Robert Davis, Christian Slaves, Muslim Masters (2003), 1–1.25 million 1530–1780 (Ohio State summary, 2004: back-calculated from ~35,000 held, ~25% yearly replacement); Peter Earle (raids peaked 1580–1680, Davis likely high); Ehud Toledano, J. African History 2006 (no Ottoman sources). Wikipedia: Barbary slave trade (overview).
- Americans: Digital History (University of Houston), US State Dept Office of the Historian: a few hundred, incl. 307 crew of USS Philadelphia (1803).
- Black Africans to North Africa: Raëd Bader estimates via Wikipedia: Trans-Saharan slave trade (Libya ~400,000, Morocco ~515,000, Tunisia ~100,000, Algeria ~65,000, 1700–1880); single estimate, labeled "by one estimate". Moulay Ismail's army: Chouki El Hamel, Black Morocco (2013); Wikipedia: Black Guard (~150,000 at peak).
- Scale: SlaveVoyages 12.5M Atlantic 1501–1875; Lovejoy 7.42M trans-Saharan 650–1900; 3.3–4.0M Red Sea/East Africa 800–1896 (Boston University African Studies Center tables).
- Slavery today: ILO/Walk Free/IOM 2022 report (50M in 2021); CFR 2016 and Global Slavery Index 2018 on Mauritania; UN Commission of Inquiry 2016 on Yazidis; IOM and UN statements on Libya (Nov 2017).
- Not supported: calling the Barbary trade one of the very largest. By the estimates above it was smaller than the Atlantic, trans-Saharan and Red Sea/Indian Ocean trades, and of a similar order to the Black Sea trade into the Ottoman Empire (~2.5M, 1450–1700).
- Kafala: Council on Foreign Relations, What Is the Kafala System? (updated 2022); Walk Free, Life under the kafala system; Amnesty International, Lebanon (2019): about 250,000 migrant domestic workers, "You have to work for the US$3,000 we paid." Editorial choice (Dave, Dec 18): the lesson's own plain test of slavery is used, not the ILO/UN definitions.
- Kafala prevalence (Dec 18): Qatar University SESRI survey via The Peninsula (Jan 2013): 86% of 721 workers' passports held by employers (91% in 2011); HRW 2020: 59 of 93 workers unpaid or delayed. 'Not every sponsored worker' hedge removed at Dave's direction.

## History lessons batch 3 (Dec 18)
- haitil: Dubois, Avengers of the New World; C. L. R. James, The Black Jacobins; NYT "The Ransom" (2022) for the 1825 indemnity; population figures for 1789 (about 465,000 enslaved) follow Dubois.
- scramblel: Pakenham, The Scramble for Africa; Hochschild, King Leopold's Ghost (Congo estimate shown as a debated range); German–Namibian joint declaration (2021) for the genocide recognition.
- opiuml: Lovell, The Opium War; Spence, The Search for Modern China; Platt on the Taiping death toll (20–30 million estimate).
- partitionl: Yasmin Khan, The Great Partition; Talbot and Singh; death toll shown as the usual 200,000–2 million range.
