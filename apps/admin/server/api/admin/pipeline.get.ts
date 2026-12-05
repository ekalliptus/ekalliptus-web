import {
  ADMIN_LEAD_ROLES,
  countLeadsByStage,
  listLeadsByStage,
  totalEstimatedValueOpen,
} from '@ekalliptus/core'
import { defineEventHandler } from 'h3'
import { requireAdminApiSession } from '../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_LEAD_ROLES)

  const [board, counts, totalOpen] = await Promise.all([
    listLeadsByStage(),
    countLeadsByStage(),
    totalEstimatedValueOpen(),
  ])
  const totalLeads = Object.values(counts).reduce((s, n) => s + n, 0)

  return { board, totalLeads, totalOpen }
})
