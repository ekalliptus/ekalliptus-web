import { ADMIN_BLOG_ROLES, createPost, writeAudit } from '@ekalliptus/core'
import { defineEventHandler, getHeader, readBody, setResponseStatus } from 'h3'
import { requireAdminApiSession } from '../../../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const session = await requireAdminApiSession(event, ADMIN_BLOG_ROLES)

  try {
    const body = (await readBody<Record<string, any>>(event).catch(() => null)) ?? {}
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

    const post = await createPost({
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
      author: session.displayName || 'Admin',
    })

    if (!post) {
      setResponseStatus(event, 500)
      return { error: 'Gagal membuat blog post.' }
    }

    await writeAudit({
      user_id: session.user.id,
      action: 'create',
      table_name: 'blog_posts',
      record_id: post.id,
      new_values: post,
      ip_address: getHeader(event, 'cf-connecting-ip') || '0.0.0.0',
      user_agent: getHeader(event, 'user-agent') ?? null,
    })

    setResponseStatus(event, 201)
    return { post, redirectTo: '/admin/blog' }
  } catch (err) {
    console.error('Create blog error:', err)
    setResponseStatus(event, 500)
    return { error: 'Terjadi kesalahan sistem.' }
  }
})
