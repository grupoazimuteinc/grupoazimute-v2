import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

import { ShareButtons } from '@/components/share-buttons'
import { LiteYouTube } from '@/components/videos/lite-youtube'
import { ShortsRail } from '@/components/videos/shorts-rail'
import { VideoCard, formatVideoDate } from '@/components/videos/video-card'
import { generateMetadata as buildMetadata, siteConfig } from '@/lib/metadata'
import { urlFor } from '@/lib/urlFor'
import { getAllVideos, getVideoBySlug } from '@/lib/videos'
import { YOUTUBE_CHANNEL_URL, empresaLabel } from '@/lib/videos-shared'
import { durationToIso, youTubeEmbedUrl, youTubeThumbnail, youTubeWatchUrl } from '@/lib/youtube'

export const revalidate = 300

type Props = { params: { slug: string } }

export async function generateStaticParams() {
  const videos = await getAllVideos()
  return videos.map((v) => ({ slug: v.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const video = await getVideoBySlug(params.slug)
  if (!video) return { title: 'Vídeo não encontrado' }

  const base = buildMetadata({
    title: video.title,
    description: video.resumo || `Assista ao vídeo ${video.title}, da ${empresaLabel(video.empresa)}.`,
    image: video.formato === 'short' ? `https://i.ytimg.com/vi/${video.youtubeId}/maxresdefault.jpg` : video.thumbnailUrl,
    url: `/azimute-em-acao/${video.slug}`,
  })

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'video.other',
      videos: [{ url: youTubeEmbedUrl(video.youtubeId), width: 1280, height: 720 }],
    },
  }
}

export default async function VideoPage({ params }: Props) {
  const [video, all] = await Promise.all([getVideoBySlug(params.slug), getAllVideos()])
  if (!video) notFound()

  const isShort = video.formato === 'short'
  const pageUrl = `${siteConfig.url}/azimute-em-acao/${video.slug}`

  const maisDaEmpresa = all.filter((v) => v._id !== video._id && v.empresa === video.empresa && v.formato === 'longo').slice(0, 3)
  const maisVideos =
    maisDaEmpresa.length > 0 ? maisDaEmpresa : all.filter((v) => v._id !== video._id && v.formato === 'longo').slice(0, 3)
  // Episódio: mostra os próprios cortes. Short: mostra os outros cortes do mesmo episódio.
  const episodioId = isShort ? video.episodioId : video._id
  const cortesDoEpisodio = episodioId
    ? all.filter((v) => v._id !== video._id && v.formato === 'short' && v.episodioId === episodioId)
    : []
  const outrosShorts =
    cortesDoEpisodio.length > 0
      ? cortesDoEpisodio
      : all.filter((v) => v._id !== video._id && v.formato === 'short').slice(0, 12)
  const episodioCompleto = isShort && video.episodioId ? all.find((v) => v._id === video.episodioId) : undefined

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.resumo || video.title,
    thumbnailUrl: Array.from(new Set([video.thumbnailUrl, youTubeThumbnail(video.youtubeId)])),
    uploadDate: video.publishedAt,
    ...(durationToIso(video.duracao) ? { duration: durationToIso(video.duracao) } : {}),
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    url: pageUrl,
    ...(video.transcricao ? { transcript: video.transcricao } : {}),
    inLanguage: 'pt-BR',
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
      logo: { '@type': 'ImageObject', url: siteConfig.ogImage },
      sameAs: [YOUTUBE_CHANNEL_URL],
    },
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: siteConfig.url },
      { '@type': 'ListItem', position: 2, name: 'Azimute em Ação', item: `${siteConfig.url}/azimute-em-acao` },
      { '@type': 'ListItem', position: 3, name: video.title, item: pageUrl },
    ],
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumb]) }} />

      <div className="container pt-[175px] smartphone:pt-[120px] pb-16">
        <nav aria-label="Navegação estrutural" className="text-sm text-gray-500 mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-800">Início</Link>
          <span className="mx-2">/</span>
          <Link href="/azimute-em-acao" className="text-gray-500 hover:text-gray-800">Azimute em Ação</Link>
        </nav>

        <div className={isShort ? 'grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-12 items-start' : 'max-w-[1000px] mx-auto'}>
          <LiteYouTube
            youtubeId={video.youtubeId}
            title={video.title}
            thumbnailUrl={video.thumbnailUrl}
            vertical={isShort}
            priority
          />

          <div className={isShort ? '' : 'mt-8'}>
            <span className={`news-tag ${video.empresa}`}>{empresaLabel(video.empresa)}</span>
            <h1 className="text-4xl font-bold text-gray-900 mt-2 mb-3 tablet:text-3xl smartphone:text-2xl">{video.title}</h1>
            <p className="text-sm text-gray-500 mb-6">
              {formatVideoDate(video.publishedAt)}
              {video.duracao ? ` · ${video.duracao}` : ''}
              {video.serie ? ` · Série: ${video.serie}` : ''}
            </p>

            {video.resumo && <p className="text-lg text-gray-700 leading-relaxed">{video.resumo}</p>}

            <a
              href={youTubeWatchUrl(video.youtubeId, video.formato)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-red-600 no-underline mb-6"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
              </svg>
              Assistir no YouTube
            </a>

            {video.transcricao && (
              <details className="group rounded-xl border border-gray-200 bg-gray-50 p-5 mb-6">
                <summary className="cursor-pointer font-semibold text-gray-800 list-none flex justify-between items-center">
                  Transcrição do vídeo
                  <span className="text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
                </summary>
                <div className="mt-4 text-gray-700 leading-relaxed whitespace-pre-line">{video.transcricao}</div>
              </details>
            )}

            <ShareButtons title={video.title} url={pageUrl} description={video.resumo || undefined} />
          </div>
        </div>
      </div>

      {video.relatedPosts && video.relatedPosts.length > 0 && (
        <section className="bg-gray-50 py-16 smartphone:py-10">
          <div className="container">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Leia também no blog</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {video.relatedPosts.map((post) => (
                <Link key={post._id} href={`/blog/${post.slug}`} className="group block no-underline">
                  {post.mainImage && (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-200 mb-4">
                      <Image
                        src={urlFor(post.mainImage).url()}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 line-clamp-2">{post.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {episodioCompleto && (
        <section className="container pb-16 smartphone:pb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Assista ao episódio completo</h2>
          <div className="max-w-[420px]">
            <VideoCard video={episodioCompleto} />
          </div>
        </section>
      )}

      {outrosShorts.length > 0 && (
        <section className="bg-[#313131] py-16 smartphone:py-10">
          <div className="container">
            <ShortsRail
              shorts={outrosShorts}
              title={cortesDoEpisodio.length > 0 ? (isShort ? 'Outros cortes deste episódio' : 'Cortes deste episódio') : 'Cortes'}
              dark
              moreHref="/azimute-em-acao"
            />
          </div>
        </section>
      )}

      {maisVideos.length > 0 && (
        <section className="container py-16 smartphone:py-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {maisDaEmpresa.length > 0 ? `Mais vídeos: ${empresaLabel(video.empresa)}` : 'Mais vídeos'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {maisVideos.map((v) => (
              <VideoCard key={v._id} video={v} />
            ))}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/azimute-em-acao"
              className="inline-flex items-center bg-blue-600 hover:bg-blue-600/90 text-white font-semibold px-8 py-4 rounded-lg no-underline"
            >
              Ver todos os episódios
            </Link>
          </div>
        </section>
      )}
    </main>
  )
}
