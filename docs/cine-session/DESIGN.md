# Obsidian Adaptive

## Direção aprovada — Issue #2

A [revisão UX](UX-REVIEW.md) é a referência canônica das decisões de produto,
critérios de aceitação, preservações e condições de viabilidade aprovados em
2026-11-28. Define a evolução da experiência streaming premium; não declara
esses requisitos implementados. As seções abaixo preservam o histórico de
entregas e suas validações. Decisões posteriores da Issue #2 orientam missões
futuras, sem apagar resultados anteriores ou autorizar alterações de runtime.
Issue #1 continua aberta, aguardando avaliação visual conjunta pelo PO.
Ver [relatório documental da Issue #2](ISSUE-02-REPORT.md).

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
