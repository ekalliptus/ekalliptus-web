import { ADMIN_CUSTOMER_ROLES, getCustomerDetail } from '@ekalliptus/core'
import { defineEventHandler, getRouterParam, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  await requireAdminApiSession(event, ADMIN_CUSTOMER_ROLES)

  const id = getRouterParam(event, 'id')
  if (!id) {
    setResponseStatus(event, 404)
    return { customer: null }
  }

  const customer = await getCustomerDetail(id)
  if (!customer) {
    setResponseStatus(event, 404)
    return { customer: null }
  }

  return { customer }
})
