# Issue #9 — navegação adaptável

## Autorização e base

PO autorizou a execução nesta sessão em 2026-11-29, conforme WORKFLOW.md.
Fonte: https://github.com/reinaldovm3/tvplayer/issues/9.
Base sincronizada por fetch/fast-forward: `03d662a68e95751b32c20bf5a124b0dbcddc24c7`.
Branch exclusiva: `cine-session/issue-09-navigation`, destino `cine-session/development`.
Árvore rastreada inicialmente limpa; referências privadas locais preservadas.
Esta intervenção não inclui trabalho privado anterior.

Descobrir existia somente nas rotas Xtream/Stalker por faceta. Após informar
esse impedimento, o PO escolheu a opção 2: adaptar as rotas existentes para
entrada sem filtro e escolha de fonte. Autorização e decisão registradas na Issue.

## Entrega

- Sidebar: 188px expandida ou 64px compacta acima de 640px. Preferência booleana
  no perfil; expansão temporária independente e opção de fixar. Controles
  nativos, tooltips, nomes acessíveis, foco visível e no-drag. Telefone mantém
  barra de ícones e Configurações, sem controles desktop.
- Descobrir: bússola abaixo de Início; seleção também pela URL do portal.
  `/workspace/discover` reutiliza CineLibraryComponent: zero fontes mostra estado
  vazio, uma entra diretamente, múltiplas oferecem escolha. Só Xtream/Stalker.
  Consulta geral de filmes pelo serviço existente sem faceta; links de metadados
  conservam filtros. Opt-in TMDB, cache, matching e requisições preservados.
- Episódios: ExpandableTextComponent compartilhado com rótulos configuráveis,
  preservando os padrões dos demais consumidores. Ler mais/menos aparece por
  overflow medido, fora do botão de reprodução. Lista limitada mantém rolagem;
  vídeo conserva instância e dimensões. Títulos completos quebram linhas.
  Fullscreen já usava rosé, portanto destaque e painel retrátil foram preservados.
  Sem mudanças nos motores, seleção, temporadas, progresso ou autoplay.

Arquivos principais: rail/preferências em `libs/workspace/shell/feature`, seletor
em `libs/workspace/dashboard/feature`, rotas Discover Xtream/Stalker, painel em
`libs/ui/playback`, ExpandableTextComponent, rota web e traduções PT-BR/EN.
Contratos atualizados: workspace-shell.md, player-controls-contract.md e DESIGN.md.
Nota de mudança: `.changes/cine-session-adaptive-navigation.md`.

## Validação proporcional

Matriz: UI/navegação exige preferência, armazenamento indisponível, seleção,
fontes, teclado e responsividade. Episódios exige expansão sem seleção acidental,
temporadas/episódios, recolhimento, fallback estreito e fullscreen. Dados sintéticos.

- Node 24.22.1 / pnpm 10.33.0 pelo PATH do processo, sem mudança global.
- `pnpm install --frozen-lockfile --store-dir <store existente>`: aprovado,
  dependências já atualizadas e postinstall concluído. Nenhum pacote acrescentado.
- `pnpm nx show projects` e consulta ao target do shell: aprovados.
- Jest ESM (`pnpm exec jest --config jest.web-esm.workspace.ts --runInBand
  --runTestsByPath ...`): nove suítes pertinentes aprovadas ao final: preferência,
  rail, seleção, CineLibrary, Discover Xtream/Stalker, ExpandableText, painel de
  episódios e integração inline. Duas expectativas iniciais da rail corrigidas:
  posição do controle e ordem de ferramentas ainda anterior à Issue #1.
- `pnpm run serve:frontend`: compilação de desenvolvimento para E2E aprovada;
  avisos de imports não usados e configuração de metadados, sem erro.
- `pnpm exec playwright test --config=apps/web-e2e/playwright.cine-issue09.config.ts
  --reporter=line`: três fluxos aprovados ao final. Dois falharam inicialmente:
  seleção de Descobrir corrigida por URL; posição absoluta do vídeo trocada por
  dimensões, pois o foco rola a página. Ambos passaram na repetição direcionada.
  O título sintético longo em fullscreen também passou. Sem capturas estéticas.
- ESLint dos TS/templates alterados: zero erros; três templates ignorados pela
  configuração existente. Templates compilados no servidor de desenvolvimento.
- `pnpm run agents:validate`: aprovado, três arquivos.
- `pnpm run release:notes:validate`: aprovado, 169 notas.
- Checks de ligaduras, referências de tema e pesos: aprovados
  (1.993, 2.519 e 4.870 arquivos respectivamente).
- `git diff --check`: aprovado.

Limitações: sandbox causou EPERM em subprocessos; instalação, Nx e validadores
concluídos com permissão apropriada. A tentativa de `stalker-workspace-back.spec.ts`
falhou na importação de video.js (`ReferenceError: _a is not defined`), antes dos
testes. Não se afirma sua aprovação nem origem comprovada na base. A regressão
Discover foi isolada em sua própria suíte e passou; a suíte ampla não foi alterada.

## Limites e próxima ação

Sem gate completo, capturas estéticas, build de produção, instalador, migração
ou dependências novas. Fluxos de renderer validados em Chrome com backend/mídia
sintéticos; não há alegação de validação Electron instalada, uso real de fontes
ou consultas reais ao TMDB. Avaliação instalada, estética e temas ficam com o PO.
Pendências históricas não foram reclassificadas.

Checkpoint preparado para publicação somente na branch/PR da missão. SHA e URL
confirmados serão registrados na Issue e no PR, evitando autorreferência de commit.
Próxima ação: revisão técnica do assistente e avaliação do PO. Sem merge,
auto-merge, release, master ou próxima missão.

## Complemento — prioridade Xtream e fonte ativa

Após o checkpoint `22742580186eefdc574aa89179820fbaf65d09a6` (PR #10), o PO
detalhou a opção 2 e aprovou uma decisão estratégica em 2026-11-29:
Xtream Codes é o único protocolo prioritário para as próximas intervenções.
Não investir em melhorias, adaptações ou paridade Stalker/M3U; preservar o código
existente e evitar regressões compartilhadas. Ocultação/desativação fica para
a futura missão de Fontes, com autorização própria. Decisão registrada na Issue.

Este complemento substitui a entrada geral Xtream/Stalker descrita no checkpoint
anterior. Descobrir direto aceita somente fontes Xtream, prioriza a ativa,
seleciona a única cadastrada e oferece seletor entre múltiplas sem seleção
compatível. Stalker/M3U não são opções da entrada direta. A adaptação sem faceta
de Stalker e seu teste específico foram retirados; sua implementação original
foi restaurada, preservando os acessos contextuais anteriores.

Xtream sem faceta começa com o filtro de disponibilidade já existente. Os links
temáticos mantêm seus filtros e padrão anterior; os controles continuam opcionais.
O componente compartilhado de resultados preserva o padrão Todos para os demais
consumidores e permite um padrão inicial configurável sem apagar a escolha do
usuário em atualizações dos itens. Não há novo agregador, indexador, consulta
massiva ou mecanismo de recomendação. Os resultados continuam sendo o recorte
limitado de descoberta TMDB cruzado com o catálogo, não uma varredura exaustiva.

Documentos atualizados: PROJECT, ROADMAP, ARCHITECTURE, DESIGN, contrato do shell
e nota de mudança. A decisão orienta missões futuras sem autorizá-las.

Validação do complemento: quatro suítes Jest direcionadas, 31 testes aprovados;
lint dos TS alterados aprovado. O fluxo E2E de sidebar/Descobrir foi ampliado
para fonte ativa entre múltiplas, seletor sem seleção e disponibilidade com dados
TMDB sintéticos e passou (`--grep 'sidebar mode'`). Confirmou um título disponível
inicialmente e dois ao acionar Todos. Uma primeira tentativa esgotou o timeout
no seletor textual do botão Todos; a repetição passou com seu nome acessível,
sem mudança de runtime. `agents:validate`, `release:notes:validate` (169 notas)
e `git diff --check` aprovados. SHA remoto será registrado na Issue/PR.
Testes aprovados de episódios e gates de áreas não alteradas não foram repetidos.

## Correção pontual — cabeçalho do player

Autorizada pelo PO nesta sessão de 2026-11-29, a partir da
[revisão visual na Issue #9](https://github.com/reinaldovm3/tvplayer/issues/9#issuecomment-7265649935).
O PO aprovou 7/8 itens; esta intervenção corrige somente o cabeçalho, sobre
`ca1ce242d3429b6703e3eb833c78fb4427bda13e`, na mesma branch do PR #10.
Árvore rastreada inicialmente limpa; referências privadas locais preservadas.

Origem confirmada no código: `buildSerialEpisodePlayback` passa `episode.title`
como título de reprodução; `getSeriesEpisodeMetadata` traz o mesmo título mais
o código. A view Xtream já fornece `item.info.name` como `seriesTitle`. O
cabeçalho normal concatenava reprodução e metadados, repetindo o episódio;
o fullscreen usava série e apenas código. Nenhum dado real foi consultado.

`portalMediaTitle` agora compõe a representação compartilhada: série na primeira
linha; código e título do episódio na segunda, separados por ` · `. Código usa
os tokens de seleção/rosé existentes, texto usa a cor legível do contexto.
Remove somente um código conhecido repetido no início do título de apresentação;
objetos brutos não mudam. Sem título do episódio, mostra só código. Sem nome da
série, conserva o título de reprodução como fallback e só código abaixo, evitando
duplicidade. Filmes/TV mantêm uma linha. Reproduzindo agora, auto-hide, painel,
sinopse, controles, engines e progresso permanecem com seus fluxos existentes.

Arquivos: compositor e cabeçalho em `libs/ui/playback/src/lib/portal-inline-player`,
modelo/template/estilo e teste de título em `player-controls`, fluxo sintético em
`apps/web-e2e/src/cine-episodes.e2e.ts`, DESIGN, contrato player e nota existente
`.changes/cine-session-adaptive-navigation.md` atualizados.

Validação proporcional desta correção:

- Node 24.22.1 e pnpm 10.33.0 isolados no PATH do processo; instalação congelada
  aprovada, lockfiles equivalentes após normalizar finais de linha. Sem mudanças
  de dependências. `pnpm nx show projects` e target `ui-playback` inspecionados.
- Regressão contra os três arquivos anteriores do cabeçalho: duas suítes,
  cinco falhas esperadas e 16 testes aprovados. Correção restaurada em `finally`.
- Jest ESM, `--runTestsByPath` para `portal-media-title.spec.ts`,
  `portal-inline-player.component.spec.ts` e
  `player-controls.component.media-title.spec.ts`: três suítes/32 testes aprovados.
  Inclui composição, preservação bruta, código repetido, fallback, filmes/TV,
  entrada/saída fullscreen e auto-hide. Primeira execução corrigida falhou em
  duas expectativas de espaços do DOM e incluiu por engano um caminho de suíte
  inexistente; expectativas normalizam espaços e execução final usa os três
  caminhos existentes. Nenhum teste desativado.
- `pnpm run serve:frontend`: compilação de desenvolvimento aprovada; avisos de
  metadata/imports não usados. Sem build de produção.
- `pnpm exec playwright test --config=apps/web-e2e/playwright.cine-issue09.config.ts
  --grep 'episode header' --reporter=line`: um fluxo aprovado. Fonte/mídia
  sintéticas, nome da série e código/título nos dois modos, retorno normal e
  mesma instância de vídeo. Sem capturas, vídeos ou traces.
- ESLint dos sete TS alterados: aprovado, sem erros. `agents:validate`: três
  arquivos aprovados; `release:notes:validate`: 169 notas válidas. Diff check
  aprovado. Demais fluxos já aprovados não repetidos, conforme autorização.

Sem gate amplo, build de produção, instalador, Electron instalado ou dados reais.
A avaliação instalada/estética dos temas permanece com o PO; pendências históricas
não mudam. Publicação preparada exclusivamente para a branch e o PR #10 existentes;
SHA remoto confirmado será registrado na Issue/PR. Próxima ação: revisão técnica
do assistente e avaliação do PO; sem merge, release ou próxima missão.
