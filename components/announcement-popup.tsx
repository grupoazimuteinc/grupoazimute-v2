'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getImageProps, type StaticImageData } from 'next/image'

/**
 * Popup de imagem para avisos sazonais (boas festas, férias coletivas, feriados).
 *
 * - Arte 16:9 no desktop e 4:5 em tablet/mobile (art direction com <picture>).
 * - Só aparece dentro da janela startsAt/endsAt (horário de Brasília no config).
 * - Aparece uma vez por sessão do navegador (sessionStorage).
 * - Fecha pelo X, pela tecla ESC ou clicando fora da imagem.
 *
 * Para um novo aviso, troque apenas o arquivo config/announcement-popup.config.ts.
 */

export interface AnnouncementPopupConfig {
  /** Identificador único do aviso. Mude a cada campanha para reexibir a quem já viu a anterior. */
  id: string
  /** Liga/desliga sem precisar mexer no layout. */
  enabled: boolean
  /** Início e fim da exibição, em ISO 8601 com fuso (ex.: 2026-12-18T00:00:00-03:00). */
  startsAt: string
  endsAt: string
  /** Atraso para abrir depois do carregamento, em milissegundos. */
  delayMs?: number
  /** Arte horizontal (desktop, a partir de 1024 px). */
  desktopImage: StaticImageData
  /** Arte vertical (tablet e mobile, abaixo de 1024 px). */
  mobileImage: StaticImageData
  /** Texto alternativo da arte: descreva a mensagem e as datas. */
  alt: string
  /** Link opcional ao clicar na arte. */
  href?: string
}

const MOBILE_MEDIA = '(max-width: 1023px)'

function isWithinWindow(startsAt: string, endsAt: string) {
  const now = Date.now()
  const start = new Date(startsAt).getTime()
  const end = new Date(endsAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) return false
  return now >= start && now <= end
}

function readSeen(key: string) {
  try {
    return window.sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeSeen(key: string) {
  try {
    window.sessionStorage.setItem(key, '1')
  } catch {
    // Navegação privada ou storage bloqueado: o popup apenas não lembra o fechamento.
  }
}

export function AnnouncementPopup({ config }: { config: AnnouncementPopupConfig }) {
  const { id, enabled, startsAt, endsAt, delayMs = 1000, desktopImage, mobileImage, alt, href } = config
  const storageKey = `announcement-popup:${id}`

  // mounted: o markup existe (a imagem já começa a carregar). open: visível.
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!enabled || !isWithinWindow(startsAt, endsAt) || readSeen(storageKey)) return

    setMounted(true)
    const timer = window.setTimeout(() => {
      setOpen(true)
      writeSeen(storageKey)
    }, delayMs)

    return () => window.clearTimeout(timer)
  }, [enabled, startsAt, endsAt, delayMs, storageKey])

  const close = useCallback(() => {
    setOpen(false)
    // Desmonta depois da transição de saída.
    window.setTimeout(() => setMounted(false), 300)
  }, [])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, close])

  if (!mounted) return null

  const common = { alt, sizes: '(max-width: 1023px) 90vw, 80vw', quality: 85 }
  const {
    props: { srcSet: desktopSrcSet, ...desktopImgProps },
  } = getImageProps({ ...common, src: desktopImage })
  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({ ...common, src: mobileImage })

  const picture = (
    <picture>
      <source
        media={MOBILE_MEDIA}
        srcSet={mobileSrcSet}
        width={mobileImage.width}
        height={mobileImage.height}
      />
      <img
        {...desktopImgProps}
        alt={alt}
        srcSet={desktopSrcSet}
        loading="eager"
        decoding="async"
        className="block h-auto w-full"
      />
    </picture>
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      aria-hidden={!open}
      onClick={close}
      className={`fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 transition-opacity duration-300 ${
        open ? 'visible opacity-100' : 'invisible opacity-0'
      }`}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-[min(90vw,calc(82vh*4/5))] lg:w-[min(80vw,calc(85vh*16/9))]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Fechar aviso"
          className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full text-white opacity-90 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <svg aria-hidden="true" className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="overflow-hidden rounded-lg shadow-2xl">
          {href ? (
            <a href={href} onClick={close}>
              {picture}
            </a>
          ) : (
            picture
          )}
        </div>
      </div>
    </div>
  )
}
