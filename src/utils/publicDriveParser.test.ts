import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeHtmlEntities,
  detectPrivateDriveHtml,
  isAllowedDriveThumbnailUrl,
  isFolderEntry,
  isValidDriveFolderId,
  isVideoEntry,
  parseImageDimensionsFromBytes,
  parsePublicDriveFolderHtml,
  upgradePublicThumbnailUrl,
} from './publicDriveParser.ts';

test('isValidDriveFolderId accepts real Drive IDs and rejects SSRF or injection attempts', () => {
  assert.equal(isValidDriveFolderId('1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM'), true);
  assert.equal(isValidDriveFolderId('1oouG6qR-UNuN1BVq6N6rQIdBjVn3YpHQ'), true);
  assert.equal(isValidDriveFolderId(''), false);
  assert.equal(isValidDriveFolderId('short'), false);
  assert.equal(isValidDriveFolderId('../etc/passwd'), false);
  assert.equal(isValidDriveFolderId('1Wvn_OZSSOg8uq?foo=bar'), false);
  assert.equal(isValidDriveFolderId('https://evil.com/folder'), false);
});

test('isAllowedDriveThumbnailUrl strictly allowlists HTTPS Google thumbnail hosts', () => {
  assert.equal(
    isAllowedDriveThumbnailUrl('https://lh3.googleusercontent.com/drive-storage/ABC=s190'),
    true,
  );
  assert.equal(
    isAllowedDriveThumbnailUrl('https://drive.google.com/thumbnail?id=1234567890&sz=w800'),
    true,
  );
  assert.equal(
    isAllowedDriveThumbnailUrl('http://lh3.googleusercontent.com/drive-storage/ABC=s190'),
    false,
  );
  assert.equal(isAllowedDriveThumbnailUrl('https://169.254.169.254/latest/meta-data'), false);
  assert.equal(isAllowedDriveThumbnailUrl('https://localhost:3000/secret'), false);
  assert.equal(isAllowedDriveThumbnailUrl('https://googleusercontent.com.evil.com/img.jpg'), false);
});

test('decodeHtmlEntities decodes named and numeric entities safely', () => {
  assert.equal(decodeHtmlEntities('Fashion &amp; Luxury &#39;26'), "Fashion & Luxury '26");
  assert.equal(decodeHtmlEntities('Clip &quot;One&quot; &#x2014; Cut'), 'Clip "One" — Cut');
});

test('isVideoEntry and isFolderEntry classify Drive videos, shortcuts, subfolders, and non-videos', () => {
  assert.equal(isVideoEntry('1212.mp4', 'video/mp4'), true);
  assert.equal(isVideoEntry('Rollout.MOV', 'video/quicktime'), true);
  assert.equal(isVideoEntry('Book Ads Video.mp4', 'application/vnd.google-apps.shortcut'), true);
  assert.equal(isVideoEntry('Deck.pdf', 'application/pdf'), false);
  assert.equal(isVideoEntry('Subfolder.mp4', 'application/vnd.google-apps.folder'), false);

  assert.equal(isFolderEntry('application/vnd.google-apps.folder', 'https://drive.google.com/file/d/abc/view'), true);
  assert.equal(isFolderEntry('', 'https://drive.google.com/drive/folders/1Wvn_OZSSOg8uqJcxEC2Kgn1z2F874sZM'), true);
  assert.equal(isFolderEntry('video/mp4', 'https://drive.google.com/file/d/abc/view'), false);
});

test('parsePublicDriveFolderHtml extracts folder name, videos, shortcuts, subfolders, and ignores non-videos', () => {
  const sampleHtml = `
    <html>
      <head><title>AI GENERATED VIDEOS &amp; REELS</title></head>
      <body>
        <div class="flip-entry" id="entry-1oouG6qR-UNuN1BVq6N6rQIdBjVn3YpHQ">
          <a href="https://drive.google.com/file/d/1oouG6qR-UNuN1BVq6N6rQIdBjVn3YpHQ/view?usp=drive_web">
            <div class="flip-entry-thumb"><img src="https://lh3.googleusercontent.com/drive-storage/THUMB1=s190"></div>
            <img src="https://drive-thirdparty.googleusercontent.com/16/type/video/mp4">
            <div class="flip-entry-title">1212.mp4</div>
          </a>
          <div class="flip-entry-last-modified"><div>Dec 12</div></div>
        </div>
        <div class="flip-entry" id="entry-1KYBpbH-7K0IZdX48VH56Gs85fiX_CBLL">
          <a href="https://drive.google.com/file/d/1KYBpbH-7K0IZdX48VH56Gs85fiX_CBLL/view?usp=drive_web">
            <img src="https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.google-apps.shortcut">
            <div class="flip-entry-title">Book Ads Video.mp4</div>
          </a>
          <div class="flip-entry-last-modified"><div>Nov 8</div></div>
        </div>
        <div class="flip-entry" id="entry-1SubFolderID1234567890">
          <a href="https://drive.google.com/drive/folders/1SubFolderID1234567890">
            <img src="https://drive-thirdparty.googleusercontent.com/16/type/application/vnd.google-apps.folder">
            <div class="flip-entry-title">Commercials</div>
          </a>
          <div class="flip-entry-last-modified"><div>Dec 1</div></div>
        </div>
        <div class="flip-entry" id="entry-1NotesPdfID1234567890">
          <a href="https://drive.google.com/file/d/1NotesPdfID1234567890/view">
            <img src="https://drive-thirdparty.googleusercontent.com/16/type/application/pdf">
            <div class="flip-entry-title">Director Notes.pdf</div>
          </a>
          <div class="flip-entry-last-modified"><div>Dec 2</div></div>
        </div>
      </body>
    </html>
  `;

  const parsed = parsePublicDriveFolderHtml(sampleHtml);
  assert.equal(parsed.folderName, 'AI GENERATED VIDEOS & REELS');
  assert.equal(parsed.entries.length, 4);
  assert.equal(parsed.videos.length, 2);
  assert.equal(parsed.subfolders.length, 1);

  assert.equal(parsed.videos[0].id, '1oouG6qR-UNuN1BVq6N6rQIdBjVn3YpHQ');
  assert.equal(parsed.videos[0].name, '1212.mp4');
  assert.equal(parsed.videos[0].lastModifiedLabel, 'Dec 12');
  assert.equal(
    parsed.videos[0].thumbnailLink,
    'https://lh3.googleusercontent.com/drive-storage/THUMB1=s190',
  );
  assert.equal(parsed.videos[1].name, 'Book Ads Video.mp4');
  assert.equal(parsed.videos[1].mimeType, 'video/mp4');
  assert.equal(parsed.subfolders[0].name, 'Commercials');
});

test('detectPrivateDriveHtml distinguishes public listings from private sign-in gates', () => {
  assert.equal(
    detectPrivateDriveHtml('<div class="flip-entry" id="entry-1234567890">ok</div>'),
    false,
  );
  assert.equal(
    detectPrivateDriveHtml('<title>Sign in - Google Accounts</title>'),
    true,
  );
  assert.equal(
    detectPrivateDriveHtml('<div>You need access to view this folder</div>'),
    true,
  );
});

test('upgradePublicThumbnailUrl upgrades =s190 to requested editorial size', () => {
  assert.equal(
    upgradePublicThumbnailUrl('https://lh3.googleusercontent.com/drive-storage/XYZ=s190', 800),
    'https://lh3.googleusercontent.com/drive-storage/XYZ=s800',
  );
});

test('parseImageDimensionsFromBytes reads PNG and JPEG dimensions accurately', () => {
  // Minimal PNG header with 450x800 IHDR
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const pngView = new DataView(png.buffer);
  pngView.setUint32(16, 450, false);
  pngView.setUint32(20, 800, false);
  assert.deepEqual(parseImageDimensionsFromBytes(png), { width: 450, height: 800 });

  // Minimal JPEG header with SOI + SOF0 segment (800x450)
  const jpeg = new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xc0, // SOF0
    0x00, 0x11, // length = 17
    0x08, // precision
    0x01, 0xc2, // height = 450
    0x03, 0x20, // width = 800
    0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]);
  assert.deepEqual(parseImageDimensionsFromBytes(jpeg), { width: 800, height: 450 });
});
