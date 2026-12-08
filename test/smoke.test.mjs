import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchSecFilings, normalizeSecFilings, padCik } from '../src/edgar_client.js';
import { computeEffectiveMaxItems, sliceToChargedCount } from '../src/freemium.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ACTOR_ROOT = path.resolve(__dirname, '..');

// 1. Verify schemas, LICENSE & ignore files
const actorJson = JSON.parse(fs.readFileSync(path.join(ACTOR_ROOT, '.actor', 'actor.json'), 'utf8'));
assert.equal(actorJson.permissions, 'LIMITED_PERMISSIONS');
assert.equal(actorJson.defaultMemoryMbytes, 256);
assert.ok(fs.existsSync(path.join(ACTOR_ROOT, '.actor', 'dataset_schema.json')));
assert.ok(fs.existsSync(path.join(ACTOR_ROOT, 'LICENSE')));
for (const f of ['.gitignore', '.dockerignore', '.actorignore']) {
  assert.ok(fs.existsSync(path.join(ACTOR_ROOT, f)), `${f} must exist`);
}

const inputSchema = JSON.parse(fs.readFileSync(path.join(ACTOR_ROOT, '.actor', 'input_schema.json'), 'utf8'));
for (const [field, spec] of Object.entries(inputSchema.properties || {})) {
  assert.ok('default' in spec, `Missing default on ${field}`);
  assert.ok('prefill' in spec, `Missing prefill on ${field}`);
}

// 2. Verify CIK padding & normalization
assert.equal(padCik('320193'), '0000320193');
const normalized = normalizeSecFilings({
  cik: '320193',
  name: 'Apple Inc.',
  tickers: ['AAPL'],
  filings: {
    recent: {
      form: ['10-K', '4', '8-K'],
      filingDate: ['2026-11-01', '2026-10-15', '2026-10-01'],
      reportDate: ['2026-09-28', '2026-10-15', '2026-10-01'],
      accessionNumber: ['0000320193-26-000100', '0000320193-26-000099', '0000320193-26-000098'],
      primaryDocument: ['aapl-20260928.htm', 'form4.xml', 'aapl-8k.htm'],
      primaryDocDescription: ['10-K', '4', '8-K']
    }
  }
}, { formTypes: ['10-K', '8-K'], maxItems: 5 });

assert.equal(normalized.length, 2);
assert.equal(normalized[0].form, '10-K');
assert.ok(normalized[0].documentUrl.startsWith('https://www.sec.gov/Archives/edgar/data/320193/'));

// 3. Verify Freemium & partial-charge invariants
const freeClamp = await computeEffectiveMaxItems({ requestedMax: 500, isAtHome: true, userIsPaying: '0' });
assert.equal(freeClamp.effectiveMax, 25);
const paidClamp = await computeEffectiveMaxItems({ requestedMax: 500, isAtHome: true, userIsPaying: '1' });
assert.equal(paidClamp.effectiveMax, 500);
assert.deepEqual(sliceToChargedCount([1, 2, 3], { chargedCount: 2 }, true), [1, 2]);

console.log('Offline SEC EDGAR schema, normalizer & freemium checks passed.');

// 4. Optional live SEC EDGAR API test
if (process.argv.includes('--live')) {
  const records = await fetchSecFilings({ ticker: 'AAPL', formTypes: ['10-K', '10-Q', '8-K'], maxItems: 5 });
  assert.ok(records.length > 0, 'Expected live SEC EDGAR filings');
  console.log(`Live SEC EDGAR check passed: pulled ${records.length} filings.`);
  for (const r of records.slice(0, 2)) {
    console.log(`- [${r.ticker} ${r.form}] ${r.companyName} | Filed: ${r.filingDate} (${r.documentUrl})`);
  }
}