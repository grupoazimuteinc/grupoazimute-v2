import { PodcastHero } from '@/components/videos/podcast-hero'
import { VideosHub } from '@/components/videos/videos-hub'
import { getPageMetadata, siteConfig } from '@/lib/metadata'
import { getAllVideos } from '@/lib/videos'
import { PODCAST_NAME, VIDEOS_PATH, YOUTUBE_CHANNEL_URL } from '@/lib/videos-shared'

export const revalidate = 300
export const metadata = getPageMetadata('videos')

export default async function AzimuteEmAcaoPage() {
  const videos = await getAllVideos()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${PODCAST_NAME} - Podcast do Grupo Azimute`,
    url: `${siteConfig.url}${VIDEOS_PATH}`,
    isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: siteConfig.url },
    about: {
      '@type': 'PodcastSeries',
      name: PODCAST_NAME,
      url: `${siteConfig.url}${VIDEOS_PATH}`,
      publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url, sameAs: [YOUTUBE_CHANNEL_URL] },
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: videos.slice(0, 50).map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteConfig.url}${VIDEOS_PATH}/${v.slug}`,
        name: v.title,
      })),
    },
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PodcastHero videos={videos} />
      <div className="pt-14 smartphone:pt-10">
        <VideosHub videos={videos} />
      </div>
    </main>
  )
}
