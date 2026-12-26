# language: en
# Validation tests for the WRS Retirement Calculator, written as Gherkin.
#
# This file documents the checks in tests/validate.mjs and tests/privacy.mjs in plain
# language: what is set up, what is calculated, and the expected result it must
# match. This file is the readable spec for both runners. When a
# check is added or changed there, update the matching scenario here.
#
# Sources:
#   SSA wage index ............ ssa.gov/oact/cola/AWI.html
#   SSA bend points ........... ssa.gov/oact/cola/bendpoints.html
#   SSA 2027 fact sheet ....... ssa.gov/cola/factsheets/2027.html
#   SSA max-earner example .... ssa.gov/oact/cola/examplemax.html
#   SSA age reduction ......... ssa.gov/benefits/retirement/planner/agereduction.html
#   SSA survivor chart ........ ssa.gov/benefits/survivors/survivorchartred.html, 20 CFR 404.409
#   ETF ET-4107 ............... Calculating Your Retirement Benefit (factors, charts, samples)
#   ETF ET-8901 ............... WRS member handbook (caps, protective rules, vesting, minimum age)
#   IRS ....................... Uniform Lifetime Table; SECURE 2.0; Notice 2026-66 (IR-2026-136)

Feature: Retirement calculator follows published rules and protects saved plans
  As someone planning retirement
  I want the calculator's numbers to match ETF, SSA and IRS published examples
  So that I can trust its projections

  Background:
    Given the calculation engine loaded from index.html
    And Social Security cost-of-living adjustments projected at 2.5% a year
    And the plan starts in 2026 unless a scenario says otherwise

  # ---------------------------------------------------------------- Social Security
  Rule: Social Security figures match SSA's published values

    Scenario Outline: Average wage index for <year>
      When I look up the average wage index for <year>
      Then it is <awi> within 0.001
      Examples:
        | year | awi      |
        | 2015 | 48098.63 |
        | 2020 | 55628.60 |
        | 2023 | 66621.80 |
        | 2024 | 69846.57 |
        | 2025 | 72800.33 |

    Scenario Outline: Taxable maximum and earnings per credit for <year>
      When I calculate the figures for <year> with 3.5% wage growth after published years
      Then the taxable maximum is <taxmax>
      And the earnings needed for one credit are <credit>
      Examples:
        | year | taxmax | credit |
        | 2026 | 184500 | 1890   |
        | 2027 | 192300 | 1970   |

    Scenario: 2027 taxable maximum from the statutory formula
      When I compute round(60600 x AWI 2025 / AWI 1992 / 300) x 300
      Then the result is 192300

    Scenario: COLA payable for December 2026
      Then the cost-of-living adjustment for 2026 is 3.6%

    Scenario Outline: PIA bend points for someone born in <born> (eligible <elig>)
      Given a person born in June <born> with no WRS
      When I compute their Social Security
      Then the first bend point is $<b1>
      And the second bend point is $<b2>
      Examples:
        | born | elig | b1   | b2   |
        | 1963 | 2025 | 1226 | 7391 |
        | 1964 | 2026 | 1286 | 7749 |
        | 1965 | 2027 | 1340 | 8077 |

    Scenario Outline: Full retirement age for someone born in <born>
      Then full retirement age is <months> months (<age>)
      Examples:
        | born | months | age              |
        | 1943 | 792    | 66               |
        | 1954 | 792    | 66               |
        | 1955 | 794    | 66 and 2 months  |
        | 1956 | 796    | 66 and 4 months  |
        | 1957 | 798    | 66 and 6 months  |
        | 1958 | 800    | 66 and 8 months  |
        | 1959 | 802    | 66 and 10 months |
        | 1960 | 804    | 67               |
        | 1975 | 804    | 67               |

    Scenario Outline: Survivor full retirement age for someone born in <born>
      Then survivor full retirement age is <months> months (<age>)
      Examples:
        | born | months | age              |
        | 1945 | 792    | 66               |
        | 1956 | 792    | 66               |
        | 1957 | 794    | 66 and 2 months  |
        | 1958 | 796    | 66 and 4 months  |
        | 1959 | 798    | 66 and 6 months  |
        | 1960 | 800    | 66 and 8 months  |
        | 1961 | 802    | 66 and 10 months |
        | 1962 | 804    | 67               |
        | 1970 | 804    | 67               |

  Rule: A maximum earner's benefit matches SSA's worked example to the dollar

    # SSA's "62" column is someone born in January who becomes eligible that
    # year and starts at exact age 62 and 1 month.
    Scenario Outline: Maximum earner retiring in January <year> at <age>
      Given a person born in January <year> minus <age>
      And earnings at the taxable maximum every year from age 22 until <year>
      And no WRS
      When they start Social Security in January <year> at <age>
      Then their AIME is $<aime>
      And their initial monthly benefit is $<benefit>
      Examples:
        | year | age | aime  | benefit |
        | 2025 | 62  | 13689 | 2831    |
        | 2025 | 65  | 11621 | 3374    |
        | 2025 | 66  | 11351 | 3795    |
        | 2025 | 67  | 11017 | 4043    |
        | 2025 | 70  | 10367 | 5108    |
        | 2026 | 62  | 14358 | 2969    |
        | 2026 | 65  | 12602 | 3467    |
        | 2026 | 66  | 11724 | 3752    |
        | 2026 | 67  | 11463 | 4207    |
        | 2026 | 70  | 10593 | 5181    |
        | 2027 | 62  | 14966 | 3094    |
        | 2027 | 65  | 13279 | 3666    |
        | 2027 | 66  | 12698 | 3883    |
        | 2027 | 67  | 11848 | 4188    |
        | 2027 | 70  | 11004 | 5358    |

  Rule: Claiming early or late changes the benefit by SSA's published factors

    Scenario Outline: Worker claim factor
      Given a worker born in <born> (full retirement age <fra>)
      When they claim at <claim>
      Then their benefit is <factor> of their PIA
      Examples:
        | born | fra       | claim                                   | factor                              |
        | 1966 | 67        | 62, born on the 2nd (62 all month)      | 70%                                 |
        | 1966 | 67        | 62 and 1 month (59 months early)        | 1 - (36 x 5/900 + 23 x 5/1200)      |
        | 1966 | 67        | 70                                      | 124%                                |
        | 1957 | 66 and 6m | 70                                      | 128%                                |

    Scenario: Spouse with no earnings claims at 62
      Given a worker born June 1960 with 35 years at $60,000 who claims at 67
      And a spouse born January 2 1966 with no earnings record
      When the spouse claims a spousal benefit at 62, 60 months early, after the worker has filed
      Then the spousal benefit is 32.5% of the worker's PIA, within 0.2 percentage points

    Scenario: Survivor at survivor full retirement age
      Given a worker born June 1960 with 35 years at $60,000 who claimed at 67 and died at 75
      And a survivor born January 2 1966 with no record who claims at survivor FRA (67)
      When I look at 2040
      Then the survivor benefit equals 100% of what the worker was receiving, within $0.50

    Scenario: Survivor floor when the worker claimed early
      Given the same worker claimed at 62 and 1 month instead
      When the survivor claims at survivor FRA in 2040
      Then the survivor benefit is 82.5% of the worker's PIA, within 0.05 percentage points

    Scenario: Survivor claims at 62
      Given the worker claimed at 67 and died in 2027
      And the survivor turns 62 in January 2028 and starts then
      When I look at 2030
      Then the survivor gets $796 per $1,000 of the worker's benefit (79.6%), within 0.06 percentage points

  # ---------------------------------------------------------------- WRS
  Rule: The WRS formula matches ETF's ET-4107 sample

    Background:
      Given a General member born January 1967, first hired 1990
      And 5 years of service before 2000 and 20 years after
      And highest earnings years of $30,000, $30,000 and $30,000
      And the annuity set to start at exactly age 59

    Scenario: Final average earnings
      Then final average monthly earnings are $2,500

    Scenario: Age reduction for age 59 with 25 years
      Then the age reduction factor is 0.952

    Scenario: Life-only formula benefit
      Then the life-only formula benefit is $971.64 a month

    Scenario: Joint and survivor 100% factor
      When the member is 59 and the survivor is 53
      Then the J&S 100% option factor is 0.871

    Scenario: Joint and survivor 100% amount
      When I apply that factor to ET-4107's $1,028.74
      Then the J&S 100% amount is $896.03

  Rule: The age reduction factor matches every printed cell of ET-4107's General chart

    # 77 checks: ages 55-65 for 5, 10, 15, 20, 25, 29 and 30 years of service.
    # Factor before 57: 0.4% per month early. From 57 to 65: (0.004 - 0.004/360 x
    # service months) per month early. Results are rounded to 3 places and must
    # match within 0.0011.
    Scenario Outline: Age <age> with <years> years of General service
      Given a General member who is exactly <age> when the annuity starts
      And <years> years of service, all after 2000
      Then the age reduction factor is <factor>
      Examples:
        | years | age | factor |
        | 5     | 55  | 0.584  |
        | 5     | 56  | 0.632  |
        | 5     | 57  | 0.680  |
        | 5     | 58  | 0.720  |
        | 5     | 59  | 0.760  |
        | 5     | 60  | 0.800  |
        | 5     | 61  | 0.840  |
        | 5     | 62  | 0.880  |
        | 5     | 63  | 0.920  |
        | 5     | 64  | 0.960  |
        | 5     | 65  | 1.000  |
        | 10    | 55  | 0.648  |
        | 10    | 56  | 0.696  |
        | 10    | 57  | 0.744  |
        | 10    | 58  | 0.776  |
        | 10    | 59  | 0.808  |
        | 10    | 60  | 0.840  |
        | 10    | 61  | 0.872  |
        | 10    | 62  | 0.904  |
        | 10    | 63  | 0.936  |
        | 10    | 64  | 0.968  |
        | 10    | 65  | 1.000  |
        | 15    | 55  | 0.712  |
        | 15    | 56  | 0.760  |
        | 15    | 57  | 0.808  |
        | 15    | 58  | 0.832  |
        | 15    | 59  | 0.856  |
        | 15    | 60  | 0.880  |
        | 15    | 61  | 0.904  |
        | 15    | 62  | 0.928  |
        | 15    | 63  | 0.952  |
        | 15    | 64  | 0.976  |
        | 15    | 65  | 1.000  |
        | 20    | 55  | 0.776  |
        | 20    | 56  | 0.824  |
        | 20    | 57  | 0.872  |
        | 20    | 58  | 0.888  |
        | 20    | 59  | 0.904  |
        | 20    | 60  | 0.920  |
        | 20    | 61  | 0.936  |
        | 20    | 62  | 0.952  |
        | 20    | 63  | 0.968  |
        | 20    | 64  | 0.984  |
        | 20    | 65  | 1.000  |
        | 25    | 55  | 0.840  |
        | 25    | 56  | 0.888  |
        | 25    | 57  | 0.936  |
        | 25    | 58  | 0.944  |
        | 25    | 59  | 0.952  |
        | 25    | 60  | 0.960  |
        | 25    | 61  | 0.968  |
        | 25    | 62  | 0.976  |
        | 25    | 63  | 0.984  |
        | 25    | 64  | 0.992  |
        | 25    | 65  | 1.000  |
        | 29    | 55  | 0.891  |
        | 29    | 56  | 0.939  |
        | 29    | 57  | 0.987  |
        | 29    | 58  | 0.989  |
        | 29    | 59  | 0.990  |
        | 29    | 60  | 0.992  |
        | 29    | 61  | 0.994  |
        | 29    | 62  | 0.995  |
        | 29    | 63  | 0.997  |
        | 29    | 64  | 0.998  |
        | 29    | 65  | 1.000  |
        | 30    | 55  | 0.904  |
        | 30    | 56  | 0.952  |
        | 30    | 57  | 1.000  |
        | 30    | 58  | 1.000  |
        | 30    | 59  | 1.000  |
        | 30    | 60  | 1.000  |
        | 30    | 61  | 1.000  |
        | 30    | 62  | 1.000  |
        | 30    | 63  | 1.000  |
        | 30    | 64  | 1.000  |
        | 30    | 65  | 1.000  |

  Rule: Money purchase uses ET-4107's factors

    Scenario: Money purchase factor at 55
      Then the money purchase factor for age 55 is 0.00538

    Scenario: Money purchase sample
      Given $10,600 at age 34 grown at 5% to $29,521 at age 55
      When I apply the age-55 factor
      Then the monthly money purchase benefit is $158.82

  Rule: Formula caps and protective rules follow the WRS handbook

    Scenario: General formula cap
      Given a General member with 45 years (15 before 2000, 30 after) starting at 65
      Then the unreduced formula benefit is 70% of final average earnings

    Scenario: Protective reduction before 54
      Given a protective member hired 2000 with 20 years starting at 52
      Then the age reduction factor is 1 - 0.004 x 24 = 0.904

    Scenario: Protective multiplier
      Given the same protective member
      Then the formula multiplier totals 40% (2.0% x 20 years)

  Rule: Vesting follows the July 1, 2011 rule

    Scenario Outline: Hired <hire> with <years> years of service
      Then the member <vested>
      Examples:
        | hire | years | vested         |
        | 2015 | 4     | is not vested  |
        | 2015 | 5     | is vested      |
        | 2005 | 2     | is vested      |

  Rule: Additional contributions can be paid as an annuity certain at 5%

    Scenario: 120-month annuity certain on $100,000
      Given $100,000 in additional contributions and no inflation
      When it is paid as a 120-month annuity certain using ETF's $10.55 per $1,000
      Then the monthly payment is $1,055.00

  Rule: The WRS annuity starts right after the last month worked, but not before the minimum age

    Scenario Outline: <case>
      Given a General member born March <born> with 20 years of service
      And their last year working is <stop> with <months> months worked
      And "Right after WRS-covered work" is ticked
      Then the annuity starts <starts>
      Examples:
        | case                         | born | stop | months | starts                    |
        | Last worked June 2030        | 1968 | 2030 | 6      | July 2030                 |
        | Worked all of the final year | 1968 | 2030 | 12     | January 2031              |
        | Stops at 53                  | 1977 | 2030 | 12     | at the minimum age of 55  |

  Rule: Someone already retired enters their current WRS payment, option and floor

    Background:
      Given a member born January 1958, already retired, receiving WRS since January 2024
      And a current payment of $2,000 a month and a floor of $1,800
      And a spouse born January 1960
      And no inflation

    Scenario: This year's payment
      Then WRS pays $24,000 in 2026

    Scenario: Negative adjustments stop at the floor
      Given the annual pension change is -3%
      Then WRS pays $1,800 x 12 in 2030, not $2,000 x 0.97^4

    Scenario: Positive adjustments compound from the current amount
      Given the annual pension change is +2%
      Then WRS pays $2,000 x 1.02^2 x 12 in 2028

    Scenario Outline: Survivor payment with <option>
      Given the member chose <option> and dies at 75, at the end of 2033
      Then the spouse receives <survivor> in 2035
      Examples:
        | option                 | survivor                 |
        | Life only              | $0                       |
        | Joint & survivor 75%   | $18,000 (75% of $24,000) |
        | Joint & survivor 100%  | $24,000                  |

    Scenario: Life with 60 payments guaranteed
      Given the member chose life with 60 payments guaranteed and dies at the end of 2026
      Then the beneficiary receives $24,000 in 2028, the last year of the guarantee
      And nothing in 2029

  Rule: The WRS pension is valued as the cost of a similar annuity, using SSA's 2023 period life table

    Scenario Outline: Life expectancy, <sex>, age <age>
      When I compute life expectancy from the table's death probabilities
      Then it is <years> years, within 0.05
      Examples:
        | sex    | age | years |
        | male   | 55  | 25.73 |
        | male   | 65  | 18.12 |
        | male   | 75  | 11.42 |
        | male   | 85  | 6.04  |
        | female | 55  | 29.01 |
        | female | 65  | 20.66 |
        | female | 75  | 13.10 |
        | female | 85  | 7.02  |

    Scenario: With no interest and no increases, an annuity costs payments times life expectancy
      Given $1,000 a month for life to a 65-year-old man, priced at 0% with no increases
      Then the cost is $12,000 x his life expectancy, within 0.05 years

    Scenario: Survivor options cost more the more they pay the survivor
      Given $1,000 a month to a man of 65 with a wife of 62, priced at 5%
      Then joint & survivor 100% costs more than 75%, which costs more than life only

    Scenario: Yearly increases raise the cost
      Then a 1.6% yearly increase costs more than none

    Scenario: A guarantee period is always paid
      Given life with 60 payments guaranteed to a 95-year-old, priced at 0%
      Then the cost is at least 60 x $1,000

  # ---------------------------------------------------------------- IRS
  Rule: Required minimum distributions follow the IRS Uniform Lifetime Table and SECURE 2.0

    Scenario Outline: Uniform Lifetime Table divisor at <age>
      Then the divisor is <divisor>
      Examples:
        | age | divisor |
        | 72  | 27.4    |
        | 73  | 26.5    |
        | 75  | 24.6    |
        | 80  | 20.2    |
        | 85  | 16.0    |
        | 90  | 12.2    |
        | 95  | 8.9     |
        | 100 | 6.4     |
        | 105 | 4.6     |

    Scenario Outline: RMD start age for someone born in <born>
      Then required minimum distributions start at <age>
      Examples:
        | born | age |
        | 1950 | 72  |
        | 1955 | 73  |
        | 1960 | 75  |

    Scenario: RMD amount
      Given $100,000 in pre-tax savings at age 73
      Then the required minimum distribution is $3,773.58

  Rule: Taxes apply only to pre-tax money

    Background:
      Given no inflation, no investment returns and no WRS
      And one retired person born 1966 who claims Social Security at 70
      And $1,000,000 in retirement savings and $50,000 a year spending after tax
      And a 20% tax rate in retirement

    Scenario Outline: Withdrawal needed in the first year with <pretax>% pre-tax savings
      Then the first-year withdrawal is <withdrawal>
      Examples:
        | pretax | withdrawal                         |
        | 0      | $50,000 (Roth, no tax)             |
        | 100    | $62,500 (grossed up for 20%)       |
        | 50     | $55,555.56 (effective rate 10%)    |

  Rule: Paychecks reflect FICA, income tax and pre-tax savings

    Scenario: Take-home pay for the spouse still working
      Given one person works January 2026 and then retires, so spending starts in February
      And the other works all year on $100,000 with no raise and saves 10% pre-tax
      And a 20% income tax rate on pay
      When I calculate 2026
      Then the counted paycheck is ($100,000 - FICA $7,650 - 20% x $90,000 - $10,000 saved) x 11/12
      And that is $58,987.50, within $0.50

  Rule: Contribution limits follow IRS Notice 2026-66

    Scenario Outline: Deferral limit in <year> at age <age>
      Then the 401(k)/403(b)/457 limit is $<limit>
      Examples:
        | year | age | limit  | note                       |
        | 2027 | 45  | 25500  | under 50                   |
        | 2027 | 55  | 34000  | catch-up $8,500            |
        | 2027 | 61  | 37250  | age 60-63 catch-up $11,750 |
        | 2027 | 64  | 34000  | back to $8,500 catch-up    |
        | 2026 | 61  | 35750  | age 60-63 in 2026          |

    Scenario: IRS maximum in two plans at 55
      Given a person born 1972 earning $100,000 in 2027
      And saving the IRS maximum with "Max two plans" ticked
      Then they save $68,000 that year

    Scenario: Set amount rises with inflation
      Given a person saving a set $15,000 a year in today's dollars
      And 2 years of 2.4% inflation
      Then they save $15,000 x 1.024^2 that year

    Scenario: Percent of pay plus employer match
      Given a person earning $100,000 who saves 10% with a 5% match
      Then the total saved is $15,000

  # ---------------------------------------------------------------- household model
  Rule: A spouse with no pay does not start retirement spending early

    Background:
      Given one person born 1975 earning $120,000 who works through 2036
      And a spouse born 1975 with no pay whose last working year is 2026
      And $300,000 in savings and $80,000 a year spending

    Scenario: Spending starts when the earner stops
      Then household spending starts at the same month as without the spouse

    Scenario: Nothing is drawn while the earner works
      Then total spending drawn from 2026 through 2036 is $0

    Scenario: Adding the spouse never makes money run out sooner
      Then savings last at least as long as without the spouse

  Rule: Spending can step down later in retirement

    Background:
      Given step 1 on from 2045 at 80% and step 2 on from 2055 at 60%

    Scenario Outline: Spending multiplier in <year>
      Then spending is <pct> of the starting amount
      Examples:
        | year | pct  |
        | 2044 | 100% |
        | 2050 | 80%  |
        | 2060 | 60%  |

    Scenario: Steps turned off
      Given both steps are unticked
      Then spending in 2060 is 100% of the starting amount

    Scenario: The step flows through the yearly projection
      Given one retired person born 1966, $2,000,000 saved, $80,000 a year spending
      And only step 1 on, from 2045 at 80%
      Then spending needed in 2050 is exactly 80% of the same plan with no step

    Scenario: A later cut allows more spending up front
      Given the same plan
      Then the most you can start spending is higher with the step than without it

  # ---------------------------------------------------------------- data entry sanity
  Rule: ETF option factor tables follow the expected ordering

    # Within each table, factors only ever move one way along a row and the
    # other way down a column, as in ETF's printed tables.
    Scenario Outline: Option table <option> is monotonic
      Then no factor in the <option> table breaks that pattern
      Examples:
        | option | name                              |
        | c75    | Joint & survivor 75%              |
        | c100   | Joint & survivor 100%             |
        | c180   | J&S 100% + 180 payments guaranteed|
        | r25    | J&S reduced 25% on first death    |

  Rule: WRS comparisons use the applicable dates, amounts and payment method

    Scenario: Compare all regular options
      Given the three member and survivor age pairs on page 9 of ET-4117
      Then all seven monthly payments per pair match the published examples within a cent
      And a $1,010 money purchase benefit can win life only while formula wins 180 guaranteed at $968
      And protective conversion ages depend on service while additional life contributions use actual age
      And for ages 65/65 through 80/81 the first-death reduction wins the modeled household total

    Scenario: Establish service and interest
      Given covered work stops before private employment ends
      Then private employment does not delay the pension
      And with four years of service a June 2011 hire vests and a July hire does not
      And a missing or fractional 2011 month needs clarification
      And balances earn full-year interest while deferred and prorated interest in the start year
      And all 14 annuity-certain amounts match ET-4117 page 10

    Scenario: Decide when a quote is required
      Given the 2026 and 2027 payment thresholds
      Then a monthly payment is possible at the minimum and requires a lump-sum quote below it
      And the optional lump-sum warning changes at the upper threshold
      And a pre-retirement death prompts for the applicable active, special or inactive payment
      And the quote is deposited once without duplicating unpaid additional contributions

    Scenario: Compare plans that depend on a quoted payment
      Given a $42,000 quote for 2027 or a death benefit based on inactive status
      When a trial changes covered earnings or extends covered work
      Then the old amount is excluded and spending is unavailable while a new quote is needed
      And an eligible monthly annuity may replace the need for a quote
      And private work, another member's work and Social Security claim changes preserve applicable quotes
      And the original plan remains unchanged

    Scenario: Value payments after retirement
      Then negative adjustments respect the Core floor
      And ordinary joint options increase only within the five-year window
      And the 180-guaranteed joint and first-death reduction options follow their separate rules
      And guarantees count only remaining months, including partial and expired terms
      And a separate $10,000 lump sum adds $8,000 after 20% tax

  Rule: Social Security follows the earnings record available at payment

    Scenario: Apply eligibility separately to each record
      Then 36 and 39 credits pay no own benefit and 40 allow payment from the qualifying quarter
      And 36 credits can still allow a spouse payment or a survivor benefit after death at 58
      And early claims by both worker and survivor yield about 79.6% of PIA in the age-62 example

    Scenario: Recompute each January
      Given the same earnings through 2026 and different later earnings
      Then both plans pay the spouse $502 monthly in 2026 and the worker $1,234 monthly in 2027
      And no credits accrue after death

  Rule: Household income, withdrawals and spending reconcile

    Scenario: Track contributions and balances by owner
      Then required WRS contributions reduce take-home pay by $5,800 in the covered 2027 example
      And the $100,000 retiree owes $3,773.58 at 73 and 74 with no growth or spending
      And annual cash flows and the three closing balances reconcile within a cent

    Scenario: Only the older owner is due a distribution
      Given ages 73 and 69 with $100,000, 70% pre-tax split 80/20, no growth or spending and 20% tax
      Then the older owner withdraws $2,113.21 and the younger withdraws zero
      And $422.64 goes to tax, leaving balances of $53,886.79, $14,000 and $31,690.57
      And the surviving younger owner holds $67,886.79 pre-tax with no distribution next year

    Scenario: Determine the spending period and maximum
      Then June retirement needs six months of spending and a sole earner's death ends pay
      And $10 million after tax at zero growth and inflation supports $500,000 for 20 years
      And different starting guesses agree, $499,999 lasts and $500,001 fails
      And missing retirement years, zero spending exposure and incomplete benefits return no maximum

  Rule: Browser saving requires consent

    Scenario: Open or delete an earlier copy
      Then new inputs stay in memory and earlier records require review before adoption
      And opting in restores edits on reload while deletion keeps the working plan open
      And failure or another tab's change stops saving
      And cancelling replacement or deletion preserves the stored copy

    Scenario: Load and share only recognized inputs
      Then earlier plans retain tax, WRS start, salary and earnings settings after migration
      And disabled partner details and unknown fields are excluded from new saves
      And invalid selections, malformed files and unsupported versions preserve the plan and saved copy
      And valid plans awaiting a quote or vesting month remain editable

  Rule: Protected files and external resources

    Scenario: Save and open a protected scenario
      Then repeated saves use fresh randomness and expose no inputs in the file header
      And Web Crypto and an independent reader recover the Unicode scenario
      And opening pauses browser saving without deleting the earlier copy
      And wrong passwords, damaged data and invalid headers fail safely

    Scenario: Limit third-party requests
      Then PDF and Markdown scripts have integrity pins and anonymous CORS
      And the pages use no remote fonts or host download bridge
