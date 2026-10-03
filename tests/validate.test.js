import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emailError, newPasswordError, numberError } from '../src/lib/validate.js';

test('email: needs a name, @ and a domain with a dot', () => {
  assert.equal(emailError('student@college.edu'), '');
  assert.equal(emailError('  student@college.edu  '), ''); // spaces around it are fine
  for (const email of ['', 'student', 'student@college', '@college.edu', 'my name@college.edu']) {
    assert.equal(emailError(email), 'Enter a valid email.', email);
  }
});

test('new password: 8 characters, with letters and numbers', () => {
  assert.equal(newPasswordError('metro123'), '');
  assert.equal(newPasswordError('METRO123'), '');
  assert.equal(newPasswordError('metro12'), 'Use at least 8 characters.');
  assert.equal(newPasswordError('metrometro'), 'Use both letters and numbers.');
  assert.equal(newPasswordError('12345678'), 'Use both letters and numbers.');
});

test('number: a whole number from min to max', () => {
  assert.equal(numberError('1', 1, 8), ''); // both ends are allowed
  assert.equal(numberError('8', 1, 8), '');
  for (const value of ['', '0', '9', '-1', '2.5', 'six']) {
    assert.equal(numberError(value, 1, 8), 'Enter a number from 1 to 8.', value);
  }
});
