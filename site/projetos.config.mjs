// Projetos publicados no site. Para publicar outro projeto, acrescente uma entrada: o menu, as
// páginas de documentos, a página de diagramas e o explorador do modelo derivam daqui.
//
// - slug: caminho no site (/<slug>/...) e prefixo do web component (<slug>-view).
// - raiz: pasta do projeto, relativa à raiz do repositório.
// - modelo: pasta com os arquivos .c4 (LikeC4), relativa à raiz do projeto. Opcional.
// - documentos: pastas de Markdown publicadas como seções do menu, na ordem dada.

export const repositorio = 'https://github.com/rogeriofbarbosa/exemplos-arquitetura';
export const ramo = 'main';

export const projetos = [
  {
    slug: 'plataforma-exemplo',
    titulo: 'Plataforma Exemplo',
    resumo:
      'Arquitetura como código de um sistema fictício: modelo C4 em LikeC4, DDA e RDAs em Markdown, ArchiMate em PlantUML.',
    raiz: 'arch-as-code/arquitetura-demo',
    modelo: 'modelo',
    documentos: [
      { pasta: 'dda', rotulo: 'Documento de arquitetura (DDA)' },
      { pasta: 'rda', rotulo: 'Decisões (RDAs)' },
      { pasta: 'templates', rotulo: 'Modelos para copiar', recolhido: true },
    ],
  },
];
