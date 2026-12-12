import assert from 'node:assert/strict';
import test from 'node:test';
import {
  THEME_META_COLORS,
  getOppositeTheme,
  parseStoredTheme,
  resolveInitialTheme,
} from './theme.ts';

test('parseStoredTheme accepts only valid light/dark values', () => {
  assert.equal(parseStoredTheme('light'), 'light');
  assert.equal(parseStoredTheme('dark'), 'dark');
  assert.equal(parseStoredTheme('system'), null);
  assert.equal(parseStoredTheme(''), null);
  assert.equal(parseStoredTheme(null), null);
  assert.equal(parseStoredTheme(undefined), null);
});

test('resolveInitialTheme defaults to light and respects stored preferences', () => {
  assert.equal(resolveInitialTheme(null), 'light');
  assert.equal(resolveInitialTheme('invalid'), 'light');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('dark'), 'dark');
});

test('getOppositeTheme toggles cleanly between light and dark', () => {
  assert.equal(getOppositeTheme('light'), 'dark');
  assert.equal(getOppositeTheme('dark'), 'light');
});

test('THEME_META_COLORS defines valid hex colors for both themes', () => {
  assert.match(THEME_META_COLORS.light, /^#[0-9a-f]{6}$/i);
  assert.match(THEME_META_COLORS.dark, /^#[0-9a-f]{6}$/i);
  assert.notEqual(THEME_META_COLORS.light, THEME_META_COLORS.dark);
});
