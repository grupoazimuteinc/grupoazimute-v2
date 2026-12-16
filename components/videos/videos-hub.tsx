'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import { LiteYouTube } from '@/components/videos/lite-youtube'
import { ShortsRail } from '@/components/videos/shorts-rail'
import { VideoCard, formatVideoDate } from '@/components/videos/video-card'
import { EMPRESAS, VIDEOS_PATH, YOUTUBE_CHANNEL_URL, empresaLabel, type EmpresaKey, type VideoItem } from '@/lib/videos-shared'

type Filtro = 'todas' | EmpresaKey

/**
 * Conteúdo da página Azimute em Ação, abaixo do hero:
 * 1. Filtro por empresa (cores de cada empresa, como na página de notícias)
 * 2. Último episódio em destaque
 * 3. Uma faixa por série (ex.: Podcast Azimute em Ação), com os outros episódios
 * 4. Cortes (Shorts) de cada empresa, uma faixa por empresa
 * Vídeos longos fora de série continuam com página própria em /azimute-em-acao/[slug], mas não entram aqui.
 */
export function VideosHub({ videos }: { videos: VideoItem[] }) {
  const [filtro, setFiltro] = useState<Filtro>('todas')

  // Permite compartilhar o filtro pela URL (?empresa=tech) sem tornar a página dinâmica.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('empresa') as EmpresaKey | null
    if (param && EMPRESAS.some((e) => e.value === param)) setFiltro(param)
  }, [])

  const changeFiltro = (value: Filtro) => {
    setFiltro(value)
    const url = new URL(window.location.href)
    if (value === 'todas') url.searchParams.delete('empresa')
    else url.searchParams.set('empresa', value)
    window.history.replaceState(null, '', url.toString())
  }

  const empresasComVideo = useMemo(() => EMPRESAS.filter((e) => videos.some((v) => v.empresa === e.value)), [videos])

  const filtrados = useMemo(
    () => (filtro === 'todas' ? videos : videos.filter((v) => v.empresa === filtro)),
    [videos, filtro]
  )

  // Só episódios de série entram na página (vídeos avulsos ficam de fora).
  const episodios = filtrados.filter((v) => v.formato === 'longo' && v.serie)
  const destaque = episodios.find((v) => v.destaque) || episodios[0]
  const demaisEpisodios = episodios.filter((v) => v._id !== destaque?._id)

  const series = useMemo(() => {
    const map = new Map<string, VideoItem[]>()
    demaisEpisodios.forEach((v) => map.set(v.serie as string, [...(map.get(v.serie as string) || []), v]))
    return Array.from(map.entries())
  }, [demaisEpisodios])

  const cortesPorEmpresa = useMemo(
    () =>
      EMPRESAS.map((e) => ({
        empresa: e,
        shorts: filtrados.filter((v) => v.formato === 'short' && v.empresa === e.value),
      })).filter((g) => g.shorts.length > 0),
    [filtrados]
  )

  if (videos.length === 0) {
    return (
      <div className="container pb-24">
        <div className="rounded-2xl bg-gray-100 p-10 text-center">
          <p className="text-lg text-gray-700 mb-6">Em breve, novos episódios por aqui.</p>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center bg-blue-600 hover:bg-blue-600/90 text-white font-semibold px-8 py-4 rounded-lg no-underline"
          >
            Acompanhe no YouTube
          </a>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Filtro por empresa, com as cores de cada empresa */}
      {empresasComVideo.length > 1 && (
        <div className="container mb-10">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por empresa">
            <button
              type="button"
              onClick={() => changeFiltro('todas')}
              aria-pressed={filtro === 'todas'}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 border ${
                filtro === 'todas'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
              }`}
            >
              Todas
            </button>
            {empresasComVideo.map((e) => {
              const ativo = filtro === e.value
              return (
                <button
                  key={e.value}
                  type="button"
                  onClick={() => changeFiltro(e.value)}
                  aria-pressed={ativo}
                  className={`blog-filter ${e.value} ${
                    ativo
                      ? 'shadow-md ring-2 ring-offset-2 ring-gray-400'
                      : filtro !== 'todas'
                      ? 'opacity-50 hover:opacity-100'
                      : ''
                  }`}
                >
                  {e.title}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Último episódio */}
      {destaque && (
        <section id="ultimo-episodio" className="container mb-16 smartphone:mb-10 scroll-mt-[140px]" aria-label="Último episódio">
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10 items-center">
            <LiteYouTube youtubeId={destaque.youtubeId} title={destaque.title} thumbnailUrl={destaque.thumbnailUrl} priority />
            <div>
              <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 block">
                {filtro === 'todas' ? 'Último episódio' : `Último episódio: ${empresaLabel(filtro)}`}
              </span>
              <span className={`news-tag ${destaque.empresa}`}>{empresaLabel(destaque.empresa)}</span>
              <h2 className="text-3xl font-bold text-gray-800 mt-2 mb-4 smartphone:text-2xl">{destaque.title}</h2>
              {destaque.resumo && <p className="text-gray-600 text-lg leading-relaxed">{destaque.resumo}</p>}
              <p className="text-sm text-gray-500 mb-6">
                {formatVideoDate(destaque.publishedAt)}
                {destaque.duracao ? ` · ${destaque.duracao}` : ''}
              </p>
              <Link
                href={`${VIDEOS_PATH}/${destaque.slug}`}
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold no-underline"
              >
                Ver detalhes do episódio
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Outros episódios, por série */}
      {series.map(([nome, items]) => (
        <section key={nome} className="container mb-16 smartphone:mb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{series.length > 1 ? nome : 'Episódios'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((v) => (
              <VideoCard key={v._id} video={v} />
            ))}
          </div>
        </section>
      ))}

      {/* Cortes por empresa */}
      {cortesPorEmpresa.length > 0 && (
        <section className="bg-[#313131] py-16 smartphone:py-10 mb-16">
          <div className="container flex flex-col gap-16 smartphone:gap-10">
            {cortesPorEmpresa.map(({ empresa, shorts }, i) => (
              <ShortsRail key={empresa.value} shorts={shorts} eyebrow={i === 0 ? 'Cortes' : undefined} title={empresa.title} dark />
            ))}
          </div>
        </section>
      )}

      <div className="container pb-24 smartphone:pb-12 text-center">
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center bg-blue-600 hover:bg-blue-600/90 text-white font-semibold px-8 py-4 rounded-lg no-underline transition-all duration-300 hover:scale-105"
        >
          Inscreva-se no canal do YouTube
        </a>
      </div>
    </>
  )
}
