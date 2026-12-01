# Issue #15 — séries, episódios e continuidade

Execução autorizada pelo PO em sessão do Claude Code, conforme a
[Issue #15](https://github.com/reinaldovm3/tvplayer/issues/15) e WORKFLOW.md.
Base: `8dcf3941fd64e6b81e2ab784c22373dd88fb09cf`. Estado: aguardando revisão.

## Entregue

- Temporadas e episódios unificados na página da série, conforme
  [ARCHITECTURE](ARCHITECTURE.md#séries-e-continuidade--issue-15) e
  [DESIGN](DESIGN.md#etapa-3-do-catálogo--issue-15).
- Seletor existente por episódio, sequência sem troca silenciosa e retomada
  entre versões somente com confirmação.
- Uma entrada por obra em favoritos, recentes e Continuar assistindo.
- Sem migração, tabela nova, dependência ou canal IPC novo. Regras portáteis
  para Android; a validação foi somente em Windows.

## Decisão do PO aplicada — ações por obra

A [decisão 7312311048](https://github.com/reinaldovm3/tvplayer/issues/15#issuecomment-7312311048)
resolve a pendência do checkpoint `33d00c164`. Coração, desfavoritar (detalhes,
listas e limpeza) e remover dos recentes (listas, limpeza, dashboard e
"ocultar de Continuar assistindo") passam a valer para a obra, conforme
[DESIGN](DESIGN.md#etapa-3-do-catálogo--issue-15). Recentes e progresso usam
armazenamentos separados: não houve impedimento, migração ou canal novo.

Validação desta correção, com Node 24.22.1 e pnpm 10.33.0 via fnm/Corepack:
Jest dos fluxos alterados aprovado (leitor 5, favoritos/recentes Xtream 89,
detalhes da série 141, coleções 142, dashboard 253), `tsc` dos specs afetados,
`ngc` web e ESLint direcionado sem erros (quatro avisos). Dois stubs montados à
mão receberam as novas dependências. Builds do banco/worker não repetidos: esse
código não mudou. Sem execução do aplicativo.

## Limitações

- Versões ocultas, bloqueadas ou de tipo desabilitado conservam seus registros
  e podem reaparecer quando voltarem a ser visíveis.
- Com o índice ocupado ou indisponível, a ação remove apenas o registro exibido.
- A remoção percorre vários registros sem transação única; uma falha no meio
  pode deixar parte das versões salvas. Repetir a ação completa o restante.
- A lista de favoritos do dashboard não é agrupada por obra.
- Um episódio marcado como não assistido limpa só a versão exibida.
- Download de episódio de outra variante usa os metadados da série aberta.
- Continuar assistindo calcula o próximo episódio pela lista da variante
  assistida por último; não une as listas fora da página da série.
- Variantes com numeração diferente dentro da mesma obra agrupada poderiam unir
  episódios distintos. O seletor exige escolha manual, mas o próximo episódio
  confia em temporada/número e traços iguais. Sem taxa medida.
- Dashboard: a lista aparece antes da resposta do índice e pode encolher em
  seguida. Somente a lista Continuar assistindo é deduplicada no dashboard.
- Com índice indisponível, a página e as listas mantêm o comportamento anterior.

## Dados reais

Episódios não são persistidos no banco local; medir a unificação exigiria
consultas ao provedor. Não houve leitura do perfil instalado nem rede. A
medição anterior (Issue #13) registrou 9.961 versões e 9.652 cards de séries:
no máximo 309 versões excedentes, logo a unificação atinge uma parcela pequena
do catálogo. A confiabilidade da numeração real não foi verificada.

## Validação do checkpoint anterior

- Jest direcionado (642 testes): regras portáteis 57, banco do índice em
  SQLite 19, leitor 4, série/catálogo Xtream 172, coleções 138 e dashboard 252.
  Os novos casos cobrem unificação, ambiguidade, escolha, sequência, retomada,
  dono do progresso, integração na página e deduplicação sem alterar a lista.
- Dois stubs montados manualmente nas coleções receberam a nova dependência.
- `tsc` dos specs afetados, `ngc` web, builds `database:build` e
  `electron-backend:build-worker`, ESLint direcionado (zero erros, sete avisos),
  notas (173), orientação (3 arquivos) e `git diff --check` aprovados.
- Executado com Node 26.13.0 e binários locais; Node 24.22.1 e pnpm não estavam
  no PATH da sessão. Nenhuma instalação de dependências.

Sem E2E legado bloqueado, gate
completo, instalador, capturas, merge ou release. Avaliação instalada, tela
cheia, toque e reprodução real cabem ao PO.
