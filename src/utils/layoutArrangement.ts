import type { Project } from '../data/projects';
import { isPortraitAspect } from './portfolio';

export type EditorialRowKind =
  | 'featured-split'
  | 'widescreen-pair'
  | 'portrait-trio'
  | 'portrait-quad'
  | 'portrait-pair'
  | 'portrait-feature';

export interface EditorialRow {
  id: string;
  kind: EditorialRowKind;
  items: Project[];
}

export interface EditorialSectionGroup {
  id: 'drive' | 'catalog';
  heading?: string;
  subtitle?: string;
  rows: EditorialRow[];
}

/**
 * Splits a list of portrait projects into balanced rows that never leave awkward orphan holes:
 * - 1 -> 1 portrait-feature (horizontal split)
 * - 2 -> 1 portrait-pair (2 balanced split cards side by side)
 * - 3 -> 1 portrait-trio (3 vertical cards)
 * - 4 -> 1 portrait-quad (4 vertical cards in one crisp row)
 * - 5 -> portrait-trio (3) + portrait-pair (2)
 * - 6 -> portrait-trio (3) + portrait-trio (3)
 * - 7 -> portrait-trio (3) + portrait-quad (4)
 * - 8 -> portrait-quad (4) + portrait-quad (4)
 * - 9+ -> chunks of 3, ending with 3, 4, or 2 so every single row is flush.
 */
export function chunkPortraitRows(portraits: Project[], keyPrefix: string): EditorialRow[] {
  const rows: EditorialRow[] = [];
  let cursor = 0;

  while (cursor < portraits.length) {
    const remaining = portraits.length - cursor;

    if (remaining === 1) {
      const slice = portraits.slice(cursor, cursor + 1);
      rows.push({
        id: `${keyPrefix}-pf-${slice[0].id}`,
        kind: 'portrait-feature',
        items: slice,
      });
      cursor += 1;
    } else if (remaining === 2) {
      const slice = portraits.slice(cursor, cursor + 2);
      rows.push({
        id: `${keyPrefix}-pp-${slice[0].id}`,
        kind: 'portrait-pair',
        items: slice,
      });
      cursor += 2;
    } else if (remaining === 4 || remaining === 8) {
      const slice = portraits.slice(cursor, cursor + 4);
      rows.push({
        id: `${keyPrefix}-pq-${slice[0].id}`,
        kind: 'portrait-quad',
        items: slice,
      });
      cursor += 4;
    } else {
      // Take 3 (leaves remaining - 3: e.g. 5->2, 6->3, 7->4, 9->6, 10->7->3+4, 18->6x3)
      const slice = portraits.slice(cursor, cursor + 3);
      rows.push({
        id: `${keyPrefix}-pt-${slice[0].id}`,
        kind: 'portrait-trio',
        items: slice,
      });
      cursor += 3;
    }
  }

  return rows;
}

/**
 * Arranges widescreen/square projects into full-width featured splits and flush 2-up pairs.
 * - 1 -> featured-split
 * - 2 -> widescreen-pair
 * - 3 -> featured-split (1) + widescreen-pair (2)
 * - 4 -> widescreen-pair (2) + widescreen-pair (2)
 * - 5 -> featured-split (1) + widescreen-pair (2) + widescreen-pair (2)
 * - 6 -> featured-split (1) + widescreen-pair (2) + featured-split (1) + widescreen-pair (2)
 */
export function chunkWidescreenRows(
  widescreens: Project[],
  keyPrefix: string,
  preferEditorialCadence: boolean,
): EditorialRow[] {
  if (widescreens.length === 0) return [];

  // Promote featured items first while preserving relative order otherwise.
  const ordered = [
    ...widescreens.filter((item) => item.featured),
    ...widescreens.filter((item) => !item.featured),
  ];

  const rows: EditorialRow[] = [];
  let cursor = 0;

  while (cursor < ordered.length) {
    const remaining = ordered.length - cursor;
    const current = ordered[cursor];

    if (remaining === 1) {
      rows.push({
        id: `${keyPrefix}-fs-${current.id}`,
        kind: 'featured-split',
        items: [current],
      });
      cursor += 1;
    } else if (
      remaining === 3 ||
      remaining % 2 === 1 ||
      (preferEditorialCadence && current.featured && remaining >= 4 && rows.length % 2 === 0)
    ) {
      rows.push({
        id: `${keyPrefix}-fs-${current.id}`,
        kind: 'featured-split',
        items: [current],
      });
      cursor += 1;
    } else {
      const slice = ordered.slice(cursor, cursor + 2);
      rows.push({
        id: `${keyPrefix}-wp-${slice[0].id}`,
        kind: 'widescreen-pair',
        items: slice,
      });
      cursor += 2;
    }
  }

  return rows;
}

/**
 * Weaves widescreen rows and portrait rows into a balanced editorial rhythm so no row ever
 * mixes mismatched aspect ratios or leaves empty columns.
 */
export function buildBalancedRows(
  projects: Project[],
  options: { keyPrefix: string; weave?: boolean },
): EditorialRow[] {
  if (projects.length === 0) return [];

  const widescreens: Project[] = [];
  const portraits: Project[] = [];

  for (const project of projects) {
    if (isPortraitAspect(project.aspect)) {
      portraits.push(project);
    } else {
      widescreens.push(project);
    }
  }

  const widescreenRows = chunkWidescreenRows(
    widescreens,
    options.keyPrefix,
    Boolean(options.weave && portraits.length > 0),
  );
  const portraitRows = chunkPortraitRows(portraits, options.keyPrefix);

  if (widescreenRows.length === 0) return portraitRows;
  if (portraitRows.length === 0) return widescreenRows;

  // Alternate widescreen cinema rows with portrait reel rows for editorial pacing.
  const woven: EditorialRow[] = [];
  let wIdx = 0;
  let pIdx = 0;

  while (wIdx < widescreenRows.length || pIdx < portraitRows.length) {
    if (wIdx < widescreenRows.length) {
      woven.push(widescreenRows[wIdx]);
      wIdx += 1;
    }
    if (pIdx < portraitRows.length) {
      woven.push(portraitRows[pIdx]);
      pIdx += 1;
    }
  }

  return woven;
}

/**
 * Groups visible projects into clean editorial sections.
 * When viewing a mix of newly synced Google Drive videos alongside the curated archive,
 * Google Drive additions get a dedicated top showcase block so new uploads stand out cleanly
 * without breaking the rhythm of the curated portfolio below.
 */
export function arrangeEditorialSections(
  visibleProjects: Project[],
  options: { isFiltered: boolean; driveFolderName?: string },
): EditorialSectionGroup[] {
  if (visibleProjects.length === 0) return [];

  const driveItems = visibleProjects.filter((p) => p.source === 'google-drive');
  const archiveItems = visibleProjects.filter((p) => p.source !== 'google-drive');

  // If all items are from Drive or all items are from Archive, render one unified arranged showcase.
  if (driveItems.length === 0 || archiveItems.length === 0) {
    return [
      {
        id: driveItems.length > 0 ? 'drive' : 'catalog',
        rows: buildBalancedRows(visibleProjects, {
          keyPrefix: driveItems.length > 0 ? 'drive' : 'catalog',
          weave: !options.isFiltered,
        }),
      },
    ];
  }

  // Combined view: show newly synced Google Drive videos in their own clean top band,
  // followed by the curated archive below.
  return [
    {
      id: 'drive',
      heading: options.driveFolderName
        ? `From ${options.driveFolderName}`
        : 'Synced from Google Drive',
      subtitle: `${driveItems.length} ${driveItems.length === 1 ? 'new video' : 'new videos'} added automatically`,
      rows: buildBalancedRows(driveItems, {
        keyPrefix: 'drive',
        weave: true,
      }),
    },
    {
      id: 'catalog',
      heading: 'Curated portfolio',
      subtitle: `${archiveItems.length} ${archiveItems.length === 1 ? 'film' : 'films'}`,
      rows: buildBalancedRows(archiveItems, {
        keyPrefix: 'catalog',
        weave: !options.isFiltered,
      }),
    },
  ];
}
