import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'assets/roadmap-data.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/roadmap.js'), 'utf8'), context);
const { tracks } = context.ROADMAP_DATA;
const { validateProgress, filterNodes } = context.RoadmapCore;

for (const [track, data] of Object.entries(tracks)) {
  test(`${track}: all learning nodes have usable content and valid dependencies`, () => {
    const ids = new Set(data.nodes.map(n => n.id));
    assert.equal(ids.size, data.nodes.length);
    for (const n of data.nodes) {
      assert.ok(n.title && n.stage && n.description);
      assert.ok(['required', 'recommended', 'optional'].includes(n.level));
      for (const field of ['goals', 'tasks', 'deliverables', 'done']) assert.ok(n[field].length && n[field].every(s => typeof s === 'string' && s.length));
      for (const id of n.prerequisites) { assert.ok(ids.has(id), `${n.id}: missing ${id}`); assert.notEqual(id, n.id); }
      for (const r of n.resources) {
        const u = new URL(r.url); assert.equal(u.protocol, 'https:');
        assert.ok(['www.isa.org', 'literature.rockwellautomation.com', 'www.mitsubishielectric.com'].includes(u.hostname), r.url);
      }
    }
    const visited = new Set(), visiting = new Set();
    function visit(id) { assert.ok(!visiting.has(id), `cycle at ${id}`); if (visited.has(id)) return; visiting.add(id); data.nodes.find(n => n.id === id).prerequisites.forEach(visit); visiting.delete(id); visited.add(id); }
    [...ids].forEach(visit);
  });
  test(`${track}: progress round trip preserves a valid completion list`, () => {
    const saved = { schemaVersion: 1, track, completed: [data.nodes[0].id], exportedAt: '2026-12-04T00:00:00.000Z' };
    const result = validateProgress(JSON.parse(JSON.stringify(saved)), tracks);
    assert.equal(JSON.stringify(result), JSON.stringify(saved));
    assert.equal(validateProgress({ schemaVersion: 1, track, completed: [] }, tracks).completed.length, 0);
  });
  test(`${track}: filters match query, priority, and completion independently`, () => {
    const completed = new Set([data.nodes[0].id]);
    assert.equal(filterNodes(data.nodes, '', 'all', 'all', completed).length, data.nodes.length);
    assert.equal(filterNodes(data.nodes, '', 'all', 'complete', completed).length, 1);
    assert.equal(filterNodes(data.nodes, '', 'all', 'incomplete', completed).length, data.nodes.length - 1);
    assert.ok(filterNodes(data.nodes, 'Phase', 'all', 'all', completed).some(n => n.id === 'phase-contract'));
    assert.ok(filterNodes(data.nodes, '', 'recommended', 'all', completed).every(n => n.level === 'recommended'));
    assert.equal(filterNodes(data.nodes, 'no-such-topic-9823', 'all', 'all', completed).length, 0);
    assert.ok(filterNodes(data.nodes, '명령 완료', 'all', 'all', completed).every(n => n.tasks.concat(n.title, n.description, n.done, n.deliverables, n.resources.map(r => r.title)).join(' ').includes('명령')));
  });
}
test('invalid imported progress is rejected without changing input', () => {
  const original = { schemaVersion: 1, track: 'ab', completed: ['scan'] };
  const cases = [null, [], {}, { ...original, schemaVersion: 2 }, { ...original, track: '__proto__' }, { ...original, track: ['ab'] }, { ...original, track: {} }, { ...original, track: 1 }, { ...original, completed: ['unknown'] }, { ...original, completed: ['scan', 'scan'] }, { ...original, completed: 'scan' }, { ...original, exportedAt: 'not-a-date' }, { ...original, extra: true }];
  for (const value of cases) { const before = JSON.stringify(value); assert.throws(() => validateProgress(value, tracks)); assert.equal(JSON.stringify(value), before); }
  assert.equal(JSON.stringify(original), '{"schemaVersion":1,"track":"ab","completed":["scan"]}');
});
