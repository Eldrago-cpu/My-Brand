import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/projects';
import {
  cleanVideoTitle,
  DEFAULT_DRIVE_FOLDER,
  deriveAspectFromVideoMetadata,
  extractDriveFolderId,
  formatDuration,
  formatFileSize,
  getDriveFolderUrl,
  getDrivePreviewEmbedUrl,
  inferCategoryFromDriveMeta,
  mapDriveFileToProject,
  mergePortfolioProjects,
  upgradeDriveThumbnailUrl,
  type DriveVideoFile,
} from './googleDrive';

test('extractDriveFolderId parses standard Drive folder URLs and raw IDs', () => {
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz?usp=sharing'),
    '1AbCdEfGhIjKlMnOpQrStUvWxYz',
  );
  assert.equal(
    extractDriveFolderId('https://drive.google.com/drive/u/2/folders/1XyZ987654321_abc-def'),
    '1XyZ987654321_abc-def',
  );
  assert.equal(
    extractDriveFolderId('https://drive.google.com/open?id=1OpenFolderId123456'),
    '1OpenFolderId123456',
  );
  assert.equal(
    extractDriveFolderId(
      'https://drive.google.com/drive/u/0/folders/1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM',
    ),
    DEFAULT_DRIVE_FOLDER.id,
  );
  assert.equal(
    getDriveFolderUrl(DEFAULT_DRIVE_FOLDER.id),
    'https://drive.google.com/drive/folders/1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM',
  );
  assert.equal(extractDriveFolderId('1RawFolderId_987654321'), '1RawFolderId_987654321');
  assert.equal(extractDriveFolderId(''), null);
  assert.equal(extractDriveFolderId('https://example.com/not-drive'), null);
  assert.equal(extractDriveFolderId('short'), null);
});

test('cleanVideoTitle removes file extensions and formats separators cleanly', () => {
  assert.equal(cleanVideoTitle('luxury_runway_spot.mp4'), 'Luxury Runway Spot');
  assert.equal(cleanVideoTitle('EEDIOT_WRLD-final.mov'), 'EEDIOT WRLD — final');
  assert.equal(cleanVideoTitle('Summer Campaign 2026.webm'), 'Summer Campaign 2026');
});

test('deriveAspectFromVideoMetadata classifies portrait, square, and widescreen ratios', () => {
  assert.equal(deriveAspectFromVideoMetadata({ width: 1080, height: 1920 }), '9/16');
  assert.equal(deriveAspectFromVideoMetadata({ width: 1920, height: 1080 }), '16/9');
  assert.equal(deriveAspectFromVideoMetadata({ width: 1080, height: 1080 }), '1/1');
  assert.equal(deriveAspectFromVideoMetadata({ width: 1080, height: 1350 }), '4/5');
  assert.equal(deriveAspectFromVideoMetadata(undefined), '16/9');
});

test('inferCategoryFromDriveMeta maps subfolder names and filenames to portfolio categories', () => {
  assert.equal(inferCategoryFromDriveMeta('clip01.mp4', 'Fashion Films', '9/16'), 'fashion');
  assert.equal(inferCategoryFromDriveMeta('brand_commercial_v2.mp4', undefined, '16/9'), 'commercials');
  assert.equal(inferCategoryFromDriveMeta('virtual_influencer_intro.mp4', undefined, '9/16'), 'ugc');
  assert.equal(inferCategoryFromDriveMeta('midnight_short_film.mp4', undefined, '16/9'), 'storytelling');
  assert.equal(inferCategoryFromDriveMeta('untitled_clip.mp4', 'Uploads', '9/16'), 'social');
  assert.equal(inferCategoryFromDriveMeta('untitled_clip.mp4', 'Uploads', '16/9'), 'storytelling');
});

test('upgradeDriveThumbnailUrl bumps low-res Drive thumbnail sizes safely', () => {
  assert.equal(
    upgradeDriveThumbnailUrl('https://lh3.googleusercontent.com/drive-storage/abc=s220'),
    'https://lh3.googleusercontent.com/drive-storage/abc=s800',
  );
  assert.equal(upgradeDriveThumbnailUrl(undefined), undefined);
});

test('formatDuration and formatFileSize format media metadata cleanly', () => {
  assert.equal(formatDuration('45000'), '0:45');
  assert.equal(formatDuration(125000), '2:05');
  assert.equal(formatDuration(3665000), '1:01:05');
  assert.equal(formatDuration(undefined), undefined);
  assert.equal(formatFileSize(512 * 1024), '512 KB');
  assert.equal(formatFileSize(14.5 * 1024 * 1024), '14.5 MB');
});

test('mapDriveFileToProject maps Drive API video objects into portfolio projects', () => {
  const sampleFile: DriveVideoFile = {
    id: 'file1234567890',
    name: 'aurora_fashion_teaser.mp4',
    mimeType: 'video/mp4',
    size: String(12 * 1024 * 1024),
    modifiedTime: '2026-11-20T10:00:00.000Z',
    thumbnailLink: 'https://lh3.googleusercontent.com/thumb=s220',
    webViewLink: 'https://drive.google.com/file/d/file1234567890/view',
    videoMediaMetadata: { width: 1080, height: 1920, durationMillis: '32000' },
  };

  const project = mapDriveFileToProject(sampleFile, 'Shared Reels');
  assert.equal(project.id, 'gdrive-file1234567890');
  assert.equal(project.title, 'Aurora Fashion Teaser');
  assert.equal(project.category, 'fashion');
  assert.equal(project.aspect, '9/16');
  assert.equal(project.layout, 't');
  assert.equal(project.source, 'google-drive');
  assert.equal(project.driveFileId, 'file1234567890');
  assert.equal(project.durationLabel, '0:32');
  assert.equal(project.poster, 'https://lh3.googleusercontent.com/thumb=s800');
  assert.equal(getDrivePreviewEmbedUrl(project.driveFileId!), 'https://drive.google.com/file/d/file1234567890/preview');
});

test('mergePortfolioProjects deduplicates existing archive titles and driveAliases in combined mode', () => {
  const duplicateDrive = mapDriveFileToProject({
    id: 'dup1234567890',
    name: 'high-fashion.mp4',
    mimeType: 'video/mp4',
  });
  const aliasedDrive = mapDriveFileToProject({
    id: 'alias1234567890',
    name: 'video_255524_1789405011360.mp4',
    mimeType: 'video/mp4',
  });
  const rolloutAliasDrive = mapDriveFileToProject({
    id: 'alias2234567890',
    name: 'Eediot Wrld S.A.T Rollout. 1.MOV',
    mimeType: 'video/quicktime',
  });
  const brandNewDrive = mapDriveFileToProject({
    id: 'new1234567890',
    name: 'solstice_luxury_spot.mp4',
    mimeType: 'video/mp4',
    lastModifiedLabel: 'Dec 12',
  });

  assert.equal(
    brandNewDrive.description,
    'Synced live from Google Drive · Updated Dec 12.',
  );

  const combined = mergePortfolioProjects(
    PROJECTS,
    [duplicateDrive, aliasedDrive, rolloutAliasDrive, brandNewDrive],
    'combined',
  );
  assert.equal(combined.newDriveCount, 1);
  assert.equal(combined.projects.length, PROJECTS.length + 1);
  assert.equal(combined.projects[0].id, 'gdrive-new1234567890');

  const driveOnly = mergePortfolioProjects(
    PROJECTS,
    [duplicateDrive, aliasedDrive, rolloutAliasDrive, brandNewDrive],
    'drive',
  );
  assert.equal(driveOnly.projects.length, 4);

  const archiveOnly = mergePortfolioProjects(
    PROJECTS,
    [duplicateDrive, brandNewDrive],
    'archive',
  );
  assert.equal(archiveOnly.projects.length, PROJECTS.length);
});
