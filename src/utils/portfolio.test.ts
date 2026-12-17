import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, CONTACT, PROJECTS, PROCESS_STAGES, SERVICES, SITE } from '../data/projects';
import {
  buildMailtoHref,
  filterProjects,
  formatAspectLabel,
  getCategoryCounts,
  getFeaturedProjectForCategory,
  getNextProject,
  getPreviousProject,
  getVisibleCaseStudySections,
  isPortraitAspect,
  toggleServiceSelection,
} from './portfolio';

test('data integrity matches requirements without invented tools or extra contacts', () => {
  assert.equal(CATEGORIES.length, 5);
  assert.equal(PROCESS_STAGES.length, 5);
  assert.equal(SERVICES.length, 9);
  assert.equal(PROJECTS.length, 29);
  assert.equal(CONTACT.email, 'dbsuagain@gmail.com');
  assert.equal(CONTACT.links.length, 2);
  assert.deepEqual(
    CONTACT.links.map((l) => l.url),
    ['https://www.instagram.com/theaipro_', 'https://www.tiktok.com/@theaipro_'],
  );

  for (const project of PROJECTS) {
    assert.deepEqual(project.tools, [], `Project ${project.id} must leave tools empty unless provided`);
    assert.deepEqual(project.role, [], `Project ${project.id} must leave role empty unless provided`);
  }
});

test('every configured hero and project video and poster file exists in public/ with relative paths', () => {
  const publicRoot = path.resolve(process.cwd(), 'public');
  const checkAsset = (assetPath: string | undefined, label: string) => {
    assert.ok(assetPath, `${label} path must be defined`);
    assert.ok(
      !assetPath.startsWith('/'),
      `${label} should be a relative path (no leading '/') for GitHub Pages compatibility`,
    );
    const resolved = path.join(publicRoot, assetPath);
    assert.ok(fs.existsSync(resolved), `Missing asset for ${label}: ${resolved}`);
    assert.ok(fs.statSync(resolved).size > 1024, `Asset for ${label} is unexpectedly empty`);
  };

  checkAsset(SITE.heroVideo, 'SITE.heroVideo');
  checkAsset(SITE.heroPoster, 'SITE.heroPoster');

  for (const project of PROJECTS) {
    checkAsset(project.video, `${project.id}.video`);
    checkAsset(project.poster, `${project.id}.poster`);
  }
});

test('filterProjects returns all projects or matching category only', () => {
  assert.equal(filterProjects(PROJECTS, 'all').length, 29);
  assert.equal(filterProjects(PROJECTS, 'fashion').length, 5);
  assert.equal(filterProjects(PROJECTS, 'commercials').length, 7);
  assert.equal(filterProjects(PROJECTS, 'storytelling').length, 6);
  assert.equal(filterProjects(PROJECTS, 'ugc').length, 7);
  assert.equal(filterProjects(PROJECTS, 'social').length, 4);
});

test('getFeaturedProjectForCategory picks featured or first match per category', () => {
  assert.equal(getFeaturedProjectForCategory(PROJECTS, 'storytelling')?.id, 'my-movie-3');
  assert.equal(getFeaturedProjectForCategory(PROJECTS, 'fashion')?.id, 'high-fashion');
  assert.equal(
    getFeaturedProjectForCategory(PROJECTS, 'commercials')?.id,
    'theaipro-street-commercial',
  );
});

test('getCategoryCounts tallies each category accurately', () => {
  const counts = getCategoryCounts(PROJECTS, CATEGORIES);
  assert.equal(counts.all, 29);
  assert.equal(counts.commercials, 7);
  assert.equal(counts.fashion, 5);
  assert.equal(counts.storytelling, 6);
  assert.equal(counts.ugc, 7);
  assert.equal(counts.social, 4);
});

test('getNextProject and getPreviousProject cycle seamlessly across boundaries', () => {
  const first = PROJECTS[0];
  const last = PROJECTS[PROJECTS.length - 1];

  assert.equal(getNextProject(PROJECTS, first.id)?.id, PROJECTS[1].id);
  assert.equal(getNextProject(PROJECTS, last.id)?.id, first.id);
  assert.equal(getPreviousProject(PROJECTS, first.id)?.id, last.id);
  assert.equal(getPreviousProject(PROJECTS, last.id)?.id, PROJECTS[PROJECTS.length - 2].id);
});

test('getVisibleCaseStudySections hides empty fields and shows populated ones', () => {
  const emptyVisibility = getVisibleCaseStudySections(PROJECTS[0]);
  assert.deepEqual(emptyVisibility, {
    concept: false,
    direction: false,
    role: false,
    process: false,
    tools: false,
    gallery: false,
  });

  const populatedVisibility = getVisibleCaseStudySections({
    ...PROJECTS[0],
    concept: 'A nocturnal multi-shot study.',
    direction: 'Anamorphic lighting and slow camera drift.',
    role: ['Creative Direction', 'Editing'],
    tools: ['Custom Pipeline'],
    process: ['Storyboard', 'Generation'],
    gallery: ['assets/posters/my-movie-3.jpg'],
  });
  assert.deepEqual(populatedVisibility, {
    concept: true,
    direction: true,
    role: true,
    process: true,
    tools: true,
    gallery: true,
  });
});

test('aspect helpers classify portrait and landscape ratios', () => {
  assert.equal(isPortraitAspect('9/16'), true);
  assert.equal(isPortraitAspect('3/4'), true);
  assert.equal(isPortraitAspect('16/9'), false);
  assert.equal(isPortraitAspect('1/1'), false);
  assert.equal(formatAspectLabel('9/16'), '9:16');
  assert.equal(formatAspectLabel('16/9'), '16:9');
});

test('toggleServiceSelection adds and removes services deterministically', () => {
  const first = toggleServiceSelection([], 'AI Cinematic Storytelling');
  assert.deepEqual(first, ['AI Cinematic Storytelling']);

  const second = toggleServiceSelection(first, 'AI Fashion Films & Product Campaigns');
  assert.deepEqual(second, ['AI Cinematic Storytelling', 'AI Fashion Films & Product Campaigns']);

  const removed = toggleServiceSelection(second, 'AI Cinematic Storytelling');
  assert.deepEqual(removed, ['AI Fashion Films & Product Campaigns']);
});

test('buildMailtoHref supports empty, single, and multiple services', () => {
  assert.equal(buildMailtoHref('dbsuagain@gmail.com'), 'mailto:dbsuagain@gmail.com');
  assert.equal(buildMailtoHref('dbsuagain@gmail.com', []), 'mailto:dbsuagain@gmail.com');
  assert.equal(
    buildMailtoHref('dbsuagain@gmail.com', ['AI Fashion Films & Product Campaigns']),
    'mailto:dbsuagain@gmail.com?subject=Project%20Enquiry%20%E2%80%94%20AI%20Fashion%20Films%20%26%20Product%20Campaigns',
  );
  const multi = buildMailtoHref('dbsuagain@gmail.com', [
    'AI Commercial & Advertisement Production',
    'AI Cinematic Storytelling',
  ]);
  assert.ok(multi.startsWith('mailto:dbsuagain@gmail.com?subject='));
  assert.ok(multi.includes('&body='));
  assert.ok(multi.includes(encodeURIComponent('AI Cinematic Storytelling')));
});
