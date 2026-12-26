Germany made 2.5 million tonnes of cows' milk cheese in 2025, two-fifths more than France. France had led every year from 1968 to 1995. These are the amounts made by dairies in 37 European countries, year by year, as reported to Eurostat, the EU's statistics office. Cheese from sheep, goat, buffalo or mixed milk is not counted, which matters most for Greece, Cyprus and Spain.

## What stands out

- **Germany passed France in 1996 and has stayed ahead.** It made 438,000 tonnes in 1968 (West Germany then) and 2.5 million in 2025. France made 650,000 and 1.8 million.
- **France is still below its peak.** It reached 1.83 million tonnes in 2013, fell to 1.67 million in 2020 and was back to 1.79 million in 2025.
- **Poland has doubled in 20 years.** It made 528,000 tonnes in 2005 and 1.09 million in 2025, and has made more than the Netherlands every year since 2022.
- **Ireland and Belgium have grown even faster.** From 2005 to 2025 Ireland went from 119,000 tonnes to 286,000 (an estimate) and Belgium from 60,000 to 144,000.
- **Five countries make two-thirds of it.** Germany, France, Italy, Poland and the Netherlands made 67% of the 11.3 million tonnes reported by 33 countries in 2025. The United Kingdom, Luxembourg, Malta and Bosnia and Herzegovina have no figure for that year.

## Data

**`data/top-ten.csv`**: the ten biggest makers in the latest year, among countries that reported.

| Column | Meaning |
|---|---|
| `country` | country name |
| `year` | the latest year |
| `cheese_thousand_tonnes` | cows' milk cheese made that year, in thousand tonnes, rounded |
| `cheese_thousand_tonnes_20_years_earlier` | the same 20 years before; empty if not reported |

**`data/cheese-by-country.csv`**: one row for each country and year.

| Column | Meaning |
|---|---|
| `country_code` | two-letter ISO code (Greece is `GR` and the United Kingdom `GB`; Eurostat writes `EL` and `UK`) |
| `country` | country name |
| `year` | calendar year |
| `cheese_thousand_tonnes` | cows' milk cheese made by dairies, in thousand tonnes |
| `status` | Eurostat's note on the figure in words, such as "provisional", "estimated" or "confidential"; empty if there is none |

Years in which a country reported nothing have no row. A confidential figure has a row with an empty amount. These figures come from Eurostat's table `apro_mk_cola`, product D7121, "Cheese from cows' milk (pure)".

## Caveats

- **Only cheese from pure cows' milk counts.** Greece shows 34,000 tonnes in 2025, but Eurostat's [table for all kinds of milk](https://ec.europa.eu/eurostat/databrowser/view/apro_mk_pobta/default/table) gives it 262,000 tonnes of cheese in all. In the same table Spain has 537,000 tonnes in all and Cyprus 44,000, against 201,000 and 250 here.
- **It is a tonnage of all sorts together,** so a tonne of fresh cheese counts the same as a tonne of hard cheese. In the all-milk table, fresh cheese is more than half of Germany's total. Processed cheese is a separate product there and is not in these figures.
- **Eurostat's two tables do not quite agree.** This one is built from dairies' monthly reports, the all-milk table from yearly ones, and either can be the higher. The all-milk table gives Germany 2.46 million tonnes of cows' milk cheese in 2025 and has it passing France in 1997, not 1996. For cheese from all milks, it has Germany passing France only in 2003, and 26% ahead in 2025. It also has Poland's cows' milk cheese passing the Netherlands' in 2024, not 2022.
- **Countries start in different years.** Belgium, Denmark, France, Germany, Luxembourg, the Netherlands and the United Kingdom go back to 1968, Ireland to 1969 and Italy to 1973; the rest start between 1981 and 2019. Albania, Bosnia and Herzegovina, Iceland, Ireland, North Macedonia, Norway, Serbia, Switzerland and Turkey have gaps.
- **Some countries drop out.** The United Kingdom ends in 2019. Luxembourg's figures end in 1998 and are confidential from 2006; Malta's end in 2006 and are confidential after that.
- **Breaks and jumps.** Eurostat marks a break for Germany in 1991, just after reunification. It marks France's 2016 figure "definition differs", without saying how in the table. Other jumps have no note, among them Italy in 1990, Greece in 2003 and 2017, and Spain from 1997 to 1999 and in 2015.
- **Two zeros are left empty.** Eurostat shows 0, marked "not significant", for Italy in 1972 and Luxembourg in 1996, but the years around them show ordinary production.
- **Recent figures change.** Many are marked provisional or estimated, among them France, Italy, Spain, Ireland and Romania in 2025.
- **There is no EU total.** For today's 27 members Eurostat's table withholds the total or leaves it blank in every year. Adding up the countries here gives a minimum, not the full amount.

## Source and licence

Source: Eurostat, [Production of main cows' milk products, annual data](https://ec.europa.eu/eurostat/databrowser/view/apro_mk_cola/default/table) (`apro_mk_cola`, [doi.org/10.2908/APRO_MK_COLA](https://doi.org/10.2908/APRO_MK_COLA)), first accessed on 26 December 2026. [How Eurostat collects the figures](https://ec.europa.eu/eurostat/cache/metadata/en/apro_anip_esms.htm).

[Eurostat's reuse notice](https://ec.europa.eu/eurostat/help/copyright-notice) says: "Reuse of statistical data, metadata, publications, and other dissemination tools published on this website for commercial or non-commercial purposes is authorised provided the source is acknowledged." Data for countries outside the EU, EFTA and the official candidates may not be reused commercially. On that wording, leave out the United Kingdom's rows before any commercial use.

We changed the data: we picked out cheese, put it in one row per country and year, dropped the totals for groups of countries, put Eurostat's notes into words and left two zeros empty. Eurostat is not responsible for these changes.

## Upkeep

Updated monthly by a scheduled job, which picks up new years and corrections when Eurostat publishes them. Eurostat puts out a year's totals together with its December figures, which countries owe within 45 days, so from about mid-February. We add the year once all of the previous year's ten biggest makers have reported.
