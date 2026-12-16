import Image from 'next/image'
import Link from 'next/link'

import { PlayIcon } from '@/components/videos/lite-youtube'
import { empresaLabel, type VideoItem } from '@/lib/videos-shared'

export function formatVideoDate(date: string) {
  return new Date(date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Card de vídeo horizontal: leva para a página do vídeo em /azimute-em-acao/[slug]. */
export function VideoCard({ video, dark = false }: { video: VideoItem; dark?: boolean }) {
  return (
    <Link href={`/azimute-em-acao/${video.slug}`} className="group block no-underline">
      <article>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-200">
          <Image
            src={video.thumbnailUrl}
            alt=""
            fill
            quality={85}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/30" />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <PlayIcon size="sm" />
          </span>
          {video.duracao && (
            <span className="absolute bottom-2 right-2 rounded bg-black/80 px-[6px] py-[2px] text-xs font-semibold text-white">
              {video.duracao}
            </span>
          )}
        </div>

        <div className="pt-4">
          <span className={`news-tag ${video.empresa}`}>{empresaLabel(video.empresa)}</span>
          <h3
            className={`mt-1 text-lg font-semibold leading-snug line-clamp-2 transition-colors duration-300 ${
              dark ? 'text-white group-hover:text-blue-300' : 'text-gray-800 group-hover:text-blue-600'
            }`}
          >
            {video.title}
          </h3>
          <p className={`text-sm mb-0 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{formatVideoDate(video.publishedAt)}</p>
        </div>
      </article>
    </Link>
  )
}
