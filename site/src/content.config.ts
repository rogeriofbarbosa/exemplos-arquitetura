import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    // `origem`: caminho do documento no repositório (escrito por scripts/preparar.mjs).
    schema: docsSchema({ extend: z.object({ origem: z.string().optional() }) }),
  }),
};
