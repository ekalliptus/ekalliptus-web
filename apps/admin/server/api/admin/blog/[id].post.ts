import { ADMIN_BLOG_ROLES, deletePost, getPost, updatePost, writeAudit } from '@ekalliptus/core'
import { defineEventHandler, getHeader, getRouterParam, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_BLOG_ROLES)

  const id = getRouterParam(event, 'id')
  if (!id) {
    setResponseStatus(event, 400)
    return { error: 'Blog post ID required.' }
  }

  const body = (await readBody<Record<string, any>>(event).catch(() => null)) ?? {}
  const ip = getHeader(event, 'cf-connecting-ip') || '0.0.0.0'
  const ua = getHeader(event, 'user-agent') ?? null

  if (body.intent === 'delete') {
    try {
      const existing = await getPost(id)
      const ok = await deletePost(id)
      if (ok) {
        await writeAudit({
          user_id: session.user.id,
          action: 'delete',
          table_name: 'blog_posts',
          record_id: id,
          old_values: existing,
          ip_address: ip,
          user_agent: ua,
        })
      }
      return { ok: true, redirectTo: '/admin/blog' }
    } catch (err) {
      console.error('Delete blog error:', err)
      setResponseStatus(event, 500)
      return { error: 'Gagal menghapus post.' }
    }
  }

  try {
    const title = String(body.title ?? '').trim()
    const slug = String(body.slug ?? '').trim()
    const locale = String(body.locale ?? 'id')
    const category = String(body.category ?? '').trim()
    const tagsRaw = body.tags
    const description = String(body.description ?? '').trim()
    const body_html = String(body.body_html ?? '')
    const image = String(body.image ?? '').trim() || null
    const image_alt = String(body.image_alt ?? '').trim() || null
    const status = String(body.status ?? 'draft')
    const featured = Boolean(body.featured)

    if (!title || !slug) {
      setResponseStatus(event, 400)
      return { error: 'Judul dan Slug wajib diisi.' }
    }

    const tags = Array.isArray(tagsRaw)
      ? tagsRaw.map((t) => String(t).trim()).filter(Boolean)
      : String(tagsRaw ?? '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)

    const oldPost = await getPost(id)
    const post = await updatePost(id, {
      title,
      slug,
      locale,
      category: category || 'Uncategorized',
      tags,
      description,
      body_html,
      image,
      image_alt,
      status: status as any,
      featured,
    })

    if (!post) {
      setResponseStatus(event, 500)
      return { error: 'Gagal memperbarui blog post.' }
    }

    await writeAudit({
      user_id: session.user.id,
      action: 'update',
      table_name: 'blog_posts',
      record_id: post.id,
      old_values: oldPost,
      new_values: post,
      ip_address: ip,
      user_agent: ua,
    })

    return { post, redirectTo: '/admin/blog' }
  } catch (err) {
    console.error('Update blog error:', err)
    setResponseStatus(event, 500)
    return { error: 'Terjadi kesalahan sistem.' }
  }
})
