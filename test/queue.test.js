import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, shuffled, target } from '../src/queue.js';
const ids = ['a', 'b', 'c'];
test('曲末と手動操作を区別してリピートする', () => {
  assert.equal(target(ids, 'a', 1, 'off', true), 'b');
  assert.equal(target(ids, 'c', 1, 'off', true), null);
  assert.equal(target(ids, 'c', 1, 'all', true), 'a');
  assert.equal(target(ids, 'b', 1, 'one', true), 'b');
  assert.equal(target(ids, 'b', 1, 'one'), 'c');
  assert.equal(target(ids, 'a', -1, 'off'), 'c');
  assert.equal(target([], null, 1, 'off'), null);
  assert.equal(target(['a'], 'a', 1, 'all', true), 'a');
});
test('シャッフルは重複せず現在曲を先頭にする', () => {
  const order = shuffled(ids, 'c');
  assert.equal(order[0], 'c');
  assert.deepEqual(order.sort(), ids);
  assert.equal(clock(65.4), '1:05');
  assert.equal(clock(NaN), '0:00');
});
