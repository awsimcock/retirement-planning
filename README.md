# WRS Retirement Calculator

A free, browser-only retirement calculator for Wisconsin Retirement System (WRS) members. It projects a WRS pension, Social Security and personal savings year by year, in today's dollars, for one person or a couple.

**Use it:** https://awsimcock.github.io/retirement-planning/

Nothing you type or import leaves your browser. There is no server, no tracking and no account.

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

1. **Choose one or two people.** Tick "Include a spouse or partner" to plan as a couple.
2. **Enter the dates for each person.** Add the birth date and plan-to age, then the last year working, the WRS start age and the Social Security claim age.
3. **Fill in the salary table.** Grey numbers are projections; type over any year. Set the months worked in the final year.
4. **Set up WRS.** Enter the category, first WRS year, service before 2000 and since, best past earnings years and payment option.
5. **Import Social Security earnings.** Drop in the XML file, or paste "year, amount" lines.
6. **Set household savings and spending.** Enter returns, after-tax spending, the share of spending kept after the first death, tax rates and any other income.
7. **Check the economic assumptions.** These are inflation, wage growth and the WRS annual adjustment. You can also model a Social Security trust fund shortfall.

Start with "Spending you can sustain": if it's at or above what you entered, the plan works under these assumptions.

## Rules and assumptions

The calculator applies published WRS rules ([ET-4107](https://etf.wi.gov/publications/et4107), [ET-4117](https://etf.wi.gov/publications/et4117), [ET-8901](https://etf.wi.gov/publications/et8901)) and Social Security rules and figures ([SSA wage index](https://www.ssa.gov/oact/cola/AWI.html), [2027 COLA fact sheet](https://www.ssa.gov/cola/factsheets/2027.html)). The full list of rules applied, and every assumption and simplification, is in the "How it's calculated" section at the bottom of the page.

Main things not modeled:
- **Social Security:** the earnings test, children's benefits.
- **WRS:** the Variable fund, sick leave conversion credits.
- **Taxes and costs:** detailed tax brackets, required minimum distributions, Medicare premiums.

It's a planning tool, not advice. Confirm with ETF's benefit estimate and your SSA Statement before deciding.

## Saving and sharing

- **Saving:** inputs are kept in your browser's local storage on that device.
- **Moving to another device:** use "Copy our scenario," then "Load" on the other device. The copied text contains salaries and earnings, so keep it private.
- **Sharing:** send the link. Everyone who opens it starts with sample numbers and keeps their own data in their own browser.

## Development

The whole app is one self-contained file, `index.html`, with no build step and no dependencies apart from Google Fonts. GitHub Pages serves it from the `main` branch root.
