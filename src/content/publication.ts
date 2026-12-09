export const PUBLISHED_ARTICLE_STATUSES = ['Publié', 'published'] as const;

export function isPlatformRecord(
  record: Record<string, unknown> | null | undefined,
  platformId: string,
): boolean {
  return Boolean(record && record.platformId === platformId);
}

export function isPublishedProject(
  record: Record<string, unknown> | null | undefined,
  platformId: string,
): boolean {
  return isPlatformRecord(record, platformId) && record?.status === 'published';
}

export function isPublishedArticle(
  record: Record<string, unknown> | null | undefined,
  platformId: string,
): boolean {
  return isPlatformRecord(record, platformId)
    && typeof record?.status === 'string'
    && PUBLISHED_ARTICLE_STATUSES.some((status) => status === record.status);
}

export function isPublishedPublication(
  record: Record<string, unknown> | null | undefined,
  platformId: string,
): boolean {
  return isPlatformRecord(record, platformId) && record?.status === 'published';
}
