/**
 * Utilitários puros de YouTube (sem dependências), usados no site e no Studio.
 */

const ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/

/** Extrai o ID de 11 caracteres de qualquer formato de link do YouTube, inclusive /shorts/. */
export function getYouTubeId(input?: string | null): string | null {
  if (!input) return null
  const value = input.trim()
  if (ID_PATTERN.test(value)) return value

  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\.|^m\./, '')

    if (host === 'youtu.be') {
      const id = url.pathname.split('/')[1]
      return id && ID_PATTERN.test(id) ? id : null
    }

    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = url.searchParams.get('v')
      if (v && ID_PATTERN.test(v)) return v

      const [, kind, id] = url.pathname.split('/')
      if (['shorts', 'embed', 'live', 'v'].includes(kind) && id && ID_PATTERN.test(id)) return id
    }
  } catch {
    return null
  }

  return null
}

/**
 * Capa do YouTube em baixa resolução (480x360). Existe para todo vídeo; serve só de último recurso.
 */
export function youTubeThumbnail(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

/**
 * Capas em alta, da melhor para a pior. Nem todo vídeo tem todas:
 * - sardefault.jpg: capa personalizada dos Shorts, vertical (1080x1920 ou maior).
 *   Os arquivos oar1/oar2/oar3 são só quadros automáticos do vídeo: não usar.
 * - maxresdefault.jpg: 1280x720, só existe quando o vídeo foi enviado em HD.
 * - sddefault.jpg: 640x480.
 * - hqdefault.jpg: 480x360, sempre existe.
 */
export function youTubeThumbnailCandidates(id: string, formato: 'longo' | 'short' = 'longo') {
  const base = `https://i.ytimg.com/vi/${id}`
  return formato === 'short'
    ? [`${base}/sardefault.jpg`, `${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`]
    : [`${base}/maxresdefault.jpg`, `${base}/sddefault.jpg`, `${base}/hqdefault.jpg`]
}

export function youTubeEmbedUrl(id: string, opts: { autoplay?: boolean; loop?: boolean } = {}) {
  const params = new URLSearchParams({ rel: '0', modestbranding: '1', playsinline: '1' })
  if (opts.autoplay) params.set('autoplay', '1')
  if (opts.loop) {
    params.set('loop', '1')
    params.set('playlist', id)
  }
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`
}

export function youTubeWatchUrl(id: string, formato: 'longo' | 'short' = 'longo') {
  return formato === 'short' ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`
}

/** "4:32" ou "1:02:10" para ISO 8601 ("PT4M32S"), usado no schema VideoObject. */
export function durationToIso(duracao?: string | null): string | undefined {
  if (!duracao) return undefined
  const parts = duracao.split(':').map((p) => parseInt(p, 10))
  if (parts.some(isNaN) || parts.length < 2 || parts.length > 3) return undefined
  const [h, m, s] = parts.length === 3 ? parts : [0, parts[0], parts[1]]
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || (!h && !m) ? `${s}S` : ''}`
}
