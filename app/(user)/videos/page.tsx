import { VideosHub } from '@/components/videos/videos-hub'
import { getPageMetadata, siteConfig } from '@/lib/metadata'
import { getAllVideos } from '@/lib/videos'
import { YOUTUBE_CHANNEL_URL } from '@/lib/videos-shared'

export const revalidate = 300
export const metadata = getPageMetadata('videos')

export default async function VideosPage() {
  const videos = await getAllVideos()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Vídeos do Grupo Azimute',
    url: `${siteConfig.url}/videos`,
    isPartOf: { '@type': 'WebSite', name: siteConfig.name, url: siteConfig.url },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
      sameAs: [YOUTUBE_CHANNEL_URL],
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: videos.slice(0, 50).map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteConfig.url}/videos/${v.slug}`,
        name: v.title,
      })),
    },
  }

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="content o-grupo pt-[175px] smartphone:pt-[120px]">
        <div className="container">
          <div className="row">
            <div className="col-12 col-md-8 text-left">
              <h1 className="text-3xl text-[#6A696A] font-bold p-0 mb-[15px] smartphone:text-xl">Vídeos</h1>
              <p className="mb-10 smartphone:mb-6">
                Projetos, tecnologia em campo e bastidores das empresas do Grupo Azimute.
              </p>
            </div>
          </div>
        </div>
      </div>

      <VideosHub videos={videos} />
    </main>
  )
}
