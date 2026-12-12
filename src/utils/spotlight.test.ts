import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifySpotlightSurface,
  computeRelativePointer,
  computeSpotlightRadius,
  getSpotlightKind,
  lerp,
  parseRgbColor,
} from './spotlight.ts';

test('parseRgbColor parses rgb, rgba, and CSS Color 4 slash syntax', () => {
  assert.deepEqual(parseRgbColor('rgb(3, 105, 161)'), { r: 3, g: 105, b: 161, a: 1 });
  assert.deepEqual(parseRgbColor('rgba(11, 22, 36, 0.8)'), { r: 11, g: 22, b: 36, a: 0.8 });
  assert.deepEqual(parseRgbColor('rgba(0, 0, 0, 0)'), { r: 0, g: 0, b: 0, a: 0 });
  assert.deepEqual(parseRgbColor('rgb(255 255 255 / 50%)'), { r: 255, g: 255, b: 255, a: 0.5 });
  assert.equal(parseRgbColor('transparent'), null);
});

test('classifySpotlightSurface identifies dark accent buttons, light filled buttons, and transparent links', () => {
  // Primary Sky Blue accent button (#0369a1 -> rgb(3, 105, 161))
  assert.deepEqual(classifySpotlightSurface('rgb(3, 105, 161)'), {
    tone: 'dark',
    surface: 'filled',
  });
  // Scarlet mark button (#c81e17 -> rgb(200, 30, 23))
  assert.deepEqual(classifySpotlightSurface('rgb(200, 30, 23)'), {
    tone: 'dark',
    surface: 'filled',
  });
  // White button (#ffffff)
  assert.deepEqual(classifySpotlightSurface('rgb(255, 255, 255)'), {
    tone: 'light',
    surface: 'filled',
  });
  // Sky tint button (#e6f2fc -> rgb(230, 242, 252))
  assert.deepEqual(classifySpotlightSurface('rgb(230, 242, 252)'), {
    tone: 'light',
    surface: 'filled',
  });
  // Transparent nav link or heading
  assert.deepEqual(classifySpotlightSurface('rgba(0, 0, 0, 0)'), {
    tone: 'light',
    surface: 'transparent',
  });
});

test('getSpotlightKind classifies headings vs interactive controls', () => {
  assert.equal(getSpotlightKind('h1'), 'heading');
  assert.equal(getSpotlightKind('H2'), 'heading');
  assert.equal(getSpotlightKind('H3'), 'heading');
  assert.equal(getSpotlightKind('BUTTON'), 'control');
  assert.equal(getSpotlightKind('A'), 'control');
});

test('computeSpotlightRadius scales sensibly within optical bounds', () => {
  const smallBtn = computeSpotlightRadius(96, 44, 'control');
  const heroHeading = computeSpotlightRadius(520, 280, 'heading');
  assert.ok(smallBtn >= 115 && smallBtn <= 240);
  assert.ok(heroHeading >= 125 && heroHeading <= 180);
  assert.ok(heroHeading > smallBtn);
});

test('computeRelativePointer computes element-local coords and clamped normalized offset', () => {
  const center = computeRelativePointer(150, 75, { left: 100, top: 50, width: 100, height: 50 });
  assert.deepEqual(center, { x: 50, y: 25, nx: 0, ny: 0 });

  const bottomRight = computeRelativePointer(240, 140, {
    left: 100,
    top: 50,
    width: 100,
    height: 50,
  });
  assert.equal(bottomRight.x, 140);
  assert.equal(bottomRight.y, 90);
  assert.equal(bottomRight.nx, 1);
  assert.equal(bottomRight.ny, 1);
});

test('lerp moves smoothly toward target', () => {
  assert.equal(lerp(0, 100, 0.25), 25);
  assert.equal(lerp(100, 100, 0.25), 100);
});
