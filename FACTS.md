# Checks

**26 December 2026, independent check by a fresh agent that did not build the dataset.** All 1,141 rows of `cheese-by-country.csv` and all 10 of `top-ten.csv` compared with the source; about 50 numbers in the text recomputed; terms and every link opened; the next refresh rehearsed on a copy (a made-up 2026 passed; a cut file, renamed columns and values divided by 100 were stopped).

First result FAIL, on three sentences:

- the opening said leaving out other milks "matters most for Greece"; Cyprus and Spain are affected as much. Now names all three;
- "French output has stopped growing" ignored the recovery since 2020. Reworded, with the 2020 low;
- "most others start when they joined the EU or later" was false. Now gives the range of start years.

Also added: Germany passes France only in 2003 when all milks are counted; processed cheese is not included; Belgium's growth; more of the unexplained jumps; dots in the second chart are grey, so they show on and off the bars.

Second result PASS, on the changed parts.

`node scripts/facts.mjs` recomputes the numbers quoted on the page, except those from Eurostat's all-milk table (`apro_mk_pobta`), which were read from its API on 26 December 2026.
