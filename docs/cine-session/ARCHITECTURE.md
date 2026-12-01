# Arquitetura — decisão aprovada
Fork de https://github.com/4gray/iptvnator; manter Angular, TypeScript, Nx, Electron e SQLite existentes. Não migrar para React. Reutilizar serviços de playlists, portal, EPG e playback; inspecionar contratos antes de mudanças. Fixar tag estável e SHA após verificar releases e documentação dessa revisão. Node e pnpm conforme arquivos da revisão (.nvmrc, package.json); documentação consultada indicava Node 24.22.1 e pnpm 10.33.0, confirmar antes de instalar. Não substituir Node global.

## Limites

Direção de protocolos aprovada na Issue #9 em 2026-11-29: priorizar exclusivamente
Xtream nas próximas intervenções. Preservar Stalker/M3U e evitar regressões em
componentes compartilhados; não criar adaptações ou paridade nesses protocolos.
Ocultação/desativação fica para a futura missão de Fontes, sem alteração de
importadores, transporte ou persistência nesta missão. Descobrir direto reutiliza
somente fontes/rotas Xtream e o filtro de disponibilidade existente, sem nova
agregação, indexadores, consultas massivas ou motor de recomendação.

Renderer isolado; IPC mínimo e validado; rede e persistência pelos serviços existentes. Auditar armazenamento de URLs e credenciais, proteger com mecanismos Windows quando necessário. Dados e identificadores próprios, sem colidir com instalação IPTVnator. Desativar ou redirecionar updater upstream antes de distribuir. Sem nuvem obrigatória. TMDB opcional com chave do usuário, respeitando atribuição e limites. MPV incorporado é experimental: validar antes de torná-lo padrão; manter player web existente como alternativa. Auditar licença do binário MPV e FFmpeg/dependências antes de redistribuir; MIT do projeto não cobre tudo. VLC, 2k-Player e Stremio apenas referências nesta fase; não copiar código GPL sem decisão explícita de licenciamento.

## Catálogo inteligente — fundação da Issue #11

Execução autorizada pelo PO em 2026-11-30, sobre `4e6d8f4503f3208428b66a63642b8cc5a837808f`.
Decisões de produto em [DESIGN](DESIGN.md#catálogo-inteligente--decisões-aprovadas-da-issue-11).
A inspeção confirmou colunas existentes de título/TMDB/ano/título original e um
worker SQLite apropriado: não foi necessário modificar importadores, transporte,
tabelas pessoais ou migrações de inicialização.

- O motor puro e DTOs são publicados por `@iptvnator/shared/interfaces/catalog-index`,
  entrada sem Angular, Electron ou SQLite. Essa localização permite consumo pela
  biblioteca buildable de banco e por futuros adaptadores Android, respeitando Nx.
  O adaptador `@iptvnator/shared/database/catalog-index` recebe o classificador.
- A identidade de versão conserva fonte + tipo + ID do provedor; cada projeção
  também referencia o ID local do conteúdo. URLs, credenciais e registros originais
  continuam exclusivamente nas estruturas existentes; não são copiados ao índice.
  Cópias do mesmo ID em categorias diferentes retêm referências individuais e a
  mesma chave de versão, sem alterar o conteúdo original.
- Agrupamento por tipo e TMDB inteiro positivo ou título original/exibido exato
  com ano conhecido. Anos conflitantes, edições explícitas e marcadores desconhecidos
  permanecem separados. Não há aproximação por similaridade ou ponte transitiva
  entre IDs TMDB conflitantes. Títulos sem ano e sem TMDB ficam independentes;
  evidência ausente não é inferida. Anos/títulos originais ausentes e conhecidos,
  e registros sem TMDB versus confirmados, ficam conservadoramente separados.
  Títulos originais conflitantes separam mesmo IDs TMDB iguais.
- O registro persistente de identidades estabiliza a obra em atualizações técnicas,
  reconstruções e reimportações com a mesma evidência. Enriquecimento compatível de
  uma obra com um único registro pode conservar seu ID. Evidência que exige fusão
  ou separação pode reagrupar; não se migram favoritos, histórico ou progresso.
- Tabelas `cine_catalog_*` e triggers são criados aditivamente pelo worker, três
  segundos após a primeira operação normal, depois das migrações históricas.
  Cursores, fila de alterações e projeção são duráveis. Cada lote transacional tem
  até 250 registros; o worker cede entre lotes e verifica alterações externas quando
  ocioso. Mudanças de fonte/categoria são reavaliadas em varreduras paginadas, com
  escrita somente dos registros alterados. Inicialização não faz indexação síncrona.
- Fontes elegíveis nesta fundação: fontes cadastradas do tipo Xtream, tipos de
  conteúdo habilitados em `xtreamContentTypes` e categorias não ocultas. Não há
  verificação de conta/rede. TV/Stalker/M3U não entram na projeção. O índice ainda
  não tem leitor na UI; consumidores futuros devem reaplicar visibilidade atual e
  bloqueio parental antes de expor resultados, inclusive durante filas pendentes.
- `catalog-index-rebuild` é controle interno do worker, sem novo IPC/preload.
  A reconstrução revisita os registros e conserva projeção/registro de identidades;
  falhas revertem o lote, mantêm a fila e o catálogo anterior utilizável. Há três
  tentativas automáticas, depois retomada no próximo worker. Nenhum erro inclui
  SQL, valores ou títulos nos logs da nova rotina.

Android reutilizará as mesmas regras/DTOs, com adaptador local próprio e trabalho
paginado fora da UI. Toque, modal responsivo, memória/energia móveis e equivalência
essencial são critérios das etapas futuras; os números Windows desta missão não
validam desempenho Android. Together permanece futuro: identidade local de obra
não é ainda contrato global de sincronização.

Limitações e verificações: [ISSUE-11-REPORT](ISSUE-11-REPORT.md). A integração
progressiva TMDB e a apresentação agrupada continuam fora desta entrega.

## Séries e continuidade — Issue #15

- Regras portáteis em `catalog-episodes.ts`: um episódio é unificado somente por
  temporada e número inteiros positivos, coerentes com a chave da temporada e
  únicos dentro da variante. Entradas ambíguas da série aberta permanecem como
  estavam; as das outras variantes ficam acessíveis pelo seletor da série.
- `SerialDetailsVariantsService` lê as versões pelo leitor com permissões, na
  fonte ativa, e pede `get_series_info` de até sete variantes ao abrir a obra.
  Não há persistência nova nem consulta em massa. O ID usado na reprodução é
  sempre o do episódio, nunca o da série.
- A versão escolhida, ou a de progresso mais recente, representa o episódio.
  Progresso, marcação de assistido e histórico são gravados na série dona.
- `CatalogQuery.identities` nomeia a obra de até 100 identidades por consulta no
  mesmo canal `DB_CATALOG_PAGE`. `uniqueByWork` filtra somente a exibição.
- Ações explícitas reutilizam as remoções existentes, um registro por vez ou no
  lote já existente. `sameWork` e `workVersions` nomeiam apenas versões visíveis.
  Recentes são lidos sem o limite de 100 no histórico nativo. Eles ficam em
  `recently_viewed` e no registro de recuperação existente; `playback_positions`
  não participa. Sem resposta do índice, a ação alcança só o registro exibido.

## Leitura do catálogo — Issue #13

A [decisão do PO após validação instalada](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7293598207)
encerra o agrupamento manual. O leitor usa somente a projeção automática.
O código que lia e gravava exceções foi removido. Se `cine_catalog_override`
existir no banco, a tabela e seus registros permanecem intactos e inativos.

A regra 4 conserva TMDB/título+ano, arte+nota e a regra esparsa por
título/tipo/fonte/nota válida. No universo sem ano/TMDB, também aceita duas
versões da mesma fonte com título exato, mesma arte e marcadores técnicos de
título diferentes, ainda que as notas divirjam. A identidade continua limitada
por tipo, ano, TMDB, título original, edição e ambiguidade. A arte é comparada
por digest da URL aparada. O motor portátil revisita somente os títulos afetados.
O marcador 4 agenda revarredura incremental e retomável. Renomear uma categoria
agenda a atualização da fonte para reaplicar seus metadados.

Os atributos de dublagem/legenda, resolução e faixa dinâmica são independentes.
Marcadores explícitos do título prevalecem sobre alegações de dublagem/legenda e
resolução da categoria visível da versão. Evidências contraditórias no título
ficam indeterminadas nesse atributo. O seletor de filmes pode mostrar resolução,
idioma do áudio e codec dos detalhes já carregados para a versão exata, sem
consultas adicionais. As regras e os DTOs são reutilizáveis no Android.

Arte e nota também invalidam a entrada derivada. O digest de arte conserva
apenas a igualdade da URL aparada, sem comparar o conteúdo das imagens.
Evidências em [ISSUE-13-REPORT.md](ISSUE-13-REPORT.md).

A etapa 2 adiciona `readCatalogPage` ao adaptador do índice e o canal opcional
`DB_CATALOG_PAGE`, encaminhado por preload/main ao worker. A consulta é somente
leitura, transacional e parametrizada: fontes Xtream explicitamente filtradas,
tipos habilitados, categoria visível e bloqueio parental corrente antecedem
agrupamento, contagem, indicadores e opções. Cópias de categoria do mesmo ID
original contam como uma versão. A resposta não inclui endereços ou credenciais.
Páginas de cards usam 48 itens; o leitor limita qualquer página a 100.

Índice ausente, incompleto, com fila/varredura pendente ou registro elegível sem
projeção retorna `null`, preservando a listagem legada. O consumidor tenta novamente
a cada três segundos somente enquanto aguarda o índice, até sair da sessão.
Revisões incompatíveis reiniciam a paginação; retornos tardios de outra fonte ou
permissão são descartados. A janela previamente visitada é restaurada em páginas
antes do retorno de scroll dos detalhes. O carregamento inicial legado não foi
reescrito: o novo leitor não transfere o catálogo inteiro ao renderer, mas esta
entrega não elimina os arrays históricos já mantidos pelo store.

`CatalogReaderService` exige a capacidade SQLite Xtream e a função específica do
bridge. Regras/DTOs e modal não dependem de Electron; PWA/Android sem adaptador de
índice mantêm o comportamento legado. A UI conserva o filtro atual de fonte: não
cria catálogo global ou seletor adicional. O leitor aceita múltiplas fontes para
futuros consumidores; isso não altera a navegação por fonte existente.

O modal reutiliza MatDialog/DialogShell. Seleção é revalidada por fonte, ID
original, linha atual e obra; relock, troca/refresh de fonte ou categorias encerram
opções antigas. Outra versão de filme navega para seus próprios detalhes, valida
novamente e lê somente seu progresso antes de iniciar pelo player existente.
Cancelamento/navegação concorrente não inicia playback. Séries navegam para a
variante escolhida, sem tratar ID de série como stream de episódio.

Pesquisa local e filtro de assistidos conservam a listagem anterior para preservar
semântica. Home, busca geral, Descobrir, similares e coleções permanecem adiados;
favoritos/histórico/progresso não são agregados ou migrados. Ver
[ISSUE-13-REPORT](ISSUE-13-REPORT.md).

## Identidade desktop e persistência — Missão 03

- Produto: **Cine Session Player**; pacote técnico `cine-session-player`;
  appId/AUMID de produção `com.cinesession.player`. Windows x64 NSIS:
  `CineSessionPlayer.exe`, instalador pretendido `CineSession-Setup.exe`.
- `main.entry.ts` configura nome e caminhos **antes** do compile cache e da
  carga de `main.app.js`. Em Windows, raiz de produção
  `%APPDATA%\cine-session-player`; desenvolvimento
  `%APPDATA%\cine-session-player-development`, com AUMID `.development`.
  Não depende da presença do launcher para isolar os dados.
- Sob cada raiz: `user-data`, `session-data`, `config`, `databases`,
  `v8-compile-cache`, `logs`, `crash-dumps`; caches do Chromium ficam em
  `session-data`. SQLite mantém o nome interno `iptvnator.db` sem renomear
  esquema ou migrar dados. Perfis de servidor e hosted-server ficam na mesma
  raiz exclusiva. O renderer conserva os nomes internos de IndexedDB/localStorage,
  mas o diretório físico da sessão é próprio.
- Variáveis internas `IPTVNATOR_*` de caminhos são sobrescritas no bootstrap
  como adaptação aos helpers existentes, sem mudar PWA/backend compartilhados.
  `CINE_SESSION_TEST_DATA_DIR` permite perfil sintético absoluto somente em
  execução não empacotada; o launcher normal remove essa opção. Produção ignora-a.
- Seleção/recuperação de perfis IPTVnator desativadas; nenhum dado antigo é
  copiado, movido ou apagado. O IPC legado responde sem efeitos colaterais.
  A migração interna de esquema continua normal **dentro da raiz própria**.
- Updater desktop substituído por serviço sem dependência de electron-updater
  ou rede; IPC retorna `unsupported`. Consulta HTTP legada de versão nas
  configurações é bloqueada somente no Electron. `publish: null`, sem protocolos
  ou associações automáticas; manipulação Squirrel não é iniciada.
- MIT/copyright/atribuições originais preservados. Distribuição inclui cópias
  de LICENSE e TRADEMARK; ícone raster deriva do SVG original sem alterações.

Evidências, limitações e procedimento futuro: [MISSION-03-REPORT](MISSION-03-REPORT.md).
A política proporcional foi aprovada na Missão 04 e formalizada em
[VALIDATION-PROPOSAL](VALIDATION-PROPOSAL.md), incluindo alpha privado sem gate
completo. A exceção Figtree 800 será implementada no validador em tarefa posterior.

## Referências técnicas originais
- https://github.com/4gray/iptvnator/blob/master/docs/features.md
- https://github.com/4gray/iptvnator/blob/master/docs/development/README.md
- https://github.com/4gray/iptvnator/blob/master/TRADEMARK.md
- https://github.com/mpv-player/mpv/blob/master/Copyright
