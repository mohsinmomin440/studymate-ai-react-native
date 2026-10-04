import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readLoginUrl } from '../src/lib/loginUrl.js';

test('login link: reads the tokens, or gives the error', () => {
  const start = 'com.studymate.rn://login-callback';
  assert.deepEqual(readLoginUrl(`${start}#access_token=a.b&expires_in=3600&refresh_token=r`), {
    access_token: 'a.b', refresh_token: 'r',
  });
  assert.throws(
    () => readLoginUrl(`${start}?error=server_error&error_code=identity_already_exists&error_description=Already+linked`),
    { code: 'identity_already_exists', message: 'Already linked' }
  );
  assert.throws(() => readLoginUrl(start), /Try again/);
});
