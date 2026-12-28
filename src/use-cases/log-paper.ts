import type { Database } from '@/db/database';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createUnitRepository } from '@/repositories/unit.repository';
import type { PaperInput } from '@/types';

/** Saves a paper and marks the units that went badly as weak, so they are revised sooner. */
export async function logPaper(
  db: Database,
  input: PaperInput,
  weakUnitIds: string[]
): Promise<void> {
  await db.withTransactionAsync(async () => {
    await createPaperRepository(db).create(input);
    for (const id of weakUnitIds) await createUnitRepository(db).setConfidence(id, 'weak');
  });
}
