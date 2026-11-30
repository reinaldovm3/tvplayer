# Issue #5 — refinamento de metadados

Autorização do PO nesta sessão em 2026-11-29, conforme a
[Issue #5](https://github.com/reinaldovm3/tvplayer/issues/5) e WORKFLOW.md.
Estado: **AGUARDANDO REVISÃO**. Implementação inicial local em
`cine-session/development`, base `ca6fe1bcb56737a94845e4e98eea80879be59280`.
A base anterior não integra esta intervenção. O diretório privado
preexistente `docs/design-reference/` permanece intacto e fora da entrega.
Na entrega inicial não houve commit/push. Merge, release e PR #4/master permanecem fora do escopo.
[Retorno técnico publicado e conferido na Issue](https://github.com/reinaldovm3/tvplayer/issues/5#issuecomment-7261033520).

## Publicação autorizada para revisão

O [PO autorizou explicitamente](https://github.com/reinaldovm3/tvplayer/issues/5#issuecomment-7264461252)
staging, commit, push e PR somente na branch `cine-session/issue-05-metadata`,
com destino a `cine-session/development`. Esta intervenção publica o trabalho
já validado, sem repetir implementação, testes aprovados, build ou gate completo.
A revisão limita-se ao diff staged, escopo e conteúdo público. O relatório e a
nota integram o checkpoint; URL do PR e SHA remoto confirmado são registrados na
Issue ao concluir. Não há autorização de merge/auto-merge ou release.

A autorização também prevê delegação de staging/commit/push e PR em branches
exclusivas para futuras tarefas autorizadas, mantendo aprovação específica para
merge. A atualização permanente de WORKFLOW.md fica para checkpoint separado;
nenhuma alteração de protocolo ou infraestrutura integra este PR de metadados.

## Escopo entregue e arquivos

- `libs/portal/shared/util/src/lib/detail/{display-title,metadata-locale}.ts`:
  apresentação conservadora; sufixos terminais 4K/2160p/1080p/720p e tags
  técnicas entre colchetes HDR/HDR10/DV. `[L]`, tags desconhecidas e palavras
  sem delimitadores seguros continuam intactas. Ano entre parênteses/colchetes
  sai apenas se repetir o metadado disponível. Títulos/objetos brutos não mudam.
- `country-short-name.ts` e `playback-progress.ts` nesse diretório: países
  localizados com fallback e parsing de duração positivo/finito, sem aceitar
  texto parcial, relógio inválido ou valores negativos. Localização não faz rede.
- Apresentação em `portal/shared/ui` (cards/grade), `ui/components`
  (detalhes, estado do hero de séries e similares), `ui/playback/vod-details`,
  presenters de detalhes Xtream/Stalker e hero em `workspace/dashboard/feature`.
  Facetas, links, itens emitidos, URLs e chaves originais ficam preservados.
  Rótulos de tipo usam traduções existentes. Nenhuma alteração de estilos.
- `libs/services/src/lib/tmdb/tmdb-episode-merge.ts`,
  `portal/xtream/data-access/.../xtream-tmdb-enrichment.ts` e
  `portal/stalker/feature/.../stalker-series-tmdb-seasons.service.ts`:
  associação editorial por temporada resolvida + número, com rejeição de
  duplicatas ambíguas e temporadas desconhecidas. Campo de temporada ausente
  no TMDB aceita apenas a evidência explícita da requisição. Temporadas
  renumeradas continuam usando a resolução existente; IDs e progresso não mudam.
- Documentação canônica: DESIGN.md e
  `docs/architecture/tmdb-metadata-enrichment.md`. Nota de release:
  `.changes/cine-session-metadata.md`. Specs sintéticos junto às áreas alteradas.

## Matriz proporcional e evidências

| Área/risco | Verificação | Resultado final |
| --- | --- | --- |
| Parsing, ausência e localização | `portal-shared-util:test`, somente display-title, playback-progress e country-short-name | 51 testes aprovados |
| Associação editorial e identidade | `services:test`, somente tmdb-episode-merge | 14 aprovados; dois casos novos falharam antes da correção |
| Cards/grade e item original | `portal-shared-ui:test`, somente content-card e grid-list | 46 aprovados |
| Hero compartilhado, certificações, duração e detalhes | Jest ESM existente, seis suítes direcionadas | 57 aprovados |
| Xtream, temporadas e fontes Electron/PWA | `portal-xtream-data-access:test`, enrichment e ambas data-source.spec | 83 aprovados |
| Stalker, temporadas e facetas | `portal-stalker-feature:test`, tmdb-seasons.service, tmdb-season e tmdb-facets | 26 aprovados |
| Detalhes Xtream e progresso de episódios | `portal-xtream-feature:test`, vod hero, serial-details e playback-position-state | 35 aprovados |
| Hero da Home, identidade e gêneros | `workspace-dashboard-feature:test`, dashboard-hero.component | 21 aprovados |
| Similares e item original | Jest ESM existente, similar-rail | 3 aprovados |
| Tipos de produção | `pnpm exec tsc --noEmit --project apps/web/tsconfig.app.json` | Aprovado |
| Limites/imports e estilo de código | ESLint nos TS alterados; Prettier somente no código alterado | Sem erros; dois avisos de non-null assertion em linhas preexistentes de similar-rail.spec |
| Orientações e release note | `pnpm run agents:validate`; `pnpm run release:notes:validate`; `git diff --check` | 3 orientações e 168 notas válidas; diff sem erros |

Os alvos Nx foram executados com `pnpm nx test PROJETO --runInBand
--runTestsByPath CAMINHOS --output-style=static`. Caminhos completos dos specs
são os arquivos descritos acima nos respectivos projetos. As seis suítes ESM
usaram `pnpm exec jest --config jest.web-esm.workspace.ts --runInBand
--runTestsByPath` para series-hero.state, portal-detail-shell.component,
age-rating-chip.component, episode-meta.util, vod-details-hero.state e
vod-details-presentation. É a configuração dos alvos components/ui-playback;
a chamada direta evitou executar integralmente esses projetos.
Total das seleções finais: **336 testes aprovados, 23 suítes**, sem testes ignorados.
O ESLint TS não valida templates HTML externos (a tentativa inicial informou
seis arquivos ignorados); as suítes de componentes compilam os templates usados.
Hunks exclusivamente de formatação fora do escopo foram removidos da entrega.

Node 24.22.1/pnpm 10.33.0 existentes foram selecionados pelo PATH do processo.
`pnpm install --frozen-lockfile` concluiu sem alteração de manifesto/lockfile;
o postinstall existente reconstruiu dependências nativas, sem gerar instalador.
Nx discovery e inspeção dos alvos concluíram. A sandbox inicialmente bloqueou
subprocessos e instalação offline; operações autorizadas foram executadas fora
dessa restrição. Usados `NX_DAEMON=false` e `NX_ISOLATE_PLUGINS=false` por sessão.

A primeira integração Xtream revelou que `TmdbEpisode.season_number` é opcional:
três expectativas falharam porque o merge inicial exigia o campo. Corrigido
usando a evidência explícita da requisição, com teste próprio; a suíte passou
sem alterar fixtures ou expectativas. O primeiro typecheck encontrou trimEnd e
Intl.DisplayNames fora da biblioteca TS configurada; ajustados ao padrão
compatível existente, sem mudar tsconfig/dependências. Avisos de Zone.js/ESM
dos runners continuam; não houve alteração dos validadores.

## Limitações, preservações e próxima ação

- Não foi demonstrado erro nas chaves de progresso. Cobertura direcionada
  preserva identidade/temporada/episódio; nenhuma migração ou reconciliação nova.
  Edição alternativa de episódios, numeração incorreta do provedor e correspondência
  incerta entre séries exigem evidência própria e ficam sem alteração.
- Localização usa equivalências exatas, sem traduzir nomes arbitrários ou
  certificações estrangeiras. Status e classificações já localizados foram
  preservados; certificações receberam regressão, sem conversão entre países.
- Não há deduplicação/agrupamento, classificação inteligente, redesign, consultas
  massivas, dependência nova ou mudança de engine, IPC/SQLite ou Cine Session Web.
- Conforme a Issue e a política de contexto: sem build, instalador, gate completo,
  capturas, CDP ou ciclos estéticos. E2E com servidor/build e smoke visual/real
  ficam para a avaliação do PO; não se declara execução nem aprovação desses fluxos.
  A mudança não adiciona comportamento exclusivo Electron. As 96 falhas históricas
  do gate e demais pendências anteriores continuam sem reavaliação nesta missão.
- Próxima ação: revisão técnica e avaliação manual pelo Product Owner. Comentário
  sanitizado na Issue contém o resultado e a confirmação da publicação autorizada;
  este documento acompanha o checkpoint de revisão, sem aprovação visual inferida.
