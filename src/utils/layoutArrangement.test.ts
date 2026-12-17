import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, PROJECTS, type Project } from '../data/projects';
import { filterProjects, isPortraitAspect } from './portfolio';
import { mapDriveFileToProject } from './googleDrive';
import {
  arrangeEditorialSections,
  buildBalancedRows,
  chunkPortraitRows,
  chunkWidescreenRows,
} from './layoutArrangement';

function makeDummyProject(id: string, aspect: string, source?: 'google-drive'): Project {
  return {
    id,
    title: `Film ${id}`,
    category: 'storytelling',
    type: 'video',
    description: 'Test description.',
    aspect,
    role: [],
    tools: [],
    featured: false,
    source,
  };
}

test('chunkPortraitRows arranges every count from 1 to 10 with zero lost items or awkward orphans', () => {
  for (let count = 1; count <= 10; count += 1) {
    const items = Array.from({ length: count }, (_, i) => makeDummyProject(`p${i}`, '9/16'));
    const rows = chunkPortraitRows(items, 'test');
    const flattened = rows.flatMap((row) => row.items);
    assert.equal(flattened.length, count, `Count ${count} should preserve all items`);

    // Verify specific optimal shapes
    if (count === 4) {
      assert.deepEqual(
        rows.map((r) => r.kind),
        ['portrait-quad'],
      );
    }
    if (count === 5) {
      assert.deepEqual(
        rows.map((r) => r.kind),
        ['portrait-trio', 'portrait-pair'],
      );
    }
    if (count === 6) {
      assert.deepEqual(
        rows.map((r) => r.kind),
        ['portrait-trio', 'portrait-trio'],
      );
    }
    if (count === 7) {
      assert.deepEqual(
        rows.map((r) => r.kind),
        ['portrait-trio', 'portrait-quad'],
      );
    }
  }
});

test('chunkWidescreenRows produces only featured-split and widescreen-pair rows with zero orphan half-rows', () => {
  for (let count = 1; count <= 7; count += 1) {
    const items = Array.from({ length: count }, (_, i) => makeDummyProject(`w${i}`, '16/9'));
    const rows = chunkWidescreenRows(items, 'test', true);
    const flattened = rows.flatMap((row) => row.items);
    assert.equal(flattened.length, count);
    for (const row of rows) {
      if (row.kind === 'featured-split') {
        assert.equal(row.items.length, 1);
      } else {
        assert.equal(row.kind, 'widescreen-pair');
        assert.equal(row.items.length, 2);
      }
    }
  }
});

test('buildBalancedRows never mixes portrait and widescreen films inside the same row', () => {
  const mixed = [
    makeDummyProject('w1', '16/9'),
    makeDummyProject('p1', '9/16'),
    makeDummyProject('w2', '16/10'),
    makeDummyProject('p2', '9/16'),
    makeDummyProject('p3', '9/16'),
    makeDummyProject('p4', '9/16'),
    makeDummyProject('w3', '16/9'),
  ];

  const rows = buildBalancedRows(mixed, { keyPrefix: 'mix', weave: true });
  assert.equal(rows.flatMap((r) => r.items).length, mixed.length);

  for (const row of rows) {
    const portraits = row.items.filter((i) => isPortraitAspect(i.aspect)).length;
    assert.ok(
      portraits === 0 || portraits === row.items.length,
      `Row ${row.id} mixed portrait and widescreen items`,
    );
  }
});

test('arrangeEditorialSections arranges All and every category filter of PROJECTS cleanly', () => {
  const filters = ['all', ...CATEGORIES.map((c) => c.id)] as const;

  for (const filter of filters) {
    const visible = filterProjects(PROJECTS, filter);
    const sections = arrangeEditorialSections(visible, { isFiltered: filter !== 'all' });
    const flattened = sections.flatMap((s) => s.rows.flatMap((r) => r.items));
    assert.equal(flattened.length, visible.length, `Filter ${filter} should keep every project`);

    // Fashion & Commercials each have 1 widescreen + 4 portrait -> featured-split + portrait-quad
    if (filter === 'fashion' || filter === 'commercials') {
      assert.deepEqual(
        sections[0].rows.map((r) => r.kind),
        ['featured-split', 'portrait-quad'],
      );
    }
    if (filter === 'social') {
      assert.deepEqual(
        sections[0].rows.map((r) => r.kind),
        ['portrait-quad'],
      );
    }
  }
});

test('arrangeEditorialSections separates newly synced Google Drive videos into a clean top band in combined view', () => {
  const driveVideo = mapDriveFileToProject(
    {
      id: 'drive-vid-1',
      name: 'New Campaign Spot.mp4',
      mimeType: 'video/mp4',
      videoMediaMetadata: { width: 1080, height: 1920, durationMillis: '28000' },
    },
    'Shared Portfolio Folder',
  );

  const sections = arrangeEditorialSections([driveVideo, ...PROJECTS], {
    isFiltered: false,
    driveFolderName: 'Shared Portfolio Folder',
  });

  assert.equal(sections.length, 2);
  assert.equal(sections[0].id, 'drive');
  assert.equal(sections[0].rows[0].kind, 'portrait-feature');
  assert.equal(sections[1].id, 'catalog');
  assert.equal(sections[1].rows.flatMap((r) => r.items).length, PROJECTS.length);
});
