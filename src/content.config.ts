import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * İçerik modelleri.
 * Elde olmayan bilgiler isteğe bağlıdır: arayüz yalnızca dolu alanları gösterir,
 * eksik alan için hiçbir uyarı metni üretmez.
 */

/** Görsel ya da belge yolu: /public altındaki bir dosya, ör. "/belgeler/fssc-22000.pdf". */
const publicPath = z.string().startsWith('/');

/** Kayıt kime ait: Akdoruk markası mı, Aksüt Group geneli mi? */
const owner = z.enum(['akdoruk', 'group']).default('akdoruk');

const awards = defineCollection({
  loader: file('src/data/awards.json'),
  schema: z.object({
    year: z.number().int(),
    title: z.string(),
    issuer: z.string(),
    location: z.string().optional(),
    jury: z.string().optional(),
    criteria: z.string().optional(),
    stars: z.number().int().min(1).max(3).optional(),
    image: publicPath.optional(),
    document: publicPath.optional(),
    newsUrl: z.url().optional(),
  }),
});

const certificates = defineCollection({
  loader: file('src/data/certificates.json'),
  schema: z.object({
    name: z.string(),
    fullName: z.string().optional(),
    group: z.enum(['gida-guvenligi', 'yonetim-sistemleri', 'etik-cevre', 'yasal-urun']),
    order: z.number().int(),
    summary: z.string(),
    issuer: z.string().optional(),
    scope: z.string().optional(),
    certificateNo: z.string().optional(),
    issuedAt: z.iso.date().optional(),
    validUntil: z.iso.date().optional(),
    thumbnail: publicPath.optional(),
    document: publicPath.optional(),
    owner,
  }),
});

const products = defineCollection({
  loader: file('src/data/products.json'),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    order: z.number().int(),
    material: z.string(),
    volumes: z.array(z.string()).min(1),
    summary: z.string(),
    image: publicPath.optional(),
  }),
});

const milestones = defineCollection({
  loader: file('src/data/milestones.json'),
  schema: z.object({
    date: z.string(),
    title: z.string(),
    text: z.string().optional(),
    image: publicPath.optional(),
    owner,
  }),
});

const initiatives = defineCollection({
  loader: file('src/data/initiatives.json'),
  schema: z.object({
    type: z.enum(['sponsorluk', 'plaket', 'proje', 'fuar', 'is-birligi']),
    /** Sitede nerede gösterilir: Sorumluluk bölümü mü, kurumsal sayfalar mı? */
    theme: z.enum(['sorumluluk', 'kurumsal']).default('kurumsal'),
    title: z.string(),
    partner: z.string().optional(),
    date: z.iso.date(),
    text: z.string().optional(),
    image: publicPath.optional(),
    newsUrl: z.url().optional(),
    owner,
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/haberler' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    cover: publicPath.optional(),
    owner,
  }),
});

export const collections = { awards, certificates, products, milestones, initiatives, news };
