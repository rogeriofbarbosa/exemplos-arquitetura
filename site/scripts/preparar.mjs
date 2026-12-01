// Prepara o conteúdo do site a partir dos projetos declarados em projetos.config.mjs.
//
// Os documentos continuam onde estão (legíveis no GitHub); aqui eles são COPIADOS para
// src/content/docs/ com o cabeçalho que o Starlight exige. Tudo o que este script escreve é saída de
// build (está no .gitignore) e nunca se edita à mão.
//
// Por projeto:
//   1. cada pasta de `documentos` → src/content/docs/<slug>/<pasta>/  (com as imagens junto);
//      título = o primeiro `# ` do arquivo; o bloco MADR do topo de um RDA vira uma tabela e um selo;
//   2. com `modelo`:
//      - public/<slug>/likec4-views.js: web component <slug-view view-id="..."> que o DDA usa;
//      - src/content/docs/<slug>/diagramas.md: todas as visões do modelo, na ordem do código;
//      - public/<slug>/modelo/: o explorador completo do LikeC4 (omitido com --sem-explorador).
//   3. src/content/docs/index.md: a página inicial, com um cartão por projeto.
//
// Uso: node scripts/preparar.mjs [--sem-explorador]
// Variável: SITE_BASE (padrão /exemplos-arquitetura), o subcaminho do GitHub Pages.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projetos, ramo, repositorio } from '../projetos.config.mjs';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = resolve(SITE, '..');
const DOCS = join(SITE, 'src/content/docs');
const PUBLICO = join(SITE, 'public');
const BASE = (process.env.SITE_BASE ?? '/exemplos-arquitetura').replace(/\/$/, '');
const SEM_EXPLORADOR = process.argv.includes('--sem-explorador');
const LIKEC4 = join(SITE, 'node_modules/.bin/likec4');

const GERADO = join(SITE, '.gerado');

rmSync(DOCS, { recursive: true, force: true });
rmSync(PUBLICO, { recursive: true, force: true });
rmSync(GERADO, { recursive: true, force: true });
// O Astro guarda o Markdown já renderizado e só o invalida quando o texto muda. Aqui o HTML também
// depende do modelo (proporções, visões) e do plugin remark: o cache é descartado a cada preparação.
rmSync(join(SITE, 'node_modules/.astro/data-store.json'), { force: true });
mkdirSync(GERADO, { recursive: true });
// Arquivos fixos do site (ícone etc.): public/ é recriado a cada preparação.
cpSync(join(SITE, 'estatico'), PUBLICO, { recursive: true });
mkdirSync(DOCS, { recursive: true });
mkdirSync(PUBLICO, { recursive: true });

const yamlTexto = (s) => JSON.stringify(String(s)); // string JSON é YAML válido

// Bloco `---` do topo, plano (chave: valor), como o MADR usa. Devolve [campos, corpo].
function separarCabecalho(texto) {
  const m = texto.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return [{}, texto];
  const campos = {};
  for (const linha of m[1].split('\n')) {
    const i = linha.indexOf(':');
    if (i > 0) campos[linha.slice(0, i).trim()] = linha.slice(i + 1).trim();
  }
  return [campos, texto.slice(m[0].length)];
}

// Estados do modelo de RDA (templates/rda.md). Casa pelo início: "substituída por RDA-0007" é
// "substituída".
const SELO_POR_ESTADO = [
  ['aceita', 'success'],
  ['proposta', 'caution'],
  ['em avaliação', 'caution'],
  ['rejeitada', 'danger'],
  ['descontinuada', 'note'],
  ['substituída', 'note'],
];
const seloDoEstado = (estado) =>
  SELO_POR_ESTADO.find(([prefixo]) => estado.toLowerCase().startsWith(prefixo))?.[1] ?? 'default';

const ROTULOS_MADR = [
  ['status', 'Estado'],
  ['date', 'Data'],
  ['decision-makers', 'Quem decide'],
  ['consulted', 'Consultados'],
  ['informed', 'Informados'],
];

function publicarDocumento(origem, destino, ordem) {
  const [madr, corpo] = separarCabecalho(readFileSync(origem, 'utf8'));
  const h1 = corpo.match(/^# (.+)$/m);
  if (!h1) throw new Error(`${relative(REPO, origem)}: falta o título (# ...) que o site usa como título da página`);

  const titulo = h1[1].trim();
  const rotuloMenu = titulo.replace(/^RDA-(\d+):.*/, 'RDA-$1').replace(/^DDA: .*/, 'DDA');
  let texto = corpo.replace(h1[0] + '\n', '');

  const fm = [
    `title: ${yamlTexto(titulo)}`,
    // Caminho no repositório: o plugin remark resolve os links relativos a partir dele.
    `origem: ${yamlTexto(relative(REPO, origem))}`,
    `editUrl: ${yamlTexto(`${repositorio}/edit/${ramo}/${relative(REPO, origem)}`)}`,
    'sidebar:',
    `  order: ${ordem}`,
    `  label: ${yamlTexto(rotuloMenu === titulo ? titulo : `${rotuloMenu}: ${titulo.split(': ').slice(1).join(': ')}`)}`,
  ];
  if (madr.status) {
    fm.push('  badge:', `    text: ${yamlTexto(madr.status)}`, `    variant: ${seloDoEstado(madr.status)}`);
    const linhas = ROTULOS_MADR.filter(([k]) => madr[k]).map(([k, r]) => `| ${r} | ${madr[k]} |`);
    texto = `| Registro | |\n|---|---|\n${linhas.join('\n')}\n\n` + texto;
  }

  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `---\n${fm.join('\n')}\n---\n\n${texto.trimStart()}`);
}

function likec4(args, cwd) {
  execFileSync(LIKEC4, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
}

function prepararModelo(p) {
  const pastaModelo = join(REPO, p.raiz, p.modelo);
  const saida = join(PUBLICO, p.slug);
  mkdirSync(saida, { recursive: true });

  // Modelo inválido interrompe o build: nada é publicado a partir de um modelo quebrado.
  likec4(['validate', '.'], pastaModelo);

  likec4(['gen', 'webcomponent', '-w', p.slug, '-o', join(saida, 'likec4-views.js'), '.'], pastaModelo);

  if (!SEM_EXPLORADOR) {
    likec4(
      ['build', '.', '-o', join(saida, 'modelo'), '--base', `${BASE}/${p.slug}/modelo/`,
       '--build-webcomponent', 'false', '--use-hash-history', '-t', p.titulo],
      pastaModelo,
    );
  }

  // Modelo com layout: dá a lista de visões e a proporção de cada uma. A proporção reserva o espaço
  // do diagrama antes de ele carregar, para o texto não pular (e um link para uma seção cair nela).
  const json = join(GERADO, `${p.slug}-modelo.json`);
  likec4(['export', 'json', '-o', json, '.'], pastaModelo);
  const visoes = Object.values(JSON.parse(readFileSync(json, 'utf8')).views);
  const proporcoes = Object.fromEntries(
    visoes.filter((v) => v.bounds?.width && v.bounds?.height).map((v) => [v.id, [v.bounds.width, v.bounds.height]]),
  );
  writeFileSync(join(GERADO, `${p.slug}-proporcoes.json`), JSON.stringify(proporcoes));

  const partes = [
    '---',
    `title: ${yamlTexto('Diagramas')}`,
    `description: ${yamlTexto(`Todas as visões do modelo C4 de ${p.titulo}, interativas.`)}`,
    'sidebar:',
    '  order: 0',
    '---',
    '',
    `Todas as visões do modelo, geradas de [\`${p.raiz}/${p.modelo}/\`](${'REPO:' + p.raiz + '/' + p.modelo}). ` +
      'Clique num diagrama para navegar pelo modelo a partir dele; o ' +
      `[explorador do modelo](${BASE}/${p.slug}/modelo/) abre tudo em tela cheia.`,
    '',
  ];
  for (const v of visoes) {
    partes.push(`## ${v.title || v.id}`, '');
    if (v.description) partes.push(typeof v.description === 'string' ? v.description : v.description.md ?? v.description.txt ?? '', '');
    partes.push(`![${v.title || v.id}](VISAO:${v.id})`, '');
  }
  writeFileSync(join(DOCS, p.slug, 'diagramas.md'), partes.join('\n'));
}

for (const p of projetos) {
  mkdirSync(join(DOCS, p.slug), { recursive: true });

  for (const { pasta } of p.documentos) {
    const origem = join(REPO, p.raiz, pasta);
    const arquivos = readdirSync(origem).filter((f) => f.endsWith('.md')).sort();
    arquivos.forEach((f, i) => publicarDocumento(join(origem, f), join(DOCS, p.slug, pasta, f), i + 1));

    // Imagens que o documento referencia por caminho relativo (ex.: dda/diagramas/archimate/*.svg).
    const imagens = join(origem, 'diagramas');
    if (existsSync(imagens)) cpSync(imagens, join(DOCS, p.slug, pasta, 'diagramas'), { recursive: true });
  }

  if (p.modelo) prepararModelo(p);
}

// Página inicial.
const cartoes = projetos
  .map((p) => {
    const links = [
      p.modelo && `[Diagramas](${BASE}/${p.slug}/diagramas/)`,
      p.modelo && `[Explorador do modelo](${BASE}/${p.slug}/modelo/)`,
      ...p.documentos.filter((d) => !d.recolhido).map((d) => {
        const primeiro = readdirSync(join(REPO, p.raiz, d.pasta)).filter((f) => f.endsWith('.md')).sort()[0];
        return `[${d.rotulo}](${BASE}/${p.slug}/${d.pasta}/${primeiro.replace(/\.md$/, '')}/)`;
      }),
    ].filter(Boolean);
    return `<Card title=${yamlTexto(p.titulo)}>\n\n${p.resumo}\n\n${links.join(' · ')}\n\n</Card>`;
  })
  .join('\n\n');

writeFileSync(
  join(DOCS, 'index.mdx'),
  `---
title: Exemplos de arquitetura
description: Documentação de arquitetura como código, com diagramas C4 interativos.
template: splash
hero:
  tagline: Documentação de arquitetura como código. O texto, as decisões e os diagramas vivem no repositório; este site é gerado deles a cada mudança.
  actions:
    - text: Ver no GitHub
      link: ${repositorio}
      icon: github
      variant: minimal
---

import { Card, CardGrid } from '@astrojs/starlight/components';

<CardGrid>

${cartoes}

</CardGrid>
`,
);


console.log(`conteúdo preparado: ${projetos.length} projeto(s)${SEM_EXPLORADOR ? ' (sem explorador)' : ''}`);
