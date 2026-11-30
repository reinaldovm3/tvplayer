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

## Leitura do catálogo — Issue #13

A [decisão definitiva do PO](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7292613781)
substitui a parada anterior e aceita falsas fusões reversíveis. A regra 3 conserva
TMDB/título+ano e arte+nota da regra 2, acrescentando título normalizado, fonte,
tipo e nota válida idênticos para o universo esparso. Tuplas estritas de ano,
TMDB, título original e edição (inclusive ausências) impedem pontes conflitantes;
ambiguidade permanece independente. Registros com ano/TMDB conservam os critérios
anteriores, que já dispensam arte. O motor portátil resolve os componentes;
o adaptador revisita somente buckets de títulos afetados, com índice de expressão,
na mesma transação dos lotes. O marcador 3 agenda revarredura incremental única.

`cine_catalog_override` guarda somente chave original fonte/tipo/provider ID,
grupo opaco e assinatura semântica. `DB_CATALOG_ADJUST` aceita até 100 versões,
revalida revisão, obra corrente, existência e permissões dentro da transação,
e altera apenas essa tabela e a revisão derivada. Agrupar exige compatibilidade
estrita de todas as versões selecionadas; separar atribui identidade individual;
restaurar remove a exceção selecionada e volta ao automático corrente. Não há
histórico de comandos ou migração de progresso/favoritos/histórico.

O leitor aplica exceções válidas depois da elegibilidade e antes da paginação.
Mudança semântica conflitante deixa a exceção inativa, sem apagá-la; retorno da
mesma identidade pode reativá-la. IDs ausentes não são reapontados por título.
Reutilização de ID com exatamente a mesma evidência continua indistinguível,
limitação explícita. A assinatura conservadora também pode suspender a exceção
após enriquecimento legítimo. Regras/DTOs são portáteis para Android; o adaptador
SQLite/IPC permanece desktop, sem antecipar APK/Together.

Correção após avaliação instalada: a regra 2 permite evidência convergente para
registros sem ano/TMDB, exigindo título exato, tipo/edição/título original
compatíveis e digest SHA-256 da URL de arte aparada com avaliação numérica válida
idêntica. O digest não compara bytes ou aparência das imagens.
Ausência/divergência mantém separação, sem inferir idioma. `cine_catalog_rules`
versiona a política e reinicia o cursor derivado uma única vez; reconstrução é
incremental e não apaga registros pessoais. Triggers incluem arte/avaliação.
Isso substitui a restrição anterior absoluta de identidade individual sem ano;
os demais limites de ambiguidade continuam. Evidências no ISSUE-13-REPORT.md.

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
