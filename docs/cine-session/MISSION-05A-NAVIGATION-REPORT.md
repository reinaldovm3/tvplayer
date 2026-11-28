# Navegação adaptativa de categorias

Data: 28/11/2026. Branch `cine-session/development`.
HEAD preservado: `e16053ca2aea380239098868c41126dc175f7820`.
Alterações anteriores da 05A e do painel de episódios preservadas. O Product
Owner informou aprovação preliminar dos últimos ajustes de episódios.
Esta entrega local aguarda avaliação visual própria. Sem commit/push.

## Decisões e implementação

- **Filmes/Séries:** removido o submenu permanente de categorias Xtream/Stalker.
  Barra horizontal com Todos, categorias reais e personalização por checkbox.
  Padrão: primeiras quatro categorias; nenhuma categoria de conteúdo é inventada.
  Pode-se retirar todas as rápidas, mantendo Todos e o seletor completo.
- **Seletor:** MatDialog e painel existente, pesquisa aberta, contagens já
  disponíveis, ordenação, gerenciamento e bloqueio parental preservados.
  Seleção segue os métodos de navegação existentes, sem trocar o roteamento.
- **Preferências:** somente IDs de categorias e última seleção, por provedor,
  fonte e seção, em `cine-session.category-navigation.v1` no localStorage do
  perfil isolado. Sem schema novo, migração ou cópia de dados reais. Falha de
  armazenamento mantém preferências da sessão. Leituras inválidas são ignoradas.
  Restauração apenas na entrada sem categoria explícita, com dados prontos e ID
  ainda disponível; não força categoria removida/bloqueada nem detalhes explícitos.
- **TV ao vivo:** categorias Xtream/Stalker em superfície flutuante sob demanda;
  fechar por botão, Escape, backdrop ou seleção. O painel não ocupa coluna do
  vídeo. Os handlers mantêm o canal selecionado; não alterados EPG ou reprodução.
  M3U conserva grupos/navegação existentes: não utiliza esse submenu de portal.
- **Favoritos:** Todos/Filmes/Séries/TV ao vivo, sem painel de categorias adicional.
  Todos reúne as vistas existentes em regiões limitadas, preservando virtualização;
  tipos vazios ficam visíveis e desativados. Filtros específicos conservam a vista
  completa e gerenciamento em lote, sem alterar o escopo de exclusão. Remoção
  individual, ordenação de canais e escopo por fonte permanecem disponíveis.
- O shell reserva três linhas: banner, barra adaptativa e conteúdo. A primeira
  verificação encontrou sobreposição porque antes havia somente duas linhas;
  corrigida a distribuição do grid, sem mascarar a colisão com z-index.

## Arquivos/áreas alteradas nesta etapa

- `workspace-context-panel`: apresentação adaptativa, adapter de seleção e testes;
  novos `adaptive-category-navigation.component.{ts,html,scss,spec.ts}` e
  `adaptive-category-preferences.service.ts`.
- `workspace-shell.component.{ts,html,scss}`: composição e abertura do seletor,
  retirada dos contextos permanentes correspondentes e linha própria da barra.
- `unified-collection-page.component.{ts,html,scss,spec.ts}`: overview Todos e
  filtros; `adaptive-test-setup.mjs` isola apenas dependências de player nos testes UI.
  Casos novos e um stub de grid foram separados em arquivos `*.spec-cases.ts`/
  `*.spec-stubs.ts` para respeitar o limite de linhas das suítes existentes.
- Traduções EN/PT-BR: Todos e Personalizar categorias rápidas.
- E2E: `cine-catalog.fixture.ts` extraído sem mudar os dados do cenário anterior;
  `cine-navigation.e2e.ts` passa a importá-lo. Novos `cine-adaptive.e2e.ts` e
  `playwright.cine-adaptive.config.ts`.
- DESIGN, contrato canônico do shell, este relatório e nota
  `.changes/workspace-adaptive-categories.md`.

Nenhuma mudança em importadores, TMDB, motores/codecs, SQLite, dependências,
identidade técnica, instalador, marca ou Cine Session Web. Sem agrupamento,
deduplicação ou normalização de metadados.

## Validação proporcional

Riscos delimitados: seleção/retorno de categoria, persistência de preferências
de UI e composição dos filtros. Checks novos, dados exclusivamente sintéticos:

- **7 testes passaram:** barra real/Todos, personalização persistida e separada
  por contexto, restauração permitida, rota explícita preservada, item ativo
  inerte, readiness e armazenamento inválido/idempotência de gravação.
- **2 testes passaram:** Favoritos Todos/por tipo e ausência de mudança no
  filtro de Histórico. A primeira tentativa não executou casos por erro de
  importação CJS de `video.js` (`_a is not defined`). A suíte já usa stubs dos
  players; setup explícito somente nesta execução isolou a importação vendor.
  Nenhum motor/configuração global ou critério de teste foi modificado.
- **2 testes passaram:** seleção de categoria ao vivo Xtream/Stalker sem limpar
  o item em reprodução nem navegar para fora do player.
- **1 cenário Playwright passou:** catálogo de 20 mil filmes sintéticos, Todos,
  seleção rápida, pesquisa/contagens, ordenação/gerenciamento acessíveis,
  personalização, reload e última categoria, Favoritos e painel TV com Escape,
  clique externo e seleção. Conferiu ausência dos submenus e geometria estável
  do corpo ao abrir/fechar o painel. Volume funcional, não benchmark de desempenho.
  Também verificado seletor com 390 px, abertura/fechamento e largura dentro da tela.
- Capturas apenas sintéticas em `tmp/` revisadas; não integram os arquivos
  versionáveis. Não foram repetidas as suítes anteriores da 05A/episódios.
- Os checks de tamanho inicialmente reprovaram as suítes aumentadas pelos casos
  novos. Casos/stub separados, sem remover asserções ou elevar limites; somente
  os quatro casos afetados pela separação foram reconfirmados e passaram.
- Nota validada: **165 notas válidas**. ESLint dos arquivos afetados, formatação
  e `git diff --check` concluídos após os ajustes, sem desativar validadores.

Comandos específicos (Node/pnpm existentes, launcher protegido já ativo):

```powershell
$env:NODE_OPTIONS = '--experimental-vm-modules'
node ./node_modules/jest/bin/jest.js --config jest.web-esm.workspace.ts --runTestsByPath libs/workspace/shell/feature/src/lib/workspace-context-panel/adaptive-category-navigation.component.spec.ts --runInBand
node ./node_modules/jest/bin/jest.js --config jest.web-esm.workspace.ts --runTestsByPath libs/portal/shared/ui/src/lib/components/unified-collection/unified-collection-page.component.spec.ts --testNamePattern='adaptive favorites' --runInBand --setupFilesAfterEnv ./apps/web/src/test-setup.ts ./libs/portal/shared/ui/src/lib/components/unified-collection/adaptive-test-setup.mjs
node ./node_modules/jest/bin/jest.js --config jest.web-esm.workspace.ts --runTestsByPath libs/workspace/shell/feature/src/lib/workspace-context-panel/workspace-context-panel.component.spec.ts --testNamePattern='adaptive live category' --runInBand
node ./node_modules/@playwright/test/cli.js test --config apps/web-e2e/playwright.cine-adaptive.config.ts --reporter=list
```

## Limitações e avaliação manual

Stalker VOD/séries paginados não informam totais completos confiáveis. Conservadas
as contagens fornecidas/cached pelo modelo existente, sem zeros fictícios ou
downloads de todas as páginas. Essa limitação foi comunicada antes da implementação.
M3U permanece com seu modelo de grupos, sem mudança de semântica para categoria.

A avaliação real Electron, ambos os portais, bibliotecas pessoais, EPG, vídeo
em execução e janelas estreitas cabe ao Product Owner. As verificações de TV
cobrem preservação do estado e layout; não representam novo teste de codecs,
EPG ou continuidade de um stream real. No desenvolvimento, usar exclusivamente
`pnpm run serve:backend`; não copiar fontes da instalação para o perfil dev.

Pendências anteriores mantidas (96 falhas sem origem comprovada, sombras,
validador Figtree 800, duplicações aparentes e limitações de origem/coexistência/
desinstalação). Backlog de cores/títulos/fullscreen dos episódios preservado.
Sem gate completo, build de produção, instalador, commit, push, merge ou release.
