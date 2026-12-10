// Validation tests for the WRS Retirement Calculator engine.
// Run with:  node tests/validate.mjs
// Every expected value below comes from a published ETF or SSA source (cited per test).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');
const start = html.indexOf('const AWI'), end = html.indexOf('/* ---------- formatting');
if (start < 0 || end < 0) throw new Error('engine markers not found in index.html');
let code = html.slice(start, end)
  .replace(/try\{S=JSON\.parse\(localStorage\.getItem\(KEY\)\|\|'null'\)\}catch\(e\)\{S=null\}/, 'S=null;')
  .replace(/function save\(\)\{[^}]*\}[^}]*\}\}/, 'function save(){}');
const E = new Function(code + '\nreturn {lifeExp,annCost,surv,wrsPay,stepMul,defLimit,saveFor,ULT,ult,rmdAge,AWI,TM,COLA,OF,G60,G180,MPF,awi,tmax,qc,cola,cpMaker,fraM,sfraM,optFactor,lin,person,link,calc,sustainable,salRows,PA,PB,HD,ssOwn,ssSp,ssSurv};')();

let pass = 0, fail = 0; const fails = [];
const near = (a, b, tol) => Math.abs(a - b) <= tol;
function check(name, actual, expected, tol = 0, source = '') {
  const ok = typeof expected === 'number' ? near(actual, expected, tol) : actual === expected;
  if (ok) pass++; else { fail++; fails.push(`${name}: got ${actual}, expected ${expected}${source ? '  [' + source + ']' : ''}`); }
}
const H = (o = {}) => ({ ...E.HD, ...o });
const CP = E.cpMaker(0.025);

/* ---------------- Social Security ---------------- */
const SSA_AWI = 'ssa.gov/oact/cola/AWI.html', SSA_BEND = 'ssa.gov/oact/cola/bendpoints.html', SSA_FACT = 'ssa.gov/cola/factsheets/2027.html',
  SSA_MAX = 'ssa.gov/oact/cola/examplemax.html', SSA_RED = 'ssa.gov/benefits/retirement/planner/agereduction.html', SSA_SURV = 'ssa.gov/benefits/survivors/survivorchartred.html; 20 CFR 404.409';

for (const [y, v] of [[2015, 48098.63], [2020, 55628.60], [2023, 66621.80], [2024, 69846.57], [2025, 72800.33]]) check(`AWI ${y}`, E.AWI[y], v, 0.001, SSA_AWI);
check('Taxable max 2026', E.tmax(2026, .035), 184500, 0, SSA_FACT);
check('Taxable max 2027', E.tmax(2027, .035), 192300, 0, SSA_FACT);
check('Taxable max 2027 from statutory formula', Math.round(60600 * E.AWI[2025] / E.AWI[1992] / 300) * 300, 192300, 0, SSA_FACT);
check('Earnings per credit 2026', E.qc(2026, .035), 1890, 0, SSA_FACT);
check('Earnings per credit 2027', E.qc(2027, .035), 1970, 0, SSA_FACT);
check('COLA Dec 2026', E.COLA[2026], 3.6, 0, SSA_FACT);

// Bend points by eligibility year (born 1963/64/65 -> eligible 2025/26/27)
for (const [by, b1, b2] of [[1963, 1226, 7391], [1964, 1286, 7749], [1965, 1340, 8077]]) {
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 6, wrsOn: false, stop: 2025, hist: '2000, 50000', sal: {} }, CP);
  check(`Bend points ${by + 62} first`, X.ss.b1, b1, 0, SSA_BEND); check(`Bend points ${by + 62} second`, X.ss.b2, b2, 0, SSA_BEND);
}
// Full retirement age (retirement) and survivor FRA tables
const FRA = { 1943: 792, 1954: 792, 1955: 794, 1956: 796, 1957: 798, 1958: 800, 1959: 802, 1960: 804, 1975: 804 };
for (const y in FRA) check(`FRA born ${y}`, E.fraM(+y), FRA[y], 0, SSA_RED);
const SFRA = { 1945: 792, 1956: 792, 1957: 794, 1958: 796, 1959: 798, 1960: 800, 1961: 802, 1962: 804, 1970: 804 };
for (const y in SFRA) check(`Survivor FRA born ${y}`, E.sfraM(+y), SFRA[y], 0, SSA_SURV);

// SSA worked example: maximum-taxable earner since age 22, retiring in January
const MAX = {
  2025: { 62: [13689, 2831], 65: [11621, 3374], 66: [11351, 3795], 67: [11017, 4043], 70: [10367, 5108] },
  2026: { 62: [14358, 2969], 65: [12602, 3467], 66: [11724, 3752], 67: [11463, 4207], 70: [10593, 5181] },
  2027: { 62: [14966, 3094], 65: [13279, 3666], 66: [12698, 3883], 67: [11848, 4188], 70: [11004, 5358] },
};
for (const Y in MAX) for (const age in MAX[Y]) {
  const yr = +Y, a = +age, early = a === 62; // SSA's "62" column: born in January, eligible that year, benefit at exact age 62 and 1 month
  const by = yr - a, bm = 1;
  const hist = []; for (let y = by + 22; y < yr; y++) hist.push(`${y}, ${E.tmax(y, .035)}`);
  const X = E.person(H({ startYear: yr }), { ...E.PA, by, bm, bday: 15, wrsOn: false, ssA: early ? 62 : a, ssM: early ? 1 : 0, stop: yr - 1, hist: hist.join('\n'), sal: {} }, CP);
  check(`SSA max earner ${Y} age ${age}: AIME`, X.ss.aime, MAX[Y][age][0], 0, SSA_MAX);
  check(`SSA max earner ${Y} age ${age}: initial benefit`, X.ss.b0, MAX[Y][age][1], 0, SSA_MAX);
}

// Claim-age factors and spousal/survivor percentages
{
  const mk = (by, ssA, ssM = 0, extra = {}) => E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 6, bday: 15, wrsOn: false, ssA, ssM, stop: 2025, hist: '2000, 60000\n2001, 60000', sal: {}, ...extra }, CP);
  check('Worker at 62 (FRA 67): 70% of PIA', mk(1966, 62, 0, { bday: 2 }).ss.fac, 0.70, 1e-9, SSA_RED);  // born on the 2nd: 62 for the whole birthday month
  check('Worker at 62 and 1 month (FRA 67): 59 months early', mk(1966, 62, 1).ss.fac, 1 - (36 * 5 / 900 + 23 * 5 / 1200), 1e-9, SSA_RED);
  check('Worker at 70 (FRA 67): 124% of PIA', mk(1966, 70).ss.fac, 1.24, 1e-9, SSA_RED);
  check('Worker at 70 (born 1957, FRA 66y6m): 128%', mk(1957, 70).ss.fac, 1.28, 1e-9, SSA_RED);
  // Spouse with no earnings claims at 62 (60 months early) after the worker has filed: 32.5% of worker PIA
  const h = H({ startYear: 2026, two: true });
  const W = E.person(h, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2025, hist: Array.from({ length: 35 }, (_, i) => `${1985 + i}, 60000`).join('\n'), sal: {}, plan: 95 }, CP);
  const Sp = E.person(h, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 62, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 }, CP);
  W.h = h; Sp.h = h; E.link(Sp, W, true);
  const spY = Math.floor(Sp.ss.spAbs / 12), pctOfPia = Sp.ss.sp0 / (Math.floor(W.ss.piaAt(spY) * 10) / 10);
  check('Spouse at 62 (FRA 67): 32.5% of worker PIA', pctOfPia, 0.325, 0.002, SSA_RED);
  // Survivor benefits, end to end. Deceased worker born 1960 (FRA 67), died at 75; survivor born 1966 (survivor FRA 67), no own record.
  const hs = H({ startYear: 2026, two: true }), rec = Array.from({ length: 35 }, (_, i) => `${1985 + i}, 60000`).join('\n');
  const D62 = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 62, ssM: 1, stop: 2021, hist: rec, sal: {}, plan: 75 }, CP);
  const D67 = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2021, hist: rec, sal: {}, plan: 75 }, CP);
  const S62 = E.person(hs, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 62, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 }, CP);
  const S67 = E.person(hs, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 67, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 }, CP);
  const yr = 2040, pia = D67.ss.piaAt(yr);
  check('Survivor at survivor FRA gets 100% of deceased benefit (claimed at FRA)', E.ssSurv(S67, D67, yr, CP) / 12, D67.ss.benAt(yr), 0.5, SSA_SURV);
  check('Survivor floor: deceased claimed early -> at least 82.5% of PIA', E.ssSurv(S67, D62, yr, CP) / 12 / pia, 0.825, 0.0005, SSA_SURV);
  // Worker dies in 2027 (after claiming at 67); survivor turns 62 in Jan 2028 and starts then: 79.6% ($796 per $1,000 in SSA's chart)
  const Dearly = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2021, hist: rec, sal: {}, plan: 67 }, CP);
  check('Survivor at 62, born 1962+: $796 per $1,000', E.ssSurv(S62, Dearly, 2030, CP) / 12 / Dearly.ss.benAt(2030), 0.796, 0.0006, SSA_SURV);
}

/* ---------------- WRS ---------------- */
const ET4107 = 'ETF ET-4107', ET8901 = 'ETF ET-8901';
// ET-4107 regular payment sample: FAE $2,500, 5 yrs pre-2000 + 20 yrs after, age 59 -> life-only $971.64
{
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1967, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1990, pre: 5, post: 20, past: '30000,30000,30000', wrsA: 59, wrsM: 0, stop: 2025, hist: '', sal: {}, mpBal: 0, acBal: 0, acAmt: 0 }, CP);
  check('ET-4107 sample: FAE', X.wr.fae, 2500, 0.001, ET4107);
  check('ET-4107 sample: age 59 reduction factor (25 yrs)', X.wr.f, 0.952, 0.0005, ET4107);
  check('ET-4107 sample: life-only formula benefit', X.wr.formula, 971.64, 0.01, ET4107);
  check('ET-4107 sample: J&S 100% factor, member 59, survivor 53', E.optFactor('c100', 59, 53).f, 0.871, 1e-9, ET4107);
  check('ET-4107 sample: J&S 100% amount on $1,028.74', +(1028.74 * E.optFactor('c100', 59, 53).f).toFixed(2), 896.03, 0.01, ET4107);
}
// ET-4107 age reduction chart, General (every printed cell, ages 55-65)
const CHART = { 5: [.584, .632, .680, .720, .760, .800, .840, .880, .920, .960, 1], 10: [.648, .696, .744, .776, .808, .840, .872, .904, .936, .968, 1], 15: [.712, .760, .808, .832, .856, .880, .904, .928, .952, .976, 1], 20: [.776, .824, .872, .888, .904, .920, .936, .952, .968, .984, 1], 25: [.840, .888, .936, .944, .952, .960, .968, .976, .984, .992, 1], 29: [.891, .939, .987, .989, .990, .992, .994, .995, .997, .998, 1], 30: [.904, .952, 1, 1, 1, 1, 1, 1, 1, 1, 1] };
for (const svc in CHART) CHART[svc].forEach((v, i) => {
  const age = 55 + i, X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 2026 - age, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1990, pre: 0, post: +svc, past: '60000', wrsA: age, wrsM: 0, stop: 2025, hist: '', sal: {} }, CP);
  check(`Age reduction ${age} with ${svc} yrs`, Math.round(X.wr.f * 1000) / 1000, v, 0.0011, ET4107);
});
// Money purchase sample: $10,600 at age 34, 5% to 55 -> $29,521 x .00538 = $158.82
check('Money purchase factor age 55', E.MPF[5], 0.00538, 0, ET4107);
check('Money purchase sample at 5% ($29,521 x age-55 factor)', +(29521 * E.lin(E.MPF, 55, 50)).toFixed(2), 158.82, 0.005, ET4107);
// Formula max and protective rules
{
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1961, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1985, pre: 15, post: 30, past: '60000,60000,60000', wrsA: 65, stop: 2025, hist: '', sal: {} }, CP);
  check('General cap: 70% of FAE', X.wr.raw / X.wr.fae, 0.70, 1e-9, ET8901);
  const P = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1974, bm: 1, wrsOn: true, wrsAuto: false, cat: 'pro', hire: 2000, pre: 0, post: 20, past: '60000,60000,60000', wrsA: 52, stop: 2025, hist: '', sal: {} }, CP);
  check('Protective: 0.4%/month before 54 (age 52 -> 0.904)', P.wr.f, 1 - 0.004 * 24, 1e-9, ET8901);
  check('Protective multiplier 2.0% (20 yrs -> 40%)', P.wr.mult, 40, 1e-9, ET8901);
}
// Vesting: hired on/after July 1, 2011 needs 5 years; earlier hires vested
{
  const v = (hire, post) => E.person(H({ startYear: 2026 }), { ...E.PA, by: 1966, bm: 1, wrsOn: true, wrsAuto: false, hire, pre: 0, post, past: '50000', wrsA: 60, stop: 2025, hist: '', sal: {} }, CP).wr.vested;
  check('Vesting: 2015 hire with 4 yrs not vested', v(2015, 4), false, 0, ET8901);
  check('Vesting: 2015 hire with 5 yrs vested', v(2015, 5), true, 0, ET8901);
  check('Vesting: 2005 hire with 2 yrs vested', v(2005, 2), true, 0, ET8901);
}
// Additional contributions: annuity certain uses the 5% assumed rate (monthly payment on $100,000 for 120 months = $1,060.66)
{
  const X = E.person(H({ startYear: 2026, infl: 0 }), { ...E.PA, by: 1961, bm: 1, wrsOn: true, wrsAuto: false, hire: 1990, pre: 5, post: 25, past: '60000', wrsA: 65, stop: 2025, hist: '', sal: {}, acBal: 100000, acAmt: 0, acRate: 0, acPay: 'certain', acN: 120 }, CP);
  check('Additional contributions: annuity certain 120 months on $100,000', X.wr.acCert, 1060.66, 0.01, 'ETF 5% assumed rate');
}
// WRS start: right after the last month worked (default), but never before the minimum age
{
  const st = (by, stop, m, cat = 'gen') => { const X = E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 3, wrsOn: true, wrsAuto: true, cat, hire: 2000, pre: 0, post: 20, past: '60000', stop, hist: '', sal: { [stop]: { m } } }, CP); return [X.wr.sy, X.wr.smi, X.wr.ageM]; };
  check('Auto start: last worked June 2030 -> starts July 2030', st(1968, 2030, 6).slice(0, 2).join('-'), '2030-6', 0, ET8901);
  check('Auto start: full final year -> starts January after', st(1968, 2030, 12).slice(0, 2).join('-'), '2031-0', 0, ET8901);
  check('Auto start: stops at 53 -> waits to minimum age 55', st(1977, 2030, 12)[2], 55 * 12, 0, ET8901);
}
// Required minimum distributions: IRS Uniform Lifetime Table and SECURE 2.0 start ages
{
  const IRS = 'IRS Uniform Lifetime Table; SECURE 2.0';
  for (const [age, d] of [[72, 27.4], [73, 26.5], [75, 24.6], [80, 20.2], [85, 16.0], [90, 12.2], [95, 8.9], [100, 6.4], [105, 4.6]]) check(`ULT divisor age ${age}`, E.ult(age), d, 0, IRS);
  check('RMD age born 1950', E.rmdAge(1950), 72, 0, IRS); check('RMD age born 1955', E.rmdAge(1955), 73, 0, IRS); check('RMD age born 1960', E.rmdAge(1960), 75, 0, IRS);
  check('RMD on $100,000 at 73', +(100000 / E.ult(73)).toFixed(2), 3773.58, 0.01, IRS);
}
// Taxes: only the pre-tax share of withdrawals is taxed; saved % of pay is pre-tax in take-home pay
{
  const base = (h, a, b) => ({ h: { ...E.HD, startYear: 2026, infl: 0, rR: 0, rW: 0, adj: 0, two: !!b, hair: false, othAmt: 0, contrib: 0, ...h },
    a: { ...E.PA, sal: {}, hist: '', wrsOn: false, ...a }, b: { ...E.PB, sal: {}, hist: '', wrsOn: false, ...(b || {}) } });
  // One retired person, no pension or SS yet (claims at 70), spends $50,000 after tax
  const solo = pre => E.calc(base({ spend: 50000, tax: 20, preTax: pre, bal: 1e6 }, { by: 1966, stop: 2025, ssA: 70, plan: 90 })).out[0].wd;
  check('All-Roth savings: withdrawal equals spending (no tax)', solo(0), 50000, 0.01, 'Roth withdrawals are tax-free');
  check('All pre-tax savings at 20%: withdrawal grossed up to $62,500', solo(100), 62500, 0.01, 'pre-tax withdrawals are taxable');
  check('Half pre-tax at 20%: effective 10%, withdrawal $55,555.56', solo(50), 50000 / 0.9, 0.01, 'only the pre-tax share is taxed');
  // Couple: A already retired; B works all year on $100,000, saves 10% pre-tax, income tax 20%
  // A works January 2026 then retires (so household spending starts in February); B works all year
  const R = E.calc(base({ spend: 80000, tax: 15, incTax: 20, preTax: 100, bal: 5e5 }, { by: 1964, stop: 2026, sal0: 60000, sal: { 2026: { m: 1 } }, savePct: 0, ssA: 70, plan: 90 }, { by: 1970, stop: 2030, sal0: 100000, raise: 0, savePct: 10, ssA: 70, plan: 90 }));
  check('Paycheck: ($100k - FICA $7,650 - 20% x $90k - $10k saved) x 11/12 = $58,987.50', R.out[0].netPay, 64350 * 11 / 12, 0.5, 'FICA 7.65% on full pay; income tax on pay minus pre-tax deferral');
}
// Contribution limits (IRS Notice 2026-66) and savings modes
{
  const IRS27 = 'IRS Notice 2026-66 (IR-2026-136)';
  check('2027 deferral limit under 50', E.defLimit(2027, 45, .024), 25500, 0, IRS27);
  check('2027 limit at 50+ (catch-up $8,500)', E.defLimit(2027, 55, .024), 34000, 0, IRS27);
  check('2027 limit at 60-63 (catch-up $11,750)', E.defLimit(2027, 61, .024), 37250, 0, IRS27);
  check('2027 limit at 64 (back to $8,500 catch-up)', E.defLimit(2027, 64, .024), 34000, 0, IRS27);
  check('2026 limit at 61', E.defLimit(2026, 61, .024), 35750, 0, IRS27);
  const r = { y: 2027, sal: 100000, m: 12 }, h = { infl: 2.4 };
  check('Max mode, two plans at 55', E.saveFor(h, { by: 1972, saveMode: 'max', save2: true }, r, 1).emp, 68000, 0, IRS27);
  check('Set amount: $15,000 today, 2 years of 2.4% inflation', E.saveFor(h, { by: 1972, saveMode: 'amt', saveAmt: 15000 }, r, 1.024 ** 2).emp, 15000 * 1.024 ** 2, 0.01, 'inflation-indexed');
  check('Percent mode with 5% match', (x => x.emp + x.match)(E.saveFor(h, { saveMode: 'pct', savePct: 10, matchPct: 5 }, r, 1)), 15000, 0.01, 'percent of pay');
}
// A spouse with no pay must not start retirement spending early (reported: adding a non-working spouse ran money out sooner)
{
  const mk = (two) => ({ h: { ...E.HD, startYear: 2026, two, spend: 80000, bal: 300000, othAmt: 0, contrib: 0, hair: false },
    a: { ...E.PA, by: 1975, stop: 2036, sal0: 120000, sal: {}, hist: '2000, 60000', wrsOn: false, ssA: 67, plan: 92 },
    b: { ...E.PB, by: 1975, stop: 2026, sal0: 0, sal: {}, hist: '', wrsOn: false, ssA: 67, plan: 80 } });
  const solo = E.calc(mk(false)), duo = E.calc(mk(true));
  check('Non-working spouse: retirement spending starts when the earner stops', duo.first, solo.first, 0, 'model rule');
  check('Non-working spouse: no spending drawn before the earner stops', duo.out.filter(r => r.y <= 2036).reduce((s, r) => s + r.need, 0), 0, 0.5, 'model rule');
  check('Non-working spouse: savings last at least as long as without them', (duo.dep ?? 9999) >= (solo.dep ?? 9999), true, 0, 'spousal SS only adds income');
}
// Spending steps: the latest step that has begun applies, and calc uses it
{
  const h = { st1On: true, st1Y: 2045, st1P: 80, st2On: true, st2Y: 2055, st2P: 60 };
  check('Spending step: before first step 100%', E.stepMul(h, 2044), 1, 0, 'model rule');
  check('Spending step: from 2045 80%', E.stepMul(h, 2050), 0.8, 0, 'model rule');
  check('Spending step: from 2055 60%', E.stepMul(h, 2060), 0.6, 0, 'model rule');
  check('Spending step: off when unticked', E.stepMul({ ...h, st1On: false, st2On: false }, 2060), 1, 0, 'model rule');
  const base = (h, a) => ({ h: { ...E.HD, startYear: 2026, infl: 0, rR: 0, rW: 0, adj: 0, two: false, hair: false, othAmt: 0, contrib: 0, ...h },
    a: { ...E.PA, sal: {}, hist: '', wrsOn: false, ...a }, b: { ...E.PB, sal: {}, hist: '', wrsOn: false } });
  const st = { spend: 80000, bal: 2e6, st1On: true, st1Y: 2045, st1P: 80, st2On: false, st2Y: 0, st2P: 65 };
  const R = E.calc(base(st, { by: 1966, stop: 2025, ssA: 70, plan: 95 })), R0 = E.calc(base({ ...st, st1On: false }, { by: 1966, stop: 2025, ssA: 70, plan: 95 }));
  const r = R.out.find(o => o.y === 2050), r0 = R0.out.find(o => o.y === 2050);
  check('Spending step: calc need in 2050 is 80% of base', r.need / r0.need, 0.8, 1e-9, 'model rule');
  check('Spending step: sustainable start rises with a later cut', E.sustainable(base(st, { by: 1966, stop: 2025, ssA: 70, plan: 95 })) > E.sustainable(base({ ...st, st1On: false }, { by: 1966, stop: 2025, ssA: 70, plan: 95 })) ? 1 : 0, 1, 0, 'model rule');
}
// Already retired: current payment grows with the annual adjustment but never drops below the floor; options still apply
{
  const h0 = { ...E.HD, startYear: 2026, two: true, infl: 0 };
  const mk = (o, hh = {}, plan = 95, bplan = 95) => { const h = { ...h0, ...hh };
    const A = E.person(h, { ...E.PA, by: 1958, bm: 1, stop: 2026, sal: { 2026: { m: 0 } }, hist: '', wrsOn: true, wrsRet: true, wrsCur: 2000, wrsFloor: 1800, wrsRetY: 2024, opt: 'life', plan, ...o }, CP);
    const B = E.person(h, { ...E.PB, by: 1960, bm: 1, stop: 2026, sal: { 2026: { m: 0 } }, hist: '', wrsOn: false, plan: bplan }, CP);
    A.h = h; B.h = h; E.link(A, B, true); E.link(B, A, true); return [A, B]; };
  let [A, B] = mk({}, { adj: -3 });
  check('Retired: this year pays the current amount', E.wrsPay(A, B, 2026, true), 24000, 0.01, 'entered amount');
  check('Retired: -3% a year stops at the $1,800 floor', E.wrsPay(A, B, 2030, true), 1800 * 12, 0.01, 'ETF: Core annuity cannot fall below the floor');
  [A, B] = mk({}, { adj: 2 });
  check('Retired: +2% a year compounds from the current amount', E.wrsPay(A, B, 2028, true), 2000 * 1.02 ** 2 * 12, 0.01, 'annual adjustment');
  // member dies at 75 (end of 2033); spouse lives on
  for (const [opt, share] of [['life', 0], ['c75', 0.75], ['c100', 1]]) {
    [A, B] = mk({ opt }, { adj: 0 }, 75);
    check(`Retired, ${opt}: survivor gets ${share * 100}% after the member dies`, E.wrsPay(A, B, 2035, true), 24000 * share, 0.01, ET4107);
  }
  // Life with 60 payments guaranteed, started January 2024, member dies end of 2026: beneficiary gets payments through December 2028
  [A, B] = mk({ opt: 'g60' }, { adj: 0 }, 68);
  check('Retired, 60 guaranteed: beneficiary paid through the guarantee', E.wrsPay(A, B, 2028, true), 24000, 0.01, ET4107);
  check('Retired, 60 guaranteed: nothing after it ends', E.wrsPay(A, B, 2029, true), 0, 0.01, ET4107);
}
// Pension value: SSA 2023 period life table reproduces SSA's published life expectancies; annuity cost behaves as it should
{
  const LT = 'SSA period life table 2023 (2026 Trustees Report)';
  for (const [sex, age, e] of [['m', 55, 25.73], ['m', 65, 18.12], ['m', 75, 11.42], ['m', 85, 6.04], ['f', 55, 29.01], ['f', 65, 20.66], ['f', 75, 13.10], ['f', 85, 7.02]])
    check(`Life expectancy ${sex === 'm' ? 'male' : 'female'} ${age}`, E.lifeExp(sex, age), e, 0.05, LT);
  const life = E.annCost(1000, 0, 0, 'life', 65, 'm', 0, 'u', false);
  check('Annuity at 0% interest, no increases = $1,000 x 12 x life expectancy', life / 12000, E.lifeExp('m', 65), 0.05, 'actuarial identity');
  const lifeC = E.annCost(1000, 0, 5, 'life', 65, 'm', 62, 'f', true), j100 = E.annCost(1000, 0, 5, 'c100', 65, 'm', 62, 'f', true), j75 = E.annCost(1000, 0, 5, 'c75', 65, 'm', 62, 'f', true);
  check('Joint 100% costs more than joint 75%, which costs more than life only', j100 > j75 && j75 > lifeC, true, 0, 'model rule');
  check('A 1.6% yearly increase raises the cost', E.annCost(1000, 1.6, 5, 'life', 65, 'm', 0, 'u', false) > E.annCost(1000, 0, 5, 'life', 65, 'm', 0, 'u', false), true, 0, 'model rule');
  check('60 payments guaranteed at 0%: at least 60 x $1,000', E.annCost(1000, 0, 0, 'g60', 95, 'm', 0, 'u', false) >= 60000, true, 0, 'model rule');
}
// Option tables are monotonic (sanity on transcription)
for (const k in E.OF) { let bad = 0; E.OF[k].forEach((row, j) => row.forEach((v, i) => { if (i && v > row[i - 1]) bad++; if (j && v < E.OF[k][j - 1][i]) bad++ })); check(`Option table ${k} monotonic`, bad, 0, 0, ET4107); }

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('\nFailures:\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
