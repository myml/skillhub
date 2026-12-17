import type { AdminSkillBatchResult } from '@/api/types'
import { apiErrorDetail } from '@/shared/lib/api-error'

/**
 * Runs a per-skill admin action one request at a time in the browser and
 * collects the same success/failure shape the other batch operations return.
 * It deliberately has no batch endpoint: every item goes through its existing
 * single-skill API, and one rejected item does not stop the remaining ones.
 */
export async function runAdminSkillBatch(
  skillIds: number[],
  action: (skillId: number) => Promise<void>,
): Promise<AdminSkillBatchResult> {
  const succeeded: number[] = []
  const failed: AdminSkillBatchResult['failed'] = []

  for (const skillId of skillIds) {
    try {
      await action(skillId)
      succeeded.push(skillId)
    } catch (error) {
      failed.push({ skillId, reason: apiErrorDetail(error) ?? String(error) })
    }
  }

  return { succeeded, failed }
}
