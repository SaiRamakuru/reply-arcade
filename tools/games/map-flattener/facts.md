# Facts

Checked Dec 24, 2026 by opening each page.

- Africa is about 14 times as big as Greenland (30.4 and 2.2 million square km). Source: Scientific American, https://www.scientificamerican.com/article/africa-is-way-bigger-than-you-think/
- On a Mercator map Greenland looks about as big as Africa, and an equal area map shows sizes fairly. Source: Scholastic Upfront, https://upfront.scholastic.com/issues/2025-26/051126/rethinking-the-world-map.html
- A straight line on a Mercator map keeps a true compass direction, and sizes near the poles are badly stretched. Source: USGS, https://www.usgs.gov/index.php/faqs/how-are-different-map-projections-used
- Worked out from the outlines in app/worldmap.js: Greenland as drawn on Mercator / Africa as drawn 1.06.
- Round 3 pairs (Greenland in Africa 14, South America 8, Brazil 4; Madagascar in Algeria 4, Australia 13; France in Argentina 5, Kazakhstan 5, Australia 14, and so on). Each whole number was worked out twice, from the outlines and from World Bank surface areas for 2023 (indicator AG.SRF.TOTL.K2, last updated December 16, 2026, https://api.worldbank.org/v2/country/all/indicator/AG.SRF.TOTL.K2 ; Greenland, Africa and South America from the source above and the outlines), and only pairs where both land within about a third of the same number are used. India and China are left out here because their outlines differ from map to map.
- Round 2, "about 3 times its true size": the outline's area as drawn at home over its area as drawn at the Equator, rounded.
- Round 4 compares areas from the same outlines. The true biggest is always at least 1.35 times the next, 1.2 on the third trip.
- Rounds 1 and 5 use only the rule above: shapes stretch toward the poles, compass lines stay straight.
