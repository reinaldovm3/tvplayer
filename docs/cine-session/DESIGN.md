# Obsidian Adaptive

## Catálogo inteligente — decisões aprovadas da Issue #11

Entrevista consolidada na [Issue #11](https://github.com/reinaldovm3/tvplayer/issues/11),
com execução da etapa 1 autorizada pelo PO em 2026-11-30. São requisitos de produto;
esta etapa implementa somente motor/índice, sem alterar a apresentação atual.

- Um card por obra, com indicadores técnicos por idioma, sem inventar combinações.
  Versão única reproduz diretamente; múltiplas versões exigem escolha manual em
  modal reutilizável para filmes/episódios. Grupos Dublado, Legendado e Não
  identificado, com qualidade decrescente dentro de cada grupo.
- Temporadas/episódios unificados; escolha inicial manual. Próximo episódio mantém
  idioma/qualidade na sessão quando disponível e solicita escolha quando não houver
  correspondência. Não implementar essa continuidade na etapa 1.
- Agrupamento cauteloso: ambiguidade permanece separada, sem editor manual.
  `[L]` significa legendado por confirmação do PO; ausência não significa dublado.
  Marcadores contíguos inequívocos, como `[DV][HDR]`, são reconhecidos. `DVR`
  permanece desconhecido. Qualidade anunciada não comprova reprodução compatível.
- Progresso individual por versão; retomada entre versões compatíveis exige
  confirmação. Favoritos por obra e Continuar assistindo sem duplicatas, preservando
  o histórico original. Nenhuma migração de dados pessoais nesta etapa.
- Filtros persistentes independentes para Filmes/Séries, com Limpar tudo. Idioma,
  qualidade e HDR devem coincidir na mesma versão; nunca combinar atributos de cópias
  diferentes para satisfazer um filtro.
- Unificar fontes Xtream ativas, identificando origem e permitindo filtro por fonte.
  Índice local persistente, incremental em segundo plano e reconstruível.
- TMDB facultativo, com enriquecimento progressivo dos metadados obtidos no uso
  normal; sem consultas massivas nem filas adicionais. A integração progressiva
  pertence à etapa 4; o motor já utiliza a evidência armazenada disponível.

Arquitetura e limites técnicos em [ARCHITECTURE](ARCHITECTURE.md#catálogo-inteligente--fundação-da-issue-11).
Divisão das quatro entregas em [ROADMAP](ROADMAP.md#catálogo-inteligente--quatro-etapas).
Avaliação visual continua com o PO, sem capturas ou refinamento autônomo.

## Etapa 2 do catálogo — Issue #13

Execução autorizada expressamente pelo PO em 2026-11-30, conforme a
[Issue #13](https://github.com/reinaldovm3/tvplayer/issues/13) e WORKFLOW.md.
Listagens Xtream de Filmes/Séries usam um card por obra quando o índice está
pronto, respeitando a fonte/categoria atuais. O título visual conserva caixa e
retira somente sufixos reconhecidos; título bruto permanece no tooltip.
Indicadores DUB/LEG/Não identificado mostram qualidade e HDR/DV da mesma versão,
ordenados por idioma e qualidade, sem inferir capacidade do player.

Assistir abre a escolha quando há múltiplas versões, ou usa diretamente a única
versão disponível. O modal mostra fonte, número da opção e título de cada variante. A seleção
continua vinculada à identidade original. O modal oferece grupos, páginas
adicionais, cancelamento, foco/Escape e limites de viewport. Séries oferecem escolha na entrada agrupada e ação nos detalhes,
conservando temporadas e episódios de cada variante. Nenhum progresso é transferido;
o card agrupado não apresenta progresso agregado antes da etapa 3.

Pesquisa local/filtro de assistidos e superfícies adiadas mantêm comportamento
anterior. Avaliação instalada, toque real e usabilidade permanecem com o PO;
configuração responsiva e contrato de foco testados não equivalem à aprovação
visual ou a validação Android. Ver [relatório](ISSUE-13-REPORT.md).

A [decisão após validação instalada](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7293598207)
retira a ação Corrigir agrupamento de Filmes e Séries. A listagem agrupa
automaticamente e a pessoa continua escolhendo qual versão abrir no seletor.
Dublagem/legenda, resolução e HDR/DV aparecem conforme a evidência de cada
versão. Categorias explícitas complementam títulos incompletos. Nos detalhes
de filmes, o seletor também usa informações de stream já carregadas para a
versão correspondente. Os atributos genuinamente indeterminados permanecem
assim. A avaliação instalada da correção cabe ao PO.

## Etapa 3 do catálogo — Issue #15

Execução autorizada pelo PO conforme a
[Issue #15](https://github.com/reinaldovm3/tvplayer/issues/15). A página de uma
série Xtream agrupada une temporadas e episódios das versões da fonte ativa.
Um episódio com várias versões abre o seletor existente; versão única reproduz
direto. Anterior/próximo mantém a mesma versão da série ou a única com idioma,
qualidade e HDR/DV conhecidos iguais, e pergunta nos demais casos. Para
perguntar, o aplicativo sai da tela cheia. Progresso continua por versão. A
posição de outra versão só é oferecida, com confirmação, em escolha manual e com
durações conhecidas que diferem em no máximo 5 segundos. Favoritos, recentes e
Continuar assistindo mostram uma entrada por obra; exibir não altera registros.
A [decisão do PO](https://github.com/reinaldovm3/tvplayer/issues/15#issuecomment-7312311048)
estende as ações explícitas à obra. O coração indica se há versão visível salva;
desfavoritar remove os favoritos das versões, e favoritar salva a versão aberta.
Remover dos recentes retira os registros de todas elas. O escopo é o da tela:
a fonte atual nos detalhes e listas da fonte; todas as fontes Xtream nas listas
globais e no dashboard. Versões ocultas ou bloqueadas não são tocadas.
Progresso e marcação de não assistido continuam por versão. Ver
[ISSUE-15-REPORT](ISSUE-15-REPORT.md).

## Direção aprovada — Issue #2

A [revisão UX](UX-REVIEW.md) é a referência canônica das decisões de produto,
critérios de aceitação, preservações e condições de viabilidade aprovados em
2026-11-28. Define a evolução da experiência streaming premium; não declara
esses requisitos implementados. As seções abaixo preservam o histórico de
entregas e suas validações. Decisões posteriores da Issue #2 orientam missões
futuras, sem apagar resultados anteriores ou autorizar alterações de runtime.
Issue #1 continua aberta, aguardando avaliação visual conjunta pelo PO.
Ver [relatório documental da Issue #2](ISSUE-02-REPORT.md).

## Metadados — Issue #5, checkpoint para revisão

Implementação autorizada pelo PO em 2026-11-29 sobre `ca6fe1bcb`.
Publicação posterior autorizada somente em `cine-session/issue-05-metadata`,
com PR para `cine-session/development`; não implica aprovação ou merge.
Cards, grade, hero da Home, detalhes e similares apresentam sufixos técnicos
terminais reconhecidos separadamente do título bruto, preservado nos objetos
originais e nos tooltips de cards/grade/Home/similares. `[L]` e palavras ambíguas
continuam no título, sem inferir idioma ou versão. Ano entre parênteses/colchetes
sai do título somente quando repete o ano informado separadamente nos detalhes,
hero ou similares. Não há agrupamento ou deduplicação de registros.

Gêneros com equivalência exata e países conhecidos usam PT-BR quando o idioma
é português; os demais rótulos preservam o fallback. Facetas mantêm os objetos
originais para navegação. Rótulos de tipo dos cards usam as traduções existentes.
Status e classificações de idade conservam a localização e as certificações
existentes, sem conversão entre países. Duração ausente, zero, negativa ou
inválida não gera informação de tempo; nenhum valor é inventado.

A associação de episódios exige temporada e número inequívocos, aceitando a
temporada resolvida pela requisição quando o TMDB omite esse campo. Duplicatas
ambíguas e temporadas desconhecidas não recebem overlay editorial; IDs,
numeração do provedor, reprodução e chaves de progresso permanecem originais.
Ver [relatório e limitações](ISSUE-05-REPORT.md). Avaliação visual cabe ao PO.

## Fundação visual — Issue #3, entrega local

- Autorização específica do PO em 2026-11-28. Papéis primários Material passam
  a resolver os tokens de seleção existentes em cada contexto de tema; switches,
  seleção, progresso e ações compartilham rosé/veludo nos presets Cine Session.
  Botões, seletores, menus e diálogos conservam os mixins compartilhados, formas,
  foco e comportamento existentes. Preferências explícitas de realce e demais
  presets continuam válidas; erro/sucesso e cores de provedores mantêm seus papéis.
- Controles sobre vídeo conservam paleta fixa independente da arte/tema:
  rosé no progresso e seleção, veludo profundo nas ações com glifos claros,
  champanhe para valores alterados. Episódio ativo fullscreen usa o mesmo rosé.
  Separadores da timeline têm duas tonalidades para contrastar com progresso e
  trilha. YouTube e outros controles externos não recebem overrides novos.
- Figtree continua em toda a UI. Big Shoulders fica reservado à identidade
  original da marca, sem nova face carregada ou alteração dos SVGs. O validador
  aceita 800 somente na face local Figtree e no hero autorizado, sem ampliar a
  escala geral nem o limite Mono. Menções anteriores à rejeição de 800 são
  registros históricos; a pendência é tratada nesta entrega.
- Ambient art, opt-out, estrutura das páginas, motores, navegação e persistência
  não mudam. Validação visual/uso real dependem do PO; não houve build ou captura.

Ver [arquivos, verificações e limitações](ISSUE-03-REPORT.md).

Resultados visuais das Missões 02A, 02B e 02C aprovados pelo Product Owner.
A consolidação de 02B e 02C em um checkpoint foi autorizada exclusivamente
em `cine-session/development`, preservando a interface aprovada. A pendência
de origem indeterminada dos dados preexistentes está registrada no
[relatório da missão](MISSION-02-REPORT.md) e deve ser investigada antes do
primeiro instalador; não bloqueia esta evolução visual.

## Implementado na Missão 02

- O tema Escuro existente mantém base `#080808` e superfícies `#171717`; na
  Missão 02B, o texto principal passa de `#f5f5f5` a `#ece8df` (branco quente).
  Os tokens compartilhados continuam atendendo os outros temas, que permanecem
  disponíveis. Instalações sem preferências começam em português brasileiro e
  escuro; escolhas já salvas são preservadas.
- A Missão 02B substitui o monograma provisório CS pelos SVGs originais Cine
  Session. O título do documento continua CINE SESSION PLAYER; identidade
  técnica, ícones do instalador, updater e nomes de banco não são alterados.
- Barra principal com Início, TV ao vivo, Filmes, Séries e Favoritos, seguida
  por Fontes, busca global quando suportada e histórico. Configurações permanece
  acessível no rodapé. Acima de 1000 px, ícones e rótulos; abaixo disso, ícones
  com nomes acessíveis. Até 640 px, barra horizontal original preservada.
- TV/Filmes/Séries abrem um seletor de fontes do tipo solicitado, que encaminha
  aos catálogos existentes de Xtream/Stalker. M3U mantém a navegação original;
  não existe classificação nova ou unificação completa nesta fase.
- Home reutiliza o hero e os carrosséis upstream: continuar assistindo, Favoritos,
  ao vivo, fontes e filmes/séries adicionados recentemente. As preferências
  de exibição continuam válidas e seções sem itens não aparecem. Os trilhos
  opcionais de TMDB continuam com o opt-in existente; nenhum motor foi criado.
- A arte ativa pode fornecer uma cor média, amostrada em canvas de 16 × 16.
  Ela é decorativa, com opacidade baixa, e não altera texto, ações ou seleção.
  Ausência de arte, CORS ou falha de leitura usam fundo neutro. O controle
  “Cores da arte” na Home permite desativar e persiste nas configurações locais.
  A arte normal continua visível; o controle desativa a cor adicional, não a imagem.
- Hero, controles, esqueletos, navegação por teclado e redução de movimento
  existentes são reaproveitados. Não há novos filtros, animações contínuas,
  fontes, bibliotecas ou conteúdo de demonstração no aplicativo.

## Limites desta primeira versão

O hero só aparece quando os serviços upstream fornecem um candidato elegível;
um favorito ao vivo sem programa de EPG não gera destaque fictício. Filmes e
séries usam os itens recentemente adicionados já expostos pelo dashboard,
atualmente centrados em Xtream; não constituem o catálogo completo de cada fonte.

Carrosséis reordenáveis, player redesenhado, TV com painel novo, extração de cores
via proxy/backend e novos recursos de catálogo ficam para aprovação posterior.
O símbolo na interface não altera o ícone do executável. O polimento da
Missão 02C recebeu aprovação visual definitiva do Product Owner.

## Implementado na Missão 02B

- Marca permanente: símbolo compacto à esquerda e wordmark original à direita,
  com gap de 9 px e alturas próximas à proporção original de 80%. Os dois “i”
  em veludo e todos os paths e cores dos SVGs permanecem intactos. Abaixo de
  1000 px, a navegação mostra só o símbolo compacto; no layout de telefone,
  preserva a barra horizontal existente. No tema claro, uma base preta na marca
  preserva o mesmo SVG colorido e sua legibilidade. O estado vazio usa o símbolo
  original de tamanho maior. Não se utiliza texto genérico como wordmark.
- Na 02B, a tipografia local combinou Figtree 400/500/600/700 e Big Shoulders
  Display 700. A 02C substitui o display por Figtree, conforme a hierarquia abaixo.
  Inter continua como
  fallback para outros alfabetos; JetBrains Mono permanece nos papéis existentes.
  Os WOFF2 são cópias byte a byte dos fornecidos. A 02C troca o arquivo de display
  pelo peso Figtree 800 já fornecido, mantendo cinco arquivos de fonte e suas
  licenças SIL OFL. Não há família nova, download ou importação do CSS de referência.
- Obsidian: a base preta, as superfícies discretas, os cards compactos e as
  proporções dos pôsteres permanecem. Seleções padrão usam rosé no Escuro e
  veludo mais escuro no Claro, com primeiro plano contrastante e foco visível.
  Preferências explícitas de tema e realce continuam válidas; não se regravam
  configurações salvas. Outros presets continuam disponíveis.
- Candy é reservado à borda das ações principais de hero e detalhes, sobre
  superfície opaca com texto de alto contraste. Não domina navegação ou catálogo.
  Rosé e champanhe compõem o gradiente; estados de erro, progresso e ações
  secundárias mantêm seus papéis. Não há máscaras ou filtros adicionais.
- O cabeçalho da Home perde a assinatura textual repetida e a frase “Sua
  biblioteca IPTV em um só lugar”; essa frase também sai do estado vazio.
  O título fica compacto e o controle de cores permanece acessível.
- O seletor de TV/Filmes/Séries usa links compactos com ícone, nome e seta,
  mantendo os mesmos destinos por fonte. O seletor global no cabeçalho ganha
  fundo mais discreto, sem mudar popover, atalhos ou importação.
- Busca global, busca por fonte/categoria, busca de configurações e paleta de
  comandos continuam distintas e funcionais. O rótulo redundante “Busca” dentro
  do campo é omitido; escopos de categoria removíveis continuam visíveis.
- Detalhes reutilizam o hero compartilhado com backdrop, pôster, título em
  Figtree 600 na 02C, tipo em pílula e separador tracejado antes da sinopse.
  Pílulas de gêneros e status existentes são preservadas; status passa a usar o
  papel de texto da seleção. Não se convertem as páginas em uma nova janela
  modal nem se adicionam regras de classificação de gêneros.
- O scrollbar da utilidade compartilhada fica mais discreto, preservando área
  de arraste, gutter e realce ao passar o mouse. Não há novo movimento.
- Chameleon continua decorativo e opcional, com fallback neutro. Seu valor
  `--cine-ambient` afeta apenas a camada ambiental; SVGs e tokens institucionais
  não dependem dele. Nenhum serviço de catálogo ou recomendação foi criado.

O pacote `docs/design-reference/` fica intacto e não participa do runtime.
Somente três SVGs e cinco WOFF2 ativos foram incorporados à aplicação,
acompanhados das licenças. Não se importam regras pessoais, mensagens, dados de
catálogo ou integrações da referência. Possíveis títulos duplicados ficam como
pendência funcional, especificamente no carrossel Continuar assistindo, sem
deduplicação, correção ou atribuição de causa neste checkpoint.

## Polimento implementado na Missão 02C

- Figtree é a família de toda a interface. `--app-font-display` continua como
  alias de compatibilidade, apontando para `--app-font-family`; não há mais
  `@font-face` ou uso de Big Shoulders Display. O SVG do wordmark é intocável:
  seus paths, proporções e cores não dependem da fonte da interface.
- Hierarquia: hero da Home 800; páginas, cabeçalhos compartilhados e carrosséis
  700; títulos de filmes/séries em cards e detalhes 600; navegação 500;
  descrições e metadados secundários 400. Tamanhos usam os tokens existentes,
  com entrelinha de 1,12 no hero e mais folga no título e cabeçalho da Home.
- O peso 800 é uma solicitação explícita da 02C e usa o arquivo original local
  Figtree 800, sem síntese de negrito. É uma exceção ao contrato upstream
  400/500/600/700: seu validador permanece intacto e acusa essa divergência.
  Não se declara esse check aprovado nem se amplia silenciosamente a escala.
- Navegação sem cabeçalhos textuais: primeiro Início, TV ao vivo, Filmes,
  Séries e Favoritos; depois de um separador, Fontes, Pesquisa global quando
  disponível no runtime e Histórico; no rodapé, separador e Configurações,
  com texto alinhado aos demais links. Os links contextuais dos provedores
  permanecem disponíveis. Rotas, atalhos e regras de capacidade não mudam.
- No Escuro, a seleção usa fundo sólido `#322324`, ícone/texto `#ee9d9c`, sem
  contorno decorativo ou sombra. Separadores usam `#282424`; ferramentas ficam
  em tom neutro suave. O modo Claro mantém papéis próprios de contraste.
  Itens têm 42 px, raio moderado e foco acessível independente da seleção.
- Os ícones principais são SVGs nativos lineares de 20 px, traço 1,6 e pontas
  arredondadas, usando os mesmos nomes e significados dos links existentes.
  Não se adiciona biblioteca ou fonte de ícones. Coração continua Favoritos;
  estrela continua avaliação. Contextos de provedores mantêm Material Icons.
- Em PT-BR, Favoritos e Histórico substituem os rótulos anteriores também em
  carrosséis, páginas, tooltips e mensagens. As chaves e interpolações ficam
  preservadas; não há alteração de banco, identificador ou comportamento.
- A sobreposição da Home foi corrigida removendo a margem superior negativa
  de 24 px do hero. O cabeçalho mantém sua altura natural e o controle ambiental
  alinhado por flex, com quebra de linha quando necessário. A arte continua
  expandida lateralmente e com fade inferior. Não se usa z-index para esconder
  a colisão nem se recorta o título. O teste com catálogo sintético preenchido
  e favorito VOD ativo falha antes e passa depois, inclusive em modo compacto.

Obsidian, Chameleon, marca, importação, configurações, favoritos e reprodução
permanecem na mesma aplicação. Não há mudança no perfil de isolamento,
instalador ou identidade técnica. Ver [relatório da 02C](MISSION-02C-REPORT.md).

## Missão 05A — navegação fluida (avaliação visual pendente)

- A navegação principal entra no catálogo existente com uma única fonte
  compatível; múltiplas fontes mantêm seleção. Filmes/Séries usam Xtream ou
  Stalker; TV também aceita M3U. A seleção do menu acompanha o contexto interno.
- As funções do antigo cabeçalho são integradas à barra lateral existente:
  busca, voltar, categorias, fonte/conta, layout e ferramentas conservam seus
  componentes e capacidades. A barra flutuante secundária deixa de ser exibida,
  inclusive na Home; rádio, grupos e outras ferramentas exclusivas continuam
  acessíveis. Faixa nativa de arraste e controles da janela permanecem separados.
- Categorias de filmes/séries reutilizam pesquisa, ordenação e recolhimento do
  painel existente. O botão de reabrir fica fora do painel inerte. A largura
  inicial menor libera espaço para capas, preservando ajustes do usuário.
  Prefixos como `Filmes |` e `Séries |` são removidos apenas da apresentação,
  inclusive cabeçalho e escopo de busca; nomes, IDs e registros não mudam.
- Home deixa de apresentar canais assistidos e fontes recentes, inclusive seus
  toggles nas configurações. Histórico, fontes e valores persistidos são
  preservados. Hero, Continuar assistindo de filmes/séries, descoberta e cores
  adaptativas permanecem. Nenhum agrupamento de títulos foi introduzido.
- Capas vazias, notas e indicadores de filme/série usam os tokens Obsidian/rosé
  existentes, preservando o significado de avaliações e estados. Figtree,
  cores da marca e SVGs originais não foram alterados. Modos compacto e telefone
  mantêm acesso às ferramentas, com rolagem quando necessário.

Ver [verificações e limitações da 05A](MISSION-05A-REPORT.md). Esta implementação
local não implica aprovação visual nem autorização de publicação.

## Painel de episódios — refinamento posterior à 05A

O Product Owner informou compilação, instalação e avaliação positiva das
alterações locais da 05A. Este refinamento adicional aguarda sua própria
avaliação visual, sem consolidação/publicação autorizada.

- O player inline reserva uma coluna de 320 px para episódios quando seu
  contêiner tem pelo menos 900 px; o vídeo usa a coluna restante, conservando
  sua proporção. O painel não depende mais de sobra lateral de letterbox.
- Em contêineres estreitos, o painel fica abaixo do vídeo, com altura limitada
  e rolagem própria. Um botão Episódios com estado expandido acessível permite
  recolher/reabrir, sem recriar o player ou persistir outra configuração.
- Reutilizado o painel de episódios existente: temporadas, miniaturas,
  duração, progresso e indicação do episódio atual. Seleção segue o fluxo de
  reprodução inline; o painel continua aberto ao escolher um episódio.
- Preferência inline `playerUpNextRail` continua respeitada; a preferência
  `fullscreenChannelPanel`, o painel fullscreen, autoplay e “A seguir” mantêm
  seus contratos independentes. A lista da página de detalhes não foi alterada.
- A apresentação inline usa tokens Obsidian, Figtree e rosé existentes;
  a apresentação fullscreen conserva sua própria paleta e comportamento.

Evidências e limitações: [relatório do painel](MISSION-05A-EPISODES-REPORT.md).

Refinamento após avaliação instalada: em áreas largas, a lista dos detalhes fica
oculta enquanto o painel inline estiver disponível, inclusive quando recolhido.
Fechar o player, desativar a preferência ou usar a disposição estreita restaura
essa lista, sem desmontar o componente original. Recolher agora fica no cabeçalho
do painel, com seta à direita e tooltip; quando recolhido, o botão Episódios com
seta à esquerda e tooltip permite reabrir. Fullscreen mantém seu próprio painel.

## Navegação adaptativa de categorias — entrega local para avaliação

- Filmes/Séries Xtream e Stalker passam a usar a área liberada pelo antigo
  submenu de categorias. Barra horizontal com Todos e até quatro categorias
  iniciais reais da fonte; Personalizar categorias rápidas permite marcar/
  desmarcar categorias, inclusive deixar somente Todos. A barra rola e quebra
  os controles em telas estreitas. Nomes continuam normalizados apenas na UI.
- O botão Categorias abre um seletor modal pesquisável, reutilizando o painel
  existente e seus controles de ordenação, gerenciamento, bloqueio parental,
  estados e contagens. Pesquisa já aberta; foco/restauração, Escape e backdrop
  seguem o MatDialog existente. Não há menus laterais permanentes novos.
- Personalização e última categoria de Filmes/Séries são memorizadas por
  provedor/fonte/seção em armazenamento do perfil, usando somente IDs. Restauração
  ocorre na entrada sem categoria explícita, após os dados estarem prontos;
  links para categoria/detalhe e categorias removidas/bloqueadas não são forçados.
- TV Xtream/Stalker usa o mesmo seletor sob demanda como superfície flutuante
  escura, sem ocupar coluna do vídeo. Botão de fechar, Escape, clique externo e
  seleção encerram o painel. Seleção conserva os handlers que filtram canais
  sem limpar o item em reprodução. A navegação de grupos M3U existente permanece:
  ela não utiliza o submenu de categorias de portal removido nesta entrega.
- Favoritos tem filtros horizontais Todos, Filmes, Séries e TV ao vivo. Tipos sem
  itens permanecem identificados e desativados. Todos reutiliza as vistas por
  tipo em painéis limitados; filtros específicos mantêm as vistas completas e
  gerenciamento em lote. Remoção individual e escopo por fonte são preservados.
- Obsidian/Figtree/rosé, marca, seleção de fonte, filtros do catálogo e motores
  existentes são preservados. Stalker VOD/séries paginados não têm contagens
  completas confiáveis: apenas números já fornecidos são apresentados.

Ver [MISSION-05A-NAVIGATION-REPORT](MISSION-05A-NAVIGATION-REPORT.md). Nenhum
instalador, commit ou push faz parte desta entrega.

## Issue #1 — sidebar, pesquisa e Fontes

- A marca original permanece intacta. Pesquisa global fica abaixo do logo,
  conforme disponibilidade desktop. Entretenimento mantém os cinco destinos;
  ferramentas ordenam Histórico, Adições recentes, Fontes e Downloads, mantendo
  acessos exclusivos pertinentes à fonte. Configurações permanece no rodapé.
  Adições recentes conserva seu escopo por fonte; não foi criado um agregador.
- O cabeçalho contextual existente sai da sidebar e ocupa a área do catálogo:
  voltar, seletor de fonte, pesquisa local e paleta de comandos conservam seus
  handlers. O raio identifica a paleta, com tooltip e atalho Ctrl/Cmd+K.
  Na Home, esse cabeçalho permanece oculto. A barra flutuante removida não volta.
- Fontes deixa de ter submenu lateral: Todos/M3U/Xtream/Stalker em linha,
  indicadores de saúde quando disponíveis, contagens reais, pesquisa contextual,
  cards densos e Adicionar uma fonte explícito no cabeçalho, inclusive sem fontes.
  A sidebar não duplica essa ação. Ordenação e gerenciamento são preservados.
- Adicionar fonte reutiliza os seis métodos, campos e validações existentes;
  a seleção recebe superfície veludo e destaque rosé. Nenhum importador mudou.
- Pesquisa global oferece acesso recolhível às pesquisas avançadas das fontes,
  preservando seus filtros e engines. O navegador mantém o acesso avançado
  contextual quando não dispõe da Pesquisa global desktop.
- Tokens Obsidian Adaptive, Figtree, foco e comportamento responsivo existentes
  são reutilizados; nenhum asset, fonte ou dependência foi acrescentado.

Entrega local, aguardando avaliação instalada conjunta pelo Product Owner.
Ver [relatório da Issue #1](MISSION-05A-SIDEBAR-REPORT.md).

## Issue #9 — navegação adaptável e episódios

Autorizada pelo PO em 2026-11-29, conforme WORKFLOW.md. Sidebar desktop permite
modo expandido fixo ou compacto persistente, com expansão temporária separada;
no telefone, mantém a barra de ícones existente. Descobrir aparece abaixo de
Início com bússola e seleção rosé, inclusive no modo compacto.

Após inspeção, o PO autorizou adaptar as rotas existentes e definiu Xtream Codes
como único protocolo prioritário. A entrada da sidebar reutiliza o seletor e a
rota Xtream, sem filtro temático obrigatório, inicialmente com o filtro existente
de disponibilidade do catálogo. Opt-in TMDB, consultas, matching, filtros opcionais
e acessos contextuais são preservados. A fonte Xtream ativa tem prioridade; sem
seleção, uma única Xtream entra automaticamente e múltiplas oferecem o seletor.
Stalker/M3U conservam seus fluxos anteriores, sem adaptação da entrada direta.
Não há nova agregação, indexador, consulta massiva ou recomendação nesta missão.

Sinopses truncadas dos painéis de episódios usam Ler mais/Ler menos e rolagem
do próprio painel; títulos passam a quebrar integralmente. Ações de texto não
selecionam episódios nem recriam o vídeo. Fullscreen mantém painel retrátil,
seleção rosé e os fluxos de temporada, reprodução e progresso existentes.

Validação visual instalada permanece com o Product Owner. Ver
[relatório da Issue #9](ISSUE-09-REPORT.md).

Correção pontual autorizada após avaliação do PO (7/8 aprovados): o cabeçalho
normal e o fullscreen usam nome da série como título principal e segunda linha
`S01E05 · Título do episódio`, com código rosé. Sem título do episódio, só código;
sem nome da série, fallback do título de reprodução sem repetir o episódio.
Dados brutos preservados. Reproduzindo agora, auto-hide fullscreen e painel
retrátil mantêm seus comportamentos. Avaliação instalada da correção cabe ao PO.
