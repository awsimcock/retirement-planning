# WRS Retirement Calculator

A free, browser-only retirement planning calculator. It brings a Wisconsin Retirement System (WRS) pension, Social Security and personal retirement savings together in one plan and projects them year by year, in today's dollars, for one person or a couple. Use it to test when to stop working, when to start each benefit, which WRS payment option fits, and how much you can spend each year without running out.

It's an independent personal project, not an official tool of ETF, SSA or any employer.

**Use it:** https://awsimcock.github.io/retirement-planning/ · **What's new:** [changelog](changelog.html)

The calculator processes your inputs in your browser. It has no account system, analytics or server that receives your plan. **Save a scenario file before leaving or reloading.** Browser saving is optional and unencrypted. See **Saving and sharing** below for password protection and network requests.

> **Not in WRS?** Untick "Earns a WRS pension" for each person and the calculator works as a plain Social Security and retirement savings planner. The WRS inputs and results drop out, and everything else works the same.

**Two-person plans** assume you meet Social Security's relationship requirements for spousal and survivor benefits. If you don't, the plan may overstate your income. Age, filing and work-record requirements still apply. A joint WRS option assumes the other person is your named survivor. Confirm the designation, consent and [non-spouse age restrictions](https://etf.wi.gov/retirement/applying-retirement/annuity-payment-options/who-can-be-named-survivor) with ETF.

## What it does

- Keeps three dates separate for each person: the last year you work, the month your WRS pension starts, and the month you claim Social Security.
- Takes salary year by year, with projected raises you can override for any year, and tick boxes for whether each year was WRS- or Social Security-covered.
- Imports your earnings record from the Social Security XML file you download at ssa.gov.
- Calculates the WRS formula benefit with ETF's age-reduction rules and payment-option factors, plus the money purchase check.
- Calculates Social Security from your wage-indexed earnings, including spousal and survivor benefits.
- Shows sustainable spending, a "who stops when" grid, salary impacts, WRS option and claim-age comparisons, and a year-by-year table.

## What you need

| What | Where to get it | Used for |
| --- | --- | --- |
| Social Security earnings record (XML) | [my Social Security](https://www.ssa.gov/myaccount/) → Statement → "Download Statement data as an XML file" | Social Security benefit, credits, spousal and survivor amounts |
| WRS annual statement | ETF member portal or the yearly mailed statement | Service years, best past earnings years, account balance |
| Salary plan | Your pay and expected raises | WRS pension, Social Security and savings |
| Savings balance | 457, 403(b), IRA and taxable account statements | Starting savings |

## How to use it

The calculator has two tabs: **1 · Enter your information** (where it opens) and **2 · See your results**. A strip at the top of the information tab shows sustainable spending as you type, and "See your results →" at the bottom switches tabs. A link ending in `#results` opens straight to the results.

1. **Clear the sample numbers.** "Save, load and share" is the first box. If you see an earlier saved plan, choose "Open saved plan" to review it. Press "Clear sample data" to start with blank amounts, "Reset to sample" to bring the examples back, or "Open scenario file" to load one you saved. Once you've entered your own numbers, both clear and reset ask for a second click so you don't lose them by accident.
1. **Choose one or two people.** Tick "Include a spouse or partner" to plan as a couple.
2. **Enter the dates for each person.** Add the birth date and plan-to age, then the last year working (this year or later; if you've already retired, use this year and set its months worked to 0) and the Social Security claim age. The WRS pension starts after the last paid month marked WRS-covered unless you untick that and choose a later age.
3. **Fill in the salary table.** Grey numbers are projections; type over any year. Set the months worked in the final year. Choose how each person saves: a **percent of pay**, a **set amount per year** (in today's dollars, rising with inflation), or the **IRS maximum each year**. The IRS maximum uses the 2026 and 2027 published limits for 401(k), 403(b) and governmental 457 plans, including age-50 and age 60–63 catch-ups, and rises with inflation after that. You can tick "Max two plans" for a 457 plus a 403(b) or 401(k). Employer match is a separate input, and the table's Saved column shows each year's total.
4. **Set up WRS.** Enter the category, first WRS year, service before 2000 and since, best past earnings years and payment option.
5. **Import Social Security earnings.** Drop in the XML file, or paste "year, amount" lines.
6. **Set household retirement savings and spending.** Enter returns, after-tax spending, the share of spending kept after the first death, tax rates and any other income.
7. **Check the economic assumptions.** These are inflation, wage growth and the WRS annual adjustment. You can also model a Social Security trust fund shortfall.

Under the summary strip, a **checklist** shows what's entered and what's still missing for each person (dates, salary, WRS service, Social Security earnings, spending). Tap an item to jump to that section. The results tab opens with a **plain-language summary**: how much you can spend, the years that draw hardest on retirement savings and why, and how much of your spending pensions and Social Security cover once they've all started. The summary also appears on the first page of the PDF report.

At the top of the results tab, **"Try a different spending level"** lets you type an amount or drag a slider (after tax, in today's dollars) and watch everything update. "Use the most that lasts" jumps to the highest spending that lasts through the last plan-to age. It changes the same spending value as the household section on the information tab.

Below it, **"Spend less later"** lets you plan to spend less as you get older and travel less. Tick a step, pick the year it starts (each person's age that year is shown next to it), and set the share of your starting spending to keep, for example 80% from age 75 and 65% from age 85. When you tick a step with no year, it fills in 10 or 20 years after the first person stops working. The latest step that has started applies, and it combines with the "after one of you dies" share. "Use the most that lasts" then finds the highest *starting* spending that still lasts with those cuts, so planning to slow down later lets you spend more in the early years. The steps show in the summary and the PDF report.

Each person's tile shows their pension and Social Security per month **before tax**, with an after-tax amount underneath at your retirement tax rate. Every label says whether an amount is before or after tax: the income chart, spending and "most that lasts" are after tax, while the tiles, the salary impacts table and the year-by-year table (except take-home pay and net lump sums) are before tax.

**Today's dollars vs. ETF's numbers.** ETF's benefit estimates and calculators show *nominal* dollars, the actual amount on the check in the year it starts. This calculator divides every future amount by inflation to show it in today's buying power, so the same pension looks smaller here. The note under the tiles lists each person's nominal starting WRS and Social Security amounts so you can compare them with an ETF estimate, and the WRS formula and Social Security tables show both. SSA's own statement estimates are already roughly in today's dollars.

Start with the "Your spending" tile: **Lasts ✓** means your entered spending holds up through the last plan-to age, and it shows how much retirement savings would be left. The summary also gives the most you could spend while still lasting under your assumptions. An earlier shortfall can limit spending even if later income rebuilds savings. This estimate does not give a probability of success. The savings tile shows the balance at the end of the first retirement year.

## WRS payout options and additional contributions

### How the pension can be paid

At retirement you choose one payment option for your WRS annuity. The calculator converts formula and money purchase amounts separately for each option and uses the larger payment. For formula conversion the member age is capped at 62 for general and teacher plans or at 53 or 54 for protective plans. Money purchase and additional life payments use actual age. Joint factors also use the named survivor's age. Enter a positive money purchase balance to enable that comparison.

Full years earn the selected interest rate on the opening balance, including years after covered work. The commencement year uses 5% prorated through the preceding month. A 2011 hire with fewer than five years of service needs the first employment month to resolve the July 1 cutoff. Clear WRS coverage on private employment rows so later private work does not defer the pension.

| Option | What you get | What a surviving spouse gets |
| --- | --- | --- |
| Life only | The full amount, for your life | Nothing |
| Life, 60 or 180 payments guaranteed | Slightly less | The rest of the 60 or 180 payments, if you die first |
| Joint and survivor 75% | Less | 75% for their life |
| Joint and survivor 100% | Less again | 100% for their life |
| J&S 100% with 180 guaranteed | About the same as 100% | 100% for their life; payments continue to a beneficiary until 180 have been made |
| J&S reduced 25% | More than the 100% option | Payment drops by a quarter at the first death, whoever dies first |

If your named survivor dies within five years, the plain 75% and 100% options return to the life-only amount. The 100% option with 180 guaranteed remains at the elected amount. Existing annuities use January of the entered start year to estimate remaining guarantees.

**Small pensions.** The nominal life-only [ETF thresholds](https://etf.wi.gov/retirement/applying-retirement/annuity-payment-options) are $278 and $577 for 2026 and $289 and $601 for 2027. Later years use an inflation estimate. The calculator uses monthly payments when optional. Below the minimum, enter the required net lump sum for the start year in **One-time ETF payments**.

**Death before the pension starts.** A future annuity election does not apply. For a surviving household member, enter the net payment expected the following year, including any unpaid additional contributions. Enter zero only if the household receives nothing. [ETF’s death benefit guide](https://etf.wi.gov/publications/et6101/direct) distinguishes active and inactive accounts. Active accounts include employer contributions and may qualify for a larger special benefit after minimum retirement age. Inactive accounts exclude employer contributions.

The calculator cannot derive these net payments from a combined balance. It withholds results until needed inputs are provided. Enter nominal after-tax deposits and avoid duplicating any separate additional-contribution lump sum. Recheck quotes after changing salary, stop dates or longevity. When a stop-year or salary comparison changes the member’s WRS-covered work, the calculator cannot reuse a one-time quote. If the comparison still needs a quote, the grid shows a dash and the salary table shows “Unavailable.” Other household members’ quotes are unaffected.

### Additional contributions

Additional contributions are optional after-tax money you add to your own WRS account while you're working. They're a simple way to buy more guaranteed lifetime income.

- **Who can contribute:** [you must be an active WRS employee](https://etf.wi.gov/retirement/saving-retirement/increase-your-retirement-benefit/additional-contributions). You pay by payroll deduction (if your employer offers it), online or by check, up to IRS Section 415(c) limits.
- **What they earn:** the same effective rate as your required contributions. Enter your own assumption; the default is 5%.
- **How they're paid:** at retirement they can be paid as a lump sum, as a life annuity, or as an [annuity certain for 24 to 180 months](https://etf.wi.gov/publications/et4319pdf). A lump sum can be rolled over. They can also stay on deposit until required minimum distribution age.

**In the calculator** (WRS section → "Additional contributions"), enter your current balance, how much you'll add each year while working, the interest rate, and how you want it paid:

- **Monthly for life:** converted with ETF's money purchase age factor, paid in the same option as your pension (so a 100% joint and survivor option covers it too), and adjusted each year like the pension.
- **Monthly for a set number of months (24–180):** a fixed payment using 5% effective annual interest, rounded to cents per $1,000. If you die first, it continues to your spouse until the months run out.
- **Lump sum:** added to after-tax savings after the flat tax at the age you choose, no earlier than leaving WRS work.

Additional contributions are counted on top of your other retirement savings. If you'd move money from your 457 or IRA instead, lower your saved % or extra savings to match. Payouts are taxed at your flat rate, which overstates tax a little, since the after-tax money you put in comes back tax-free.


### Which payment option pays the most

The **WRS payment options** panel compares every option for each person in two ways and stars the highest in each column:

- **Paid through plan-to ages:** total WRS paid to the household, in today's dollars, if each of you lives exactly to your plan-to age. This depends heavily on who dies first. The winner depends on both lifetimes and the option factors.
- **Life-table value:** the cost of buying the same payments at the annuity pricing rate, averaged over how long people your ages actually live (SSA 2023 life table). This counts the chance that either of you dies early or lives long.

The savings-at-end column still shows how each option plays out in the full plan. A star is not a recommendation: health, other income (such as the survivor's Social Security) and how much the survivor would need all matter. Try a shorter plan-to age for either person to see how the ranking shifts.

### What the WRS pension is worth

The results tab has a **What the WRS pension is worth** panel. For each person it estimates what an insurer would charge, on the day the pension starts, for an annuity that pays the same: the same monthly amount, the same yearly increase (the WRS annual adjustment under Economic assumptions) and the same survivor option, including guarantee periods. It shows the cost at the start date, the same amount in today's dollars, a range for pricing rates one point either side, and the household total next to your retirement savings.

- **Survival** comes from SSA's 2023 period life table (2026 Trustees Report). Set each person's sex under Dates for a sharper estimate; otherwise male and female rates are averaged.
- **Pricing rate** is set under Economic assumptions (suggested 5%, near the corporate bond rates insurers priced with in 2026). A lower rate means a higher cost.
- **Treat it as a floor.** Insurers usually charge more, because people who buy annuities live longer than average and prices include the insurer's costs. It also leaves out the pop-up when a spouse dies first, the floor that protects WRS payments, and taxes.

For someone already retired, the pension is valued as of now, at their current age and payment.

### Already retired

If someone is already receiving a WRS pension, tick **"Already retired and receiving it"** under Wisconsin Retirement System. Instead of the formula inputs, enter:

- **Current monthly payment** before tax, the gross amount on this year's payment.
- **Floor**, from ETF's annual adjustment letter. Core annuity adjustments can be negative, but a payment can't drop below its floor.
- **Year payments started**, used for guaranteed-payment periods and the pop-up rule.
- **Payment option chosen**, so the survivor share (75%, 100%, a guarantee period or nothing) continues correctly after a death.

The payment then rises each year by the annual pension increase under Economic assumptions. If you test a negative rate, it stops at the floor. Enter the pension for the person who earned it; for a joint option the survivor's share is paid after their death. Include any additional contributions already being paid as part of the monthly amount. The WRS payment options panel shows the option already chosen, since it can't be changed after payments start.

## Suggested defaults

Some inputs are hard for anyone to know, so the calculator starts them at suggested defaults taken from published long-run figures. These are separate from the sample data: "Clear sample data" blanks the sample amounts but keeps these, and "Use suggested defaults" (under "Economic assumptions") puts them back after you've experimented.

| Input | Suggested | Why | Source |
| --- | --- | --- | --- |
| Inflation (also the future Social Security COLA) | 2.4% | The Social Security Trustees' long-run intermediate assumption | [2026 Trustees Report](https://www.ssa.gov/OACT/tr/2026/V_B_econ.html) |
| National wage growth | 3.6% | The Trustees' long-run average wage growth | [2026 Trustees Report](https://www.ssa.gov/oact/tr/2026/VI_G_EstDollars.html) |
| WRS annual adjustment | 1.6% | The 20-year average Core annuity adjustment (recent years: 2.3% in 2025, 2.1% in 2026) | [ETF](https://etf.wi.gov/news/wrs-retirees-receive-annuity-increases-2024), [WRS News May 2026](https://etf.wi.gov/publications/wrs-news-may-2026) |
| Return while working | 6% | A little below WRS's own 6.8% long-run assumption for its professionally managed fund | [WRS actuarial assumptions](https://etf.wi.gov/boards/etf/2025/06/19/etf4appt) |
| Return in retirement | 5% | WRS's statutory after-retirement rate, a reasonable rate for a more conservative mix | Same |
| Raise per year | 3% | The WRS actuaries' wage inflation assumption | [WRS stress testing](https://www.swib.state.wi.us/wp-content/uploads/2026/04/2025-Stress-Testing.pdf) |
| Plan to age | 95 | Planning past average life expectancy so savings don't run out early | Planning convention |
| Spending after one of you dies | 70% | A common planning rule of thumb | Planning convention |
| Money purchase contribution rate | 14.4% | 2026 General rates: 7.2% employee plus 7.2% employer | [WRS valuation](https://etf.wi.gov/boards/etf/2025/06/19/etf5bppt) |
| Additional contributions and money purchase interest | 5% | ETF's own illustration rate; actual credited rates vary each year | ETF |
| Social Security shortfall (if you turn it on) | 2033, 78% | Retirement fund runs short in late 2032, paying 78% after that unless Congress acts | [SSA](https://www.ssa.gov/news/en/press/releases/2026-06-09.html) |

Each suggestion is also shown in small print under its input. Revisit them each year: the Trustees publish new assumptions each spring, and ETF announces the Core adjustment each March.

## Required minimum distributions

Pre-tax retirement accounts (457, 403(b), 401(k), traditional IRA) have required minimum distributions. Set "Pre-tax share of retirement savings" in the household section. For a couple, also set how much of it is in the first person's name.

- **When they start:** age 73 if born 1951–1959, and 75 if born in 1960 or later (SECURE 2.0).
- **How much:** each owner's RMD is their prior year-end pre-tax balance divided by the [IRS Uniform Lifetime Table](https://www.irs.gov/publications/p590b) factor for that age, for example 26.5 at 73.
- **On the chart** the yellow line shows required distributions after tax. Spending withdrawals include other accounts, so compare the RMD against each owner's pre-tax withdrawals.
- **In the results** each owner's excess distribution is taxed and reinvested outside pre-tax savings. The survivor inherits remaining pre-tax savings.
- **Taxes on withdrawals** follow current balances. Withdrawals draw proportionately from both pre-tax accounts and other savings. The initial pre-tax percentage also applies to new savings. Employee savings and matches go to the worker, extra household contributions follow the ownership split, and income surpluses go to after-tax savings.

- **Your WRS pension:** the annuity already meets its own distribution rules, so only your other pre-tax accounts are affected.
- **Not modeled:** the still-working exception for a current employer's plan, the April 1 first-year deadline, the joint table for a spouse more than 10 years younger, and qualified charitable distributions.

## How inflation is handled

One inflation rate (suggested default 2.4%, under "Economic assumptions") runs through the whole calculator. Every result is shown in today's dollars unless it says "nominal."

**What grows with inflation**

- **Spending:** you enter it in today's dollars, and it grows with inflation every year so its buying power stays the same.
- **Social Security:** after you claim, it rises each year by a cost-of-living raise equal to the inflation rate. The actual raises through December 2026 (3.6%) are used first. Before age 62, earnings are adjusted by national wage growth instead (suggested default 3.6%), as SSA does, so higher wage growth means a higher starting benefit.
- **Extra savings and other income:** the extra yearly savings are in today's dollars and grow with inflation. Other income does too, if "Rises with inflation" is ticked.

**What doesn't keep up**

- **WRS pension:** the benefit is set in dollars from your pay when you leave. After that it grows only by the WRS annual adjustment you enter (suggested default 1.6%), not by inflation. At 2.4% inflation it loses about 0.8% of its buying power each year, which is why the WRS bars shrink in the income chart. Waiting to start it after you stop working costs buying power too; the "When to start WRS" table shows that tradeoff.
- **Salary:** the raise % is a plain dollar increase. A 3% raise against 2.4% inflation is only about 0.6% more buying power a year.
- **Investment returns:** the rates you enter are before inflation. A 5% return at 2.4% inflation grows buying power by roughly 2.6%.

**What it doesn't do**

Inflation is one fixed rate for every year, with no high-inflation stretches. A few years like 2021–2023 early in retirement would hurt the WRS pension more than the averages suggest. To stress-test a plan, set inflation to 3.5% or 4% and see whether "Spending you can sustain" still clears your target.

## Rules and assumptions

The calculator applies published WRS rules ([ET-4107](https://etf.wi.gov/publications/et4107), [ET-4117](https://etf.wi.gov/publications/et4117), [ET-8901](https://etf.wi.gov/publications/et8901)) and Social Security rules and figures ([SSA wage index](https://www.ssa.gov/oact/cola/AWI.html), [2027 COLA fact sheet](https://www.ssa.gov/cola/factsheets/2027.html)). The full list of rules applied, and every assumption and simplification, is in the "How it's calculated" section at the bottom of the page.

Paychecks deduct FICA, personal savings and [required WRS employee contributions](https://etf.wi.gov/benefits/wrs-contribution-rates) of 7.2% in 2026 and 7.25% in 2027, held constant thereafter. Income tax applies after pre-tax deductions. The money purchase projection rate is separate from the employee payroll rate.

Social Security retirement payments require 40 credits. Annual credits are assigned from the first quarter. Earnings can raise payments the following January. A person without 40 credits can still qualify on the other record. The Social Security tile uses the first spousal supplement year when applicable. Check the annual rows for changes. Early survivor reductions precede the retirement benefit limit. For death before age 62, the model uses ordinary death-year indexing and omits alternative widow indexing.

Main things not modeled:
- **Social Security:** the earnings test, children's benefits.
- **WRS:** the Variable fund, sick leave conversion credits.
- **Taxes and costs:** detailed tax brackets, Medicare premiums.

It's a planning tool, not advice. Confirm with ETF's benefit estimate and your SSA Statement before deciding.

## How it's validated

`tests/validate.mjs` checks the calculator against ETF's and SSA's own published numbers. Run `node tests/validate.mjs` (Node 18 or later, no installs). Run `node --test tests/privacy.mjs` for storage and protected file tests. See [the readable scenarios](tests/validation.feature) and [validation statement](VALIDATION.md) for published benchmarks, internal checks and limitations.

| Area | Checked against | What's tested |
| --- | --- | --- |
| Social Security, worked example | [SSA maximum-benefit example](https://www.ssa.gov/oact/cola/examplemax.html) | AIME and starting benefit for a maximum earner retiring in January 2025, 2026 and 2027 at 62, 65, 66, 67 and 70 (all 30 match to the dollar) |
| Social Security figures | [SSA wage index](https://www.ssa.gov/oact/cola/AWI.html), [bend points](https://www.ssa.gov/oact/cola/bendpoints.html), [2027 fact sheet](https://www.ssa.gov/cola/factsheets/2027.html) | Wage index values, 2025–2027 bend points, taxable maximums and the statutory formula, earnings per credit, the 2027 COLA |
| Claiming ages | [SSA age reduction](https://www.ssa.gov/benefits/retirement/planner/agereduction.html), [survivor chart](https://www.ssa.gov/benefits/survivors/survivorchartred.html) | Full retirement age and survivor FRA by birth year; 70% at 62, 124% and 128% at 70; spouse 32.5% at 62; survivor 100% at FRA, the early-worker limit at survivor FRA, and $796 per $1,000 at 62 |
| WRS formula | [ETF ET-4107](https://etf.wi.gov/publications/et4107) sample | Final average earnings $2,500, 25 years, age 59 → factor .952 → $971.64; J&S 100% factor .871 → $896.03 |
| WRS age reduction | ET-4107 chart | All 77 printed cells (ages 55–65, 5–30 years of service) |
| WRS rules | [ETF ET-8901](https://etf.wi.gov/publications/et8901) | 70% cap, protective 2.0% multiplier and 0.4%/month reduction, vesting rules |
| Money purchase and additional contributions | ET-4107 and [ET-4117](https://etf.wi.gov/publications/et4117/download?inline=) | Age-55 factor .00538 → $158.82, all 14 annuity-certain factors, and all seven options for three age pairs |

If ETF or SSA publishes new figures (each October for Social Security), update the tables at the top of the script in `index.html`, add the new published values to the tests, and run them again.

## Saving and sharing

**For private use on a trusted device**, leave “Remember my information on this device” off. Select **Password-protect this file**, then **Save scenario file**. Use a unique passphrase of at least 12 characters and confirm it. Keep it somewhere safe. There is no password recovery. Check that your browser downloaded the file before closing the page.

- **Open scenario file** reads earlier JSON files as well as password-protected ones. Opening a protected file pauses browser saving and selects protection for the next download. Enter a password each time you save a protected file. To update your plan, save a new file. Older calculators cannot open protected files. If an import fails, review the file version, dates and selections. The calculator checks the plan before replacing your inputs or browser copy. Plans awaiting a required ETF amount or vesting month can still be opened and edited.
- **Remember my information on this device** saves changes automatically in this browser and restores them next time. Anyone with access to this browser profile may be able to read them. Other pages on the same web origin can also access this storage. Use this option only on a private device. If saving fails, download a file before leaving.
- **Earlier browser copies** stay on the device until you replace or delete them. To keep working with a plan saved before this update, choose **Open saved plan**, review it and opt in to Remember if desired. To keep only a protected file, download and verify it, then choose **Delete saved information**. Turning off Remember also asks to delete the browser copy. The plan stays open in the tab. Clearing sample amounts does not delete a saved plan.
- **One-person plans** omit the disabled partner’s details from new browser saves, files and copied text. Re-enable the partner before saving if you want to keep both records. A partner disabled in this tab can be restored here until you reload or replace the plan.
- **Unprotected JSON, copied text and PDF reports** can contain names, salaries, balances and earnings histories in plain text. Protecting a file does not encrypt existing downloads, the clipboard or browser storage. Share the calculator link to share the tool without including your inputs.

### Network requests and limitations

[GitHub Pages logs visitor IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Saving a PDF loads two scripts from jsDelivr. The guide and changelog load a Markdown reader from jsDelivr. These services can receive request information such as an IP address. The calculator does not include plan inputs in those requests.

A password protects the contents of the downloaded scenario while it is closed. Use a trusted browser, device and copy of the calculator. Software running on your device or altered page code could read an open plan. Browsers may retain form or session data independently of the calculator. For offline calculations, open a trusted copy of `index.html` in a modern browser. File protection requires Web Crypto in a secure context. PDF generation needs the external scripts.

## Development

There is no build step. GitHub Pages serves the `main` branch root.

- `index.html` is the calculator: one file with system fonts and native Web Crypto. Only PDF generation loads jsPDF 2.5.2 and jsPDF-AutoTable 3.8.4 from jsDelivr. The two documentation pages use Marked 12.0.2. When changing a script version, verify the release and update the matching SHA-384 integrity hash. See the [protected file format and verification notes](VALIDATION.md#privacy-and-file-handling).
- `guide.html` is this README shown as a web page, linked from the top of the calculator. It reads `README.md` when it loads, so editing the README updates the guide page too.
- `changelog.html` shows `CHANGELOG.md` the same way.
- `tests/validate.mjs` runs the calculator's engine straight from `index.html` against published ETF and SSA examples.
- `tests/privacy.mjs` checks scenario handling, browser storage decisions, file encryption and external script settings.
- `tests/validation.feature` is the readable spec for those checks, in Cucumber's Gherkin format. Update it when you add or change a check.
