import { groq } from 'next-sanity'

import imageUrlBuilder from '@sanity/image-url'

import { client } from '@/lib/sanity.client'
import { getYouTubeId, youTubeThumbnail, youTubeThumbnailCandidates } from '@/lib/youtube'
import type { VideoDetail, VideoItem } from '@/lib/videos-shared'

const videoFields = groq`
  _id,
  _updatedAt,
  title,
  "slug": slug.current,
  youtubeUrl,
  formato,
  empresa,
  serie,
  publishedAt,
  duracao,
  destaque,
  resumo,
  thumbnail,
  "episodioId": episodio._ref
`

type RawVideo = Omit<VideoItem, 'youtubeId' | 'thumbnailUrl'> & {
  youtubeUrl: string
  thumbnail?: any
  _updatedAt: string
}

// Cache em memória por instância do servidor: a capa de um vídeo não muda de resolução.
const thumbCache = new Map<string, string>()

/** Primeira capa do YouTube que existe, da maior para a menor resolução. */
async function resolveYouTubeThumbnail(youtubeId: string, formato: 'longo' | 'short') {
  const key = `${youtubeId}:${formato}:sar`
  const cached = thumbCache.get(key)
  if (cached) return cached

  for (const url of youTubeThumbnailCandidates(youtubeId, formato)) {
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-store' })
      if (res.ok) {
        thumbCache.set(key, url)
        return url
      }
    } catch {
      // tenta a próxima
    }
  }

  const fallback = youTubeThumbnail(youtubeId)
  thumbCache.set(key, fallback)
  return fallback
}

async function normalize<T extends RawVideo>(raw: T): Promise<(Omit<T, 'youtubeUrl' | 'thumbnail'> & VideoItem) | null> {
  const youtubeId = getYouTubeId(raw.youtubeUrl)
  if (!youtubeId || !raw.slug) return null

  const { youtubeUrl, thumbnail, ...rest } = raw
  const builder = client ? imageUrlBuilder(client) : null
  const thumbnailUrl =
    thumbnail?.asset && builder
      ? raw.formato === 'short'
        ? builder.image(thumbnail).width(540).height(960).fit('crop').auto('format').url()
        : builder.image(thumbnail).width(1280).height(720).fit('crop').auto('format').url()
      : await resolveYouTubeThumbnail(youtubeId, raw.formato === 'short' ? 'short' : 'longo')

  return { ...rest, youtubeId, thumbnailUrl, formato: raw.formato || 'longo', empresa: raw.empresa || 'grupo' }
}

/** Todos os vídeos publicados, do mais recente para o mais antigo. */
export async function getAllVideos(): Promise<VideoItem[]> {
  if (!client) return []
  try {
    const raw: RawVideo[] = await client.fetch(
      groq`*[_type == "video" && defined(slug.current) && defined(youtubeUrl) && !(_id in path("drafts.**"))] | order(publishedAt desc) { ${videoFields} }`,
      {},
      { next: { revalidate: 300, tags: ['video'] } }
    )
    return (await Promise.all(raw.map(normalize))).filter(Boolean) as VideoItem[]
  } catch (error) {
    console.error('Erro ao buscar vídeos:', error)
    return []
  }
}

export async function getVideoBySlug(slug: string): Promise<VideoDetail | null> {
  if (!client) return null
  try {
    const raw = await client.fetch(
      groq`*[_type == "video" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
        ${videoFields},
        transcricao,
        "relatedPosts": relatedPosts[]->{ _id, title, "slug": slug.current, mainImage, publishedAt }
      }`,
      { slug },
      { next: { revalidate: 300, tags: ['video'] } }
    )
    if (!raw) return null
    return (await normalize(raw)) as VideoDetail | null
  } catch (error) {
    console.error('Erro ao buscar vídeo:', error)
    return null
  }
}

/** Slugs e datas para o sitemap. */
export async function getVideoSitemapEntries(): Promise<{ slug: string; _updatedAt: string }[]> {
  if (!client) return []
  try {
    return await client.fetch(
      groq`*[_type == "video" && defined(slug.current) && !(_id in path("drafts.**"))]{ "slug": slug.current, _updatedAt }`
    )
  } catch (error) {
    console.error('Erro ao buscar vídeos para sitemap:', error)
    return []
  }
}
