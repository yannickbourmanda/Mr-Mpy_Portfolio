import {
  MPY_ABOUT,
  MPY_ARTICLE_DRAFTS,
  MPY_BLOG_CATEGORIES,
  MPY_CONTACT,
  MPY_HOMEPAGE,
  MPY_PROJECTS,
  MPY_SETTINGS,
  MPY_TIMELINE,
} from './mpyContent';
import type { SeedRecord } from './seedPlan';

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function buildSeedRecords(platformId: string, createdAt = new Date()): SeedRecord[] {
  const singleton = (collection: string, data: Record<string, unknown>): SeedRecord => ({
    path: `${collection}/${platformId}`,
    data: { ...data, platformId },
  });

  const records: SeedRecord[] = [
    singleton('homepage', MPY_HOMEPAGE),
    singleton('about', MPY_ABOUT),
    singleton('settings', MPY_SETTINGS),
    singleton('contact_page', MPY_CONTACT),
  ];

  for (const project of MPY_PROJECTS) {
    const { id, ...data } = project;
    records.push({
      path: `projects/${id}`,
      data: {
        ...data,
        platformId,
        createdAt,
      },
    });
  }

  for (const item of MPY_TIMELINE) {
    const { id, ...data } = item;
    records.push({
      path: `timeline/${id}`,
      data: { ...data, platformId },
    });
  }

  for (const draft of MPY_ARTICLE_DRAFTS) {
    const { id, ...data } = draft;
    records.push({
      path: `articles/${id}`,
      data: { ...data, platformId, createdAt },
    });
  }

  for (const name of new Set([
    ...MPY_BLOG_CATEGORIES,
    ...MPY_ARTICLE_DRAFTS.map((draft) => draft.categoryId),
  ])) {
    records.push({
      path: `categories/${platformId}-blog-${slug(name)}`,
      data: { platformId, type: 'blog', name, createdAt },
    });
  }

  for (const name of new Set(MPY_PROJECTS.map((project) => project.categoryId))) {
    records.push({
      path: `categories/${platformId}-portfolio-${slug(name)}`,
      data: { platformId, type: 'portfolio', name, createdAt },
    });
  }

  return records;
}
