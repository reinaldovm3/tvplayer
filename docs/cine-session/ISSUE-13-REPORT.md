# Issue #13 — cards agrupados e escolha de versões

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
