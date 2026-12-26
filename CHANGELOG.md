# Changelog

What's changed in the WRS Retirement Calculator, newest first. ← [Back to the guide](guide.html)

## Unreleased

**Calculation corrections**

- Salary and stop-year comparisons display a dash or “Unavailable” when a change in WRS-covered work requires a new ETF quote.
- WRS now compares formula and money purchase after converting each option. The payment table identifies the winning method. Interest follows the start date, private employment no longer delays WRS, and Core floors, survivor increases, remaining guarantees and annuities certain use revised calculations.
- Social Security now checks eligibility before paying an own benefit, updates earnings each January and applies the early survivor limit after the age reduction. Two-person plans explicitly assume the relationship requirements are met.
- Overlapping paychecks deduct required WRS contributions. Each owner’s pre-tax savings now change over time. Excess required distributions are taxed and reinvested outside pre-tax accounts.
- The maximum spending calculation expands its search as needed and reuses benefit schedules. The first retirement balance is labeled as a year-end amount.

**Saving and privacy**

- The calculator checks imported plans before replacing your inputs. Invalid options and unreadable scenarios leave the current plan and saved copy intact.
- New plans stay in memory by default. Download a scenario before leaving, or opt into unencrypted browser saving. Earlier browser copies remain available through **Open saved plan**. You can delete the saved copy without losing the plan in your open tab.
- Scenario files can be password-protected. Opening a protected file pauses browser saving. Passwords cannot be recovered. PDFs, clipboard copies and browser storage remain unencrypted.
- New saves omit disabled partners. File names omit household names. Downloads use standard browser controls. The calculator uses system fonts and verifies the external PDF and Markdown scripts before running them.

**Existing plans**

Saved inputs still load. Review the new projections before relying on a previous result. A 2011 hire may need the starting month. When prompted, enter the net amount of any mandatory retirement lump sum or pre-retirement death payment under **One-time ETF payments**. The calculator withholds incomplete projections. See the [guide](guide.html) and [validation statement](VALIDATION.md).

## 5.1 — December 18, 2026

**Added**
- **Which option pays the most.** The WRS payment options panel now shows, for every option, the total paid to the household through both plan-to ages and its life-table value (the cost of buying the same payments, averaged over SSA life expectancies), both in today's dollars. The highest in each column, including savings at end, is starred, and a short summary names which option comes out ahead each way and why they can differ.

## 5.0 — December 9, 2026

**Added**
- **What the WRS pension is worth.** A new results panel estimates, for each person, what it would cost to buy an annuity paying the same monthly amount, with the same yearly increase and survivor option, on the day the pension starts. It shows the start-date cost, today's dollars, a range at a pricing rate one point lower and higher, life expectancies, and the household total next to retirement savings. It's also in the PDF report.
- **Sex, for life expectancy** under each person's Dates, and **Annuity pricing rate** (suggested 5%) under Economic assumptions. Both are used only for the pension value.
- **Tests:** twelve new checks, now 225 in all. The life table reproduces SSA's published life expectancies at 55, 65, 75 and 85 for men and women to within 0.05 years.

## 4.9 — December 5, 2026

**Added**
- **Already retired WRS.** A new "Already retired and receiving it" checkbox under Wisconsin Retirement System replaces the formula inputs with the current monthly payment, the floor, the year payments started and the payment option chosen. The payment grows with the annual pension increase but never falls below the floor, and survivor shares, guarantee periods and the pop-up rule follow the chosen option. Results, warnings, the WRS tables and the PDF report show it.
- **Tests:** eight new checks for a pension already being paid, now 213 in all, also added to `tests/validation.feature`.

## 4.8.1 — December 4, 2026

**Docs**
- **Tests written as Gherkin.** `tests/validation.feature` documents all 205 validation checks in Cucumber's Given / When / Then format, grouped by rule, with the expected values and their ETF, SSA and IRS sources.

## 4.8 — December 3, 2026

**Changed**
- **Before or after tax, labeled.** Each person's "pension + SS" tile now says it's before tax and adds an after-tax amount at your retirement tax rate. The savings tile and the salary impacts note say "before tax" too.
- **Today's dollars vs. nominal.** A note under the tiles explains that ETF's estimates and calculators show nominal dollars (the actual check amount when it starts), while this calculator shows today's dollars after inflation. It lists each person's nominal starting WRS and Social Security amounts for comparison. The note is also in the PDF report.

## 4.7 — December 1, 2026

**Added**
- **Spend less later.** On the results tab, under "Try a different spending level", you can add up to two steps that cut spending from a chosen year, as a share of the starting amount (for example 80% from 2048 and 65% from 2058). Ages are shown beside the year, a sensible year fills in when you tick a step, and the latest step that has started applies. "Use the most that lasts" now finds the highest starting spending that lasts with those cuts. The steps appear in the summary and the PDF report and are saved with scenario files.
- **Tests:** six new checks for spending steps, now 205 in all.

## 4.6 — December 1, 2026

**Fixed**
- **A spouse with no pay no longer starts retirement spending early.** Spending used to start when the first person stopped working, so a non-working spouse (for example, one whose last working year was entered as long ago) started full retirement spending right away, drawing on savings while the other person was still working. That made adding them look worse than leaving them out. Spending now starts when the first person who has pay in the plan stops working.
- **Tests:** three new checks for this case, now 199 in all.

## 4.5 — December 1, 2026

**Changed**
- **Last year working can't be in the past:** it can no longer be set before the current year. An earlier year is moved to this year when you leave the field, with a note explaining why. Anyone already retired can use this year and set its months worked to 0. The "who stops when" grid and the "stop one year sooner" salary impact stop at this year too.

## 4.4 — December 1, 2026

**Added**
- **"How you save" for each person:**
  - **Percent of pay**, as before.
  - **Set amount per year** in today's dollars, rising with inflation.
  - **IRS maximum each year:** $25,500 in 2027, plus the $8,500 age-50 catch-up or the $11,750 catch-up at ages 60–63 (IRS Notice 2026-66). Later years rise with inflation. "Max two plans" covers a governmental 457 plus a 403(b) or 401(k).
- **Employer match (% of pay)** as its own input, added to savings but not taken from pay.
- **Saved column** in the salary table showing each year's total in today's dollars.
- **Tests:** eight new checks on contribution limits and the saving modes, now 196 in all.

## 4.3 — December 1, 2026

**Changed**
- **Saved % of pay is pre-tax.** When a paycheck counts toward spending (one of you retired, the other working), it now pays FICA on the full salary: 6.2% up to the Social Security taxable maximum plus 1.45%. Income tax applies only to pay minus pre-tax deferrals, with saved % counted as pre-tax in proportion to the pre-tax share.
- **Paycheck tax input:** "Tax on a paycheck, incl. FICA" is now "Income tax on pay, federal + state," with FICA added automatically. Saved plans are converted by subtracting 7.65%, for example 28% becomes 20.4%.
- **Only pre-tax withdrawals are taxed.** Withdrawals are now grossed up only for the pre-tax share of retirement savings, so Roth and taxable money comes out tax-free. RMD tax is now measured against the pre-tax part of what you withdraw.

**Added**
- **Tests:** four new tax checks: all-Roth, all pre-tax and half pre-tax withdrawals, and a $100k paycheck with 10% pre-tax savings. That's 188 in all.

## 4.2 — December 1, 2026

**Changed**
- **Clearer split between each person and the household:** the inputs now have two headings, "Each person" and "Household — shared by both of you." The person tabs only stay pinned while you're in a person's sections, so household retirement savings and spending no longer look like they belong to whoever's tab is selected.

## 4.1 — November 30, 2026

**Added**
- **"Show required minimum distributions" checkbox** on the income chart: it adds a yellow line for each year's RMD after tax, today's dollars, plus a legend entry and the amount in the hover details. The setting is remembered, and the PDF shows it when ticked.

## 4.0 — November 30, 2026

**Added**
- **"Try a different spending level"** at the top of the results tab: a box and slider for yearly after-tax spending in today's dollars. Every result updates as you change it, and it stays in step with the spending input on the information tab. "Use the most that lasts" sets spending to the highest level that lasts through the last plan-to age.

## 3.9 — November 30, 2026

**Changed**
- **Spending tile and strip:** the results tile and the strip on the information tab now show whether your entered spending lasts and what's left, instead of the maximum sustainable spending. Showing the maximum next to a large ending balance was confusing. The maximum now appears in the summary, described as the amount that uses up retirement savings by the end.
- **Pension + SS tiles** show the yearly total as well as the monthly amount.

**Added**
- **Required minimum distributions:** they use the IRS Uniform Lifetime Table and start at 73 (born 1951–1959) or 75 (born 1960+). New inputs set the pre-tax share of retirement savings and, for couples, how much is in the first person's name. RMDs beyond what you need are taxed and the rest is reinvested. They appear in a new RMD column, the summary and the PDF.
- **Tests:** 13 new checks for RMDs, now 184 in all.

## 3.8 — November 30, 2026

**Added**
- **Delayed WRS start warning:** when a start age is set that puts the pension a year or more after the last year working, a warning says so and explains how to tick "Right after the last year working." This mainly helps plans saved before 3.1, which kept a fixed start age, such as 65.

## 3.7 — November 30, 2026

**Fixed**
- **Summary coverage sentence:** it could say that retirement savings covered the gap when nothing was being withdrawn. It was measuring a year when the last check had only started partway through, and it ignored a paycheck from a spouse still working. It now uses the first full year after every pension and Social Security check has started. It names what actually covers the rest (retirement savings, a paycheck or other income, with percentages), and it says when the extra goes back into retirement savings.

## 3.6 — November 30, 2026

**Added**
- **Checklist** at the top of the information tab: a chip for each person's dates, salary, WRS service, Social Security earnings, and household spending. A ✓ means it's entered and ! means it's still needed. Tap a chip to jump to that section.
- **Plain-language summary** at the top of the results tab and on page 1 of the PDF. It says what you can spend, which years draw hardest on retirement savings and what ends that stretch, and how much of spending pensions and Social Security cover once they've all started.

## 3.5 — November 30, 2026

**Changed**
- **"Save PDF report" stands out:** it's now a filled button with a download icon and a soft glow at the top of the results tab.

## 3.4 — November 30, 2026

**Changed**
- **"Save, load and share" is smaller and always open.** Clear sample data, Reset to sample, Save scenario file and Open scenario file sit in one row. Copy and paste moved into a small "Copy or paste as text instead" section.
- **"Save PDF report" moved** to the top of the results tab.

**Added**
- **"Reset to sample"** sits next to "Clear sample data." Once you've entered your own numbers, both ask for a second click before replacing your inputs.

## 3.3 — November 30, 2026

**Changed**
- **Guide introduction:** it now describes the calculator as a general retirement planning tool and what it helps you decide, instead of addressing WRS members. It also notes that it's an independent personal project, not an official ETF or SSA tool.
- **Wording:** "Unvested members" in the calculation notes now reads "anyone not vested".

## 3.2 — November 30, 2026

**Changed**
- **"Retirement savings" wording:** the app now says "retirement savings" instead of just "savings" throughout the title, inputs, charts, tables, warnings and PDF report. For example, "Retirement savings now, all accounts," "From retirement savings," "Retirement savings at first stop" and "Retirement savings at end."

## 3.1 — November 30, 2026

**Changed**
- **WRS start date:** the pension now starts right after the last year working by default (the month after the last month worked, but not before 55, or 50 for protective). Untick "Right after the last year working" to enter a later start age. The calculated start month and age are shown under the box.
- **Saved plans:** plans saved before this change keep the start age they had.

**Added**
- **Tests:** three new checks on the start date, now 171 in all.

## 3.0 — November 30, 2026

**Changed**
- **Two tabs:** the page now shows "1 · Enter your information" and "2 · See your results" one at a time instead of side by side. It opens on the information tab. Adding `#results` to the link opens the results.

**Added**
- **Summary strip** at the top of the information tab, showing sustainable spending as you type, with a "See results" button.
- **"See your results →" button** at the bottom of the inputs.
- **PDF from either tab:** the PDF report can be saved from either tab and always includes the charts.

## 2.9 — November 30, 2026

**Added**
- **Suggested defaults**, separate from sample data, for inputs that are hard to know. Each comes from a published source shown in small print under its input:
  - Inflation 2.4% and wage growth 3.6% (2026 Trustees Report)
  - WRS annual adjustment 1.6% (20-year Core average)
  - Returns of 6% while working and 5% in retirement
  - Raise 3% (the WRS actuaries' wage assumption)
  - Plan to age 95
  - Survivor spending 70%
  - Money purchase contribution rate 14.4% (2026 General rates)
  - Interest on additional contributions and money purchase 5%
  - Social Security shortfall from 2033 at 78%
- **"Use suggested defaults" button** in Economic assumptions. "Clear sample data" now sets these defaults too.
- **Guide:** a new "Suggested defaults" section with the reason and source for each.

**Changed**
- **Default values:** inflation went from 2.5% to 2.4%, wage growth from 3.5% to 3.6%, the WRS adjustment from 1% to 1.6%, the money purchase rate from 14% to 14.4%, and the first person's plan-to age from 92 to 95. Inputs already saved in your browser aren't changed; press "Use suggested defaults" to adopt them.

## 2.8 — November 30, 2026

**Validated**
- **Automated tests:** `tests/validate.mjs` adds 168 checks against ETF's and SSA's published examples and tables, and all pass. They include SSA's maximum-earner example (30 values, all matching to the dollar), ETF's ET-4107 sample calculation and the full age-reduction chart.

**Fixed**
- **Social Security rounding:** the PIA is now rounded down to the dime after every COLA, and the benefit down to the dollar each year, as SSA does. Before, COLAs were compounded and rounded once, which could be off by $1 a month. Found by SSA's maximum-earner example.
- **WRS early-age reduction:** the service offset now uses 0.4% ÷ 360 exactly, so results match ETF's chart and sample to the cent. Before, the rounded 0.001111% figure could be about 3 cents a month low.

**Clarified**
- **Vesting:** the note now says that treating pre-July-2011 hires as vested is ETF's actual rule, except for people hired after 1989 who left before April 1998.

## 2.7 — November 30, 2026

**Changed**
- **"Save, load and share" moved to the top** of the inputs, so it's the first thing people see. It opens automatically while sample numbers are showing.

**Added**
- **"Clear sample data":** blanks the sample salaries, earnings records, WRS service, balances and spending in one click. Names, dates and economic assumptions are kept to adjust.

## 2.6 — November 29, 2026

**Added**
- **PDF report:** "Save PDF report" under "Save and share" creates a printable report of the current plan. It has the headline results, both charts, warnings, all inputs (including salary tables and earnings history) and every results table, with page numbers.
- **Save confirmation:** on the Claude-hosted page, scenario files and PDFs are saved through the viewer, which asks you to confirm.

## 2.5 — November 29, 2026

**Added**
- **Scenario files:** "Save scenario file" downloads all inputs, including earnings records, as a `.json` file named with your names and the date. "Open scenario file" loads one back. Copy and paste still works for viewers that block downloads.

## 2.4 — November 29, 2026

**Added**
- **WRS additional contributions:** a current balance, yearly deposits while working, and an interest rate. They can be paid out as a life annuity in the pension's option, an annuity certain for 24–180 months, or a lump sum into savings at a chosen age.
- **Additional contributions in the results:** they appear in the WRS formula table, and a "WRS lump" column is in the year-by-year detail.
- **Lump-sum limits:** a warning when a pension falls under ETF's 2026 minimum ($278/mo, lump sum only) or lump-sum maximum ($577/mo, lump sum optional).
- **Guide:** a new section on WRS payout options and additional contributions.
- **This changelog,** linked from the guide.

## 2.3 — November 29, 2026

**Fixed**
- **Extra yearly savings:** once one person has retired, they now come out of the working person's take-home pay. Before, they were added without reducing income, which overstated savings.

**Added**
- **Salary table note:** it explains that the table follows "Last year working."
- **Non-WRS note:** the calculator and guide say that unticking "Earns a WRS pension" turns it into a plain Social Security and savings planner.

## 2.2 — November 29, 2026

**Added**
- **Source control:** the calculator moved to this GitHub repository and GitHub Pages.
- **Guide page:** the README is shown as a web page, linked from the top of the calculator.
- **Inflation:** a section explaining how inflation is handled.

## 2.1 — November 29, 2026

**Added**
- **Optional spouse:** untick "Include a spouse or partner" to plan for one person.
- **SSA age rules:** you reach an age the day before your birthday, must be 62 for the whole month, and January 1 birthdays count in the year before. This needed a new birth-day input.
- **Social Security credits:** the 40 credits are counted using each year's published earnings per credit.
- **Working after claiming:** later earnings raise the benefit by automatic recomputation the following January.
- **Survivor benefits:** they now use SSA's separate survivor full-retirement-age table.
- **Taxable maximum:** future years follow SSA's statutory formula.
- **Calculation notes:** a full list of rules applied and every assumption and simplification.

**Fixed**
- **Spouse age warning:** removed an incorrect warning about survivors more than 10 years younger. ETF has no age limit for spouses.

## 2.0 — November 29, 2026

**Added**
- **Two people:** each has their own dates, salary table, WRS settings and earnings import.
- **Social Security:** spousal and survivor benefits.
- **WRS:** ETF's actual payment-option factors for every option, looked up by both ages, with the survivor and pop-up rules, plus ETF's money purchase factor table.
- **Comparisons:** a "Who stops when" grid, salary impacts, a WRS payment options table, and a grid of claim ages for both people.

## 1.0 — November 29, 2026

**First version**, for one person:
- **WRS:** formula benefit with ETF's early-age reduction.
- **Social Security:** wage-indexed earnings, claim-age adjustments and COLAs.
- **Savings projection:** year by year.
- **Earnings import:** from the ssa.gov XML file.
