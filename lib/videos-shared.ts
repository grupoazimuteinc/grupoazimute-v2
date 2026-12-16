/**
 * Tipos e constantes de vídeos sem dependência do client do Sanity,
 * para poderem ser usados em componentes client e no schema do Studio.
 */

export type EmpresaKey = 'grupo' | 'engenharia' | 'imoveis' | 'tech' | 'san' | 'aria'
export type VideoFormato = 'longo' | 'short'

export const EMPRESAS: { title: string; short: string; value: EmpresaKey }[] = [
  { title: 'Grupo Azimute', short: 'Grupo', value: 'grupo' },
  { title: 'Azimute Engenharia', short: 'Engenharia', value: 'engenharia' },
  { title: 'Azimute Imóveis', short: 'Imóveis', value: 'imoveis' },
  { title: 'Azimute Tech', short: 'Tech', value: 'tech' },
  { title: 'Azimute San', short: 'San', value: 'san' },
  { title: 'Aria - Imagem e Tecnologia', short: 'Aria', value: 'aria' },
]

export function empresaLabel(value?: string | null, variant: 'title' | 'short' = 'title') {
  const empresa = EMPRESAS.find((e) => e.value === value)
  return empresa ? empresa[variant] : 'Grupo Azimute'
}

export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@grupo_azimute'
export const YOUTUBE_PODCAST_URL = 'https://www.youtube.com/@grupo_azimute/podcasts'

/** Nome e rota da seção de vídeos. */
export const PODCAST_NAME = 'Azimute em Ação'
export const VIDEOS_PATH = '/azimute-em-acao'

export interface VideoItem {
  _id: string
  title: string
  slug: string
  youtubeId: string
  formato: VideoFormato
  empresa: EmpresaKey
  serie?: string | null
  publishedAt: string
  duracao?: string | null
  destaque?: boolean
  resumo?: string | null
  /** Para Shorts: _id do episódio completo de onde o corte saiu. */
  episodioId?: string | null
  /** URL pronta da capa (personalizada ou do YouTube). */
  thumbnailUrl: string
}

export interface VideoDetail extends VideoItem {
  transcricao?: string | null
  _updatedAt: string
  relatedPosts?: { _id: string; title: string; slug: string; mainImage?: any; publishedAt?: string }[]
}
