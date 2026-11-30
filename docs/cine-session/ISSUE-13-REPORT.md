# Issue #13 — cards agrupados e escolha de versões

## Correção após avaliação instalada — automático, 2026-11-30

Autorizada pelo PO conforme a [decisão 7293598207](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7293598207) e WORKFLOW.md,
sobre `438df4e376a8fdd4f22584aaa378d3a12dfe4c36`, no mesmo PR #14.
Esta intervenção substitui o modelo híbrido descrito no histórico abaixo.
A avaliação instalada anterior registrou 23.225 cards de filmes e aprovou a
redução observada, com duplicidades e atributos ainda indeterminados.

- Removidos diálogo, textos, DTOs, comandos IPC e gravações exclusivos do
  agrupamento manual. O leitor aplica o agrupamento automático e ignora a
  tabela histórica de exceções, que permanece preservada quando existe.
  Regra 4 agenda reindexação incremental. IDs, URLs, favoritos, histórico,
  progresso e as verificações de visibilidade/bloqueio seguem por versão.
- Além das regras anteriores, o automático pode reunir duas versões esparsas
  com mesma fonte, tipo, título exato, arte e marcadores técnicos de título
  diferentes, mesmo com nota divergente. Ambiguidade, edição, título original,
  ano e TMDB continuam delimitando o agrupamento.
- Títulos aceitam marcadores técnicos explícitos em parênteses e compostos.
  Categorias visíveis complementam dublagem/legenda e resolução separadamente.
  O seletor de filmes mostra resolução, idioma de áudio e codec da resposta já
  carregada somente na versão correspondente, sem requisições extras.
  O motor e os DTOs são reutilizáveis no Android. A validação foi em Windows.

### Comparação local da regra 3 com a regra 4

Mesma transação de leitura SQLite com `mode=ro` e `query_only=ON` no perfil
instalado, incluindo o WAL ativo pelo snapshot SQLite. A simulação usa os
classificadores compilados, fontes/tipos Xtream habilitados, categorias visíveis
e a menor linha local por versão. Nenhum download ou sonda de stream.
As contagens abaixo descrevem a projeção simulada, sem avaliar o bloqueio
parental ativo ou a disponibilidade de metadados já carregados em detalhes.

| Tipo | Versões | Cards antes → depois | Dublagem/legenda indeterminada | Resolução identificada |
| --- | ---: | ---: | ---: | ---: |
| Filmes | 32.921 | 23.226 → 23.224 | 20.942 → 20.864 | 1.640 → 1.838 |
| Séries | 9.961 | 9.652 → 9.652 | 7.097 → 7.094 | 0 → 0 |
| Total | 42.882 | 32.878 → 32.876 | 28.039 → 27.958 | 1.640 → 1.838 |

Faixa dinâmica identificada em 656 versões antes e depois. O ganho de agrupamento
é de dois cards de filmes neste snapshot. A maioria dos pares residuais com
título exato e evidência compatível diverge em nota e arte. A taxa de falsas
fusões é desconhecida sem referência independente. O mesmo pôster pode ser
reutilizado, e a categoria exprime a classificação informada pelo provedor.
Exemplos e regressões usam somente dados sintéticos.

### Validação e próxima ação

- Node 24.22.1 e pnpm 10.33.0 no PATH do processo. Lockfiles equivalentes
  após normalizar finais de linha. Nx descobriu os projetos do workspace.
- `pnpm nx test` com filtros do catálogo aprovou 51 testes nas regras portáteis,
  18 no banco com SQLite/upgrade histórico e cinco no seletor Material.
  Também passaram os testes direcionados de sessão/playback Xtream, leitura
  de metadados de stream e contrato de IPC/agendamento do worker.
- Builds `database:build` e `electron-backend:build-worker` aprovados. Smoke
  do bundle real em Electron com perfil sintético verificou agrupamento,
  atributos, bloqueio e fallback. `ngc` web, `tsc` Electron e ESLint
  direcionado passaram com avisos. Notas (172), orientação (3 arquivos),
  ligaduras e revisão de diff também passaram.
- `electron-backend-e2e:e2e-ci--src/xtream-vod-details.e2e.ts` compilou
  o app de teste. A primeira execução herdou `ELECTRON_RUN_AS_NODE` e falhou
  antes de abrir. Sem essa variável, a inicialização passou e o fluxo parou
  na busca do botão legado “Add playlist” antes de chegar ao catálogo. O
  seletor foi exercitado em Material e o índice no smoke do worker real.

Nota atualizada em `.changes/cine-session-catalog-corrections.md`. A avaliação
instalada da correção, incluindo toque e aparência, cabe ao PO. Checkpoint de
desenvolvimento, sem instalador, gate completo, APK, merge ou release.

## Decisão definitiva — implementação híbrida, 2026-11-30

Estado: **AGUARDANDO REVISÃO**. PO autorizou nesta sessão executar a
[decisão 7292613781](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7292613781),
aceitando expressamente o risco residual de falsas fusões reversíveis e
substituindo a parada anterior. Base: `bd07cd98c275f154c002cea54d0b7389f1e7e95b`;
mesma branch `cine-session/issue-13-catalog-cards`, PR #14 para
`cine-session/development`. O histórico abaixo descreve checkpoints anteriores;
suas menções a BLOQUEADA/não implementado não representam esta entrega.

### Código entregue

- Regra 3 conserva os critérios anteriores e acrescenta fonte/tipo/título
  normalizado/nota numérica válida igual, sem exigir arte, no universo esparso.
  Ano/TMDB conhecidos já usam os critérios anteriores sem arte. Igualdade estrita
  de título original/edição/ano/TMDB, inclusive ausências, mantém as barreiras;
  não há ponte entre evidência ausente e conflitante nem inferência de DUB.
  Componentes preservam os vínculos anteriores de arte+nota entre fontes.
  O worker recalcula somente títulos afetados na transação do lote. Marcador 3
  agenda revarredura única, incremental e retomável; não modifica originais.
- **Corrigir agrupamento** nas listagens Xtream de Filmes/Séries abre versões
  pesquisáveis e paginadas da fonte atual, sem incluir ocultas/bloqueadas.
  Seleção de até 100 versões e confirmação explícita permitem agrupar, separar
  individualmente ou restaurar o automático corrente das selecionadas. Versões
  não selecionadas conservam seu estado. Restaurar remove a exceção; não é um
  histórico de comandos nem restauração de metadados antigos.
- Exceções em `cine_catalog_override` usam fonte/tipo/provider ID e assinatura
  semântica, sem URLs ou dados pessoais. Sobrevivem a reinício, atualização
  técnica, reindexação e troca do ID local SQLite. Evidência conflitante deixa a
  exceção inativa; ausência não reaponta para outro ID. A operação worker
  `DB_CATALOG_ADJUST` revalida revisão, obra atual e permissões na transação.
  Falha reverte todas as escritas, inclusive revisão. Originais, IDs, URLs,
  favoritos, histórico e progresso permanecem nas estruturas existentes.
- Regras/DTOs e assinaturas são portáteis Windows/Android; adaptador SQLite/IPC
  continua desktop. Runtime sem bridge específico conserva fallback. Sem APK,
  Together, integração de episódios, Home, busca geral ou dependências novas.
  Texto PT-BR/PT-PT; novas chaves nos outros idiomas usam inglês até tradução.

Arquivos centrais: `libs/shared/interfaces/src/lib/catalog-index/catalog-groups.ts`,
`libs/shared/database/src/lib/catalog-index/catalog-index-{groups,adjust}.ts`,
`libs/portal/xtream/feature/src/lib/catalog-adjustments-dialog.component.ts`,
leitor/serviço/facade e cadeia preload/main/worker. Contratos atualizados em
ARCHITECTURE/DESIGN/ROADMAP, README do banco e guia do worker. Nota nova:
`.changes/cine-session-catalog-corrections.md`.

### Comparação real agregada da regra implementada

Sem nova investigação de viabilidade. Uma leitura SQLite
`mode=ro&immutable=1`, `query_only=ON`, em transação, selecionou apenas campos
necessários das fontes Xtream habilitadas/categorias visíveis. Cópias de categoria
deduplicadas pela menor linha local, no mesmo universo para ambas as regras.
O classificador atual e `resolveSparseCatalogGroups` foram compilados diretamente
do código entregue; baseline usa a chave da regra 2, preservada no classificador,
e resultado usa seus componentes adicionais. Sem exceções manuais simuladas,
downloads, consultas externas ou escrita no perfil instalado. Dados privados
ficaram em memória; scripts temporários excluídos do checkpoint.

| Tipo | Versões originais | Cards baseline | Cards pela regra implementada | Redução simulada |
| --- | ---: | ---: | ---: | ---: |
| Filmes | 32.921 | 32.735 | 23.224 | 9.511 |
| Séries | 9.961 | 9.918 | 9.652 | 266 |
| Total | 42.882 | 42.653 | 32.876 | 9.777 |

Ausência de processos da aplicação e de WAL/SHM verificada antes da leitura;
tamanho/mtime e ausência de sidecars estáveis ao terminar. A contagem agora é de
cards por componentes, não dos 11.141 pares candidatos anteriores. Baseline e
resultado são simulação do código sobre o catálogo local, sem alterar/aprovar o
aplicativo instalado. Não existe referência independente para quantificar falsas
fusões: título/nota podem coincidir entre obras distintas. Esse risco foi aceito
pelo PO e pode ser corrigido manualmente; não se declara equivalência garantida.

### Validação proporcional e limites

Matriz: regras → testes puros; persistência/permissões → SQLite real, rollback e
upgrade histórico Electron; IPC → contrato e worker real; UI/sessão → testes
Material, cancelamento/troca de fonte e templates. Resultados desta intervenção:

- Node 24.22.1/pnpm 10.33.0 somente no PATH do processo; instalação congelada com
  store existente, sem mudanças de dependências. Nx discovery aprovado.
- `pnpm nx test shared-interfaces --runInBand --testPathPatterns=catalog-`: 42
  testes; `database` com `--testPathPatterns=catalog-index`: 24 testes. Incluem
  originais/dados pessoais preservados, separar/agrupar/restaurar, persistência,
  conflitos, permissões, revisão obsoleta e rollback após escrita parcial.
  Fresh/0.17.1/0.24.0 passam pelo inicializador real e SQLite nativo Electron,
  com reinício/rebuild e exceção preservada/restaurada.
- `electron-backend` com `--testPathPatterns='worker-ipc-contract|catalog-index-build'`:
  102 testes. `portal-xtream-feature` com
  `--testPathPatterns='catalog-adjustments|catalog-versions|catalog-browse|xtream-catalog-facade'`:
  29 testes; leitor/capacidades: quatro testes no runner ESM do web.
- Builds `database:build` e `electron-backend:build-worker`, smoke do worker
  reconstruído sob Electron com perfil sintético descartável, tipos dos testes
  database/xtream, `ngc` do web e `tsc` do Electron aprovados. Smoke cobre nota
  igual com artes distintas, separação, agrupamento, restauração, bloqueio parental
  e fallback sujo. O erro fixo de seleção rejeitada é esperado no caso negativo.
- ESLint direcionado aprovado, com avisos de non-null em testes/harness e dois
  argumentos já existentes no preload; imports de tipo explícitos resolvem a
  classificação equivocada de lazy dependency pelo Nx. Templates mantêm cinco
  avisos de imports não usados fora da alteração. Notas: 172 válidas;
  `agents:validate`: três arquivos aprovados. Diff/escopo/privacidade revisados.

Tentativas iniciais: sandbox bloqueou processos Nx/store; executados depois com
permissão. Adapter Node SQLite de testes não suportava transações aninhadas;
agora usa savepoints, exercitados pelo rollback. O template novo exigia subtitle
do DialogShell; corrigido. Três suítes no runner ESM alternativo falharam ao
transformar `video.js` (`_a is not defined`); o target canônico das quatro suítes
passou sem mocks/supressões. Isso não é declarado como aprovação daquele runner.

Sem instalador/full gate/release/merge, conforme decisão. Não foi executado
Playwright do aplicativo completo: não há fluxo de correções existente; integração
Electron/SQLite/worker e diálogo Material foram exercitados diretamente para este
checkpoint. Avaliação visual instalada, toque e reprodução completa permanecem
com o PO; nenhum resultado Android foi inferido. Não foram feitas capturas ou
refinamento estético autônomo. Pesquisa local/filtro de assistidos mantêm fallback
anterior; a ação de correção aparece com listagem agrupada pronta.

Limitações: enriquecimento semântico legítimo pode tornar uma exceção inativa;
reutilização do mesmo provider ID com evidência exatamente igual é indistinguível.
Exceções não migram para novos IDs nem sincronizam com Android/Together. Regra
adicional conserva a separação estrita entre evidência conhecida e ausente.

Checkpoint será publicado somente na branch/PR da missão; SHA remoto e link
imutável serão confirmados no comentário da Issue. Próxima ação: revisão do
assistente e avaliação instalada do PO quando autorizada. Sem próxima missão.

## Adendo documental — validação real permanente

PO solicitou nesta sessão incorporar ao WORKFLOW.md a
[diretriz permanente 7292470891](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7292470891),
no mesmo PR #14. Incluída em Economia de contexto e validação: eficácia medida
somente leitura em dados reais pertinentes antes da implementação/recomendação
de build, baseline versus simulação no mesmo universo, limites/falsas fusões,
fixtures complementares, privacidade, leitura segura e proporcionalidade.
A orientação canônica do fork já referencia WORKFLOW.md; sem duplicar a regra
em AGENTS.md. A seção de segurança agora explicita a publicação somente de
agregados sanitizados como evidência real, com exemplos/fixtures sintéticos.

Este adendo não retoma a implementação bloqueada nem recomenda build. O
checkpoint anterior contém comparação de pares candidatos; não fornece uma
estimativa de redução de cards por uma regra nova, pois nenhuma foi escolhida.
Essa estimativa e a avaliação de falsas fusões permanecem necessárias antes de
recomendar uma futura implementação automática/build. Não houve nova leitura de
dados reais, testes de produto ou build nesta alteração exclusivamente documental.
Revisão integral do diff/links/privacidade, `git diff --check` e
`pnpm run agents:validate` aprovados. Sem nota de release por ser documentação.
Publicação na mesma branch/PR; SHA e retorno na Issue. Aguardar avaliação do PO.

## Modelo híbrido — checkpoint de decisão, 2026-11-30

Estado desta intervenção: **BLOQUEADA — decisão de produto pendente**.
Autorização do PO nesta sessão para executar o
[comentário 7292343603](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7292343603),
conforme WORKFLOW.md, sobre `d4a08d5d914c8a7577a7a742263c650c26d14c7b`.
Branch e PR permanecem `cine-session/issue-13-catalog-cards` / #14, com destino
`cine-session/development`. A autorização inclui commit/push do checkpoint,
sem instalador, full gate, merge ou próxima missão.

O híbrido foi autorizado, mas **não foi implementado neste checkpoint**.
A condição expressa da decisão é: “Se solução mínima exigir arquitetura
desproporcional ou evidência automática insuficiente, parar e consultar PO antes
de ampliar.” A comparação abaixo não encontrou evidência independente suficiente
para escolher uma regra automática nova nos critérios avaliados. A execução foi
interrompida antes de alterar runtime, schema, regra 2 ou interface; o ajuste
manual também continua pendente. Não se afirma inviabilidade de todo critério
possível nem que todos os pares comparados representem a mesma obra.

### Comparação local somente leitura

Universo: 42.882 versões originais distintas projetadas de fontes Xtream
habilitadas/categorias visíveis, deduplicando cópias de categoria pela menor linha
local. Pares da mesma fonte, tipo e título normalizado exato, em obras separadas;
comparação em memória, sem baixar imagens ou consultar serviços. “Compatível”
exige ausência de ambiguidade e igualdade estrita de ano, TMDB, edição e título
original, incluindo ausências. É um universo mais amplo que o diagnóstico
7292199753: inclui todos os pares de idiomas, não somente Não identificado × LEG.
Os números não são contagens de cards, novas obras ou fusões seguras.

| Critério, aplicado aos pares separados | Filmes | Séries |
| --- | ---: | ---: |
| Mesma fonte/tipo/título normalizado exato | 17.626 | 627 |
| Também compatíveis nas barreiras acima | 16.512 | 400 |
| Compatíveis + nota numérica válida igual, sem exigir arte | 10.874 | 267 |
| Compatíveis + host/nome final do pôster iguais | 2 | 0 |
| Compatíveis + host/nome final do pôster e nota válida iguais | 0 | 0 |
| Compatíveis + backdrop não vazio idêntico | 0 | 0 |
| Compatíveis + título original não vazio idêntico | 0 | 0 |
| Compatíveis + data de inclusão não vazia idêntica | 1.080 | 0 |
| Compatíveis + data de inclusão e nota válida iguais | 970 | 0 |

Disponibilidade por versão: 42.870 com pôster, 33 com backdrop, 38.390 com nota
numérica em (0, 10], 42.882 com data de inclusão, 2.246 com ano, 28 com TMDB e 19
com título original. Ano/TMDB/título original aqui são evidências já projetadas;
arte, nota e data foram lidas das linhas originais atuais.

Conclusão limitada aos critérios simulados: normalizar endereço de pôster para
host/nome final ou usar backdrop não produz novos pares corroborados por nota.
Descartar a arte permite 11.141 pares por título/nota, mas não estabelece uma
segunda evidência de identidade. `added` registra inclusão no catálogo, não ano
de lançamento ou identidade: os 970 pares não comprovam equivalência. Não há
referência independente para medir falsas fusões; contagem ou coincidência de
data não foram convertidas em aprovação. Nenhuma regra foi escolhida ou aplicada.
Ausência de `[L]` continua sem significar DUB.

Método: Python/SQLite com `mode=ro&immutable=1`, `query_only=ON` e transação de
leitura; ausência de processos CineSessionPlayer/Electron e de WAL/SHM verificada
antes, ausência de sidecars e tamanho/mtime estáveis confirmados depois. A
comparação usa a evidência persistida da regra 2, cuja correspondência com o
classificador foi verificada no diagnóstico anterior; não recalculou a projeção
nem repetiu aquele diagnóstico integral. Dados privados ficaram em memória local;
somente agregados foram emitidos. Script temporário local fora do checkpoint.
Nenhum rebuild, abertura do app, escrita no perfil instalado ou dado pessoal
alterado. Original/projeção e histórico anterior permanecem preservados.

### Validação, publicação e próxima decisão

Matriz desta intervenção: diagnóstico → leitura agregada/estabilidade do arquivo;
documentação → revisão integral de diff/escopo/privacidade e `git diff --check`.
Sem mudança de produto, persistência, IPC ou UI: testes sintéticos de overrides,
builds de bibliotecas, worker, E2E e revisão visual ficam para a implementação.
Não declarar os testes da entrega anterior como validação do híbrido.

Preparação: Node 24.22.1 e pnpm 10.33.0 apenas no PATH do processo; fetch confirmou
HEAD igual à branch remota do PR. `pnpm install --frozen-lockfile` com o store
existente aprovado; postinstall recompilou better-sqlite3 para Electron 43.8.12,
sem mudar dependências/lockfile. Tentativas iniciais com store diferente abortaram
antes de remover módulos. Nx discovery aprovado. Builds/testes de produto não
executados porque o ponto de parada ocorreu antes de qualquer alteração runtime.
Lockfiles normalizados idênticos, `git diff --check` e
`node tools/skills/validate-agent-guidance.mjs` aprovados (três arquivos).
Sem nota `.changes/`: checkpoint exclusivamente documental; a nota anterior não
declara o modelo híbrido implementado. DESIGN/ARCHITECTURE/ROADMAP atualizados para
distinguir autorização, implementação existente e decisão pendente.

Recomendação para decisão do PO: permitir primeiro o ajuste manual reversível de
exceções, mantendo o automático atual até existir critério corroborante aprovado.
Isso é proposta, não alteração de escopo já executada. A alternativa é o PO
definir uma tolerância explícita para um critério mais permissivo; este diagnóstico
não recomenda adotar título/nota ou data de inclusão como identidade automática.
Não ampliar para downloads, IA, dependências, serviços ou novos metadados em massa.
Regras/DTOs futuros continuam compartilháveis Windows/Android; sem APK/Together.

Checkpoint documental publicado no mesmo PR #14; SHA remoto e links imutáveis
registrados no comentário de conclusão da Issue. Próxima ação: revisão do
assistente e decisão do PO sobre o ponto de parada. Aguardar; sem merge.

## Intervenção corretiva — agrupamento e seletor

Autorizada pelo PO conforme comentário 7286868341, sobre `8f42af6a8`.
Diagnóstico instalado somente leitura: 56.353 entradas, 53.655 sem ano e 56.326
sem TMDB. A regra anterior usava identidade individual nesses casos; fixture
sintética reproduziu a separação entre título limpo sem idioma e versão LEG.
Não se confirmou fallback permanente nem se usou título/capa isoladamente.

Para registros sem ano/TMDB, a regra 2 exige título exato, tipo, título original
e edição compatíveis, mais convergência exata de arte e avaliação válida positiva
até 10. O adaptador fornece SHA-256 dessa evidência; URL de arte não é copiada
ao índice. Divergência/ausência mantém separação; anos conhecidos, tipos, edições
e ambiguidades preservam os limites anteriores. Ausência de idioma permanece
desconhecida. Não se promete eliminar todas as duplicatas de metadados escassos.

Tabela derivada de versão das regras dispara revarredura paginada única no
próximo worker, mantendo projeção/registro de identidades e todos os originais.
Enquanto pendente, o leitor usa fallback; reinício retoma o cursor. Alteração de
arte/avaliação agora também invalida a entrada. O banco instalado não foi escrito
durante o diagnóstico; atualização instalada depende do próximo build do PO.

Modal: título da obra no cabeçalho, idioma apenas no grupo, números de opção
em lugar dos IDs originais, aviso HDR/DV condicionado às versões carregadas,
contorno de foco alinhado ao botão. IDs continuam internos para seleção exata.

Verificações: database:build aprovado; 25 testes de identidade; 13 testes iniciais
store/leitor e nove finais leitor/upgrade histórico (com novo caso de reindexação),
todos aprovados; quatro testes do modal; ngc web aprovado com avisos de imports
antigos; ESLint direcionado aprovado; worker recompilado e smoke Electron real
com banco sintético aprovado. Dados originais preservados no teste de revarredura.
Sem instalador/full gate/capturas ou dependências novas. Geometria visual, toque,
reprodução instalada e agrupamento real de filmes/séries aguardam revalidação do
PO. Home permanece fora do escopo. Merge continua bloqueado.

## Correção pontual após build do PO

Autorizada em 2026-11-30 no comentário 7285893379 da Issue #13, sobre
`7eedc638539c011664a98a44f19ee06db0fc8aa1`. O build do PO revelou TS2571 no helper
histórico: o retorno de `pragma` é `unknown`. A correção valida o array e estreita
cada objeto antes de consultar `name`, sem `any` ou supressões. Helpers em
`src/lib/testing/` ficam excluídos do programa de produção; continuam cobertos
pelo programa de testes e execução histórica sob Electron.

`pnpm nx run database:build` aprovado; regressão diretamente afetada
`catalog-index-upgrade.spec.ts`: três testes aprovados (Electron/SQLite real).
A validação anterior não executou o target `database:build`; checagens dos
programas web/Electron/spec não substituíam esse programa de produção. Essa
lacuna fica registrada, sem declarar aprovado o build completo do aplicativo.
Sem nova nota de release: correção de tipagem/configuração de helper de teste,
sem comportamento de produto novo. Aguardar novo build Windows pelo PO.

Estado: **AGUARDANDO REVISÃO**. Execução autorizada expressamente pelo PO na
sessão de 2026-11-30, conforme [Issue #13](https://github.com/reinaldovm3/tvplayer/issues/13)
e [WORKFLOW](WORKFLOW.md). Entrega não implica aprovação visual, merge ou release.

## Base, escopo e risco

Base sincronizada por fetch/fast-forward:
`21f760c5d54d4b956283d00d44149aabaaaad829`, `cine-session/development`.
Branch exclusiva: `cine-session/issue-13-catalog-cards`. Árvore rastreada limpa na
entrada; `docs/design-reference/` preservado e excluído. A fundação da Issue #11
e os refinamentos anteriores pertencem à base.

Matriz proporcional aplicada: leitura/paginação e permissões exigem SQLite real,
contrato IPC e smoke do worker; seleção/playback exige testes de cancelamento,
identidade e troca de rota; UI exige compilação de templates e testes do diálogo
Material/grade. Full gate, instalador, capturas estéticas e refinamento autônomo
excluídos pela Issue. Avaliação Windows instalada permanece com o PO.

## Entrega e superfícies

| Superfície | Resultado e limite |
| --- | --- |
| Listagens Xtream Filmes/Séries | Cards por obra no índice pronto, dentro do filtro atual de fonte/categoria; 48 por página, título limpo e bruto preservado, indicadores de versões reais |
| Refinamentos | Ordenação/rating na consulta; pesquisa local e assistidos usam fallback legado para preservar semântica, podendo apresentar versões separadas |
| Filmes — detalhes | Assistir escolhe entre múltiplas versões; única disponível segue diretamente; outra versão abre seus detalhes e seu próprio progresso antes do player existente |
| Séries — cards/detalhes | Modal permite acessar cada variante; ação adicional nos detalhes; temporadas/episódios originais preservados, sem autoplay de ID de série |
| Home/similares/Adições recentes | Adiados: recortes editoriais e datas atuais são por registro; não deduplicar somente o subconjunto carregado |
| Busca global/por fonte e Descobrir | Adiados para preservar ranking, matching e semântica; nenhuma consulta TMDB adicional |
| Favoritos/histórico/Continuar assistindo | Adiados: identidade e dados pessoais continuam por versão; nenhum agregado ou migração, nenhum progresso atribuído ao card de obra |

O leitor aceita várias fontes Xtream explicitamente filtradas, sem criar uma
nova página global: a UI conserva a fonte atual como filtro. Fonte/tipo habilitado,
visibilidade e bloqueio parental antecedem contagens, indicadores e opções.
Leituras com estado parental ilegível/em reconciliação são recusadas também no
renderer; respostas de sessão anterior são descartadas. Seleção revalida linha,
fonte, ID original e obra. Troca de fonte/categorias/relock encerra modal antigo.

Índice ausente/incompleto ou com filas devolve fallback, sem omitir registros ainda
não projetados. Retentativa de prontidão usa três segundos e termina com a sessão.
Revisões incompatíveis reiniciam páginas; retorno dos detalhes restaura a janela
visitada por páginas. Os arrays históricos do store/carregamento inicial legado
permanecem: esta missão limita as novas leituras, sem prometer removê-los.

Código: leitor/DTOs em `libs/shared/{interfaces,database}/src/`; canal no worker,
main e preload; bridge opcional em `libs/services/src/lib/catalog-reader.service.ts`;
orquestração `catalog-*` em `libs/portal/xtream/feature/src/lib/`; modal/indicadores
em `libs/portal/shared/ui/src/lib/components/catalog-versions/`; integrações na
facade, grade e detalhes. ARCHITECTURE/DESIGN/ROADMAP e README do banco atualizados.
Nota: `.changes/cine-session-catalog-versions.md` (`feature`).

## Verificações reais

Node 24.22.1/pnpm 10.33.0 isolados no processo; `pnpm install --frozen-lockfile`
após sincronizar, sem alteração de dependências/lockfile. `pnpm nx show projects`
e targets locais inspecionados. Subprocessos/rede exigiram execução fora do sandbox;
o erro inicial de proxy do CLI não indicava credencial inválida.

| Verificação | Resultado |
| --- | --- |
| `nx test database`, `catalog-index-query.spec.ts` | 5 testes aprovados em SQLite real: agrupamento/ambiguidade, tuplas técnicas, escopo/permissões, prontidão, paginação, revalidação e séries |
| `nx test shared-interfaces`, `catalog-identity.spec.ts` | 24 aprovados; parser mantém regras após compatibilidade com o alvo JS do frontend |
| `nx test portal-xtream-feature` — seleção, handoff, facade e playback da rota | 48 aprovados em quatro suítes direcionadas |
| Sessão/seleção/handoff/rotas — execução adicional | 23 aprovados; paginação depois ampliada para quatro casos, todos aprovados, incluindo restauração de janela |
| `nx test portal-shared-ui` — grade/modal | 35 testes da grade aprovados; quatro testes finais do modal aprovados: grupos, fonte/IDs, foco no container, Escape/retorno de foco, seleção e revisão inválida |
| `nx test electron-backend`, `worker-ipc-contract.spec.ts` | 98 aprovados, incluindo payload do novo canal |
| `nx test services`, `catalog-reader.service.spec.ts` | 3 aprovados: índice parental ilegível/em reconciliação, resposta de sessão anterior e bridge ausente |
| `nx run electron-backend:build-worker` | Aprovado; bundle atualizado antes do smoke |
| Electron real como Node, `catalog-page-runtime.ts` | Aprovado em raiz E2E sintética temporária: fallback inicial, página agrupada, lock antes de indicadores e fallback após remoção pendente |
| `tsc --noEmit` web/Electron/spec Xtream; `ngc --noEmit` web | Aprovados; ngc mantém avisos de imports não usados em componentes fora da alteração |
| ESLint nos TS alterados/novos | Sem erros; avisos em linhas antigas e assertions de fixtures, sem alterar regras/baselines |
| Notas, orientação, ícones e estados | Validadores aplicáveis aprovados; revisão final de diff/escopo/privacidade e whitespace antes da publicação seletiva |

A primeira checagem web encontrou `flatMap`/`matchAll` incompatíveis com seu alvo
no parser da etapa 1; substituídos por operações equivalentes e regressões aprovadas.
O primeiro lint identificou import de tipo interpretado como lazy pelo Nx; corrigido
para import estático de tipo. O teste inicial de foco procurava somente no componente;
Material pode focar seu container acessível no DOM de teste. A expectativa foi
corrigida para o diálogo, preservando verificações de trap/Escape/restauração.

## Limitações e próxima ação

Sem build do app/instalador ou E2E gráfico sobre bundle novo: a evidência real de
runtime cobre o worker; modal/integração UI usam testes DOM/Angular, não comprovam
geometria num dispositivo, touch real ou reprodução audiovisual instalada.
PO deve avaliar temas, viewport estreito, muitas versões, teclado e playback após
seu build Windows. A alteração não adiciona filtros/efeitos compositados próprios.

Android: DTOs/regras/modal compartilháveis, limites de viewport e alvos de toque;
runtime sem índice mantém fallback. Não há adaptador Android/APK, teste móvel ou
Together nesta etapa. Equivalência essencial continua requisito, não validação
concluída. Stalker/M3U e dados originais permanecem preservados.

Pendências anteriores continuam, incluindo as 96 falhas históricas não
investigadas e avaliação instalada das etapas anteriores. Não há aprovação do
gate completo. SHA remoto, PR para `cine-session/development` e link deste relatório
no checkpoint serão confirmados na Issue. Próxima ação: revisão do assistente e
avaliação do Product Owner; aguardar decisão, sem merge ou próxima missão.
