import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkArquitetura from './src/remark-arquitetura.mjs';
import { projetos, ramo, repositorio } from './projetos.config.mjs';

// Subcaminho do GitHub Pages (https://<usuário>.github.io/<repositório>/).
const base = (process.env.SITE_BASE ?? '/exemplos-arquitetura').replace(/\/$/, '');

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://rogeriofbarbosa.github.io',
  base,
  trailingSlash: 'always',
  markdown: {
    processor: unified({ remarkPlugins: [[remarkArquitetura, { base, projetos, repositorio, ramo }]] }),
  },
  integrations: [
    starlight({
      title: 'Exemplos de arquitetura',
      locales: { root: { label: 'Português', lang: 'pt-BR' } },
      social: [{ icon: 'github', label: 'GitHub', href: repositorio }],
      // "Editar página" aponta para o arquivo de origem: cada página copiada traz `editUrl` próprio.
      customCss: ['./src/estilo.css'],
      head: [
        {
          // Os diagramas acompanham o tema claro/escuro do site.
          tag: 'script',
          content: `(() => {
            const aplicar = () => {
              const tema = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
              document.querySelectorAll('[view-id]').forEach((v) => v.setAttribute('color-scheme', tema));
            };
            document.addEventListener('DOMContentLoaded', aplicar);
            new MutationObserver(aplicar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
          })();`,
        },
      ],
      sidebar: projetos.map((p) => ({
        label: p.titulo,
        items: [
          ...(p.modelo
            ? [
                { label: 'Diagramas', link: `/${p.slug}/diagramas/` },
                { label: 'Explorador do modelo', link: `/${p.slug}/modelo/` },
              ]
            : []),
          ...p.documentos.map((d) => ({
            label: d.rotulo,
            collapsed: Boolean(d.recolhido),
            items: [{ autogenerate: { directory: `${p.slug}/${d.pasta}` } }],
          })),
        ],
      })),
    }),
  ],
});
