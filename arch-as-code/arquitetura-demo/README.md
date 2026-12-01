# Arquitetura como código: modelo de exemplo

Exemplo completo e autocontido de documentação de arquitetura **como código, em texto**, para um
sistema fictício (a "Plataforma Exemplo"). O modelo C4 está em LikeC4; o DDA e os RDAs, em
Markdown; tudo é publicado junto, com os diagramas interativos, no
[site de arquitetura](https://rogeriofbarbosa.github.io/exemplos-arquitetura/). A decisão de
documentar assim está no [RDA-0001](rda/0001-documentacao-de-arquitetura-como-codigo.md); a da
ferramenta e do site, no [RDA-0002](rda/0002-likec4-e-site-estatico-no-lugar-do-structurizr.md).

## O que mora aqui

| Caminho | Conteúdo | Quem escreve |
|---|---|---|
| [`modelo/`](modelo/) | o modelo C4 em LikeC4: [especificação](modelo/especificacao.c4) (tipos, cores, etiquetas), [modelo](modelo/modelo.c4) (pessoas, contêineres, componentes, domínios), [implantação](modelo/implantacao.c4) e [visões](modelo/visoes.c4) | pessoa ou agente, em texto |
| [`dda/`](dda/01-plataforma-exemplo.md) | o Documento de Descrição da Arquitetura (DDA), nas 23 seções do modelo (ISO 42010, arc42 e C4 adaptados) | pessoa ou agente |
| `dda/diagramas/` | **saída de build**: uma imagem PNG por visão C4 e o ArchiMate renderizado. Nunca editar; regenerar | `scripts/gerar-diagramas.sh` |
| [`rda/`](rda/0001-documentacao-de-arquitetura-como-codigo.md) | um Registro de Decisão de Arquitetura (RDA, o ADR) por arquivo, `NNNN-titulo-curto.md`, com o bloco MADR no topo | pessoa ou agente |
| [`archimate/`](archimate/motivacao.puml) | as visões ArchiMate em PlantUML (`!include <archimate/Archimate>`) | pessoa ou agente |
| [`templates/`](templates/dda.md) | os modelos de [DDA](templates/dda.md) e de [RDA](templates/rda.md) | copiar, não editar |
| [`scripts/`](scripts/gerar-diagramas.sh) | regenerar as imagens dos diagramas | |

O site em si mora em [`../../site/`](../../site/) e é publicado pelo
[workflow](../../.github/workflows/site-pages.yml) a cada mudança nesta pasta.

**Nenhum `README.md` dentro de `dda/`, `rda/` ou `templates/`**: o site publica todo Markdown dessas
pastas como página.

## Visões do modelo

| Identificador | Tipo | O que mostra |
|---|---|---|
| `index` | panorama | ponto de partida do explorador: o sistema, quem o usa, os externos e o mapa de domínios |
| `contexto` | C4 nível 1 | quem usa o sistema e com que sistemas externos ele fala |
| `conteineres` | C4 nível 2 | os cinco contêineres e quem os usa |
| `integracoes` | C4 nível 2 | a API e cada integração externa |
| `dominios` | personalizada | o mapa de domínios do negócio (principais, de suporte, genéricos, vizinho) |
| `dominiosComponentes` | C4 nível 3 | os domínios como componentes da API e as dependências entre eles |
| `dominiosUso` | C4 nível 3 | quem usa cada componente |
| `dominiosIntegracoes` | C4 nível 3 | o que cada componente usa fora da API |
| `producao` | implantação | onde cada contêiner roda |

## Como usar

Requer Node 24. Para regenerar as imagens, também `plantuml` e `graphviz`.

```bash
cd ../../site && npm ci        # uma vez: instala o LikeC4 e o site

# Ver o site com o DDA, os RDAs e os diagramas (recarrega ao salvar um documento)
npm run dev                    # http://localhost:4321/exemplos-arquitetura/

# Antes de entregar uma mudança no modelo
npx likec4 validate ../arch-as-code/arquitetura-demo/modelo
../arch-as-code/arquitetura-demo/scripts/gerar-diagramas.sh   # PNG das visões e SVG do ArchiMate
```

Para editar o modelo com pré-visualização ao lado, a extensão oficial do LikeC4 para VS Code
(`likec4.likec4-vscode`) valida e desenha enquanto se escreve.

## Convenções

- **Texto é a fonte; imagem é saída.** `modelo/*.c4` e `archimate/*.puml` se editam; `dda/diagramas/`
  se regenera.
- **Layout sempre automático** (`autoLayout` em toda visão): nada de coordenadas no repositório.
  Visão com muitas setas saindo da mesma caixa fica ilegível em qualquer layout automático: a
  resposta é dividir a visão.
- **Cada contêiner tem o metadado `codigo`** com a raiz do código que o realiza; o DDA repete esses
  caminhos, e um verificador de links prova que existem.
- **Identificador de visão em ASCII** (`contexto`, `conteineres`, `producao`): vira nome de arquivo e
  endereço no site. O título com acento vai em `title`.
- **Diagrama dentro do DDA** entra como imagem, `![Título](diagramas/c4/<visão>.png)`: renderiza no
  GitHub e no editor, e no site vira a visão interativa correspondente.
- **RDA** segue o [modelo](templates/rda.md): bloco de metadados com `status` e `date` (no site viram
  o selo de estado e a tabela do registro), critérios eliminatórios separados das preferências,
  alternativas com o status quo, e a **Confirmação contínua**, que diz como provar no código que a
  decisão continua valendo. Estados: `proposta`, `em avaliação`, `aceita`, `rejeitada`,
  `descontinuada`, `substituída por RDA-NNNN`.
- **DDA** segue o [modelo](templates/dda.md): 23 seções com identificadores estáveis (RF, RNF, RES,
  PRI, DEC, EXT, CNT, CMP, DIN, DATA, API, EVT, INF, SEC, PRIV, VAL, RIS, MIG, VP). O que não foi
  verificado entra como **Pendente** com responsável, nunca como fato; o que não se aplica entra como
  N/A com justificativa.
- **O que está aqui descreve o código**, não o que se supõe publicado.

## Decisões (RDAs)

| RDA | Decisão | Estado |
|---|---|---|
| [RDA-0001](rda/0001-documentacao-de-arquitetura-como-codigo.md) | documentar a arquitetura como código, em texto versionado, junto das especificações | aceita; substituída em parte pelo RDA-0002 |
| [RDA-0002](rda/0002-likec4-e-site-estatico-no-lugar-do-structurizr.md) | modelar o C4 em LikeC4 e publicar a documentação como site estático, no lugar do Structurizr | aceita |
