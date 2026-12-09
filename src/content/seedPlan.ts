export interface SeedRecord {
  path: string;
  data: Record<string, unknown>;
}

export interface SeedPlan {
  create: SeedRecord[];
  skip: SeedRecord[];
}

export function createSeedPlan(
  records: SeedRecord[],
  existingPaths: ReadonlySet<string>,
  platformId: string,
): SeedPlan {
  const seenPaths = new Set<string>();
  const create: SeedRecord[] = [];
  const skip: SeedRecord[] = [];

  for (const record of records) {
    if (!record.path || record.path.split('/').length !== 2) {
      throw new Error(`Invalid Firestore document path: ${record.path}`);
    }
    if (seenPaths.has(record.path)) {
      throw new Error(`Duplicate seed document path: ${record.path}`);
    }
    seenPaths.add(record.path);

    const recordPlatform = record.data.platformId;
    if (recordPlatform !== undefined && recordPlatform !== platformId) {
      throw new Error(`Refusing to seed a document for a different platform: ${record.path}`);
    }
    const documentId = record.path.split('/')[1];
    if (recordPlatform === undefined && documentId !== platformId) {
      throw new Error(`Seed document is missing platformId: ${record.path}`);
    }

    if (existingPaths.has(record.path)) {
      skip.push(record);
    } else {
      create.push(record);
    }
  }

  return { create, skip };
}

export function countUnpublishedDrafts(records: SeedRecord[]): number {
  return records.filter(({ data }) =>
    data.status === 'draft' || data.status === 'Brouillon',
  ).length;
}
