import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const run = (env) => spawnSync(process.execPath, ['scripts/check-build-env.mjs'], { env: { EAS_BUILD_PROFILE: 'production', ...env }, encoding: 'utf8' });
test('a store build without a server, or pointed at a test server, is stopped and no value is printed', () => {
  const ok = { EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'twopad-1a2b3', EXPO_PUBLIC_FIREBASE_API_KEY: `AI${'za'}${'x'.repeat(35)}` };
  assert.equal(run(ok).status, 0);
  assert.equal(run({}).status, 1);
  assert.equal(run({ ...ok, EXPO_PUBLIC_FIREBASE_EMULATOR: '127.0.0.1' }).status, 1);
  const bad = run({ ...ok, EXPO_PUBLIC_FIREBASE_API_KEY: 'private-thing' }); assert.equal(bad.status, 1); assert.ok(!(bad.stderr + bad.stdout).includes('private-thing'));
});
