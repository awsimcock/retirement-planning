# Changelog

What's changed in the WRS Retirement Calculator, newest first. ← [Back to the guide](guide.html)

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
