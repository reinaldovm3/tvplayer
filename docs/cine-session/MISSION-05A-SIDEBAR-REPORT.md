# Issue #1 — Sidebar, pesquisa e gerenciamento de fontes

Data: 2026-11-28. Estado: **AGUARDANDO VALIDAÇÃO VISUAL**.
Issue: https://github.com/reinaldovm3/tvplayer/issues/1.
Branch: `cine-session/development`; referência local:
`e16053ca2aea380239098868c41126dc175f7820`.
Autorização explícita do PO nesta sessão, conforme WORKFLOW.md.
Código e documentos permanecem locais, sem novo checkpoint publicado.
Alterações anteriores da 05A, episódios, categorias adaptativas e protocolo
foram preservadas; nenhuma restauração ou troca de branch foi realizada.

## Investigação e implementação

O shell já possuía cabeçalho contextual, seletor de fonte, busca e handlers.
Sua projeção na sidebar vinha da primeira 05A; foi movida para o conteúdo,
sem criar outra navegação. O ícone de raio abre a paleta de comandos existente,
não executa atualização/importação: mantidos tooltip, Ctrl/Cmd+K e handler.
O cabeçalho permanece oculto na Home; fonte, voltar e pesquisa local aparecem
conforme os contratos existentes. Add source e Downloads deixam de duplicar
ações nesse cabeçalho, inclusive no overflow.

Sidebar: Pesquisa global abaixo da marca, entretenimento preservado e ferramentas
ordenadas como Histórico, Adições recentes, Fontes e Downloads. Configurações
continua no rodapé. Adições recentes usa fonte ativa ou única e rota suportada;
não agrega fontes. Downloads e Pesquisa global conservam disponibilidade desktop.
Busca avançada contextual permanece no navegador quando não há Pesquisa global.

Fontes: removido o submenu permanente. O mesmo componente de filtros passa a
Todos/M3U/Xtream/Stalker horizontal, com contagens reais e saúde quando suportada.
Pesquisa usa o estado de query existente. Cards recebem modo visual `dense`,
independente do modo compacto do seletor, mantendo teclado, menu, edição,
atualização, remoção e demais handlers. Adicionar uma fonte fica no cabeçalho,
inclusive no estado vazio. Os seis métodos originais e validadores permanecem.

Pesquisa global integra links recolhíveis para as buscas avançadas Xtream/Stalker,
passando a query atual e usando o helper compartilhado de nome seguro. Filtros,
preview e engines não foram substituídos. Unificação funcional ampla exigiria
outro escopo; todos os acessos existentes pertinentes foram preservados.

## Arquivos relevantes

- `libs/workspace/shell/feature/src/lib/workspace-shell/`: shell, cabeçalho,
  rail, ícones e estado de rotas; testes direcionados de rail/cabeçalho.
- `libs/workspace/shell/feature/src/lib/workspace-sources*/`: apresentação
  horizontal, cabeçalho e testes dos filtros.
- `libs/playlist/shared/ui/src/lib/source-row/` e `recent-playlists/`:
  densidade visual e teste de ativação por teclado.
- `libs/playlist/import/feature/src/lib/add-playlist-dialog/`: apresentação.
- `apps/web/src/app/global-search-route.component.*`: acessos avançados e testes.
- `apps/web/src/assets/i18n/{en,pt-BR}.json`: rótulos.
- `apps/web-e2e/playwright.cine-sidebar.config.ts`, `src/cine-sidebar.e2e.ts`:
  cenário novo; fixture e fluxos locais de navegação/episódios atualizados para
  acessar Adicionar fonte pelo cabeçalho de Fontes, sem repetir suas suítes.
- `DESIGN.md`, `docs/architecture/workspace-shell.md` e
  `.changes/workspace-sidebar-sources-search.md`: decisões e nota de mudança.

## Verificações proporcionais

- Jest ESM: quatro casos novos de rail, cabeçalho, filtros e SourceRow passaram;
  75 casos alheios ao filtro foram omitidos deliberadamente. A primeira execução
  encontrou mapper para stub ausente ao carregar a rota global. O teste dessa
  rota passou a simular seu componente lazy, sem alterar configuração global.
- Suíte pequena da rota global: cinco testes passaram, incluindo acessos
  avançados e proteção do rótulo contra URL sintética com credenciais.
  Total: **nove testes executados com sucesso** nos cinco arquivos pertinentes.
- Playwright/Chrome existente: **um cenário passou**, somente com fonte e
  catálogo sintéticos. Verificados estado vazio, ausência de Add na sidebar,
  seis métodos de importação, bloqueio de URL inválida, filtros e contagens,
  busca local, menu, teclado, cabeçalho, seletor de fonte, paleta e largura móvel.
  Capturas sintéticas revelaram herança de direção vertical nos filtros; corrigida
  com direção horizontal explícita e acrescentada asserção geométrica dos botões.
  Uma tentativa inicial usou o seletor errado para Cancelar; corrigido o teste.
- Prettier aplicado somente aos arquivos de código pertinentes; ESLint não
  encontrou erros nos TypeScript selecionados. Nove templates foram ignorados
  pela configuração ESLint atual (avisos), portanto isso não valida seu HTML.
  Os templates usados pelo cenário foram exercitados no navegador.
- Logs e capturas sintéticos ficam em `tmp/`, ignorado pelo Git; não publicados.
- `pnpm run release:notes:validate`: 166 notas válidas.
  `git diff --check`: sem erros.
- `pnpm run agents:validate`: três arquivos de orientação válidos.

Comandos direcionados: Jest via `node node_modules/jest/bin/jest.js --config
jest.web-esm.workspace.ts --runInBand --runTestsByPath`, selecionando os cinco
specs acima (filtro `--testNamePattern="issue 1"` para os quatro componentes e
suíte completa pequena da rota global), com setup ESM/Angular e o stub de mídia
local já existente. Navegador: `pnpm exec playwright test --config
apps/web-e2e/playwright.cine-sidebar.config.ts`. ESLint/Prettier limitaram-se
aos arquivos de código da intervenção; não houve formatação integral de docs.

O adendo autorizado encontrado no comentário da Issue durante a revisão final
foi incorporado ao WORKFLOW.md: avaliação estética pelo PO, sem novos ciclos
autônomos de capturas/refinamento, leitura mínima e validações proporcionais.
Nenhuma captura ou teste foi repetido após essa orientação.

## Limitações e próxima ação

O cenário de navegador não comprova execução Electron de Pesquisa global,
Downloads ou saúde de fontes. Seus gates foram preservados e a ligação testada
unitariamente; a validação instalada conjunta cabe ao PO. Reprodução, EPG e
importadores não foram alterados nem submetidos novamente a testes extensivos.
Não houve gate completo, build de produção, instalador, instalação ou publicação
de código. Nenhuma dependência, banco, motor, integração TMDB ou marca mudou.

Permanecem abertas as 96 falhas do gate, sem classificação de origem comprovada,
limite de sombras, exceção tipográfica 800 ainda não implementada no validador,
duplicações aparentes em Continuar assistindo e demais pendências documentadas.

PO: compilar manualmente quando oportuno e avaliar conjuntamente sidebar,
Pesquisa global/avançada, ferramentas, Fontes e adição de fontes; conferir também
as entregas locais anteriores. Manter Issue aberta até aprovação. Somente o
comentário técnico sanitizado será publicado na Issue; este relatório está local.
