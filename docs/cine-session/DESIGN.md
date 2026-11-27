# Obsidian Adaptive

Checkpoint da Missão 02A validado e aprovado pelo Product Owner. A pendência
de origem indeterminada dos dados preexistentes está registrada no
[relatório da missão](MISSION-02-REPORT.md) e deve ser investigada antes do
primeiro instalador; não bloqueia esta evolução visual.

## Implementado na Missão 02

- O tema Escuro existente recebe base `#080808`, superfícies `#171717` e texto
  principal `#f5f5f5`, pelos tokens compartilhados. Outros temas continuam
  disponíveis. Instalações sem preferências começam em português brasileiro e
  escuro; escolhas já salvas são preservadas.
- Marca textual CINE SESSION PLAYER e monograma tipográfico CS no shell e no
  estado vazio. Título do documento atualizado; identidade técnica, ícones do
  instalador, updater e nomes de banco não são alterados nesta entrega.
- Barra principal com Início, TV ao vivo, Filmes, Séries e Minha lista, seguida
  por Fontes, busca global quando suportada e histórico. Configurações permanece
  acessível no rodapé. Acima de 1000 px, ícones e rótulos; abaixo disso, ícones
  com nomes acessíveis. Até 640 px, barra horizontal original preservada.
- TV/Filmes/Séries abrem um seletor de fontes do tipo solicitado, que encaminha
  aos catálogos existentes de Xtream/Stalker. M3U mantém a navegação original;
  não existe classificação nova ou unificação completa nesta fase.
- Home reutiliza o hero e os carrosséis upstream: continuar assistindo, Minha
  lista, ao vivo, fontes e filmes/séries adicionados recentemente. As preferências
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
O monograma não substitui o futuro ícone oficial. Layout e marca final seguem
sujeitos à aprovação visual do Product Owner.
