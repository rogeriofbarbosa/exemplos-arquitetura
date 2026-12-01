---
status: aceita
date: 2026-12-01
decision-makers: arquiteto responsável
consulted: engenharia
informed: quem escreve especificações e quem consome a arquitetura (pessoas e agentes de IA)
---
# RDA-0002: modelar o C4 em LikeC4 e publicar a documentação como site estático, no lugar do Structurizr

**Finalidade:** registrar a troca da ferramenta do modelo C4 e da forma de exibir a documentação, mantendo a decisão de fundo do RDA-0001 (arquitetura como código, em texto versionado).

**Identificador:** RDA-0002
**Sistema / domínio:** Plataforma Exemplo (todos os contêineres); o documento vive no repositório de especificações
**Estado:** aceita
**Autores:** arquiteto responsável
**Responsável pela decisão:** arquiteto responsável
**DDA vinculado:** [`../dda/01-plataforma-exemplo.md`](../dda/01-plataforma-exemplo.md), §6, §15 e §20
**Projetos afetados:** o repositório de especificações (onde a documentação vive) e o site publicado a partir dele.

## 0. Controle e governança do registro

| Campo | Valor |
|---|---|
| ID e título | RDA-0002: LikeC4 e site estático no lugar do Structurizr |
| Categoria | Documentação / Plataforma |
| Abrangência | ferramenta do modelo C4, geração das imagens e publicação; não altera DDA, RDAs nem ArchiMate como formato |
| Decisor com alçada | arquiteto responsável |
| DDA, especificação, incidentes associados | DDA §6, §15, §16 e §20; índice em [`../README.md`](../README.md) |
| Registros relacionados | substitui em parte o [RDA-0001](0001-documentacao-de-arquitetura-como-codigo.md): só a escolha do Structurizr DSL e do Structurizr como visualizador |
| Data de reavaliação ou gatilho | o LikeC4 quebrar compatibilidade da DSL; o site precisar de controle de acesso; o Structurizr passar a permitir publicação gratuita com documentação e decisões |

## 1. Declaração objetiva da decisão

**Questão a decidir:** com que ferramenta o modelo C4 é escrito e como a documentação (DDA, RDAs e diagramas) chega a quem não roda nada localmente?
**Decisão em uma frase:** escrever o modelo C4 em LikeC4 (`modelo/*.c4`) e publicar DDA, RDAs e diagramas interativos num site estático (Astro Starlight) no GitHub Pages, gerado do repositório a cada mudança, aceitando reescrever o modelo e perder a checagem de qualidade do `inspect` do Structurizr.

## 2. Contexto, problema e forças em conflito

**Situação atual (AS-IS):** modelo em Structurizr DSL; o Structurizr local exibia modelo, DDA e RDAs juntos, mas só na máquina de quem o rodava, via Docker.
**Problema:** o repositório passou a ser público e a documentação precisa ser lida por quem não roda Docker. O Structurizr não oferece um caminho gratuito e permitido para isso:
- o modo local só aceita acesso por `localhost` ("Access is only permitted via `localhost` URLs", [docs.structurizr.com/local](https://docs.structurizr.com/local));
- o servidor, feito para rodar em servidor, exige licença paga, a partir de £300 por mês para até 20 usuários ([docs.structurizr.com/server/pricing](https://docs.structurizr.com/server/pricing)), e a licença proíbe disponibilizá-lo a terceiros sem ela ([docs.structurizr.com/server/eula](https://docs.structurizr.com/server/eula));
- o export estático oficial leva só os diagramas: "All documentation and decision records are removed from the workspace" ([docs.structurizr.com/export/static-site](https://docs.structurizr.com/export/static-site)); confirmado aqui, o workspace exportado saiu com 0 seções e 0 decisões.
**Por que decidir agora:** o export estático chegou a ser publicado (diagramas com um menu próprio), e ficou provado que não atende: sem DDA, sem RDAs, e cada melhoria exigia contornar o visualizador.
**Forças em conflito:** experiência completa e integrada contra custo zero e licença permissiva; continuidade da ferramenta contra reescrever o modelo.
**Premissas declaradas:** o site é público e somente leitura; não há requisito de controle de acesso.
**Não-objetivos:** não muda o formato do DDA nem dos RDAs; não muda o ArchiMate (PlantUML); não decide hospedagem paga.

## 3. Fatores de decisão, requisitos, restrições e critérios

### 3.1 Critérios verificáveis

| ID | Critério | Natureza | Regra ou métrica de aceite | Importância |
|---|---|---|---|---|
| CR-01 a CR-06 | os do [RDA-0001](0001-documentacao-de-arquitetura-como-codigo.md) §3.1 | herdados | como lá | como lá |
| CR-07 | publicação pública e gratuita, dentro da licença | eliminatório | hospedagem sem custo; licença permite exibir a terceiros | obrigatório |
| CR-08 | DDA, RDAs e diagramas no mesmo lugar, navegáveis | eliminatório | um site com documentos e todas as visões | obrigatório |
| CR-09 | escala sem trabalho manual | preferência | documento, decisão, visão ou projeto novo entram sem editar o site | alta |
| CR-10 | o GitHub continua legível sem o site | preferência | o DDA mostra os diagramas lido direto no repositório | alta |

### 3.2 Regra de priorização

Sem pesos: CR-07 e CR-08 decidem sozinhos; CR-01 e CR-02 continuam eliminatórios. Os demais desempatam.

## 4. Alternativas consideradas, inclusive o status quo

| Alternativa | Descrição / mecanismo | Atende as restrições? | Benefícios | Limitações e riscos |
|---|---|---|---|---|
| ALT-A | LikeC4 para o C4; site Astro Starlight com o DDA e os RDAs; visões embutidas por web component; GitHub Pages | sim | um site com tudo; diagramas interativos no ponto do texto; licenças MIT; HTML estático | reescrever o modelo; imagens PNG exigem navegador headless na geração local |
| ALT-B | manter o Structurizr DSL e publicar o export estático oficial | não (CR-08) | nenhuma reescrita | só diagramas; o visualizador navega apenas por teclado |
| ALT-C | Structurizr DSL + Structurizr Site Generatr (comunidade) | não verificado | site com documentação, ADRs e diagramas, sem reescrita | não foi possível rodá-lo neste ambiente; suporte ao importador `madr` e aos identificadores hierárquicos não consta na documentação; diagramas em imagem |
| ALT-D | hospedar o Structurizr (local ou servidor) num serviço gratuito | não (CR-07) | experiência idêntica à local | local só por `localhost`; servidor pago e licença proíbe exibir a terceiros |
| ALT-E | Markdown com Mermaid renderizado pelo próprio GitHub | não (CR-03) | nada para publicar | sem modelo único: cada diagrama é independente |

**Descartadas antes da comparação:** Material for MkDocs (em modo de manutenção desde novembro de 2025, fim de vida anunciado para 5 de maio de 2027, [squidfunk.github.io/mkdocs-material](https://squidfunk.github.io/mkdocs-material/)); Structurizr cloud (anúncio de fim de vida do serviço; data não verificada).
**Reavaliação do RDA-0001:** lá o LikeC4 foi descartado por ser "texto-primeiro como o Structurizr, sem vantagem decisiva". A vantagem decisiva passou a existir com CR-07 e CR-08, que não estavam em jogo.
**Dependência de fornecedor e reversibilidade:** a DSL do LikeC4 é aberta, e o LikeC4 exporta para PlantUML, D2, Mermaid e JSON; o site lê Markdown comum; migrar de novo custa reescrever o modelo, não os documentos.

## 5. Matriz comparativa e análise de trade-offs

| Critério | ALT-A | ALT-B | ALT-C | ALT-D | Confiança |
|---|---|---|---|---|---|
| CR-07 (eliminatório) | atende | atende | atende | falha | alta |
| CR-08 (eliminatório) | atende | falha | provável | atende | alta (A, B, D); baixa (C) |
| CR-03 modelo | atende | atende | atende | atende | alta |
| CR-09 escala | atende | parcial | provável | não se aplica | média |
| CR-10 GitHub legível | atende (PNG) | atende (SVG) | atende | atende | alta |
| Custo de troca | reescrever o modelo | nenhum | nenhum | nenhum | alta |

**Análise crítica:** ALT-A é a única verificada nos dois eliminatórios novos. ALT-C seria a troca mais barata, mas não pôde ser testada; adotar sem prova contraria a regra de verificar antes de decidir. ALT-B foi publicada e rejeitada pelo uso.
**Teste de sensibilidade:** se o site precisar de autenticação, o GitHub Pages deixa de servir e a hospedagem volta à mesa; gatilho na §0.

## 6. Decisão e justificativa

**Opção selecionada:** ALT-A.
**Formulação normativa:** "Para a documentação de arquitetura da Plataforma Exemplo, adotamos o modelo C4 em LikeC4 e a publicação como site estático gerado do repositório (Astro Starlight no GitHub Pages), visando que qualquer pessoa leia DDA, RDAs e diagramas interativos no mesmo lugar, sem custo e dentro das licenças, aceitando reescrever o modelo e perder o `inspect` do Structurizr."
**Justificativa principal:** CR-07 e CR-08; o RDA-0001 continua válido no resto (texto, determinismo, modelo).
**Por que não as alternativas:** ALT-B falha CR-08; ALT-C não foi verificada; ALT-D falha CR-07; ALT-E falha CR-03.
**Limites:** não decide hospedagem com autenticação, nem ferramenta de rascunho visual.

## 7. Como a decisão altera o desenho

| Aspecto | Mudança resultante | Artefato a alterar |
|---|---|---|
| Modelo | Structurizr DSL → LikeC4, mesmas 8 visões e uma visão `index` de entrada | `workspace.dsl` → `modelo/*.c4` |
| Imagens | SVG do Structurizr via PlantUML → PNG do LikeC4, um por visão, `dda/diagramas/c4/<visão>.png` | `scripts/gerar-diagramas.sh` |
| Publicação | site com DDA, RDAs, página de diagramas e explorador do modelo; cada imagem C4 do DDA vira a visão interativa | `site/`, `.github/workflows/site-pages.yml` |
| CI | o build valida cada modelo e falha se algum estiver inválido | `site/scripts/preparar.mjs` |
| Git | sem `workspace.json` nem `.structurizr/` | `.gitignore` |
| Código de produto | nenhuma | nenhum |

**Restrições de implementação:** projeto novo entra por uma entrada em `site/projetos.config.mjs`; todo documento publicado começa por um título `# `; imagem de visão no DDA usa o identificador da visão no nome do arquivo; nenhum arquivo gerado (`site/src/content/docs/`, `site/public/`, `site/.gerado/`) se versiona.

## 8. Consequências

### 8.1 Benefícios esperados

- Qualquer pessoa lê o DDA com os diagramas interativos no ponto do texto, os RDAs com estado e o modelo inteiro, sem instalar nada.
- O explorador do LikeC4 acrescenta busca e a visão das relações de cada elemento, que o Structurizr local não tinha.
- Busca em todo o site, tema claro e escuro, e "Editar página" apontando para o arquivo de origem.
- Documento, decisão, visão ou projeto novo entram no site sem editar o site.

### 8.2 Custos e consequências negativas assumidas

- O modelo foi reescrito; a fidelidade das 8 visões foi conferida elemento por elemento e relação por relação contra o Structurizr.
- Sem equivalente verificado ao `inspect` do Structurizr (regras de qualidade como elemento sem descrição); o `likec4 validate` cobre sintaxe, semântica e deriva de layout.
- Gerar os PNG localmente exige o navegador do Playwright na versão exata que o LikeC4 usa (cerca de 100 MB); o CI do site não precisa dele.
- O componente dos diagramas pesa cerca de 2,8 MB; só é carregado nas páginas com diagrama.
- Visões muito largas ficam pequenas na coluna de texto e se leem no explorador, ao clicar.

### 8.3 Consequências neutras e obrigações novas

- Mudou o modelo, rodar `scripts/gerar-diagramas.sh` para o GitHub mostrar o mesmo que o site.
- As versões do site (`site/package.json`) ficam fixas; atualizar é uma mudança revisada.

## 9. Riscos, controles, reversibilidade e exceções

| ID | Risco / modo de falha | Probabilidade / impacto | Mitigação e teste | Gatilho |
|---|---|---|---|---|
| AR-01 | as imagens PNG envelhecem em relação ao modelo | média / médio | regenerar no mesmo commit do modelo; o site usa o modelo, não as imagens | diff do modelo sem diff em `dda/diagramas/c4/` |
| AR-02 | atualização do LikeC4 ou do Starlight quebra o build | média / médio | versões fixas; o build falha antes de publicar | release com quebra |
| AR-03 | o LikeC4 é descontinuado | baixa / médio | DSL aberta; exportação para PlantUML e JSON | projeto sem releases |
| AR-04 | o site exige controle de acesso | baixa / alto | rever hospedagem | requisito novo |

**Reversibilidade:** alta para os documentos (Markdown comum); média para o modelo (reescrita).
**Condições de revogação:** a publicação deixar de ser requisito; o Structurizr passar a publicar documentação e decisões de graça.

## 10. Plano de validação e critérios de comprovação

| ID | Hipótese decisiva | Verificação | Critério de sucesso |
|---|---|---|---|
| TST-01 | o modelo reproduz as visões do Structurizr | comparação dos elementos e relações de cada visão (`likec4 export json`) | as 8 visões iguais |
| TST-02 | modelo inválido não é publicado | visão com referência inexistente, `npm run build` | build sai com erro |
| TST-03 | o site exibe DDA, RDAs e visões interativas | navegador, no subcaminho do GitHub Pages | diagramas no ponto do texto; clique abre o explorador |
| TST-04 | link para uma seção cai nela | abrir `#81-contêineres-de-software` e medir o título antes e depois dos diagramas carregarem | mesma posição |
| TST-05 | o build roda como no CI | `npm ci` e `npm run build` com `SITE_BASE` | sai com sucesso, sem navegador headless |

**Confirmação contínua:** o workflow do site sai verde a cada mudança em `arch-as-code/` ou `site/`; `scripts/gerar-diagramas.sh` não produz diff depois de um commit do modelo.

## 11. Migração, entrega e rollback

**Impacto no legado:** `workspace.dsl`, `scripts/structurizr.sh`, os SVG e `.puml` exportados pelo Structurizr e o workflow que publicava o export estático foram removidos; o histórico do git os guarda.
**Rollback:** reverter o commit da troca; o Pages volta a publicar o que o workflow restaurado gerar.

## 12. Responsabilidades e decisão formal

| Participante | Papel no processo | Posição |
|---|---|---|
| Arquiteto responsável | decisor | aceita, depois de avaliar a prova de conceito rodando |
| Engenharia | consultada | recomendou ALT-A; registrou que ALT-C não pôde ser testada |

**Dissenso registrado:** nenhum.

## 13. Dependências, rastreabilidade e revisão

**Depende de:** [RDA-0001](0001-documentacao-de-arquitetura-como-codigo.md) (documentação como código).
**Contradiz ou substitui:** substitui em parte o RDA-0001: a escolha do Structurizr DSL (§1, §6) e do Structurizr como visualizador (§8.1).
**DDA afetado:** [`01-plataforma-exemplo.md`](../dda/01-plataforma-exemplo.md), §6, §15, §16 e §20.
**Requisitos e riscos afetados:** DDA RES-04 e VAL-05.
**Gatilhos para novo RDA:** controle de acesso ao site; troca da hospedagem; quebra de compatibilidade da DSL.

## 14. Checklist de qualidade

- [x] Uma única decisão significativa, expressa objetivamente.
- [x] Contexto, problema, urgência, alternativas e status quo descritos.
- [x] Critérios eliminatórios separados das preferências.
- [x] Premissas, trade-offs e fontes explícitos; o não verificado está marcado como tal.
- [x] Benefícios e consequências negativas assumidos.
- [x] Comparação sem pontuação arbitrária.
- [x] Limites, riscos, rollback e reversibilidade descritos.
- [x] Plano de verificação.
- [x] Política de reavaliação.

## 15. Referências

- LikeC4: https://likec4.dev
- Publicação do LikeC4: https://likec4.dev/guides/publish/
- Astro Starlight: https://starlight.astro.build
- Structurizr, modo local: https://docs.structurizr.com/local
- Structurizr, export estático: https://docs.structurizr.com/export/static-site
- Structurizr, preços do servidor: https://docs.structurizr.com/server/pricing
- Structurizr, EULA do servidor: https://docs.structurizr.com/server/eula
- Structurizr Site Generatr: https://github.com/avisi-cloud/structurizr-site-generatr
