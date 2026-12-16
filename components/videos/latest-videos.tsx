import Link from 'next/link'

import { LiteYouTube } from '@/components/videos/lite-youtube'
import { ShortsRail } from '@/components/videos/shorts-rail'
import { VideoCard, formatVideoDate } from '@/components/videos/video-card'
import { PODCAST_NAME, VIDEOS_PATH, empresaLabel, type VideoItem } from '@/lib/videos-shared'

/**
 * Seção Azimute em Ação na home:
 * último episódio, os cortes dele, os outros episódios e o botão para a página completa.
 * Some se não houver episódios cadastrados.
 */
export function LatestVideos({ videos }: { videos: VideoItem[] }) {
  const episodios = videos.filter((v) => v.formato === 'longo' && v.serie)
  const ultimo = episodios[0]
  if (!ultimo) return null

  const cortes = videos.filter((v) => v.formato === 'short' && v.episodioId === ultimo._id)
  const outrosEpisodios = episodios.slice(1, 7)

  return (
    <section id="azimute-em-acao" className="bg-[#1f1f1f] py-20 smartphone:py-12">
      <div className="container">
        {/* Cabeçalho */}
        <div className="mb-10">
          <span className="text-sm font-semibold uppercase tracking-wider mb-2 block text-blue-300">Podcast do Grupo Azimute</span>
          <h2 className="text-4xl font-bold m-0 text-white smartphone:text-3xl">{PODCAST_NAME}</h2>
        </div>

        {/* Último episódio */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10 items-center">
          <LiteYouTube youtubeId={ultimo.youtubeId} title={ultimo.title} thumbnailUrl={ultimo.thumbnailUrl} />
          <div>
            <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 block">Último episódio</span>
            <span className={`news-tag ${ultimo.empresa}`}>{empresaLabel(ultimo.empresa)}</span>
            <h3 className="text-3xl font-bold text-white mt-2 mb-4 smartphone:text-2xl">{ultimo.title}</h3>
            {ultimo.resumo && <p className="text-gray-300 text-lg leading-relaxed">{ultimo.resumo}</p>}
            <p className="text-sm text-gray-400 mb-6">
              {formatVideoDate(ultimo.publishedAt)}
              {ultimo.duracao ? ` · ${ultimo.duracao}` : ''}
            </p>
            <Link
              href={`${VIDEOS_PATH}/${ultimo.slug}`}
              className="inline-flex items-center text-blue-300 hover:text-white font-semibold no-underline"
            >
              Ver detalhes do episódio
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Cortes do último episódio */}
        {cortes.length > 0 && (
          <div className="mt-16 smartphone:mt-10">
            <ShortsRail shorts={cortes} title="Cortes deste episódio" dark />
          </div>
        )}

        {/* Outros episódios */}
        {outrosEpisodios.length > 0 && (
          <div className="mt-16 smartphone:mt-10">
            <h3 className="text-3xl font-bold text-white mb-6 smartphone:text-2xl">Outros episódios</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {outrosEpisodios.map((v) => (
                <VideoCard key={v._id} video={v} dark />
              ))}
            </div>
          </div>
        )}

        <div className="text-center mt-14">
          <Link
            href={VIDEOS_PATH}
            className="inline-flex items-center border-2 border-white text-white hover:bg-white hover:text-gray-900 font-semibold px-8 py-4 rounded-lg no-underline transition-colors duration-300"
          >
            Ver todos os vídeos
          </Link>
        </div>
      </div>
    </section>
  )
}
