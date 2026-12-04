import { defineEventHandler, getCookie, setResponseHeader, setResponseStatus } from 'h3'
import { validSession } from '../../../src/lib/public-api'
import { getSupabase } from '../../../src/lib/supabase'
import { forwardPostToVps, validatePublicPost } from '../../utils/vps-site-proxy'

export default defineEventHandler(async (event) => {
  const checked = await validatePublicPost(event, { bucket: 'consult-replies', limit: 60 })
  if (!checked.ok) return checked.early

  setResponseHeader(event, 'Cache-Control', 'no-store')
  const sessionId = getCookie(event, 'consult-session')
  if (!validSession(sessionId)) {
    setResponseStatus(event, 403)
    return { error: 'Unauthorized' }
  }

  const offset = checked.body.offset ?? 0
  if (typeof offset !== 'number' || !Number.isSafeInteger(offset) || offset < 0 || offset > 10000) {
    setResponseStatus(event, 400)
    return { error: 'Invalid offset' }
  }

  const proxied = await forwardPostToVps(event, '/api/public/site/consult/replies', checked.body)
  if (proxied.handled && proxied.body) {
    setResponseStatus(event, proxied.status)
    return proxied.body
  }

  const supabase = getSupabase(true)
  if (!supabase) {
    setResponseStatus(event, 503)
    return { error: 'Service unavailable' }
  }

  const { data, error } = await supabase
    .from('consultation_messages')
    .select('id, content, created_at')
    .eq('session_id', sessionId)
    .eq('sender_type', 'admin')
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .range(offset, offset + 49)
  if (error) {
    setResponseStatus(event, 503)
    return { error: 'Replies temporarily unavailable' }
  }

  const list = data ?? []
  return { messages: list, offset: offset + list.length }
})
