'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

import { PlayIcon } from '@/components/videos/lite-youtube'
import { empresaLabel, type VideoItem } from '@/lib/videos-shared'
import { youTubeEmbedUrl, youTubeWatchUrl } from '@/lib/youtube'

interface ShortsRailProps {
  shorts: VideoItem[]
  title?: string
  eyebrow?: string
  dark?: boolean
  /** Link "ver todos" exibido ao lado do título. */
  moreHref?: string
}

/**
 * Faixa horizontal de Shorts (9:16). O clique abre um player em tela cheia,
 * com navegação por setas, teclado e deslize vertical no celular.
 */
export function ShortsRail({ shorts, title = 'Shorts', eyebrow, dark = false, moreHref }: ShortsRailProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }, [])

  useEffect(() => {
    updateArrows()
    window.addEventListener('resize', updateArrows)
    return () => window.removeEventListener('resize', updateArrows)
  }, [updateArrows, shorts.length])

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  if (shorts.length === 0) return null

  const arrowClass = `w-10 h-10 rounded-full border flex items-center justify-center transition-opacity disabled:opacity-30 disabled:cursor-default ${
    dark ? 'border-white/30 text-white hover:bg-white/10' : 'border-gray-300 text-gray-700 hover:bg-gray-100'
  }`

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          {eyebrow && (
            <span className={`text-sm font-semibold uppercase tracking-wider mb-2 block ${dark ? 'text-blue-300' : 'text-gray-500'}`}>
              {eyebrow}
            </span>
          )}
          <h2 className={`text-3xl font-bold m-0 smartphone:text-2xl ${dark ? 'text-white' : 'text-gray-800'}`}>{title}</h2>
        </div>

        <div className="flex items-center gap-3">
          {moreHref && (
            <Link
              href={moreHref}
              className={`text-sm font-semibold no-underline mr-2 ${dark ? 'text-white hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
            >
              Ver todos
            </Link>
          )}
          <div className="flex gap-2 smartphone:hidden">
            <button type="button" className={arrowClass} onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label="Shorts anteriores">
              <Chevron dir="left" />
            </button>
            <button type="button" className={arrowClass} onClick={() => scrollBy(1)} disabled={!canNext} aria-label="Próximos Shorts">
              <Chevron dir="right" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={updateArrows}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {shorts.map((short, index) => (
          <button
            key={short._id}
            type="button"
            onClick={() => setOpenIndex(index)}
            className="group relative block shrink-0 snap-start w-[220px] smartphone:w-[46%] aspect-[9/16] overflow-hidden rounded-2xl bg-gray-900 p-0 border-0 text-left cursor-pointer"
            aria-label={`Assistir Short: ${short.title}`}
          >
            <ShortThumb short={short} />
            <span className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/25" />
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <PlayIcon size="sm" />
            </span>
          </button>
        ))}
      </div>

      {openIndex !== null && (
        <ShortsViewer shorts={shorts} startIndex={openIndex} onClose={() => setOpenIndex(null)} />
      )}
    </div>
  )
}

function ShortsViewer({ shorts, startIndex, onClose }: { shorts: VideoItem[]; startIndex: number; onClose: () => void }) {
  const [index, setIndex] = useState(startIndex)
  const touchStartY = useRef<number | null>(null)
  const short = shorts[index]

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => Math.min(shorts.length - 1, Math.max(0, i + dir))),
    [shorts.length]
  )

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault()
        go(1)
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault()
        go(-1)
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [go, onClose])

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return
    const delta = touchStartY.current - e.changedTouches[0].clientY
    if (Math.abs(delta) > 60) go(delta > 0 ? 1 : -1)
    touchStartY.current = null
  }

  const navButton =
    'w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0 disabled:opacity-30 disabled:cursor-default'

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/90 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={short.title}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-5 right-5 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0"
        aria-label="Fechar"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </button>

      <div className="flex items-center gap-6" onClick={(e) => e.stopPropagation()}>
        <div
          className="relative h-[min(88vh,820px)] aspect-[9/16] smartphone:h-[100dvh] smartphone:w-screen smartphone:aspect-auto bg-black rounded-2xl smartphone:rounded-none overflow-hidden"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <iframe
            key={short.youtubeId}
            src={youTubeEmbedUrl(short.youtubeId, { autoplay: true, loop: true })}
            title={short.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />

          <div className="absolute left-0 right-0 bottom-0 p-4 pt-10 bg-gradient-to-t from-black/90 to-transparent pointer-events-none smartphone:pb-8">
            <span className={`news-tag ${short.empresa} !mb-1`}>{empresaLabel(short.empresa, 'short')}</span>
            <p className="text-white font-semibold leading-snug mb-2">{short.title}</p>
            <div className="flex gap-4 text-sm pointer-events-auto">
              <Link href={`/azimute-em-acao/${short.slug}`} className="text-white/80 hover:text-white underline">
                Detalhes
              </Link>
              <a
                href={youTubeWatchUrl(short.youtubeId, 'short')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/80 hover:text-white underline"
              >
                Ver no YouTube
              </a>
            </div>
          </div>

          <span className="absolute top-4 left-4 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white">
            {index + 1} / {shorts.length}
          </span>
        </div>

        <div className="flex flex-col gap-3 smartphone:hidden">
          <button type="button" className={navButton} onClick={() => go(-1)} disabled={index === 0} aria-label="Short anterior">
            <Chevron dir="up" />
          </button>
          <button
            type="button"
            className={navButton}
            onClick={() => go(1)}
            disabled={index === shorts.length - 1}
            aria-label="Próximo Short"
          >
            <Chevron dir="down" />
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * Capa personalizada do Short (sardefault.jpg, vertical), carregada direto do YouTube. Se alguma resolução não existir,
 * cai para a próxima disponível.
 */
function ShortThumb({ short }: { short: VideoItem }) {
  const base = `https://i.ytimg.com/vi/${short.youtubeId}`
  const fallbacks = [short.thumbnailUrl, `${base}/sardefault.jpg`, `${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`].filter(
    (url, i, all) => all.indexOf(url) === i
  )
  const [index, setIndex] = useState(0)

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={fallbacks[index]}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setIndex((i) => (i < fallbacks.length - 1 ? i + 1 : i))}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  )
}

function Chevron({ dir }: { dir: 'left' | 'right' | 'up' | 'down' }) {
  const rotate = { left: 'rotate-180', right: '', up: '-rotate-90', down: 'rotate-90' }[dir]
  return (
    <svg className={`w-5 h-5 ${rotate}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}
