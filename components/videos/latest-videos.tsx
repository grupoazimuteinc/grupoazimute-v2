import Link from 'next/link'

import { ShortsRail } from '@/components/videos/shorts-rail'
import { VideoCard } from '@/components/videos/video-card'
import type { VideoItem } from '@/lib/videos-shared'

/** Seção de vídeos da home: faixa de Shorts e os vídeos mais recentes. Some se não houver vídeos. */
export function LatestVideos({ videos }: { videos: VideoItem[] }) {
  if (videos.length === 0) return null

  const shorts = videos.filter((v) => v.formato === 'short').slice(0, 10)
  const longos = videos.filter((v) => v.formato === 'longo').slice(0, 3)

  return (
    <section id="videos" className="bg-[#1f1f1f] py-20 smartphone:py-12">
      <div className="container">
        {shorts.length > 0 ? (
          <ShortsRail shorts={shorts} eyebrow="Vídeos" title="Veja o Grupo Azimute em ação" dark moreHref="/videos" />
        ) : (
          <div className="mb-8">
            <span className="text-sm font-semibold uppercase tracking-wider mb-2 block text-blue-300">Vídeos</span>
            <h2 className="text-3xl font-bold m-0 text-white smartphone:text-2xl">Veja o Grupo Azimute em ação</h2>
          </div>
        )}

        {longos.length > 0 && (
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 ${shorts.length > 0 ? 'mt-14' : ''}`}>
            {longos.map((v) => (
              <VideoCard key={v._id} video={v} dark />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/videos"
            className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-gray-900 font-semibold px-8 py-4 rounded-lg no-underline transition-colors duration-300"
          >
            Ver todos os vídeos
          </Link>
        </div>
      </div>
    </section>
  )
}
