import test from 'node:test';
import assert from 'node:assert/strict';
import { alias, cleanName, validPassword } from '../supabase/functions/register/identity.js';

test('classroom names preserve spelling and normalize spacing and compatibility characters', () => {
  assert.equal(cleanName('  Zoë   Park '), 'Zoë Park');
  assert.equal(cleanName('Ｓａｍ １２'), 'Sam 12');
  assert.equal(cleanName('अदिति'), 'अदिति');
  assert.equal(cleanName('a'.repeat(40)), 'a'.repeat(40));
  for (const input of [null, 9, '', ' ', 'a', '_student', 'a@example.com', 'a'.repeat(41)]) {
    assert.equal(cleanName(input), '');
  }
});

test('equivalent names use the same non-deliverable sign-in address', async () => {
  const address = await alias('Zoë Park');
  assert.match(address, /^[a-f0-9]{64}@classroom\.invalid$/);
  assert.equal(address, await alias('  ZOE\u0308   PARK '));
  assert.notEqual(address, await alias('Zoë Park 2'));
  await assert.rejects(alias('!'));
});

test('password limit counts code points for length and bytes for storage', () => {
  for (const input of [null, 'x'.repeat(11), ' '.repeat(12), 'x'.repeat(73), 'é'.repeat(37),
    'x'.repeat(12) + '\0', '😀'.repeat(11)]) assert.equal(validPassword(input), false);
  for (const input of ['x'.repeat(12), 'x'.repeat(72), 'é'.repeat(36), '😀'.repeat(12)]) {
    assert.equal(validPassword(input), true);
  }
});
