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
