# Issue #11 — motor de agrupamento e índice persistente

Estado: **AGUARDANDO REVISÃO**. Execução autorizada expressamente pelo PO na
sessão de 2026-11-30, conforme [Issue #11](https://github.com/reinaldovm3/tvplayer/issues/11)
e [WORKFLOW](WORKFLOW.md). Não implica aprovação de produto, merge ou release.

## Base e escopo

Base sincronizada por fetch e fast-forward:
`4e6d8f4503f3208428b66a63642b8cc5a837808f` (`cine-session/development`).
Branch exclusiva: `cine-session/issue-11-catalog-index`. A árvore rastreada estava
limpa. A Issue #9 e trabalhos anteriores pertencem à base, não a esta intervenção.
Referências locais não rastreadas em `docs/design-reference/` foram preservadas e
excluídas do checkpoint, junto com caches, perfis e artefatos de validação.

Inspeção limitada aos caminhos existentes Xtream, identidade, SQLite e worker
confirmou viabilidade: as colunas de evidência e a infraestrutura de lotes já
existiam. Não houve impedimento material nem necessidade de ampliar o escopo.

## Entrega

- Motor puro/DTOs em `libs/shared/interfaces/src/catalog-index.ts` e
  `src/lib/catalog-index/`: identidade tipada, agrupamento exato por TMDB ou
  título/ano, separação cautelosa de ambiguidade, conflitos e edições.
- Parsing próprio para o índice, incluindo `[L]` aprovado e tags contíguas
  inequívocas. Ausência de idioma permanece desconhecida; DVR é preservado sem
  interpretação. Qualidade/HDR são declarações da fonte, sem inferir reprodução.
- Adaptador em `libs/shared/database/src/lib/catalog-index/`: tabelas derivadas
  aditivas, registro persistente de identidade, fila, cursores, atualização,
  remoção e reconstrução; IDs, URLs e dados originais continuam preservados.
- Agendador em `apps/electron-backend/src/app/workers/catalog-index-build.ts`:
  início adiado, lotes de 250, cessão entre lotes, retomada persistente e falhas
  isoladas do catálogo atual. Controle de reconstrução interno, sem novo preload.
- Decisões da entrevista em DESIGN; contrato técnico em ARCHITECTURE/README do
  banco; quatro etapas em ROADMAP. Diretriz Windows/Android permanente em
  PROJECT/AGENTS: equivalência essencial, regras compartilhadas e adaptadores,
  consideração de toque, responsividade, memória/energia e futuro Together.

O motor ficou nos contratos compartilhados buildable para permitir uso pelo banco
e futuros adaptadores sem quebrar fronteiras Nx. Não houve dependência nova nem
alteração do Node global. A UI, os importadores e os serviços TMDB não mudaram.

## Validações reais

Node 24.22.1 e pnpm 10.33.0 isolados no PATH do processo. Instalação congelada
após sincronizar a base, usando o store existente; lockfile sem alterações.
Descoberta `pnpm nx show projects` e targets dos projetos inspecionados. Operações
com subprocessos/rede exigiram execução fora do sandbox devido a EPERM/proxy;
autenticação GitHub foi confirmada funcional nesse contexto.

| Verificação | Resultado |
| --- | --- |
| Jest shared-interfaces, `catalog-identity.spec.ts` | 24 testes aprovados |
| Jest database, `catalog-index-store.spec.ts` e `catalog-index-upgrade.spec.ts` | 11 testes aprovados; SQLite real e ABI nativo Electron, instalação nova, schemas 0.17.1/0.24.0, reinicialização, reconstrução e preservação |
| Jest electron-backend, `catalog-index-build`, `database-worker-operation-lifecycle` e `database-worker-zero-delay-cancellation` | 9 testes aprovados; agendamento, falhas, concorrência e cancelamento |
| `pnpm nx run electron-backend:build-worker` | Aprovado; bundle novo confirmado antes do smoke |
| `catalog-index-runtime.ts` sob Electron real como Node, com raiz E2E descartável | 2.000 registros; 162 leituras legadas durante atualização incremental na execução final; identidade preservada, reconstrução reparou projeção e reinício aprovado |
| `tsc --noEmit`, programa app Electron e programas spec de shared-interfaces/database/electron-backend | Aprovados |
| ESLint nos arquivos TS alterados/novos e bundler | Aprovado; sem enfraquecer limites/baselines |
| `pnpm run agents:validate` | Aprovado, três arquivos |
| `pnpm run release:notes:validate` | Aprovado, 170 notas; nota internal `.changes/cine-session-catalog-index.md` |
| Diff/escopo/privacidade e `git diff --check` | Revisados e aprovados para publicação seletiva |

Amostra sintética de 20.000 registros: 20.002 entradas elegíveis, 162 lotes, até
250 registros por lote e 40.003 visitas (fila inicial + varredura de base), cerca
de 1,55 s de processamento no teste local. Contagem é evidência determinística;
tempo não é promessa de latência nem benchmark Android. A duplicação de visitas
durante construção concorrente é conservadora; ocioso não revarre o catálogo.

As primeiras execuções encontraram erros de preparação das fixtures históricas
(campos ausentes em 0.17.1 e obrigatórios no schema atual) e dependência de teste
incompatível com a fronteira buildable. Foram corrigidos; as verificações afetadas
passaram depois. Dois casos negativos adicionais reproduziram a necessidade de
separar títulos originais conflitantes e a edição Final Cut mesmo com TMDB igual;
o motor foi corrigido e os testes passaram. Não foram removidos testes ou reduzidos
validadores.

## Limitações e próxima ação

- A apresentação continua no catálogo anterior. Cards/modal, episódios unificados,
  dados pessoais, filtros finais e integração progressiva TMDB aguardam missões
  próprias. Fontes elegíveis são Xtream cadastradas com tipo habilitado e categoria
  visível, sem nova verificação de conta/rede. Leitores futuros precisam reaplicar
  bloqueio parental e visibilidade corrente antes de expor resultados do índice.
- Registros sem evidência suficiente permanecem separados; ausência de TMDB/ano
  não faz ponte entre grupos confirmados. Conflitos/fusões podem reagrupar obras;
  identidades de origem e chaves pessoais nunca são reescritas nesta etapa.
- Android reutiliza motor/DTOs, mas adaptador e desempenho móvel não foram validados.
  Índice é local; Together não recebe ainda um contrato global de identidade.
- Sem build de instalador, screenshots, avaliação estética, full gate, auditoria
  ampla ou novos testes de UI/data sources não alterados. O smoke real do worker
  cobre esta mudança de persistência sem abrir o aplicativo/perfil instalado.
  Pendências anteriores, incluindo as 96 falhas históricas não investigadas,
  permanecem; nenhum resultado aqui aprova o gate completo.

Checkpoint destinado exclusivamente a PR para `cine-session/development`. SHA
remoto, URL do PR e link deste relatório no checkpoint são confirmados no retorno
da Issue. Sem merge, release ou início da etapa seguinte. Próxima ação: revisão
do assistente e avaliação/decisão do Product Owner.
