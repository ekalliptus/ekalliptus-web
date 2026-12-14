import { mapBlogPost, type BlogPost, type BlogRowInput, type QueryResult } from './blog'
import { resolvePortfolioApiBaseUrl } from './portfolio'

export type { BlogPost, QueryResult }

export interface BlogApiOptions {
  useSameOriginProxy?: boolean
  apiBaseUrl?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

export function normalizeBlogImage(img: string | null | undefined): string {
  if (!img || typeof img !== 'string') return '/blog/placeholder.svg'
  const trimmed = img.trim()
  if (!trimmed) return '/blog/placeholder.svg'
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed
  }
  return `/blog/${trimmed.replace(/^blog\//, '')}`
}

function normalizeBlogItem(raw: unknown): BlogPost | null {
  if (!raw || typeof raw !== 'object') return null
  const row = raw as Record<string, unknown>
  if (typeof row.slug !== 'string' || typeof row.title !== 'string') return null

  const publishDate =
    typeof row.publish_date === 'string' && row.publish_date
      ? row.publish_date
      : new Date().toISOString()

  const input: BlogRowInput = {
    id: typeof row.id === 'string' && row.id ? row.id : row.slug,
    slug: row.slug,
    locale: typeof row.locale === 'string' && row.locale ? row.locale : 'id',
    title: row.title,
    description: typeof row.description === 'string' ? row.description : '',
    body_html: typeof row.body_html === 'string' ? row.body_html : '',
    publish_date: publishDate,
    update_date: typeof row.update_date === 'string' ? row.update_date : null,
    category: typeof row.category === 'string' ? row.category : '',
    tags: Array.isArray(row.tags)
      ? row.tags.filter((tag): tag is string => typeof tag === 'string' && tag.trim().length > 0)
      : [],
    author: typeof row.author === 'string' ? row.author : '',
    image: typeof row.image === 'string' ? row.image : null,
    image_alt: typeof row.image_alt === 'string' ? row.image_alt : null,
    featured: Boolean(row.featured),
    seo_meta_title: typeof row.seo_meta_title === 'string' ? row.seo_meta_title : null,
    seo_meta_description:
      typeof row.seo_meta_description === 'string' ? row.seo_meta_description : null,
    seo_noindex: Boolean(row.seo_noindex),
    status: row.status === 'draft' || row.status === 'archived' ? row.status : 'published',
    created_at: typeof row.created_at === 'string' && row.created_at ? row.created_at : publishDate,
    updated_at: typeof row.updated_at === 'string' && row.updated_at ? row.updated_at : publishDate,
  }

  return mapBlogPost(input)
}

async function fetchJsonWithTimeout(url: string, opts?: BlogApiOptions): Promise<Response> {
  const fetchImpl = opts?.fetchImpl ?? fetch
  const timeoutMs = opts?.timeoutMs ?? 5000
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

async function fetchBlogProxy<T>(url: string, opts?: BlogApiOptions): Promise<QueryResult<T>> {
  try {
    const res = await fetchJsonWithTimeout(url, opts)
    if (res.status === 404) {
      return { status: 'not_found' }
    }
    const body = (await res.json().catch(() => null)) as
      | { status?: string; data?: T; error?: string }
      | null
    if (res.ok && body?.status === 'ok' && body.data !== undefined) {
      return { status: 'ok', data: body.data }
    }
    if (body?.status === 'not_found') {
      return { status: 'not_found' }
    }
    return { status: 'error', error: body?.error || `HTTP ${res.status}` }
  } catch (err) {
    return { status: 'error', error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function fetchErpPublishedPostSummaries(
  locale = 'id',
  limit?: number,
  options?: BlogApiOptions,
): Promise<QueryResult<BlogPost[]>> {
  if (options?.useSameOriginProxy) {
    const qs = new URLSearchParams({ locale })
    if (limit !== undefined) qs.set('limit', String(limit))
    return fetchBlogProxy<BlogPost[]>(`/api/blog?${qs.toString()}`, options)
  }

  const base = resolvePortfolioApiBaseUrl(options?.apiBaseUrl)
  const qs = new URLSearchParams({ locale })
  if (limit !== undefined) qs.set('limit', String(limit))

  try {
    const res = await fetchJsonWithTimeout(`${base}/api/public/blog?${qs.toString()}`, options)
    if (!res.ok) {
      return { status: 'error', error: `ERP blog API returned HTTP ${res.status}` }
    }
    const payload = (await res.json().catch(() => null)) as { items?: unknown[] } | null
    const items = Array.isArray(payload?.items)
      ? payload.items.map(normalizeBlogItem).filter((item): item is BlogPost => item !== null)
      : []
    return { status: 'ok', data: items.filter((post) => !post.seo_noindex) }
  } catch (err) {
    return { status: 'error', error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function fetchErpPublishedPosts(
  locale = 'id',
  options?: BlogApiOptions,
): Promise<QueryResult<BlogPost[]>> {
  const base = resolvePortfolioApiBaseUrl(options?.apiBaseUrl)
  const qs = new URLSearchParams({ locale, include_body: 'true' })

  try {
    const res = await fetchJsonWithTimeout(`${base}/api/public/blog?${qs.toString()}`, options)
    if (!res.ok) {
      return { status: 'error', error: `ERP blog API returned HTTP ${res.status}` }
    }
    const payload = (await res.json().catch(() => null)) as { items?: unknown[] } | null
    const items = Array.isArray(payload?.items)
      ? payload.items.map(normalizeBlogItem).filter((item): item is BlogPost => item !== null)
      : []
    return { status: 'ok', data: items.filter((post) => !post.seo_noindex) }
  } catch (err) {
    return { status: 'error', error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function fetchErpPostBySlug(
  slug: string,
  locale = 'id',
  options?: BlogApiOptions,
): Promise<QueryResult<BlogPost>> {
  if (options?.useSameOriginProxy) {
    const qs = new URLSearchParams({ locale })
    return fetchBlogProxy<BlogPost>(`/api/blog/${encodeURIComponent(slug)}?${qs.toString()}`, options)
  }

  const base = resolvePortfolioApiBaseUrl(options?.apiBaseUrl)
  const qs = new URLSearchParams({ locale })

  try {
    const res = await fetchJsonWithTimeout(
      `${base}/api/public/blog/${encodeURIComponent(slug)}?${qs.toString()}`,
      options,
    )
    if (res.status === 404) {
      return { status: 'not_found' }
    }
    if (!res.ok) {
      return { status: 'error', error: `ERP blog API returned HTTP ${res.status}` }
    }
    const payload = (await res.json().catch(() => null)) as { item?: unknown } | null
    const item = normalizeBlogItem(payload?.item)
    if (!item) {
      return { status: 'not_found' }
    }
    return { status: 'ok', data: item }
  } catch (err) {
    return { status: 'error', error: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function fetchErpPostsByTag(
  tag: string,
  locale = 'id',
  options?: BlogApiOptions,
): Promise<QueryResult<BlogPost[]>> {
  if (options?.useSameOriginProxy) {
    const qs = new URLSearchParams({ locale })
    return fetchBlogProxy<BlogPost[]>(
      `/api/blog/tag/${encodeURIComponent(tag)}?${qs.toString()}`,
      options,
    )
  }

  const base = resolvePortfolioApiBaseUrl(options?.apiBaseUrl)
  const qs = new URLSearchParams({ locale, tag })

  try {
    const res = await fetchJsonWithTimeout(`${base}/api/public/blog?${qs.toString()}`, options)
    if (!res.ok) {
      return { status: 'error', error: `ERP blog API returned HTTP ${res.status}` }
    }
    const payload = (await res.json().catch(() => null)) as { items?: unknown[] } | null
    const items = Array.isArray(payload?.items)
      ? payload.items.map(normalizeBlogItem).filter((item): item is BlogPost => item !== null)
      : []
    const visible = items.filter((post) => !post.seo_noindex)
    if (visible.length === 0) {
      return { status: 'not_found' }
    }
    return { status: 'ok', data: visible }
  } catch (err) {
    return { status: 'error', error: err instanceof Error ? err.message : 'Network error' }
  }
}
