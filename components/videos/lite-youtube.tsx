'use client'

import Image from 'next/image'
import { useState } from 'react'

import { youTubeEmbedUrl } from '@/lib/youtube'

interface LiteYouTubeProps {
  youtubeId: string
  title: string
  thumbnailUrl: string
  /** Carrega a imagem com prioridade (use no vídeo principal da página). */
  priority?: boolean
  /** Formato vertical 9:16, para Shorts. */
  vertical?: boolean
  className?: string
}

/**
 * Fachada leve do player do YouTube: mostra só a capa e troca pelo iframe no clique.
 * Evita carregar o player (centenas de KB de JS) para quem não vai assistir.
 */
export function LiteYouTube({
  youtubeId,
  title,
  thumbnailUrl,
  priority = false,
  vertical = false,
  className = '',
}: LiteYouTubeProps) {
  const [active, setActive] = useState(false)

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl bg-black ${
        vertical ? 'aspect-[9/16] max-w-[400px] mx-auto' : 'aspect-video'
      } ${className}`}
    >
      {active ? (
        <iframe
          src={youTubeEmbedUrl(youtubeId, { autoplay: true, loop: vertical })}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="group absolute inset-0 w-full h-full p-0 border-0 bg-transparent cursor-pointer"
          aria-label={`Assistir: ${title}`}
        >
          <Image
            src={thumbnailUrl}
            alt=""
            fill
            priority={priority}
            quality={85}
            sizes={vertical ? '400px' : '(max-width: 992px) 100vw, 1200px'}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/35" />
          <PlayIcon />
        </button>
      )}
    </div>
  )
}

export function PlayIcon({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 'w-[76px] h-[76px] smartphone:w-[56px] smartphone:h-[56px]' : 'w-[48px] h-[48px]'
  return (
    <span
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${box} rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}
    >
      <svg viewBox="0 0 24 24" className="w-1/2 h-1/2 ml-[3px]" fill="white" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  )
}
