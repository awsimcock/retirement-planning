// Run with node --test tests/privacy.mjs. Use only invented household data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDecipheriv, pbkdf2Sync, webcrypto } from 'node:crypto';

const page = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const html = page('index.html');
function between(start, end) {
  const first = html.indexOf(start), last = html.indexOf(end, first);
  assert.ok(first >= 0 && last > first, 'missing code markers');
  return html.slice(first, last);
}
// Exercise the production functions with isolated storage and just the controls they touch.
const create = new Function('crypto', 'localStorage', '$', 'confirm', 'window',
  between('const AWI', '/* ---------- formatting') +
  between('/* ---------- scenario data', "$('#cpy').onclick") + `
  function syncInputs(){save()}
  initStorage();
  return {get plan(){return S}, snapshot, readPlan, loadPlan, save, protectFile, readProtected, unlockFile};`);
const key = 'wrs-ss-couple.v1';
function app(initial = null, consent = true) {
  const controls = {}, $ = id => controls[id] ??= {};
  const storage = {
    value: initial, writes: 0,
    getItem(k) { assert.equal(k,key); return this.value; },
    setItem(k,v) { assert.equal(k,key); this.value = v; this.writes++; },
    removeItem(k) { assert.equal(k,key); this.value = null; }
  };
  const api = create(webcrypto,storage,$,()=>consent,{addEventListener(){}});
  return {api, storage, $, remember(on = true) { $('#remember').checked = on; $('#remember').onchange(); }};
}

test('no automatic storage on first use or edits', () => {
  const {api,storage,$} = app();
  api.plan.a.name = 'Private'; api.save();
  assert.equal(storage.writes,0);
  assert.equal($('#remember').checked,false);
});

test('opt-in remembers edits, deletion retains the working copy and stops rewrites', () => {
  const {api,storage,remember} = app();
  remember(); api.plan.a.name = 'Ava'; api.save();
  const next = app(storage.value);
  assert.equal(next.api.plan.a.name,'Ava');
  assert.equal(next.$('#remember').checked,true);
  next.remember(false); next.api.save();
  assert.equal(next.storage.value,null);
  assert.equal(next.api.plan.a.name,'Ava');
});

test('old saves stay private until opened, then require opt-in', () => {
  const old = JSON.stringify({h:{wageTax:28},a:{by:1968,name:'Lia'},b:{by:1974}});
  const {api,storage,$,remember} = app(old);
  assert.equal(api.plan.a.name,'You');
  $('#restore').onclick();
  assert.equal(api.plan.a.name,'Lia');
  assert.equal(api.plan.h.incTax,20.4);
  assert.equal(api.plan.a.wrsAuto,false);
  api.save(); assert.equal(storage.value,old);
  remember(); assert.equal(app(storage.value).api.plan.a.name,'Lia');
});

test('cancelled replacement and deletion preserve even unreadable records', () => {
  const {storage,$,remember} = app('unreadable',false);
  $('#restore').onclick(); remember(); $('#forget').onclick();
  assert.equal(storage.value,'unreadable');
  assert.equal($('#remember').checked,false);
});

test('storage failures are visible and stop autosave', () => {
  const {api,storage,$,remember} = app();
  remember(); const first = storage.value;
  storage.setItem = () => { throw Error('quota'); };
  api.plan.a.name = 'New'; api.save();
  assert.equal($('#remember').checked,false);
  assert.match($('#storageMsg').textContent,/Couldn’t save/);
  storage.removeItem = () => { throw Error('denied'); };
  $('#forget').onclick();
  assert.equal(storage.value,first);
  assert.match($('#storageMsg').textContent,/Couldn’t delete/);
});

test('a stale tab cannot restore a deleted plan or overwrite a newer one on the next edit', () => {
  for (const current of [null,'changed']) {
    const {storage,api,remember,$} = app();
    remember(); storage.value = current; api.save();
    assert.equal(storage.value,current);
    assert.equal($('#remember').checked,false);
  }
});

test('current and earlier single-person plans retain entered values', () => {
  const {api} = app();
  const plan = {by:1961,bal:'200000',sal:{2026:{m:'6',w:false}},hist:'1987, 30000'};
  const legacy = api.readPlan(plan);
  assert.equal(legacy.h.two,false);
  assert.equal(legacy.h.bal,plan.bal);
  assert.deepEqual(legacy.a.sal,plan.sal);
  assert.equal(legacy.a.hist,plan.hist);
  api.loadPlan(legacy);
  const reopened = api.readPlan({app:'wrs-retirement-calculator',version:1,...api.snapshot()});
  assert.deepEqual(reopened.a,legacy.a);
  assert.deepEqual(reopened.h,legacy.h);
});

test('only included people and known fields reach the saved representation', () => {
  const {api,storage,remember} = app();
  const plan = api.snapshot();
  plan.b.name = 'Hidden'; plan.b.hist = '2000, 12345'; plan.h.two = false;
  plan.extra = plan.a.extra = plan.h.extra = 'Unknown';
  plan.a.sal = {2026:{m:6,extra:'Unknown'}};
  api.loadPlan(api.readPlan(plan)); remember();
  assert.deepEqual(api.snapshot().b,{});
  assert.doesNotMatch(storage.value,/Hidden|12345|Unknown/);
  api.plan.h.two = true;
  assert.equal(api.snapshot().b.name,'Hidden');
});

test('invalid inputs and unsupported versions leave the plan unchanged', () => {
  const {api} = app(), initial = api.plan;
  for (const o of [null,{}, {...initial,h:{...initial.h,startYear:-100000}}, {h:{},a:{by:1970},b:{}}, {by:2000,sal:{2026:null}},
                   {...initial,version:2,app:'wrs-retirement-calculator'}]) {
    assert.throws(()=>api.loadPlan(api.readPlan(o)));
    assert.equal(api.plan,initial);
  }
});

test('rejected and cancelled imports preserve the working plan, saved copy and consent', () => {
  const {api,storage,remember,$} = app();
  api.plan.sample = false; api.plan.a.name = 'Saved'; remember();
  const saved = storage.value;
  api.plan.a.name = 'Working';
  const working = structuredClone(api.plan);
  for (const field of ['opt','sex','saveMode','cat','acPay']) {
    const bad = structuredClone(working);
    bad.a[field] = 'unknown';
    assert.throws(()=>api.loadPlan(api.readPlan(bad)), /unsupported/i);
    assert.deepEqual(api.plan,working);
    assert.equal(storage.value,saved);
    assert.equal($('#remember').checked,true);
  }
  const next = app(saved,false);
  assert.equal(next.api.loadPlan(working),false);
  assert.equal(next.api.plan.a.name,'Saved');
  assert.equal(next.storage.value,saved);
  assert.equal(next.$('#remember').checked,true);
});

test('invalid browser records stay recoverable and valid incomplete plans still open', () => {
  const invalid = JSON.stringify({remembered:2,a:{by:1961,opt:'unknown'},b:{by:1965},h:{two:true}});
  const {api,storage,$} = app(invalid);
  assert.equal($('#remember').checked,false);
  $('#restore').onclick();
  assert.equal(storage.value,invalid);
  assert.equal(api.plan.sample,true);
  const plan = api.snapshot();
  plan.a = {...plan.a,by:1961,hire:2011,post:4,stop:plan.h.startYear,sal0:0,hireM:''};
  assert.equal(api.loadPlan(api.readPlan(plan)),true);
  assert.equal(api.plan.a.hireM,'');
  const small = structuredClone(plan);
  Object.assign(small.a,{hire:2000,post:5,past:'12000',wrsLump:''});
  assert.equal(api.loadPlan(api.readPlan(small)),true);
  assert.equal(api.plan.a.wrsLump,'');
});

const password = 'An invented passphrase 🔑';
test('protected files round-trip Unicode, use fresh randomness and pause plaintext storage', async () => {
  const {api,storage,remember,$} = app();
  remember(); const prior = storage.value;
  const plan = api.readPlan(api.snapshot()); plan.a.name = 'Zoë'; plan.b.name = '李';
  const json = JSON.stringify(plan);
  const one = await api.protectFile(json,password), two = await api.protectFile(json,password);
  assert.deepEqual(Object.keys(one),['format','salt','iv','data']);
  for (const k of ['salt','iv','data']) assert.notEqual(one[k],two[k]);
  api.loadPlan(await api.unlockFile(api.readProtected(one),password),true);
  assert.deepEqual(api.plan,plan);
  assert.equal($('#remember').checked,false);
  assert.equal($('#protect').checked,true);
  api.save(); assert.equal(storage.value,prior);
});

test('Node crypto independently reads the Web Crypto v1 file', async () => {
  const {api} = app(), json = JSON.stringify(api.snapshot());
  const file = await api.protectFile(json,password);
  const bytes = k => Buffer.from(file[k],'base64');
  const secret = pbkdf2Sync(password,bytes('salt'),600000,32,'sha256');
  const reader = createDecipheriv('aes-256-gcm',secret,bytes('iv'));
  reader.setAAD(Buffer.from('wrs-retirement-calculator/encrypted/v1'));
  reader.setAuthTag(bytes('data').subarray(-16));
  assert.equal(Buffer.concat([reader.update(bytes('data').subarray(0,-16)),reader.final()]).toString(),json);
});

test('wrong password, damaged data and invalid headers cannot replace the current plan', async () => {
  const {api} = app(), initial = api.plan;
  const file = await api.protectFile(JSON.stringify(api.snapshot()),password);
  for (const change of [{format:'v2'},{salt:''},{iv:'!'},{data:'AA=='},{iterations:1}])
    assert.throws(()=>api.readProtected({...file,...change}));
  const parsed = api.readProtected(file);
  await assert.rejects(api.unlockFile(parsed,'wrong'));
  parsed.data[0] ^= 1;
  await assert.rejects(api.unlockFile(parsed,password));
  assert.equal(api.plan,initial);
});

test('external scripts require an integrity pin and anonymous CORS', async () => {
  const pin = /^sha384-[A-Za-z0-9+/]{64}$/;
  for (const name of ['index.html','guide.html','changelog.html']) {
    const src = page(name);
    assert.doesNotMatch(src,/fonts\.googleapis|fonts\.gstatic|window\.claude/);
    const scripts = src.match(/<script\b[^>]*\bsrc\s*=[^>]*>/gi) || [];
    assert.equal(scripts.length,name==='index.html'?0:1);
    for (const tag of scripts) {
      const attrs = Object.fromEntries([...tag.matchAll(/(\w+)\s*=\s*["']([^"']+)["']/g)].map(([,k,v])=>[k,v]));
      assert.equal(attrs.src,'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js');
      assert.match(attrs.integrity,pin);
      assert.equal(attrs.crossorigin,'anonymous');
    }
  }
  const scripts = [];
  const document = {createElement:()=>({}),head:{append(script){scripts.push(script);script.onload()}}};
  const load = new Function('document',between('/* ---------- PDF report', 'function svgPng') +
    'return async () => {await loadJs(JSPDF); await loadJs(ATAB)}')(document);
  await load();
  assert.deepEqual(scripts.map(s=>s.src),[
    'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
    'https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js'
  ]);
  for (const script of scripts) {
    assert.match(script.integrity,pin);
    assert.equal(script.crossOrigin,'anonymous');
  }
});
