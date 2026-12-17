import { describe, expect, it, vi } from 'vitest'
import { runAdminSkillBatch } from './run-admin-skill-batch'

describe('runAdminSkillBatch', () => {
  it('calls the single-skill action once per id, sequentially, and keeps going after a failure', async () => {
    let active = 0
    let maxActive = 0
    const invoked: number[] = []
    const action = vi.fn(async (skillId: number) => {
      active += 1
      maxActive = Math.max(maxActive, active)
      invoked.push(skillId)
      await Promise.resolve()
      active -= 1
      if (skillId === 2) {
        throw new Error('hide failed')
      }
    })

    const result = await runAdminSkillBatch([1, 2, 3], action)

    expect(invoked).toEqual([1, 2, 3])
    expect(maxActive).toBe(1)
    expect(action).toHaveBeenCalledTimes(3)
    expect(result).toEqual({
      succeeded: [1, 3],
      failed: [{ skillId: 2, reason: 'hide failed' }],
    })
  })
})
