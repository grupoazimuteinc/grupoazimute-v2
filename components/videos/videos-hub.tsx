'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

import { LiteYouTube } from '@/components/videos/lite-youtube'
import { ShortsRail } from '@/components/videos/shorts-rail'
import { VideoCard, formatVideoDate } from '@/components/videos/video-card'
import { EMPRESAS, YOUTUBE_CHANNEL_URL, empresaLabel, type EmpresaKey, type VideoItem } from '@/lib/videos-shared'

type Filtro = 'todas' | EmpresaKey

/**
 * Estrutura da página:
 * 1. Filtro por empresa
 * 2. Vídeo em destaque
 * 3. Uma faixa por série (ex.: Podcast Azimute em Ação), com os episódios
 * 4. Cortes (Shorts) de cada empresa, uma faixa por empresa
 * Vídeos longos fora de série continuam com página própria em /videos/[slug], mas não entram aqui.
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

  const longos = filtrados.filter((v) => v.formato === 'longo')
  const destaque = longos.find((v) => v.destaque) || longos[0]
  const demaisLongos = longos.filter((v) => v._id !== destaque?._id)

  // Séries com os episódios restantes (o destaque já aparece no topo).
  const series = useMemo(() => {
    const map = new Map<string, VideoItem[]>()
    demaisLongos.forEach((v) => {
      if (v.serie) map.set(v.serie, [...(map.get(v.serie) || []), v])
    })
    return Array.from(map.entries())
  }, [demaisLongos])


  // Cortes agrupados por empresa, na ordem do grupo.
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
          <p className="text-lg text-gray-700 mb-6">Em breve, novos vídeos por aqui.</p>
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

  const chip = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
      active ? 'bg-[#313131] border-[#313131] text-white' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-500'
    }`

  return (
    <>
      {/* Filtro por empresa */}
      {empresasComVideo.length > 1 && (
        <div className="container mb-10">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar vídeos por empresa">
            <button type="button" className={chip(filtro === 'todas')} onClick={() => changeFiltro('todas')} aria-pressed={filtro === 'todas'}>
              Todas
            </button>
            {empresasComVideo.map((e) => (
              <button
                key={e.value}
                type="button"
                className={chip(filtro === e.value)}
                onClick={() => changeFiltro(e.value)}
                aria-pressed={filtro === e.value}
              >
                {e.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Destaque */}
      {destaque && (
        <section className="container mb-16 smartphone:mb-10" aria-label="Vídeo em destaque">
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10 items-center">
            <LiteYouTube youtubeId={destaque.youtubeId} title={destaque.title} thumbnailUrl={destaque.thumbnailUrl} priority />
            <div>
              <span className={`news-tag ${destaque.empresa}`}>{empresaLabel(destaque.empresa)}</span>
              {destaque.serie && <span className="block text-sm font-semibold text-gray-500 mt-2">{destaque.serie}</span>}
              <h2 className="text-3xl font-bold text-gray-800 mt-2 mb-4 smartphone:text-2xl">{destaque.title}</h2>
              {destaque.resumo && <p className="text-gray-600 text-lg leading-relaxed">{destaque.resumo}</p>}
              <p className="text-sm text-gray-500 mb-6">
                {formatVideoDate(destaque.publishedAt)}
                {destaque.duracao ? ` · ${destaque.duracao}` : ''}
              </p>
              <Link
                href={`/videos/${destaque.slug}`}
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold no-underline"
              >
                Ver detalhes do vídeo
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Séries (episódios) */}
      {series.map(([nome, items]) => (
        <section key={nome} className="container mb-16 smartphone:mb-10">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{nome}</h2>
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
              <ShortsRail
                key={empresa.value}
                shorts={shorts}
                eyebrow={i === 0 ? 'Cortes' : undefined}
                title={empresa.title}
                dark
              />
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
