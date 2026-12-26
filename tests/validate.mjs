// Validation tests for the WRS Retirement Calculator engine.
// Run with:  node tests/validate.mjs
// Tests combine published examples with independent arithmetic and model regressions.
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
const E = new Function(code + '\nreturn {wrsValue,lifeExp,annCost,surv,wrsPay,stepMul,defLimit,saveFor,ULT,ult,rmdAge,AWI,TM,COLA,OF,G60,G180,MPF,awi,tmax,qc,cola,fraM,sfraM,optFactor,lin,person,link,calc,sustainable,salRows,PA,PB,HD,ssOwn,ssSp,ssSurv};')();

let pass = 0, fail = 0; const fails = [];
const near = (a, b, tol) => Math.abs(a - b) <= tol;
function check(name, actual, expected, tol = 0, source = '') {
  const ok = typeof expected === 'number' ? near(actual, expected, tol) : actual === expected;
  if (ok) pass++; else { fail++; fails.push(`${name}: got ${actual}, expected ${expected}${source ? '  [' + source + ']' : ''}`); }
}
const H = (o = {}) => ({ ...E.HD, ...o });

// Synthetic inputs use the same zero-month convention as the browser.
const retired = {by:1961, bm:1, bday:2, stop:2026, sal:{2026:{m:0}}, sal0:0, savePct:0, wrsOn:false, hist:''};
const plan = (a={}, b=null, h={}) => ({
  h:H({startYear:2026, contrib:0, two:!!b, ...h}),
  a:{...E.PA, ...retired, ...a}, b:{...E.PB, ...retired, ...b}
});
const flat={infl:0,adj:0,rW:0,rR:0,contrib:0};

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
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 6, wrsOn: false, stop: 2025, hist: '2000, 50000', sal: {} });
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
  const X = E.person(H({ startYear: yr }), { ...E.PA, by, bm, bday: 15, wrsOn: false, ssA: early ? 62 : a, ssM: early ? 1 : 0, stop: yr - 1, hist: hist.join('\n'), sal: {} });
  check(`SSA max earner ${Y} age ${age}: AIME`, X.ss.aime, MAX[Y][age][0], 0, SSA_MAX);
  check(`SSA max earner ${Y} age ${age}: initial benefit`, X.ss.b0, MAX[Y][age][1], 0, SSA_MAX);
}

// Claim-age factors and spousal/survivor percentages
{
  const mk = (by, ssA, ssM = 0, extra = {}) => E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 6, bday: 15, wrsOn: false, ssA, ssM, stop: 2025, hist: '2000, 60000\n2001, 60000', sal: {}, ...extra });
  check('Worker at 62 (FRA 67): 70% of PIA', mk(1966, 62, 0, { bday: 2 }).ss.fac, 0.70, 1e-9, SSA_RED);  // born on the 2nd: 62 for the whole birthday month
  check('Worker at 62 and 1 month (FRA 67): 59 months early', mk(1966, 62, 1).ss.fac, 1 - (36 * 5 / 900 + 23 * 5 / 1200), 1e-9, SSA_RED);
  check('Worker at 70 (FRA 67): 124% of PIA', mk(1966, 70).ss.fac, 1.24, 1e-9, SSA_RED);
  check('Worker at 70 (born 1957, FRA 66y6m): 128%', mk(1957, 70).ss.fac, 1.28, 1e-9, SSA_RED);
  // Spouse with no earnings claims at 62 (60 months early) after the worker has filed: 32.5% of worker PIA
  const h = H({ startYear: 2026, two: true });
  const W = E.person(h, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2025, hist: Array.from({ length: 35 }, (_, i) => `${1985 + i}, 60000`).join('\n'), sal: {}, plan: 95 });
  const Sp = E.person(h, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 62, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 });
  W.h = h; Sp.h = h; E.link(Sp, W, true);
  const spY = Math.floor(Sp.ss.spAbs / 12), pctOfPia = Sp.ss.sp0 / (Math.floor(W.ss.piaAt(spY) * 10) / 10);
  check('Spouse at 62 (FRA 67): 32.5% of worker PIA', pctOfPia, 0.325, 0.002, SSA_RED);
  // Survivor benefits, end to end. Deceased worker born 1960 (FRA 67), died at 75; survivor born 1966 (survivor FRA 67), no own record.
  const hs = H({ startYear: 2026, two: true }), rec = Array.from({ length: 35 }, (_, i) => `${1985 + i}, 60000`).join('\n');
  const D62 = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 62, ssM: 1, stop: 2021, hist: rec, sal: {}, plan: 75 });
  const D67 = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2021, hist: rec, sal: {}, plan: 75 });
  const S62 = E.person(hs, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 62, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 });
  const S67 = E.person(hs, { ...E.PB, by: 1966, bm: 1, bday: 2, wrsOn: false, ssA: 67, ssM: 0, stop: 2025, hist: '', sal: {}, plan: 95 });
  const yr = 2040, pia = D67.ss.piaAt(yr);
  check('Survivor at survivor FRA gets 100% of deceased benefit (claimed at FRA)', E.ssSurv(S67, D67, yr) / 12, D67.ss.benAt(yr), 0.5, SSA_SURV);
  check('Survivor floor: deceased claimed early -> at least 82.5% of PIA', E.ssSurv(S67, D62, yr) / 12 / pia, 0.825, 0.0005, SSA_SURV);
  // Worker dies in 2027 (after claiming at 67); survivor turns 62 in Jan 2028 and starts then: 79.6% ($796 per $1,000 in SSA's chart)
  const Dearly = E.person(hs, { ...E.PA, by: 1960, bm: 6, bday: 15, wrsOn: false, ssA: 67, ssM: 0, stop: 2021, hist: rec, sal: {}, plan: 67 });
  check('Survivor at 62, born 1962+: $796 per $1,000', E.ssSurv(S62, Dearly, 2030) / 12 / Dearly.ss.benAt(2030), 0.796, 0.0006, SSA_SURV);
}

/* ---------------- WRS ---------------- */
const ET4107 = 'ETF ET-4107', ET8901 = 'ETF ET-8901';
// ET-4107 regular payment sample: FAE $2,500, 5 yrs pre-2000 + 20 yrs after, age 59 -> life-only $971.64
{
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1967, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1990, pre: 5, post: 20, past: '30000,30000,30000', wrsA: 59, wrsM: 0, stop: 2025, hist: '', sal: {}, mpBal: 0, acBal: 0, acAmt: 0 });
  check('ET-4107 sample: FAE', X.wr.fae, 2500, 0.001, ET4107);
  check('ET-4107 sample: age 59 reduction factor (25 yrs)', X.wr.f, 0.952, 0.0005, ET4107);
  check('ET-4107 sample: life-only formula benefit', X.wr.formula, 971.64, 0.01, ET4107);
  check('ET-4107 sample: J&S 100% factor, member 59, survivor 53', E.optFactor('c100', 59, 53).f, 0.871, 1e-9, ET4107);
  check('ET-4107 sample: J&S 100% amount on $1,028.74', +(1028.74 * E.optFactor('c100', 59, 53).f).toFixed(2), 896.03, 0.01, ET4107);
}
// ET-4107 age reduction chart, General (every printed cell, ages 55-65)
const CHART = { 5: [.584, .632, .680, .720, .760, .800, .840, .880, .920, .960, 1], 10: [.648, .696, .744, .776, .808, .840, .872, .904, .936, .968, 1], 15: [.712, .760, .808, .832, .856, .880, .904, .928, .952, .976, 1], 20: [.776, .824, .872, .888, .904, .920, .936, .952, .968, .984, 1], 25: [.840, .888, .936, .944, .952, .960, .968, .976, .984, .992, 1], 29: [.891, .939, .987, .989, .990, .992, .994, .995, .997, .998, 1], 30: [.904, .952, 1, 1, 1, 1, 1, 1, 1, 1, 1] };
for (const svc in CHART) CHART[svc].forEach((v, i) => {
  const age = 55 + i, X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 2026 - age, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1990, pre: 0, post: +svc, past: '60000', wrsA: age, wrsM: 0, stop: 2025, hist: '', sal: {} });
  check(`Age reduction ${age} with ${svc} yrs`, Math.round(X.wr.f * 1000) / 1000, v, 0.0011, ET4107);
});
// Money purchase sample: $10,600 at age 34, 5% to 55 -> $29,521 x .00538 = $158.82
check('Money purchase factor age 55', E.MPF[5], 0.00538, 0, ET4107);
check('Money purchase sample at 5% ($29,521 x age-55 factor)', +(29521 * E.lin(E.MPF, 55, 50)).toFixed(2), 158.82, 0.005, ET4107);
// Formula max and protective rules
{
  const X = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1961, bm: 1, wrsOn: true, wrsAuto: false, cat: 'gen', hire: 1985, pre: 15, post: 30, past: '60000,60000,60000', wrsA: 65, stop: 2025, hist: '', sal: {} });
  check('General cap: 70% of FAE', X.wr.raw / X.wr.fae, 0.70, 1e-9, ET8901);
  const P = E.person(H({ startYear: 2026 }), { ...E.PA, by: 1974, bm: 1, wrsOn: true, wrsAuto: false, cat: 'pro', hire: 2000, pre: 0, post: 20, past: '60000,60000,60000', wrsA: 52, stop: 2025, hist: '', sal: {} });
  check('Protective: 0.4%/month before 54 (age 52 -> 0.904)', P.wr.f, 1 - 0.004 * 24, 1e-9, ET8901);
  check('Protective multiplier 2.0% (20 yrs -> 40%)', P.wr.mult, 40, 1e-9, ET8901);
}
// Vesting: hired on/after July 1, 2011 needs 5 years; earlier hires vested
{
  const v = (hire, post) => E.person(H({ startYear: 2026 }), { ...E.PA, by: 1966, bm: 1, wrsOn: true, wrsAuto: false, hire, pre: 0, post, past: '50000', wrsA: 60, stop: 2025, hist: '', sal: {} }).wr.vested;
  check('Vesting: 2015 hire with 4 yrs not vested', v(2015, 4), false, 0, ET8901);
  check('Vesting: 2015 hire with 5 yrs vested', v(2015, 5), true, 0, ET8901);
  check('Vesting: 2005 hire with 2 yrs vested', v(2005, 2), true, 0, ET8901);
}
// Additional contributions: annuity certain uses ETF’s published $10.55 per $1,000 for 120 months
{
  const X = E.person(H({ startYear: 2026, infl: 0 }), { ...E.PA, by: 1961, bm: 1, wrsOn: true, wrsAuto: false, hire: 1990, pre: 5, post: 25, past: '60000', wrsA: 65, stop: 2025, hist: '', sal: {}, acBal: 100000, acAmt: 0, acRate: 0, acPay: 'certain', acN: 120 });
  check('Additional contributions: annuity certain 120 months on $100,000', X.wr.acCert, 1055, 0.01, 'ET-4117 p. 10');
}
// WRS start: right after the last month worked (default), but never before the minimum age
{
  const st = (by, stop, m, cat = 'gen') => { const X = E.person(H({ startYear: 2026 }), { ...E.PA, by, bm: 3, wrsOn: true, wrsAuto: true, cat, hire: 2000, pre: 0, post: 20, past: '60000', stop, hist: '', sal: { [stop]: { m } } }); return [X.wr.sy, X.wr.smi, X.wr.ageM]; };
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
  const solo = pre => E.calc(plan({by:1966,stop:2025,ssA:70,plan:90},null,
    {...flat,spend:50000,tax:20,preTax:pre,bal:1e6})).out[0].wd;
  check('All-Roth savings: withdrawal equals spending (no tax)', solo(0), 50000, 0.01, 'Roth withdrawals are tax-free');
  check('All pre-tax savings at 20%: withdrawal grossed up to $62,500', solo(100), 62500, 0.01, 'pre-tax withdrawals are taxable');
  check('Half pre-tax at 20%: effective 10%, withdrawal $55,555.56', solo(50), 50000 / 0.9, 0.01, 'only the pre-tax share is taxed');
  // A stops in January. B earns $100k, saves 10% and works all year.
  const R = E.calc(plan({by:1964,sal0:60000,sal:{2026:{m:1}},ssA:70,plan:90},
    {by:1970,stop:2030,sal0:100000,raise:0,savePct:10,ssA:70,plan:90,sal:{}},
    {...flat,spend:80000,tax:15,incTax:20,preTax:100,bal:5e5}));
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
  const worker={by:1975,bm:6,bday:15,stop:2036,sal0:120000,savePct:10,sal:{},hist:'2000, 60000',plan:92};
  const partner={by:1975,bm:9,bday:15,sal:{},plan:80};
  const h={spend:80000,bal:300000};
  const solo=E.calc(plan(worker,null,h)),duo=E.calc(plan(worker,partner,h));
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
  const retiree={by:1966,stop:2025,ssA:70};
  const steady=plan(retiree,null,{...flat,spend:80000,bal:2e6});
  const cut=plan(retiree,null,{...steady.h,...h,st2On:false});
  const need=s=>E.calc(s).out.find(r=>r.y===2050).need;
  check('Spending step: calc need in 2050 is 80% of base', need(cut)/need(steady), 0.8, 1e-9, 'model rule');
  check('Spending step: sustainable start rises with a later cut', Number(E.sustainable(cut)>E.sustainable(steady)), 1, 0, 'model rule');
}
// Already retired: current payment grows with the annual adjustment but never drops below the floor; options still apply
{
  const h0 = { ...E.HD, startYear: 2026, two: true, infl: 0 };
  const mk = (o, hh = {}, plan = 95, bplan = 95) => { const h = { ...h0, ...hh };
    const A = E.person(h, { ...E.PA, by: 1958, bm: 1, stop: 2026, sal: { 2026: { m: 0 } }, hist: '', wrsOn: true, wrsRet: true, wrsCur: 2000, wrsFloor: 1800, wrsRetY: 2024, opt: 'life', plan, ...o });
    const B = E.person(h, { ...E.PB, by: 1960, bm: 1, stop: 2026, sal: { 2026: { m: 0 } }, hist: '', wrsOn: false, plan: bplan });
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

const general = {wrsOn:true, hire:2000, post:25, past:'30000,30000,30000', opt:'life'};
const options = ['life','g60','g180','c75','c100','r25','c180'];
const et4117 = 'ETF ET-4117, pp. 9–10';
// Published examples A-C normalized to $1,000 life only, excluding additional contributions.
for (const [age,other,amounts] of [
  [57,53,[1000,998,982,916,892,930,891]],
  [60,59,[1000,997,975,920,896,941,895]],
  [65,65,[1000,996,968,934,914,969,911]]
]) options.forEach((opt,i)=>{
  const w=E.calc(plan({...general,by:2026-age,opt},{by:2026-other})).A.wr;
  check('ETF ages '+age+'/'+other+' '+opt,1000*w.m0/w.base,amounts[i],0.01,et4117);
});
{
  const input=plan({...general,mpBal:1010/.00641,mpInt:0});
  check('Money purchase wins life only',E.calc(input).A.wr.m0,1010,.01);
  check('Formula wins the 180 guarantee',E.calc(input,{a:{opt:'g180'}}).A.wr.m0,968,.01);
  for(const [post,f] of [[25,.988],[24,.987]]){
    const w=E.calc(plan({...general,cat:'pro',post,opt:'g180'})).A.wr;
    check('Protective formula cap, service '+post,w.optF,f,1e-9,ET4107);
  }
  const paid=options.map(opt=>E.calc(plan({...general,opt,plan:80},{plan:81})).out.reduce((s,r)=>s+r.wa/r.F,0));
  check('65/65, plan to 80/81, highest real total',options[paid.indexOf(Math.max(...paid))],'r25');
}

{
  const bridge=plan({...general,stop:2030,sal0:30000,sal:{2027:{w:false},2028:{w:false},2029:{w:false},2030:{w:false}},wrsAuto:false,wrsA:66});
  check('Private employment does not delay annuity',E.calc(bridge).A.wr.sy,2027);
  for(const [hireM,vested] of [[6,true],[7,false]]){
    check('2011 vesting month '+hireM,E.calc(plan({...general,post:4,hire:2011,hireM})).A.wr.vested,vested);
  }
  check('Legacy 2011 hire requires timing',!!E.calc(plan({...general,post:4,hire:2011})).incomplete,true);
  const bal={...general,mpBal:500000,acBal:100000};
  const jan=E.calc(plan(bal)).A.wr;
  check('January start, no unearned interest',jan.mp,3205,.01);
  check('January start, no additional interest',jan.acBal,100000,.01);
  const july=E.calc(plan({...bal,wrsAuto:false,wrsA:65,wrsM:6})).A.wr;
  check('Six months at statutory 5%',july.acBal,102500,.01);
  const table=[43.82,29.92,22.98,18.82,16.05,14.08,12.61,11.46,10.55,9.81,9.19,8.67,8.23,7.85];
  table.forEach((expected,i)=>{
    const acN=24+12*i;
    check('ETF annuity certain '+acN,E.calc(plan({...general,acBal:1000,acN,acPay:'certain'})).A.wr.acCert,expected,.001,et4117);
  });
  const small={...general,by:1962,hire:2020,post:7,stop:2027,sal:{2027:{m:0}}};
  const r=E.calc(plan(small,null,{...flat,startYear:2027}));
  check('2027 $280 below minimum',r.out[0].wa,0);
  check('Unknown mandatory payout',!!r.incomplete,true);
  check('Confirmed mandatory payout',E.calc(plan({...small,wrsLump:42000},null,{...flat,startYear:2027})).out[0].lump,42000);
  const late={...general,plan:66,wrsAuto:false,wrsA:70,opt:'c100'};
  const d=E.calc(plan(late,{},flat));
  check('No annuity election after death',d.out[5].wa,0);
  check('Without death benefit quote, plan incomplete',!!d.incomplete,true);
  check('Death payment credited once',E.calc(plan({...late,deathBenefit:40000},{},flat)).out.reduce((s,r)=>s+r.lump,0),40000);
  check('Future Core floor',E.calc(plan(general,null,{adj:-2})).out[10].wa,12000,.01);
  for(const [opt,f] of [['c75',1],['c100',1],['c180',.911],['r25',.969*.75]]){
    check('Named survivor dies first '+opt,E.calc(plan({...general,opt},{plan:66},flat)).out[2].wa,12000*f,.01);
  }
  const ex=E.calc(plan({...general,by:1946,wrsRet:true,wrsRetY:2010,wrsCur:2000,opt:'g180'},null,flat));
  check('Expired 180-payment guarantee',E.wrsValue(ex.A,ex.B,false,ex.h).cost,E.annCost(2000,0,5,'life',80,'u',0,'u',false),.01);
}

// Only the member whose covered work changed needs a different ETF quote.
{
  const worker={...general,hire:2021,post:5,past:'21000,21000,21000',sal0:21000,raise:0,sal:{},wrsLump:42000};
  const quoted=plan(worker,null,flat),original=JSON.stringify(quoted);
  for(const stop of [2027,2028]){
    check('Changed stop year needs a new quote '+stop,E.sustainable(quoted,{a:{stop}}),null);
    check('Stale quote excluded '+stop,E.calc(quoted,{a:{stop}}).out.some(r=>r.lump>0),false);
  }
  check('Changed WRS salary needs a new quote',E.sustainable(quoted,{a:{bump:10000}}),null);
  check('New monthly pension needs no quote',E.calc(quoted,{a:{bump:100000}}).out[1].wa>0,true);
  check('Private work after WRS keeps quote',E.calc(plan({...worker,sal:{2027:{w:false}}},null,flat),{a:{stop:2027}}).out[1].lump,42000);
  check('Other worker keeps original quote',E.calc(plan(worker,{},flat),{b:{stop:2027}}).out[1].lump,42000);
  check('Trials preserve entered plan',JSON.stringify(quoted),original);
  check('Original quote deposited once',E.calc(quoted).out.reduce((t,r)=>t+r.lump,0),42000);
  const death=plan({...worker,plan:66,wrsAuto:false,wrsA:70,deathBenefit:18000},{},flat);
  check('Working through death needs a new quote',E.sustainable(death,{a:{stop:2027}}),null);
  check('Claim age leaves death quote intact',E.calc(death,{a:{ssA:70}}).out[2].lump,18000);
}

const historyOf=(n,amt=50000)=>Array.from({length:n},(_,k)=>(2026-n+k)+', '+amt).join('\n');
{
  const nine={by:1959,ssA:67,hist:historyOf(9)};
  const short=E.calc(plan(nine,null,{bal:0,spend:8000}));
  check('36 credits no own benefit',short.out[0].sa,0);
  check('36 credits no phantom spending',short.dep,2026);
  const almost={...nine,hist:'2016, 4000\n'+nine.hist};
  check('39 credits',E.calc(plan(almost)).A.ss.credits,39);
  check('39 credits no own benefit',E.calc(plan(almost)).A.ss.b0,0);
  const full={...nine,hist:historyOf(10)};
  check('40 credits permits own payment',E.calc(plan(full)).out[0].sa>0,true);
  const later=E.calc(plan({...nine,stop:2027,sal0:30000,sal:{2026:{s:false}}}));
  check('Future credits cannot pay in 2026',later.out[0].sa,0);
  check('Fourth credit in October 2027',later.out[1].sa,later.A.ss.benAt(2027)*3,.01);
  check('Benefit after insured',later.out[2].sa>0,true);
  const spouse=E.calc(plan(nine,full));
  check('36 credits may receive unreduced spouse benefit',spouse.out[0].sa,Math.floor(spouse.B.ss.piaAt(2026)/2)*12,.01);
  const work=stop=>E.calc(plan({...nine,hist:historyOf(12,30000),stop,sal0:100000,raise:0,sal:{}},{by:1959,ssA:67}));
  const a=work(2026),b=work(2029);
  check('Same 2026 spouse payment regardless of later work',b.out[0].sb,a.out[0].sb,.01);
  check('No 2026 wages in initial spouse payment',b.out[0].sb,502*12,0,'Half the $1,005.80 PIA before delayed credits');
  check('Same 2027 recomputation regardless of later work',b.out[1].sa,a.out[1].sa,.01);
  check('2026 wages credited in 2027',b.out[1].sa/12,1234);
  const early=E.calc(plan({by:1960,ssA:62,plan:67,hist:historyOf(35)},{by:1966,ssA:62},flat));
  check('Early worker and early survivor together',early.out[2].sb/12/early.A.ss.piaAt(2028),.796,.0006,'SSA RS 00615.320');
  const deceased=E.calc(plan({...nine,stop:2030,plan:67,sal:{},sal0:50000},{}));
  check('No credits after death',deceased.A.ss.credits,40);
}

{
  const earn={...general,stop:2027,sal0:100000,raise:0,sal:{},by:1962};
  const both=plan({sal0:60000,sal:{}},earn,{...flat,incTax:20});
  const covered=E.calc(both),other=E.calc(both,{b:{wrsOn:false}});
  check('2027 required WRS paycheck difference',other.out[1].netPay-covered.out[1].netPay,5800,.01);
  check('Required WRS is not personal savings',covered.out[1].contrib,0);
  const h={...flat,spend:0,tax:20,bal:100000};
  const a=E.calc(plan({by:1953},null,h));
  for(const r of a.out.slice(0,2))check('RMD age '+r.aA,r.rmd,3773.58,.01,'IRS Table III');
  check('Reinvested amount outside pre-tax',a.out[0].otherBal,3018.87,.01);
  const r=E.calc(plan({by:1953,plan:73},{by:1953},{...h,ownA:70})).out[1];
  check('Survivor inherits remaining pre-tax',r.preA,0);
  check('Inherited pre-tax balance after RMD',r.preB,100000-2*100000/26.5,.01);
  // At 73 and 69, only the first owner's $56,000 is subject to an RMD.
  const [first,next]=E.calc(plan({by:1953,plan:73},{by:1957},{...h,preTax:70,ownA:80})).out;
  check('Older owner RMD on $56,000',first.rmd,2113.21,.01);
  check('Older owner after withdrawal',first.preA,53886.79,.01);
  check('Younger owner has no RMD',first.preB,14000,.01);
  check('Tax on forced distribution',first.rmdTax,422.64,.01);
  check('Other balance after reinvestment',first.otherBal,31690.57,.01);
  check('Survivor receives both remaining balances',next.preB,67886.79,.01);
  check('Survivor below RMD age',next.rmd,0);
  const flows=E.calc(plan({by:1953,plan:77},{by:1957},{...h,spend:1800,preTax:70,ownA:80,rR:5}));
  let start=h.bal;
  for(const r of flows.out){
    const expected=start*1.05+(r.contrib+r.lump+r.surplus-r.wd-r.rmdTax)*1.025;
    check('Cash flow reconciliation '+r.y,r.bal,expected,.01);
    check('Owner balances '+r.y,r.preA+r.preB+r.otherBal,r.bal,.01);
    start=r.bal;
  }
  const rich=plan({by:1956,plan:89},null,{...flat,preTax:0,bal:1e7});
  for(const spend of [90000,160000])check('Independent search '+spend,E.sustainable({...rich,h:{...rich.h,spend}}),500000,.01);
  check('Below maximum',E.calc(rich,{spend:499999}).dep,null);
  check('Above maximum',E.calc(rich,{spend:500001}).dep,2045);
  check('No retirement period',E.sustainable(plan({plan:65,sal0:50000,sal:{}})),null);
  check('Zero spending requirement',E.sustainable(plan({},null,{st1On:true,st1Y:2026,st1P:0})),null);
  check('No maximum on incomplete plan',E.sustainable(plan({...general,post:4,hire:2011})),null);
}

{
  for(const [year,lo,hi] of [[2026,278,577],[2027,289,601]]){
    const at=monthly=>E.calc(plan({...general,by:year-65,stop:year,sal:{[year]:{m:0}},past:String(monthly*30)},null,{...flat,startYear:year}));
    check('Below minimum '+year,at(lo-1).incomplete,true);
    check('At minimum '+year,at(lo).out[0].wa,lo*12,.01);
    check('Lump sum option below maximum '+year,at(hi-1).A.warn.some(s=>s.includes('may also')),true);
    check('Monthly only above maximum '+year,at(hi+1).A.warn.some(s=>s.includes('may also')),false);
  }
  const ac=E.calc(plan({...general,opt:'g180',acBal:100000}));
  check('Additional life annuity uses actual age',ac.A.wr.m0,968+641*.955,.01);
  const half=E.calc(plan({sal0:60000,sal:{2026:{m:6}}},null,{...flat,preTax:0,spend:20000,bal:100000}));
  check('June retirement needs six months',half.out[0].need,10000,.01);
  check('June retirement first closing balance',half.out[0].bal,90000,.01);
  const restricted=E.calc(plan({...general,opt:'c100'},{plan:70},flat));
  check('Death after five-year window',restricted.out[6].wa,914*12,.01);
  const later=E.calc(plan({...general,wrsAuto:false,wrsA:69,plan:66,acBal:20000,acPay:'lump',acLumpA:70,deathBenefit:32000},{},flat));
  check('No second payment on death quote',later.out.reduce((s,r)=>s+r.lump,0),32000);
  const pre=E.calc(plan({by:1968,plan:58,hist:historyOf(9)}, {by:1964,ssA:62},flat));
  check('Insured worker who dies at 58 with 36 credits',pre.out[1].sb>0,true);
  const zero=E.calc(plan({...general,post:4,hire:2011,hireM:6.5,past:"90000"}));
  check('Fractional hire month is unresolved',zero.incomplete,true);
  const mid=E.calc(plan({...general,sal0:0,sal:{2026:{m:0}},wrsA:65,wrsM:6,wrsAuto:false,opt:'g60',plan:65},{},flat));
  check('July start pays six guaranteed months in last year',mid.out[5].wa,mid.A.wr.m0*6,.01);
}

{
  const earlyDeath=plan({...general,by:1976,stop:2032,sal:{},plan:50,sal0:50000,deathBenefit:10000},{},flat);
  const r=E.calc(earlyDeath);
  check('Death stops sole paycheck and starts household need',r.out[1].retM,12);
  check('Active member before minimum age, death payment goes to survivor',r.out[1].lump,10000);
  const missing=E.calc(plan({...general,by:1976,stop:2032,sal:{},plan:50,sal0:50000},{},flat));
  check('Active death below minimum needs account quote',missing.A.warn.some(msg=>msg.includes('employee and employer')),true);
  const special=E.calc(plan({...general,by:1961,stop:2032,sal:{},plan:65,sal0:50000},{},flat));
  check('Active death above minimum needs special comparison',special.A.warn.some(msg=>msg.includes('special death')),true);
  const idle=E.calc(plan({...general,by:1961,plan:66,wrsAuto:false,wrsA:70},{},flat));
  check('Inactive member needs employee-only quote',idle.A.warn.some(msg=>msg.includes('excludes employer')),true);
  const funding=E.calc(plan({...general,acBal:10000,acPay:'lump',acLumpA:65},null,{...flat,bal:0,tax:20,spend:9600}));
  check('Separate additional lump sum paid net once',funding.out[0].otherBal,8000,.01);
  const delays=E.calc(plan({...general,wrsAuto:false,wrsA:68,mpBal:500000,acBal:1e5,acRate:5,mpInt:5}));
  check('Three full crediting years without work',delays.A.wr.acBal,115762.50,.01);
  check('Money purchase continues across gap',delays.A.wr.mp,500000*1.05**3*.00691,.01);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('\nFailures:\n' + fails.map(f => '  - ' + f).join('\n')); process.exit(1); }
