# Issue #3 — fundação visual

Data: 2026-11-28. Estado: **AGUARDANDO VALIDAÇÃO VISUAL** pelo Product Owner.
Fonte: [Issue #3](https://github.com/reinaldovm3/tvplayer/issues/3).
Autorização explícita do PO nesta sessão: executar o escopo da Issue, registrar
o resultado nela e aguardar avaliação conforme WORKFLOW.md.

## Base e limites

Branch `cine-session/development`, HEAD
`bdcfd61220596e42f9dd0621d8e19c6fbfef1ac1`. No início, somente
`docs/design-reference/` estava não versionado; permaneceu intacto.
Entregas anteriores já estavam na base. Esta intervenção é exclusivamente local,
sem commit, push, checkpoint remoto, fechamento de Issue, build ou instalador.

Matriz proporcional definida para a intervenção:

| Área/risco | Verificação | Limite |
| --- | --- | --- |
| Tokens/controles compartilhados | Compilação SCSS isolada, validadores Material/referências/foco | Sem redesenho ou mudança de handlers |
| Paleta sobre vídeo | Teste direcionado de consistência e contraste | Sem alteração de motor, IPC ou sessão de reprodução |
| Exceção Figtree 800 | Regressões positivas/negativas e varredura do validador | Escala geral e Mono preservados |
| Documentação/entrega | Notas, guidance, skills, diff e sanitização | Avaliação estética e uso instalado pelo PO |

## Alterações e arquivos

- `apps/web/src/m3-theme.scss` e `_theme-palettes.scss`: papéis primários
  Material derivados da seleção no contexto correto, primeiro plano creme/escuro
  adequado e texto Material alinhado ao texto do tema. Botões, switches, seleção,
  progresso, menus e diálogos reutilizam os tokens/mixins existentes. Temas e
  realces explicitamente salvos continuam respeitados.
- `libs/ui/playback/src/lib/player-controls/`: `_player-palette.scss`,
  `player-palette.ts`, `player-controls.component.scss`,
  `player-settings-panel.component.scss` e `player-timeline.component.scss`:
  rosé no progresso/seleção, veludo nas ações e champanhe para valor alterado.
  Separadores de duas tonalidades conservam contraste na trilha e no progresso.
  A integração ArtPlayer recebe a mesma constante já compartilhada anteriormente.
- `libs/ui/playback/src/lib/fullscreen-episode-panel/fullscreen-episode-panel.component.scss`:
  destaque do episódio ativo alinhado ao progresso rosé. Vermelhos de live/erro,
  sucesso, indicadores semânticos e controles externos como YouTube preservados.
- `tools/nx/check-font-weights.mjs`, `cine-font-weight-exception.mjs`,
  `cine-font-weight-exception.test.mjs` e `package.json`: exceção somente para
  arquivo/seletor/propriedade/valor aprovados e declaração normal da face local.
  Exige o source WOFF2 correspondente; o CLI também confere existência/assinatura.
  Escala 400/500/600/700 e cap Mono 500 continuam intactos. Novos casos negativos
  cobrem outro arquivo/seletor, agrupamento/aninhamento, peso não declarado,
  indireção/cálculo, outra família e face ausente/incorreta.
- `player-progress.palette.spec.ts`: consistência, contraste e normalização de
  separadores de caminho Windows no teste afetado. Nenhuma asserção foi removida.
- `DESIGN.md`, `VALIDATION-PROPOSAL.md`, contratos UI/player e skill de tema:
  contrato atual atualizado, preservando o histórico. Figtree segue na interface;
  Big Shoulders fica reservado à identidade da marca, sem carregar nova fonte
  ou alterar SVGs. Nota: `.changes/ui-cine-visual-foundation.md`.

Não houve mudança de estrutura das páginas, persistência, navegação, configuração,
ambient art/opt-out, importadores ou comportamento de reprodução. Nenhuma
dependência ou fonte foi instalada/baixada. Node 24.22.1 e pnpm 10.33.0 existentes
foram selecionados pelo PATH do processo, sem modificar instalação global.
Lockfiles existentes são iguais após normalizar CRLF/LF; não houve troca de base.

## Verificações reais

| Comando/verificação | Resultado |
| --- | --- |
| `pnpm nx show projects` | Aprovado fora da restrição de subprocessos, com daemon/isolation de plugins desligados por processo; projetos afetados e seus `project.json` inspecionados |
| `pnpm run styles:font-weights:validate` | 141 testes aprovados; 507 declarações em 4.867 arquivos, exceção estrita aceita |
| Jest direto com `jest.web-esm.workspace.ts --runInBand --runTestsByPath libs/ui/playback/src/lib/player-controls/player-progress.palette.spec.ts` | 7 testes aprovados, incluindo contraste mínimo 4,5:1 nos glifos e 3:1 no progresso/separadores |
| Sass 1.104.1 local, `compile` sem gravar bundle | Aprovados `m3-theme.scss`, controles, settings panel, timeline e painel fullscreen de episódios |
| `pnpm run styles:material-tokens:validate` | 3 testes; 3.252 arquivos aprovados |
| `pnpm run styles:theme-references:validate` | 8 testes; 2.517 arquivos aprovados |
| `pnpm run styles:focus-visible:validate` | 29 testes; 8 stylesheets globais e 221 stylesheets de foco aprovados |
| `pnpm run release:notes:validate` | 167 notas válidas |
| `pnpm run agents:validate` | 3 arquivos válidos |
| `pnpm run skills:validate` | Falha: oito caminhos `.claude/skills/` são arquivos comuns no checkout Windows, enquanto o índice Git registra symlinks; conteúdo da skill passa o limite após ajuste |
| Prettier nos cinco arquivos de código novos/alterados que exigiam formatação | Formatação aplicada; nenhuma formatação integral de Markdown |
| `git diff --check` e revisão do diff/arquivos novos | Sem erros de whitespace; escopo e conteúdo técnico sanitizado revisados |

Ocorrências corrigidas/contornadas: Node inicialmente resolveu v26 e pnpm não
estava no PATH; adotadas versões existentes corretas. Sandbox bloqueou spawn
de Node/Git/Nx com EPERM, e a primeira tentativa sem isolamento falhou em bindings;
os checks pertinentes passaram com execução autorizada fora dessa restrição.
O primeiro teste de paleta detectou comparação de caminhos com `/` no Windows;
normalização localizada corrigiu a falha antes do resultado final de 7/7.
Uma tentativa de consultar metadados da fonte via Python não executou por ausência
de fontTools; não foi instalada dependência. A face local existente foi conferida
pela declaração/source e assinatura WOFF2, sem auditoria tipográfica nova.

## Pendências e próxima ação

- PO: compilar/instalar quando desejar e avaliar temas claro/escuro, switches,
  menus/diálogos, player, episódio fullscreen e foco por teclado; confirmar também
  navegação, configurações, reprodução e ambient art/opt-out em uso real.
- Não executados: E2E/runtime Electron, reprodução real, screenshots, build,
  instalador e suíte/gate completo, conforme economia explícita da Issue #3.
  Os testes de contraste são numéricos, sem comprovação rasterizada instalada.
- `skills:validate` permanece reprovado pelos oito links locais; não foram
  recriados nem desativado o validador. Uma correção do checkout fica pendente.
- As 96 falhas amplas sem origem comprovada, sombras, duplicações aparentes,
  origem histórica dos dados, coexistência e desinstalação permanecem abertas.
  A exceção Figtree 800 é a única pendência anterior tratada nesta intervenção.
- Retorno sanitizado na própria Issue; documento e código continuam locais.
  Aguardar avaliação do PO. Publicação, fechamento ou outra missão exigem
  autorização separada.
