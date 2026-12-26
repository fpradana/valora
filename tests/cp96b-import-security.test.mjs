import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { parseCSV, normalizeSheet, importHeaders } from '../src/import-format.mjs';
import { readImportRows, importReadMessages } from '../src/import-read995.mjs';
import { validateXlsx95, guardImportRows95 } from '../src/import-security95.mjs';
import { makeXlsx } from '../src/xlsx-export.mjs';
import { seed, profiles } from '../src/domain.mjs';
import { operationRead, operationWrite } from '../src/operations.mjs';
import { businessDate } from '../src/demo-clock.mjs';

const csvFile = (name, content) => new File([content], name);
const validRow = (overrides = {}) => {
  const r = {
    external_code: 'CP96B-01',
    business_date: businessDate(),
    direction: 'BNB',
    cif: 'CIF-DEMO-001',
    currency: 'USD',
    face: '100',
    grade: 'A',
    pieces: '2',
    rate: '16250',
    cash_idr: '3250000',
    bank_idr: '0',
    source_funds: 'Tabungan demo',
    purpose: 'Perjalanan demo',
    ...overrides,
  };
  return importHeaders.map(h => r[h]);
};

// Minimal ZIP builder for security negative tests.
const crcTable = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let j = 0; j < 8; j++) i = (i & 1) ? (i >>> 1) ^ 0xedb88320 : i >>> 1;
  return i >>> 0;
});
const crc32 = a => { let c = 0xffffffff; for (const v of a) c = (c >>> 8) ^ crcTable[(c ^ v) & 255]; return (c ^ 0xffffffff) >>> 0; };
function buildZip(entries) {
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  for (const e of entries) {
    const n = enc.encode(e.name);
    const raw = typeof e.data === 'string' ? enc.encode(e.data) : e.data;
    const comp = e.method === 8 ? new Uint8Array(deflateRawSync(raw)) : raw;
    const method = e.method ?? 0;
    const flags = e.flags ?? 0;
    const c = crc32(raw);
    const lh = new Uint8Array(30), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, flags, true);
    lv.setUint16(8, method, true); lv.setUint32(14, c, true);
    lv.setUint32(18, comp.length, true); lv.setUint32(22, raw.length, true); lv.setUint16(26, n.length, true);
    const ch = new Uint8Array(46), cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, flags, true); cv.setUint16(10, method, true); cv.setUint32(16, c, true);
    cv.setUint32(20, comp.length, true); cv.setUint32(24, raw.length, true); cv.setUint16(28, n.length, true);
    cv.setUint32(42, offset, true);
    parts.push(lh, n, comp); central.push(ch, n);
    offset += lh.length + n.length + comp.length;
  }
  const cdLen = central.reduce((s, p) => s + p.length, 0);
  const tail = new Uint8Array(22), tv = new DataView(tail.buffer);
  tv.setUint32(0, 0x06054b50, true); tv.setUint16(8, entries.length, true);
  tv.setUint16(10, entries.length, true); tv.setUint32(12, cdLen, true); tv.setUint32(16, offset, true);
  const all = [...parts, ...central, tail];
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
  let p = 0; for (const chunk of all) { out.set(chunk, p); p += chunk.length; }
  return out;
}

test('CP96B CSV parser handles BOM, CRLF, LF, CR, quoted delimiters, escapes, Unicode and empty rows', () => {
  const csv = '\uFEFF' + importHeaders.join(',') + '\r\n'
    + '0000123,2026-12-26,BNB,CIF-001,USD,100,A,2,16250,3250000,0,"Tabungan, ""Khusus""","Perjalanan\nBisnis"\r\n'
    + ',,,,,,,,,,,,\n'
    + 'UNI-02,2026-12-26,BNS,CIF-002,EUR,100,A,1,17500,1750000,0,Café ☕,Kebutuhan €\r';
  const rows = normalizeSheet(parseCSV(csv));
  assert.equal(rows.length, 2);
  assert.equal(rows[0][0], '0000123');
  assert.equal(rows[0][11], 'Tabungan, "Khusus"');
  assert.equal(rows[0][12], 'Perjalanan\nBisnis');
  assert.equal(rows[1][11], 'Café ☕');
  assert.equal(rows[1][12], 'Kebutuhan €');
});

test('CP96B CSV rejects malformed quotes, missing/duplicate/extra headers, extra columns, unsafe ints and bad cells', () => {
  assert.throws(() => parseCSV('a"b'), /CSV quote tidak valid/);
  assert.throws(() => parseCSV('"a"b'), /CSV quote tidak valid/);
  assert.throws(() => parseCSV('"unclosed'), /CSV quote belum ditutup/);
  assert.throws(() => normalizeSheet([]), /File kosong/);
  assert.throws(() => normalizeSheet([importHeaders.slice(0, 12)]), /Header harus sesuai/);
  assert.throws(() => normalizeSheet([[...importHeaders.slice(0, 12), 'external_code']]), /Header harus sesuai/);
  assert.throws(() => normalizeSheet([importHeaders, [...validRow(), 'extra']]), /Kolom tambahan/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ pieces: 1.5 })]), /integer aman/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ rate: Number.MAX_SAFE_INTEGER + 1 })]), /integer aman/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ source_funds: true })]), /Tipe sel tidak didukung/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ source_funds: { formula: '=1+1' } })]), /Tipe sel tidak didukung/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ business_date: new Date('invalid') })]), /Tipe tanggal tidak valid/);
  assert.throws(() => normalizeSheet([importHeaders, validRow({ source_funds: new Date('2026-12-26') })]), /Tipe tanggal tidak didukung|Tipe tanggal tidak valid/);
  assert.throws(() => normalizeSheet([importHeaders, ...Array.from({ length: 501 }, () => validRow())]), /1–500 baris/);
});

test('CP96B readImportRows rejects oversized and empty CSV before parsing', async () => {
  await assert.rejects(
    readImportRows(csvFile('big.csv', 'a'.repeat(1048577)), normalizeSheet),
    { message: importReadMessages.size },
  );
  await assert.rejects(
    readImportRows(csvFile('empty.csv', ''), normalizeSheet),
    { message: importReadMessages.size },
  );
  await assert.rejects(
    readImportRows({ name: 'big-no-size.csv', arrayBuffer: async () => new Uint8Array(1048577).buffer }, normalizeSheet),
    { message: importReadMessages.size },
  );
});

test('CP96B XLSX template passes validateXlsx95 and read-excel-file v9 readSheet', async () => {
  const { readSheet } = await import('read-excel-file/node');
  const buf = readFileSync(new URL('../public/templates/VALORA-Import-Example.xlsx', import.meta.url));
  const check = await validateXlsx95(new File([buf], 'VALORA-Import-Example.xlsx'));
  assert.ok(check.entries > 0 && check.expanded_bytes > 0);
  const rows = normalizeSheet(guardImportRows95(await readSheet(buf)));
  assert.equal(rows.length, 1);
  assert.equal(rows[0][0], 'XLSX-EXAMPLE-01');
});

test('CP96B XLSX security blocks zip bomb, path traversal, duplicate entries and encrypted flag', async () => {
  const bomb = buildZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: 'xl/workbook.xml', data: '<workbook/>' },
    { name: 'xl/worksheets/sheet1.xml', method: 8, data: 'A'.repeat(2 * 1048576 + 10) },
  ]);
  await assert.rejects(validateXlsx95(new File([bomb], 'bomb.xlsx')), /batas keamanan/);

  const traversal = buildZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: '../evil.xml', data: '<x/>' },
  ]);
  await assert.rejects(validateXlsx95(new File([traversal], 'trav.xlsx')), /batas keamanan/);

  const dup = buildZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: 'xl/workbook.xml', data: '<workbook/>' },
    { name: 'xl/workbook.xml', data: '<workbook/>' },
  ]);
  await assert.rejects(validateXlsx95(new File([dup], 'dup.xlsx')), /batas keamanan/);

  const encrypted = buildZip([
    { name: '[Content_Types].xml', flags: 1, data: '<Types/>' },
    { name: 'xl/workbook.xml', data: '<workbook/>' },
  ]);
  await assert.rejects(validateXlsx95(new File([encrypted], 'enc.xlsx')), /batas keamanan/);

  assert.throws(() => guardImportRows95(Array.from({ length: 2049 }, () => [])), /terlalu besar/);
  assert.throws(() => guardImportRows95([Array.from({ length: 33 }, () => '')]), /terlalu besar/);
  assert.throws(() => guardImportRows95([['x'.repeat(32768)]]), /terlalu besar/);
});

test('CP96B import financial integrity, draft-only guarantee, duplicate codes, retry, stale version and RBAC', () => {
  const s = seed();
  const teller1 = profiles[0], teller2 = profiles[1], manager = profiles[2], owner = profiles[3], compliance = profiles[4], admin = profiles[5];
  const snap = () => ({
    cash: structuredClone(s.cash),
    stock: structuredClone(s.stock),
    counter: structuredClone(s.counter),
    ledger: (s.ledger_entries || []).length,
  });

  // Unauthorized roles rejected.
  for (const u of [manager, owner, compliance, admin]) {
    assert.throws(() => operationWrite(s, u, 'imports/preview', { synthetic: true, filename: 'x.csv', rows: [validRow()] }), e => e.status === 403);
    assert.throws(() => operationRead(s, u, 'imports', {}), e => e.status === 403);
  }
  // Missing synthetic consent rejected.
  assert.throws(() => operationWrite(s, teller1, 'imports/preview', { synthetic: false, filename: 'x.csv', rows: [validRow()] }), e => e.code === 'SYNTHETIC_ONLY');

  const before = snap();
  // Preview batch with 1 valid row and 4 blocked rows (historical date, rate change, allocation mismatch, stock short).
  const batch = operationWrite(s, teller1, 'imports/preview', {
    synthetic: true,
    filename: 'mixed.csv',
    rows: [
      validRow({ external_code: 'OK-01' }),
      validRow({ external_code: 'HIST-01', business_date: '2020-01-01' }),
      validRow({ external_code: 'RATE-01', rate: '1' }),
      validRow({ external_code: 'ALLOC-01', cash_idr: '100' }),
      validRow({ external_code: 'SHORT-01', direction: 'BNS', pieces: '99999', rate: '16400', cash_idr: String(99999n * 100n * 16400n) }),
    ],
  });
  assert.deepEqual(snap(), before, 'preview must not mutate cash, stock, invoice counter or ledger');
  const byCode = Object.fromEntries(batch.groups.map(g => [g.external_code, g]));
  assert.equal(byCode['OK-01'].status, 'READY');
  assert.match(byCode['HIST-01'].error, /HISTORICAL_BLOCKED/);
  assert.match(byCode['RATE-01'].error, /RATE_CHANGED/);
  assert.match(byCode['ALLOC-01'].error, /ALLOCATION_MISMATCH/);
  assert.match(byCode['SHORT-01'].error, /STOCK_SHORT/);

  // Cross-teller isolation: teller2 cannot read or commit teller1's batch.
  assert.throws(() => operationRead(s, teller2, `imports/${batch.id}`, {}), e => e.status === 404);
  assert.throws(() => operationWrite(s, teller2, `imports/${batch.id}/commit`, { expected_version: batch.version }), e => e.status === 404);

  // Prepare second batch with same external_code OK-01 BEFORE committing first batch.
  const batch2 = operationWrite(s, teller1, 'imports/preview', {
    synthetic: true,
    filename: 'dup.csv',
    rows: [validRow({ external_code: 'OK-01' })],
  });

  // Commit batch1: only OK-01 becomes DRAFT; cash, stock, counter, ledger untouched.
  const committed = operationWrite(s, teller1, `imports/${batch.id}/commit`, { expected_version: batch.version });
  assert.equal(committed.status, 'PARTIAL');
  assert.equal(s.transactions.length, 1);
  assert.equal(s.transactions[0].workflow, 'DRAFT');
  assert.equal(s.transactions[0].scenario, 'REVIEW');
  assert.deepEqual(snap(), before, 'commit must only create DRAFT without mutating cash, stock, invoice counter or ledger');

  // Stale version rejected.
  assert.throws(() => operationWrite(s, teller1, `imports/${batch.id}/commit`, { expected_version: batch.version }), e => e.code === 'STALE_VERSION');

  // Retry a blocked group still blocked returns PARTIAL without creating duplicate draft.
  const retried = operationWrite(s, teller1, `imports/${batch.id}/commit`, {
    expected_version: committed.version,
    retry_group_id: byCode['HIST-01'].id,
  });
  assert.equal(retried.status, 'PARTIAL');
  assert.equal(s.transactions.length, 1);

  // Commit batch2 with duplicate OK-01: must be marked DUPLICATE, not imported!
  const dupCommit = operationWrite(s, teller1, `imports/${batch2.id}/commit`, { expected_version: batch2.version });
  assert.equal(dupCommit.groups[0].status, 'DUPLICATE');
  assert.equal(s.transactions.length, 1);
});

test('CP96B invalid multi-sheet XLSX reads sheet 1 only via read-excel-file', async () => {
  const { readSheet } = await import('read-excel-file/node');
  const buf = makeXlsx([importHeaders, validRow({ external_code: 'XLSX-01' })]);
  const rows = normalizeSheet(await readSheet(Buffer.from(buf)));
  assert.equal(rows.length, 1);
  assert.equal(rows[0][0], 'XLSX-01');
});
