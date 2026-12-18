/**
 * Popup de aviso sazonal do site (arte em imagem).
 *
 * Para uma nova campanha:
 * 1. Coloque as artes em src/images/popups/ (16:9 para desktop e 4:5 para mobile, de preferência em WebP).
 * 2. Atualize os imports, o id, as datas e o alt abaixo.
 * 3. Para desligar antes do prazo, use enabled: false.
 */

import type { AnnouncementPopupConfig } from '@/components/announcement-popup'

import desktopImage from '@/src/images/popups/grupo-azimute-boas-festas-ferias-2026-noite-1920x1080.webp'
import mobileImage from '@/src/images/popups/grupo-azimute-boas-festas-ferias-2026-noite-1080x1350.webp'

export const announcementPopupConfig: AnnouncementPopupConfig = {
  id: 'boas-festas-ferias-2026',
  enabled: true,
  startsAt: '2026-12-18T00:00:00-03:00',
  endsAt: '2027-01-11T23:59:59-03:00',
  delayMs: 1000,
  desktopImage,
  mobileImage,
  alt: 'Boas Festas do Grupo Azimute: estaremos em férias coletivas de 21/12/2026 a 11/01/2027',
}
