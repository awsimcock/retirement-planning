# Validation statement

The revised calculator passed **410 calculation checks** on Node 24.24.0. The suite combines published benchmarks, arithmetic checks and regression scenarios. These checks cover specific rules and examples. They do not certify an individual's benefits or predict future investment outcomes.

Run `node tests/validate.mjs` from the repository root with Node 18 or later. No installation is required. The [runner](tests/validate.mjs) executes the engine from [index.html](index.html). The [readable scenarios](tests/validation.feature) describe the expected results.

## Published values reproduced

| Source | Verified results |
| --- | --- |
| [Wisconsin ETF ET-4117, page 9](https://etf.wi.gov/publications/et4117/download?inline=#page=10) | All seven regular payment options for each of the three published member and survivor age pairs, normalized to $1,000 life only. All 21 monthly amounts match within one cent. |
| [ETF ET-4117, page 10](https://etf.wi.gov/publications/et4117/download?inline=#page=11) | All 14 monthly annuity-certain amounts per $1,000 for terms of 24 to 180 months in 12-month increments. At 120 months the table gives $10.55 per $1,000, or $1,055 for $100,000. The old test used $1,060.66 from a different rate convention. |
| [ETF ET-4107](https://etf.wi.gov/publications/et4107/download) | The $2,500 final monthly earnings example gives .952 and $971.64 at age 59. A separate $1,028.74 base at .871 gives $896.03. All 77 general age-reduction chart cells match at the test tolerance of .0011 after rounding to three decimals. The age-55 money purchase example gives $158.82. |
| [SSA maximum-earner examples](https://www.ssa.gov/oact/cola/examplemax.html) | For each of 2025, 2026 and 2027 at ages 62, 65, 66, 67 and 70, both average indexed monthly earnings and initial monthly benefits match to the dollar. These are 30 comparisons across 15 cases. |
| [SSA wage index](https://www.ssa.gov/OACT/cola/AWI.html), [bend points](https://www.ssa.gov/oact/cola/bendpoints.html) and [2027 fact sheet](https://www.ssa.gov/cola/factsheets/2027.html) | Selected wage indexes for 2015 and 2020–25, both retirement bend points for 2025–27, 2026–27 taxable ceilings and earnings per credit, and the December 2026 COLA. The 2027 wage ceiling is also derived independently from the index. |
| [SSA period life table](https://www.ssa.gov/oact/STATS/table4c6.html) | Male and female life expectancies at 55, 65, 75 and 85 agree within 0.05 years. This checks the survival inputs, not an insurer's pricing. |
| [IRS Publication 590-B, Table III](https://www.irs.gov/publications/p590b), [2026 limits](https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500) and [2027 limits](https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500) | Nine selected Uniform Lifetime divisors at ages 72 through 105, the $3,773.58 calculation at 73, and contribution limits at representative ages including the 60–63 catch-up and return to ordinary catch-up at 64. |

**Separate table comparison.** During review, all 997 stored factors checked against [ETF ET-4107, pages 12–16 and 19](https://etf.wi.gov/publications/et4107/download#page=13) matched exactly. These comprised 924 joint-and-survivor entries, 42 guaranteed-payment entries and 31 money purchase entries. This one-time comparison is separate from the 410 calculation checks. The ongoing tests check selected values, all four joint tables' ordering and conversion examples. They do not download or recompare the full publication.

### ETF monthly comparison

The values below are dollars per $1,000 of formula life-only income. Each column gives the member age followed by the named survivor age.

| Option | 57 / 53 | 60 / 59 | 65 / 65 |
| --- | ---: | ---: | ---: |
| Life only | 1,000 | 1,000 | 1,000 |
| 60 guaranteed | 998 | 997 | 996 |
| 180 guaranteed | 982 | 975 | 968 |
| Joint 75% | 916 | 920 | 934 |
| Joint 100% | 892 | 896 | 914 |
| Reduced 25% | 930 | 941 | 969 |
| Joint 100% plus 180 guaranteed | 891 | 895 | 911 |

## Rule-based checks using synthetic households

These expected outcomes apply agency rules to invented inputs. The agencies did not issue estimates for these households.

- **WRS calculation and timing.** Checked the general cap, protective multiplier and reduction, minimum ages, 53/54 conversion caps, the July 2011 vesting cutoff, private employment, partial years, zero months, deferred interest, and an option where formula overtakes money purchase. See [ETF's fact sheet](https://etf.wi.gov/publications/et8901/download), [vesting rules](https://etf.wi.gov/retirement/wrs-retirement-benefit/how-wrs-retirement-benefit-works) and [returning to work](https://etf.wi.gov/retirement/living-retirement/returning-work).
- **WRS payments.** Checked both death orders, ordinary five-year increases, the separate 180-guaranteed joint option, the first-death reduction, partial and expired guarantees, current and future Core floors, and treatment of additional contributions. Checked the minimum and amounts on either side of the upper threshold with the calculator's 2026 thresholds and [ETF's 2027 thresholds](https://etf.wi.gov/retirement/applying-retirement/annuity-payment-options). Checked prompts and single deposits for [death before retirement](https://etf.wi.gov/publications/et6101/direct). The net quote is supplied by the user.
- **Social Security.** Checked retirement and survivor full retirement ages, early and delayed factors, the whole-month rule, 36/39/40 credits, qualification after filing, an uninsured spouse, yearly earnings recomputation, no future earnings after death, a shorter survivor record, and the order of age reduction and the survivor limit. See [SSA credits](https://www.ssa.gov/benefits/retirement/planner/credits.html), [credit assignment](https://secure.ssa.gov/POMS.NSF/LNX/0300301230), [working while receiving benefits](https://www.ssa.gov/benefits/retirement/planner/whileworking.html), [age reductions](https://www.ssa.gov/benefits/retirement/planner/agereduction.html), [survivor reductions](https://secure.ssa.gov/poms.nsf/lnx/0300615301) and [the retirement benefit limitation](https://secure.ssa.gov/apps10/poms.nsf/links/0300615320).
- **Cash flow.** Checked the $5,800 take-home difference on $100,000 of 2027 covered pay at 20% income tax, start ages under the modeled RMD rules, two consecutive distributions, after-tax reinvestment and survivor transfer. See [ETF contribution rates](https://etf.wi.gov/benefits/wrs-contribution-rates) and [IRS RMD guidance](https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-required-minimum-distributions-rmds).

## Internal and integration checks

- With $70,000 pre-tax split 80/20, the older owner's $56,000 generated a $2,113.21 distribution. The younger owner owed zero. Checked tax, reinvestment, closing balances and survivor transfer. In separate in-memory runs, forcing the split to 50/50 or 0/100 caused six checks to fail in each case.
- A $42,000 ETF quote for 2027 was excluded from trials changing covered work. Checked salary and stop-year changes, changed employment status before death, unaffected quotes and a trial becoming eligible for monthly payments.
- Reconciled annual cash flow and the three closing account balances within a cent in the mixed-account scenario. Checked proportional withdrawal taxes, personal and employer savings, two-plan limits, working-spouse pay, retirement timing, later spending cuts, death of the sole earner and a non-working spouse.
- Checked annuity value ordering, price sensitivity to adjustments, the guarantee minimum and an actuarial identity. In the 65/65 example with plan-to ages 80/81, reduced 25% wins the projected household total at 2.4% inflation and 1.6% adjustments.
- A $10 million after-tax balance over 20 years at zero growth and inflation supports $500,000 annually independently of the initial spending input. Tested one dollar either side, no retirement years, zero spending exposure and incomplete benefits.
- In isolated headless Chromium, exercised the fresh sample, JSON imports, local reloads, disclosure visibility, summaries, charts, comparison tables, the maximum-spending button, 2011 vesting, mandatory deposits and pre-retirement death. Exported and rendered four PDFs covering a couple, a single worker, an existing retiree and a June retirement. Checked extracted text and selected values, and visually inspected the couple's summary and option table.
- A local Node benchmark compared the corrected engine recomputing benefits on each trial with schedule reuse. Across three synthetic plans the annual rows, maxima, depletion years and generated comparison tables agreed. For the sample couple, schedule builds fell from 1,097 to 77 and median time fell from about 159 ms to 13 ms over seven timed runs after three warmups. A follow-up run before and after removing 77 unused COLA tables measured 13.4 ms and 10.1 ms respectively with the same procedure. All three plans retained identical projections and comparison tables. Timings vary by machine and exclude browser layout and PDF generation.

## Limits

Two-person plans assume the Social Security relationship requirements are met. Joint WRS options assume the other person is the named survivor. Only the supported categories and regular options are modeled. Missing account-specific lump sums or death payments require user input. Money purchase comparison requires an opening balance. Future thresholds, payroll rates, annual timing, interpolation, taxes and deterministic returns are modeling assumptions. The calculation omits the SSA earnings test, alternative widow indexing, detailed tax rules, accelerated WRS benefits and the Variable Fund. No live member accounts, agency adjudications, cross-browser certification or insurance quotes were used.
