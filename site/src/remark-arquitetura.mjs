// Ajusta, no site, os links e imagens escritos para o GitHub. O Markdown de origem não muda:
// continua correto lido direto no repositório.
//
// - Imagem de visão C4, `diagramas/c4/<id>.png` (ou .svg), num projeto com modelo
//   → a visão interativa <slug-view view-id="<id>">, com legenda e link para o explorador.
// - Link relativo para outro documento publicado (.md)  → a página dele no site, com a âncora.
// - Link relativo para qualquer outro arquivo ou pasta do repositório → o arquivo no GitHub.
// - Marcadores gerados por scripts/preparar.mjs: `VISAO:<id>` (imagem) e `REPO:<caminho>` (link).

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ_REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DOCS = join(RAIZ_REPO, 'site/src/content/docs');

const externo = (url) => /^[a-z][a-z0-9+.-]*:\/\//i.test(url) || /^(mailto|tel):/i.test(url) || url.startsWith('#') || url.startsWith('/');
const escapar = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default function remarkArquitetura({ base, projetos, repositorio, ramo }) {
  const urlNoGitHub = (caminho) => {
    const absoluto = join(RAIZ_REPO, caminho);
    const tipo = existsSync(absoluto) && statSync(absoluto).isDirectory() ? 'tree' : 'blob';
    return `${repositorio}/${tipo}/${ramo}/${caminho.replace(/\/$/, '')}`;
  };

  return (arvore, arquivo) => {
    const caminhoCopia = arquivo.path ? relative(DOCS, arquivo.path).split('\\').join('/') : '';
    const projeto = projetos.find((p) => caminhoCopia.startsWith(p.slug + '/'));
    if (!projeto) return;

    const origem = arquivo.data?.astro?.frontmatter?.origem; // caminho do .md no repositório
    const pastaOrigem = origem ? posix.dirname(origem) : null;
    let temVisao = false;

    const resolverNoRepo = (url) => {
      const [caminho, ancora = ''] = url.split('#');
      return [posix.normalize(posix.join(pastaOrigem, decodeURI(caminho))), ancora];
    };

    const idDaVisao = (url) => {
      if (!projeto.modelo) return null;
      if (url.startsWith('VISAO:')) return url.slice(6);
      if (!pastaOrigem || externo(url)) return null;
      const [caminho] = resolverNoRepo(url);
      const m = caminho.match(/(?:^|\/)diagramas\/c4\/([A-Za-z0-9_-]+)\.(png|svg)$/);
      return m ? m[1] : null;
    };

    // Proporção de cada visão (escrita por scripts/preparar.mjs), para reservar o espaço do diagrama.
    const arquivoProporcoes = join(RAIZ_REPO, 'site/.gerado', `${projeto.slug}-proporcoes.json`);
    const proporcoes = existsSync(arquivoProporcoes) ? JSON.parse(readFileSync(arquivoProporcoes, 'utf8')) : {};

    const htmlDaVisao = (id, legenda) => {
      temVisao = true;
      const explorador = `${base}/${projeto.slug}/modelo/#/view/${encodeURIComponent(id)}/`;
      const [w, h] = proporcoes[id] ?? [];
      const area = w && h ? ` style="aspect-ratio: ${w} / ${h}"` : '';
      return (
        `<figure class="visao-c4"><div class="visao-c4-area"${area}><${projeto.slug}-view view-id="${escapar(id)}" browser="true"></${projeto.slug}-view></div>` +
        `<figcaption>${escapar(legenda || id)} · <a href="${explorador}">abrir no explorador do modelo</a></figcaption></figure>`
      );
    };

    const ajustarLink = (no) => {
      const url = no.url;
      if (url.startsWith('REPO:')) {
        no.url = urlNoGitHub(url.slice(5));
        return;
      }
      if (!pastaOrigem || externo(url) || !url) return;
      const [caminho, ancora] = resolverNoRepo(url);
      const doc = caminho.endsWith('.md') && projeto.documentos.find((d) => posix.dirname(caminho) === posix.join(projeto.raiz, d.pasta));
      no.url = doc
        ? `${base}/${projeto.slug}/${doc.pasta}/${posix.basename(caminho, '.md').toLowerCase()}/${ancora ? '#' + ancora : ''}`
        : urlNoGitHub(caminho) + (ancora ? '#' + ancora : '');
    };

    const percorrer = (no) => {
      if (!no.children) return;
      no.children = no.children.map((filho) => {
        // Parágrafo só com a imagem de uma visão: troca o parágrafo inteiro pela figura.
        if (filho.type === 'paragraph') {
          const reais = filho.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
          if (reais.length === 1 && reais[0].type === 'image') {
            const id = idDaVisao(reais[0].url);
            if (id) return { type: 'html', value: htmlDaVisao(id, reais[0].alt) };
          }
        }
        if (filho.type === 'image') {
          const id = idDaVisao(filho.url);
          if (id) return { type: 'html', value: htmlDaVisao(id, filho.alt) };
        }
        if (filho.type === 'link') ajustarLink(filho);
        percorrer(filho);
        return filho;
      });
    };
    percorrer(arvore);

    // O componente (≈3 MB, em cache entre páginas) só é carregado onde há diagrama.
    if (temVisao) {
      arvore.children.push({ type: 'html', value: `<script src="${base}/${projeto.slug}/likec4-views.js" defer></script>` });
    }
  };
}
