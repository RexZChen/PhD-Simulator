import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, VERSION } from '../src/engine/state.js';
import { SAVE_KEY, emptyMeta, saveRun, loadSave, writeSlot } from '../src/engine/save.js';
import * as backup from '../src/engine/backup.js';

function memory() {
  const values = new Map();
  return { reads: 0, writes: 0, denied: false,
    getItem(key) { this.reads++; if (this.denied) throw new Error('read denied'); return values.get(key) ?? null; },
    setItem(key, value) { this.writes++; values.set(key, value); },
  };
}

test('current-run rescue exports live progress without reading, writing or claiming inaccessible storage', () => {
  const storage = memory(), run = createRun(991, { name: 'Memory only' });
  saveRun(storage, run, emptyMeta());
  writeSlot(storage, 1, createRun(992));
  const original = storage.getItem(SAVE_KEY);
  storage.denied = true; run.player.stats.money += 123;
  assert.equal(backup.exportBackup(storage, run, emptyMeta()).error, 'read');
  const before = structuredClone(run), reads = storage.reads, writes = storage.writes;
  const rescue = backup.exportRunRescue(run);
  assert.equal(rescue.error, null);
  assert.deepEqual(run, before);
  assert.equal(storage.reads, reads); assert.equal(storage.writes, writes);
  const file = JSON.parse(rescue.text);
  assert.deepEqual(Object.keys(file.data).sort(), ['run', 'version']);
  assert.deepEqual(file.data.run, run); assert.equal(file.data.version, VERSION);
  assert.equal(backup.previewBackup(rescue.text).summary.kind, 'current-run');
  storage.denied = false; assert.equal(storage.getItem(SAVE_KEY), original);
});

test('current-run rescue replaces only readable destination autosave and preserves its complete library', () => {
  const run = createRun(993), rescue = backup.exportRunRescue(run);
  const storage = memory();
  const meta = emptyMeta(); meta.settings.lang = 'zh'; meta.runs = 7; meta.achievements = ['doctor'];
  saveRun(storage, createRun(994), meta); writeSlot(storage, 2, createRun(995));
  const data = JSON.parse(storage.getItem(SAVE_KEY)); data.recovery = ['exact old original'];
  storage.setItem(SAVE_KEY, JSON.stringify(data));
  assert.equal(backup.importBackup(storage, rescue.text).error, null);
  const next = JSON.parse(storage.getItem(SAVE_KEY));
  assert.deepEqual(next, { ...data, run });
  assert.equal(loadSave(storage).run.seed, run.seed);
  assert.equal(backup.importBackup(storage, rescue.text).error, null);
  assert.deepEqual(JSON.parse(storage.getItem(SAVE_KEY)), next, 'repeat import cannot duplicate collection counts');
});

test('rescue import refuses unreadable or corrupt destination storage without replacing it', () => {
  const rescue = backup.exportRunRescue(createRun(996)), storage = memory();
  storage.setItem(SAVE_KEY, '{damaged');
  for (const denied of [false, true]) {
    storage.denied = denied;
    const writes = storage.writes;
    assert.equal(backup.importBackup(storage, rescue.text).error, 'read');
    assert.equal(storage.writes, writes);
  }
  storage.denied = false; assert.equal(storage.getItem(SAVE_KEY), '{damaged');
});

test('rescue import preserves destination data when storage writes fail or the merged library is too large', () => {
  const storage = memory(), run = createRun(998);
  saveRun(storage, createRun(999), emptyMeta());
  const original = storage.getItem(SAVE_KEY), write = storage.setItem;
  storage.setItem = () => { throw new Error('quota'); };
  assert.equal(backup.importBackup(storage, backup.exportRunRescue(run).text).error, 'write');
  assert.equal(storage.getItem(SAVE_KEY), original);
  storage.setItem = write;
  const data = JSON.parse(original); data.recovery = ['x'.repeat(3 * 1024 * 1024)];
  storage.setItem(SAVE_KEY, JSON.stringify(data));
  const withOriginal = storage.getItem(SAVE_KEY);
  const rescue = backup.exportRunRescue({ ...run, extra: 'x'.repeat(3 * 1024 * 1024) });
  assert.equal(rescue.error, null);
  assert.equal(backup.importBackup(storage, rescue.text).error, 'rescue-large');
  assert.equal(storage.getItem(SAVE_KEY), withOriginal);
});

test('rescue files reject invalid or oversized runs and cannot smuggle a replacement library', () => {
  const run = createRun(997);
  assert.equal(backup.exportRunRescue(null).error, 'no-run');
  assert.equal(backup.exportRunRescue({ ...run, player: null }).error, 'invalid');
  assert.equal(backup.exportRunRescue({ ...run, extra: 'x'.repeat(backup.BACKUP_MAX_BYTES) }).error, 'too-large');
  const rescue = JSON.parse(backup.exportRunRescue(run).text);
  for (const mutate of [
    f => { f.data.meta = emptyMeta(); },
    f => { f.data.slots = {}; },
    f => { f.data.run.player.stats.energy = null; },
    f => { f.data.run.flags = JSON.parse('{"__proto__":{"bad":true}}'); },
  ]) {
    const bad = structuredClone(rescue); mutate(bad);
    assert.equal(backup.previewBackup(JSON.stringify(bad)).error, 'invalid');
  }
});
