import Image from 'next/image'

import { PODCAST_NAME, YOUTUBE_PODCAST_URL, type VideoItem } from '@/lib/videos-shared'

/** Hero da página Azimute em Ação: apresenta o podcast antes dos vídeos. */
export function PodcastHero({ videos }: { videos: VideoItem[] }) {
  const episodios = videos.filter((v) => v.formato === 'longo' && v.serie)
  const cortes = videos.filter((v) => v.formato === 'short')
  const ultimo = episodios[0]

  const numeros = [
    episodios.length > 0 && `${episodios.length} ${episodios.length === 1 ? 'episódio' : 'episódios'}`,
    cortes.length > 0 && `${cortes.length} ${cortes.length === 1 ? 'corte' : 'cortes'}`,
  ].filter(Boolean) as string[]

  return (
    <section className="relative overflow-hidden bg-[#1f1f1f] pt-[175px] pb-20 smartphone:pt-[120px] smartphone:pb-12">
      {ultimo && (
        <Image
          src={ultimo.thumbnailUrl}
          alt=""
          fill
          priority
          quality={70}
          sizes="100vw"
          className="object-cover opacity-25 blur-[2px] scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1f1f1f] via-[#1f1f1f]/90 to-[#1f1f1f]/40" />

      <div className="relative container">
        <div className="max-w-[720px]">
          <span className="text-sm font-semibold text-blue-300 uppercase tracking-wider mb-4 block">Podcast do Grupo Azimute</span>
          <h1 className="text-white text-5xl font-bold leading-tight mb-6 tablet:text-4xl smartphone:text-3xl">{PODCAST_NAME}</h1>
          <div className="w-20 h-1 bg-blue-400 mb-8" />

          <p className="text-xl text-gray-100 leading-relaxed mb-4 smartphone:text-lg">
            Conversas reais sobre os desafios, bastidores e transformações da engenharia no Brasil.
          </p>
          <p className="text-lg text-gray-300 leading-relaxed mb-8 smartphone:text-base">
            Em cada episódio, especialistas das empresas do Grupo Azimute e convidados do setor falam sobre infraestrutura,
            saneamento, tecnologia aplicada à engenharia e gestão de obras.
          </p>

          {numeros.length > 0 && <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-8">{numeros.join(' · ')}</p>}

          <div className="flex flex-wrap gap-4">
            {ultimo && (
              <a
                href="#ultimo-episodio"
                className="inline-flex items-center bg-blue-600 hover:bg-blue-600/90 text-white font-semibold px-8 py-4 rounded-lg no-underline transition-colors"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Assistir ao último episódio
              </a>
            )}
            <a
              href={YOUTUBE_PODCAST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center border-2 border-white/70 text-white hover:bg-white hover:text-gray-900 font-semibold px-8 py-4 rounded-lg no-underline transition-colors"
            >
              Acompanhe no YouTube
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
