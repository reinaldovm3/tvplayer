# Painel de episódios — refinamento da Missão 05A

Data: 27/11/2026. Branch `cine-session/development`.
HEAD preservado: `e16053ca2aea380239098868c41126dc175f7820`.
As alterações locais da 05A foram preservadas. O Product Owner informou
compilação, instalação e avaliação manual positiva da entrega anterior.
Este refinamento permanece local e aguarda avaliação visual própria.

## Causa e correção

O painel inline anterior exigia 320 px livres após dimensionar o vídeo em
16:9 pela altura do palco, descontando padding e gap. Uma janela larga em
proporção normal podia não deixar essa sobra: a preferência estava ativada,
mas o painel não era renderizado. A lista visível abaixo era o componente
independente da página de detalhes. O painel de temporadas completo, por sua
vez, era disponibilizado somente pelo template fullscreen.

Agora o contêiner do player, a partir de 900 px de largura disponível, reserva
uma coluna de 320 px à direita antes de dimensionar o vídeo. A proporção do
vídeo é preservada; a lista tem rolagem independente e não determina a altura
do palco. Abaixo desse breakpoint, o painel fica vertical, com altura limitada
a 400 px e sua própria lista rolável. A largura considerada é a área real do
player, não a largura total da janela incluindo barras laterais.

Reutilizado `FullscreenEpisodePanelComponent`, com temporadas, miniaturas,
fallback numérico, duração, progresso e indicação do episódio atual. Seleções
e carregamento de temporadas seguem os outputs/serviços existentes. O botão
Episódios recolhe/reabre com `aria-expanded`, sem recriar o player. O painel
permanece aberto após escolher um episódio. Hosts sem mapa de temporadas
conservam o componente Up Next existente como fallback.

`playerUpNextRail` continua controlando o painel inline; `fullscreenChannelPanel`
controla o painel fullscreen independentemente. Fullscreen, autoplay, cartão
“A seguir” e lista da página de detalhes não foram substituídos. Apresentação
inline usa os tokens Obsidian/Figtree/rosé existentes, sem alterar a marca.

## Arquivos modificados nesta entrega

- `libs/ui/playback/src/lib/portal-inline-player/portal-inline-player.component.{ts,html,scss}`:
  disponibilidade, composição responsiva e botão de recolhimento.
- No mesmo diretório, `portal-inline-player-up-next.spec.ts` e
  `portal-inline-player-episode-panel.spec.ts`: regressões ajustadas/ampliadas.
- `libs/ui/playback/src/lib/fullscreen-episode-panel/fullscreen-episode-panel.component.scss`:
  variante visual inline, preservando a paleta fullscreen.
- `apps/web-e2e/playwright.cine-episodes.config.ts` e
  `apps/web-e2e/src/cine-episodes.e2e.ts`: cenário sintético isolado.
- `DESIGN.md`, orientação local, atualização contextual do relatório 05A e
  contrato canônico `docs/architecture/player-controls-contract.md`.
- Este relatório e `.changes/playback-inline-episode-panel.md`.

Nenhuma alteração em motores, codecs, SQLite, TMDB, importadores, dependências,
identidade/instalador ou navegação adaptativa de categorias. Sem commit/push.

## Validação proporcional

Risco delimitado: layout e interação no host compartilhado Xtream/Stalker.
Verificações: três suítes unitárias do painel/próximo episódio, cenário de
navegador com provedor sintético, lint, formatação e documentação/notas.
Excluídos: gate completo, testes repetidos da 05A e empacotamento.

- Lock instalado equivale ao lock do repositório após normalizar CRLF/LF;
  nenhuma instalação necessária.
- **43 testes passaram**, três suítes: `portal-inline-player-up-next`,
  `portal-inline-player-episode-panel` e `fullscreen-episode-panel.component`.
  Cobrem preferência desativada, exclusão de filmes/engine não web, temporadas,
  dados/progresso, seleção, recolhimento sem remount, autoplay e cartão Up Next.
- **Playwright: 1 cenário passou**, Chrome existente, dados sintéticos de duas
  temporadas com 24 episódios cada: coluna direita, proporção 16:9, lista rolável
  sem mover o scroll da página, temporada/episódio, recolher/reabrir, fullscreen
  e fallback vertical. Detalhes continuam presentes. Revisadas capturas
  exclusivamente sintéticas em `tmp/`, fora da entrega versionável.
- O wrapper Nx enumerou todo `ui-playback` apesar do filtro; execução interrompida,
  sem resultado declarado. Executadas diretamente pelo Jest apenas as três
  suítes acima. A verificação adicional fullscreen inicialmente esperava que
  Escape encerrasse a tela cheia; corrigida para o contrato existente: Escape
  fecha o painel, e o controle próprio sai da tela cheia. Cenário repetido passou.
- ESLint dos TypeScript desta missão: sem erros/avisos após limpeza das
  asserções do teste; formatação dos oito arquivos TS/HTML/SCSS conferida.
  `agents:validate`: 3 orientações válidas; `release:notes:validate`: 164 notas
  válidas. `git diff --check` passou. Nota de alteração adicionada sem publicar.

Comandos específicos reproduzíveis (com dependências/servidor existentes):

```powershell
$env:NODE_OPTIONS = '--experimental-vm-modules'
node ./node_modules/jest/bin/jest.js --config jest.web-esm.workspace.ts --runTestsByPath libs/ui/playback/src/lib/portal-inline-player/portal-inline-player-up-next.spec.ts libs/ui/playback/src/lib/portal-inline-player/portal-inline-player-episode-panel.spec.ts libs/ui/playback/src/lib/fullscreen-episode-panel/fullscreen-episode-panel.component.spec.ts --runInBand
node ./node_modules/@playwright/test/cli.js test --config apps/web-e2e/playwright.cine-episodes.config.ts --reporter=list
```

## Avaliação e limitações

Usar `pnpm run serve:backend`, preservando o launcher/perfil isolado, e reproduzir
uma série com o painel inline ativado. Conferir janela larga/estreita, temporadas,
progresso, recolhimento, troca manual, autoplay, “A seguir” e fullscreen.
O frontend foi exercitado pelo launcher protegido; não foi realizado novo smoke
Electron com fonte real nem uma matriz completa Stalker/engines/temas. O teste
sintético usa o fluxo Xtream com engine web existente. Preferências e fluxos
fullscreen são compartilhados e cobertos pelos testes direcionados; a aprovação
desktop final cabe ao Product Owner. Nenhum dado real foi copiado ou migrado.

Pendências anteriores preservadas: 96 falhas sem origem comprovada, sombras,
validador Figtree 800, duplicações aparentes, limitações históricas de origem dos
dados/coexistência/desinstalação. Missão 05B e demais funcionalidades não iniciadas.
Não foi gerado instalador, feito commit, push, merge ou release.

## Ajustes finais após avaliação instalada — 28/11/2026

O Product Owner concluiu a avaliação manual: seis dos oito itens foram
integralmente aprovados; duplicidade da lista e identificação do controle
exigiram refinamento. Foram aprovados rolagem independente, redimensionamento e
proporção, indicação do episódio atual, troca de episódio/temporada, fullscreen
com ocultação de controles e painel flutuante à esquerda, restauração ao sair
do fullscreen e continuidade de reprodução/progresso. Esses comportamentos
permanecem preservados; não se repete sua matriz de validação neste ajuste.

### Duas correções locais

- A disponibilidade do painel inline é exposta pelo host, independentemente do
  estado recolhido. No layout largo, o shell oculta por CSS o slot inferior de
  episódios quando esse painel está disponível. Recolher não restaura a lista.
  Fechar o player, desativar a preferência ou voltar ao layout estreito restaura
  o acesso original. O componente inferior não é destruído e os dados não mudam.
  O breakpoint do shell considera os mesmos 900 px do player mais 64 px de
  gutters, mantendo a regra alinhada à área efetivamente disponível.
- O botão de recolher agora fica junto ao título Episódios no painel, com seta
  para a direita e tooltip existente. Quando recolhido, o botão Episódios no
  cabeçalho do player permite reabrir com seta para a esquerda e tooltip.
  Estados acessíveis e tokens Obsidian são mantidos; nenhum motor foi alterado.

Arquivos adicionais/ajustados: stylesheet de `portal-detail-shell`, host/template/
stylesheet de `portal-inline-player`, sua suíte de painel, cenário sintético
`cine-episodes.e2e.ts`, DESIGN, contrato do player, nota de alteração e este relatório.
As demais alterações locais anteriores foram preservadas. Retomada após
interrupção: Git/diff e logs conferidos antes de continuar; HEAD/branch intactos.

### Verificações dos ajustes

Verificações já concluídas dos ajustes: **5 testes passaram** na suíte
`portal-inline-player-episode-panel.spec.ts` (antes da interrupção; log
conferido na retomada, sem repetir). Foram verificados o controle no cabeçalho,
disponibilidade mantida ao recolher, reabertura sem remount e limpeza do estado
ao encerrar a reprodução. ESLint dos TypeScript afetados sem erros/avisos;
Prettier dos seis arquivos de código afetados passou; `git diff --check` passou.
Nota atualizada e validada (`release:notes:validate`: 164 notas válidas).

**Cenário Playwright dos ajustes passou**, com dados sintéticos e Chrome existente:
lista inferior oculta no layout largo mesmo após recolher, restauração ao fechar
ou estreitar, acesso preservado com preferência desativada, posição do controle,
setas e tooltips visíveis. Executado somente o caso `duplicate detail list`, sem
repetir o cenário amplo anterior. As tentativas intermediárias identificaram
consultas inadequadas do teste: o tooltip visual Material é `aria-hidden` (não
expõe `role=tooltip`), outros tooltips podem coexistir transitoriamente, e a URL
dos detalhes precisa ser capturada após concluir a navegação Angular. Consultas
corrigidas; última execução terminou com código 0. Não foram reduzidos critérios.

Comando específico da retomada:

```powershell
node ./node_modules/@playwright/test/cli.js test --config apps/web-e2e/playwright.cine-episodes.config.ts --grep 'duplicate detail list' --reporter=list
```

Não houve novo build de produção, empacotamento ou instalação. O servidor de
desenvolvimento foi retomado pelo launcher protegido para essa verificação.
Os dois refinamentos locais ainda dependem da avaliação visual do PO.

### Backlog registrado, sem implementação

- Controles azuis do reprodutor.
- Destaque azul do episódio no painel fullscreen.
- Título truncado no painel fullscreen.
- Repetição do título do episódio no cabeçalho.
- Usar o painel flutuante fullscreen como referência futura para navegação de
  TV ao vivo; navegação adaptativa não iniciada.

Os ajustes finais aguardam nova avaliação do Product Owner. Sem instalador,
commit, push, merge, release, dependências novas ou alterações de dados/motores.
