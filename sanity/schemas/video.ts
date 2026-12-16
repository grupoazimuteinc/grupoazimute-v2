import { defineField, defineType } from 'sanity'
import { getYouTubeId } from '../../lib/youtube'
import { EMPRESAS as EMPRESAS_LIST } from '../../lib/videos-shared'

const EMPRESAS = EMPRESAS_LIST.map(({ title, value }) => ({ title, value }))

export default defineType({
  name: 'video',
  title: 'Vídeos',
  type: 'document',
  groups: [
    { name: 'principal', title: 'Principal', default: true },
    { name: 'seo', title: 'SEO e conteúdo' },
  ],
  fields: [
    defineField({
      name: 'youtubeUrl',
      title: 'Link do YouTube',
      description: 'Cole o link do vídeo ou do Short (youtube.com/watch?v=..., youtu.be/... ou youtube.com/shorts/...).',
      type: 'url',
      group: 'principal',
      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!value) return true
          return getYouTubeId(String(value)) ? true : 'Link do YouTube inválido.'
        }),
    }),
    defineField({
      name: 'formato',
      title: 'Formato',
      type: 'string',
      group: 'principal',
      options: {
        list: [
          { title: 'Vídeo (horizontal)', value: 'longo' },
          { title: 'Short (vertical)', value: 'short' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'longo',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'episodio',
      title: 'Episódio de origem',
      description: 'Para Shorts que são cortes de um episódio: escolha o episódio completo. Os cortes aparecem junto do episódio na home e na página dele.',
      type: 'reference',
      group: 'principal',
      to: [{ type: 'video' }],
      options: { filter: 'formato == "longo"' },
      hidden: ({ document }) => document?.formato !== 'short',
    }),
    defineField({
      name: 'title',
      title: 'Título',
      type: 'string',
      group: 'principal',
      validation: (Rule) => Rule.required().max(110),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'principal',
      options: { source: 'title', maxLength: 120 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'empresa',
      title: 'Empresa',
      type: 'string',
      group: 'principal',
      options: { list: EMPRESAS },
      initialValue: 'grupo',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'serie',
      title: 'Série',
      description: 'Opcional. Agrupa vídeos em faixas na página (ex.: "Tecnologia em campo", "Obras e projetos").',
      type: 'string',
      group: 'principal',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Data de publicação',
      type: 'datetime',
      group: 'principal',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'duracao',
      title: 'Duração',
      description: 'Formato mm:ss ou hh:mm:ss. Usada no card e nos dados estruturados para o Google.',
      type: 'string',
      group: 'principal',
      validation: (Rule) =>
        Rule.regex(/^(\d{1,2}:)?\d{1,2}:\d{2}$/, { name: 'duração' }).warning('Use mm:ss ou hh:mm:ss.'),
    }),
    defineField({
      name: 'destaque',
      title: 'Destaque no topo da página',
      description: 'O destaque mais recente aparece em tamanho grande no topo de /videos. Vale só para vídeos horizontais.',
      type: 'boolean',
      group: 'principal',
      initialValue: false,
    }),
    defineField({
      name: 'thumbnail',
      title: 'Capa personalizada',
      description: 'Opcional. Se vazio, usa a capa do YouTube. Para Shorts, use imagem vertical (9:16).',
      type: 'image',
      group: 'principal',
      options: { hotspot: true },
    }),
    defineField({
      name: 'resumo',
      title: 'Resumo',
      description: 'De 1 a 3 frases. Aparece na página do vídeo e na descrição para o Google.',
      type: 'text',
      rows: 3,
      group: 'seo',
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: 'transcricao',
      title: 'Transcrição',
      description: 'Texto falado no vídeo. Ajuda o vídeo a ser encontrado no Google e citado por IAs. Pode ser copiada da transcrição do YouTube e revisada.',
      type: 'text',
      rows: 12,
      group: 'seo',
    }),
    defineField({
      name: 'relatedPosts',
      title: 'Artigos relacionados do blog',
      type: 'array',
      group: 'seo',
      of: [{ type: 'reference', to: [{ type: 'post' }] }],
      validation: (Rule) => Rule.max(3),
    }),
  ],
  orderings: [
    {
      title: 'Data de publicação (mais recente)',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      formato: 'formato',
      empresa: 'empresa',
      media: 'thumbnail',
    },
    prepare({ title, formato, empresa, media }) {
      const empresaLabel = EMPRESAS.find((e) => e.value === empresa)?.title || ''
      return {
        title,
        subtitle: `${formato === 'short' ? 'Short' : 'Vídeo'} · ${empresaLabel}`,
        media,
      }
    },
  },
})
