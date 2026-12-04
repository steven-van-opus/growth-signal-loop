import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';
import test from 'node:test';
import { rankSignals } from './signal-loop.mjs';

const cli = fileURLToPath(new URL('./signal-loop.mjs', import.meta.url));

test('offline RSS and Atom sample scores evidence, filters noise, and writes a report', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'growth-signal-loop-'));
  try {
    const output = join(scratch, 'daily', 'report.md');
    execFileSync(process.execPath, [cli, '--sample', '--out', output]);
    const contents = readFileSync(output, 'utf8');
    assert.match(contents, /2026-12-04 UTC/);
    assert.match(contents, /1\. Read[\s\S]*Score: 7 · noise reduction, audio cleanup · freshness \+2/);
    assert.match(contents, /2\. Read[\s\S]*Score: 5 · room tone · freshness \+1/);
    assert.equal((contents.match(/A room tone fix/g) ?? []).length, 1);
    assert.doesNotMatch(contents, /mic cables|old-comparison/);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test('matches whole phrases once and drops undated, future, and unsafe links', () => {
  const config = { keywords: { 'room tone': 4, 'tone': 1 }, lookbackDays: 7, limit: 4 };
  const asOf = Date.parse('2026-12-04T18:00:00Z');
  const entries = [
    { title: 'ROOM-TONE and room tone again', link: 'https://example.com/recording', isoDate: '2026-12-04T12:00:00Z' },
    { title: 'Stone rooms', link: 'https://example.com/rooms', isoDate: '2026-12-04T12:00:00Z' },
    { title: 'Room tone notes', link: 'https://example.com/undated' },
    { title: 'Room tone notes', link: 'https://example.com/future', isoDate: '2026-12-05T12:00:00Z' },
    { title: 'Room tone notes', link: 'javascript:alert(1)', isoDate: '2026-12-04T12:00:00Z' },
  ];
  const result = rankSignals(entries, config, asOf);
  assert.equal(result.length, 1);
  assert.equal(result[0].score, 7);
  assert.deepEqual(result[0].matches, ['room tone', 'tone']);
});
