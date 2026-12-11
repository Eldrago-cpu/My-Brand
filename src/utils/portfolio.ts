import type { CategoryDefinition, CategoryId, Project } from '../data/projects';

export type FilterValue = 'all' | CategoryId;
export type WorkViewMode = 'grid' | 'index';

export interface VisibleCaseStudySections {
  concept: boolean;
  direction: boolean;
  role: boolean;
  process: boolean;
  tools: boolean;
  gallery: boolean;
}

export function filterProjects(projects: Project[], filter: FilterValue): Project[] {
  if (filter === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === filter);
}

export function getNextProject(projects: Project[], currentId: string): Project | null {
  if (projects.length === 0) return null;
  const index = projects.findIndex((project) => project.id === currentId);
  if (index === -1) return projects[0];
  return projects[(index + 1) % projects.length];
}

export function getPreviousProject(projects: Project[], currentId: string): Project | null {
  if (projects.length === 0) return null;
  const index = projects.findIndex((project) => project.id === currentId);
  if (index === -1) return projects[0];
  return projects[(index - 1 + projects.length) % projects.length];
}

export function getCategoryById(
  categories: CategoryDefinition[],
  categoryId: CategoryId,
): CategoryDefinition | undefined {
  return categories.find((category) => category.id === categoryId);
}

export function getCategoryCounts(
  projects: Project[],
  categories: CategoryDefinition[],
): Record<FilterValue, number> {
  const counts = { all: projects.length } as Record<FilterValue, number>;
  for (const category of categories) {
    counts[category.id] = 0;
  }
  for (const project of projects) {
    counts[project.category] = (counts[project.category] ?? 0) + 1;
  }
  return counts;
}

export function getFeaturedProjectForCategory(
  projects: Project[],
  categoryId: CategoryId,
): Project | null {
  const matches = projects.filter((project) => project.category === categoryId);
  if (matches.length === 0) return null;
  return matches.find((project) => project.featured) ?? matches[0];
}

export function getVisibleCaseStudySections(project: Project): VisibleCaseStudySections {
  const hasText = (value?: string): boolean => Boolean(value && value.trim().length > 0);
  const hasItems = (value?: string[]): boolean =>
    Boolean(value && value.some((item) => item.trim().length > 0));

  return {
    concept: hasText(project.concept),
    direction: hasText(project.direction),
    role: hasItems(project.role),
    process: hasItems(project.process),
    tools: hasItems(project.tools),
    gallery: hasItems(project.gallery),
  };
}

export function isPortraitAspect(aspect?: string): boolean {
  if (!aspect) return false;
  const parts = aspect.split('/').map((part) => Number(part.trim()));
  if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1]) || parts[1] === 0) {
    return false;
  }
  return parts[0] / parts[1] < 0.95;
}

export function formatAspectLabel(aspect?: string): string {
  if (!aspect) return '16:9';
  return aspect.replace('/', ':');
}

export function toggleServiceSelection(selected: string[], serviceTitle: string): string[] {
  if (selected.includes(serviceTitle)) {
    return selected.filter((item) => item !== serviceTitle);
  }
  return [...selected, serviceTitle];
}

export function buildMailtoHref(email: string, services?: string | string[] | null): string {
  if (!services) {
    return `mailto:${email}`;
  }

  const list = Array.isArray(services)
    ? services.map((s) => s.trim()).filter(Boolean)
    : [services.trim()].filter(Boolean);

  if (list.length === 0) {
    return `mailto:${email}`;
  }

  const subject =
    list.length === 1
      ? `Project Enquiry — ${list[0]}`
      : `Project Enquiry — ${list.length} Selected Services`;
  const body =
    list.length > 1
      ? `Hi TheAIpro,\n\nI would like to discuss a project involving:\n- ${list.join('\n- ')}\n`
      : '';

  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) {
    params.push(`body=${encodeURIComponent(body)}`);
  }

  return `mailto:${email}?${params.join('&')}`;
}
