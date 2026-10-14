import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cornersUntil,
  cornerSteps,
  darker,
  isLightColor,
  nextStop,
  pointAt,
} from '../src/lib/study/metro.js';

const line = [[0, 0], [30, 0], [30, 10]]; // 30 long, then 10 long

test('points on a metro line', () => {
  assert.deepEqual(cornerSteps(line), [0, 0.75, 1]);
  assert.deepEqual(pointAt(line, 0), [0, 0]);
  assert.deepEqual(pointAt(line, 0.5), [20, 0]);
  assert.deepEqual(pointAt(line, 1), [30, 10]);
  assert.deepEqual(cornersUntil(line, 0.875), [[0, 0], [30, 0], [30, 5]]);
});

test('next stop is the first unfinished chapter', () => {
  const done = { is_completed: true };
  const open = { is_completed: false };
  assert.equal(nextStop([]), 0);
  assert.equal(nextStop([done, open, done]), 1);
  assert.equal(nextStop([done, done]), 2);
});

test('light line colors', () => {
  assert.equal(isLightColor('#ffbe0b'), true);
  assert.equal(isLightColor('#5c8bd7'), true);
  assert.equal(isLightColor('#db1f2e'), false);
});

test('darker color', () => {
  assert.equal(darker('#ff8000', 0.5), '#804000');
  assert.equal(darker('#db1f2e', 0), '#db1f2e');
});
