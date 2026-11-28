# Issue #2 — Consolidação documental da revisão UX

Data: 2026-11-28. Estado: **AGUARDANDO REVISÃO**.
Autorização explícita do PO nesta sessão, conforme [WORKFLOW](WORKFLOW.md),
limitada à documentação e inspeção local. [Issue #2](https://github.com/reinaldovm3/tvplayer/issues/2)
lida integralmente, inicialmente sem comentários; autoria do PO conferida.
Branch: `cine-session/development`; HEAD de referência, sem alteração:
`e16053ca2aea380239098868c41126dc175f7820`.

## Entrega e decisões

- Criado [UX-REVIEW](UX-REVIEW.md), referência canônica das 12 áreas aprovadas,
  necessidades relatadas, critérios verificáveis, preservações e condições de
  viabilidade. Não equivale a implementação ou diagnóstico de runtime.
- [DESIGN](DESIGN.md) passa a apontar para essa direção, preservando todo o histórico.
- [ROADMAP](ROADMAP.md) registra a sequência de planejamento da Issue #2,
  preservando versões, requisitos e missões anteriores.
- [WORKFLOW](WORKFLOW.md) explicita a obrigação permanente de documentar decisões,
  mudanças, validações, limitações e pendências por missão, separando local/remoto.
- [AGENTS do fork](AGENTS.md) recebe apenas links curtos para revisão e relatório.
  O AGENTS da raiz, já modificado anteriormente, não foi editado nesta intervenção.

Classificação, agrupamento, busca por elenco e personalização leve continuam
dependentes de inspeção técnica. Não foram selecionados algoritmos, dependências,
esquemas, integrações ou motores novos. Aprovação dos requisitos não autoriza
executar o roadmap inteiro, a 05B ou o redesenho de Fontes nesta sessão.

## Estado anterior e preservação

A inspeção inicial encontrou 71 arquivos rastreados modificados, nenhum diff
staged, além de arquivos não rastreados. Foram registrados hashes SHA-256 de
137 arquivos locais modificados/não rastreados antes da primeira edição, incluindo
arquivos de referência que não devem ser publicados. O diff rastreado anterior
somava 1.868 inserções e 758 remoções. Esses números descrevem o trabalho anterior,
não o tamanho desta entrega.

O trabalho anterior abrange 05A, episódios, categorias adaptativas, sidebar,
pesquisa, Fontes, testes, notas e documentação. Atribuição funcional apoiada nos
relatórios locais e na Issue #1; a inspeção não constitui auditoria causal de cada
linha. A Issue #1 e seus três comentários foram lidos: permanece aberta,
AGUARDANDO VALIDAÇÃO VISUAL. Seu texto inicial de espera não substitui o estado
mais recente registrado no comentário de conclusão. Nenhum comentário ou estado
da Issue #1 foi alterado.

Somente os quatro documentos existentes listados acima e os dois documentos novos
desta missão foram alterados/criados. Não houve restauração, checkout, stash,
staging, commit, push ou descarte. A verificação final de preservação compara os
hashes anteriores e delimita as mudanças aos quatro documentos previstos.

## Proposta de checkpoint seguro — sem executar

1. Revisar esta entrega documental e autorizar explicitamente o conjunto de
   arquivos/hunks e as operações desejadas. Não usar staging global.
2. Separar a documentação da Issue #2 das mudanças anteriores por revisão de
   hunks. DESIGN, ROADMAP e AGENTS do fork já continham mudanças anteriores;
   WORKFLOW inteiro ainda é não rastreado e contém protocolo anterior. Sua inclusão
   exige decisão explícita sobre o protocolo completo; não tratá-lo como arquivo
   criado integralmente pela Issue #2. Manter referências resolvíveis no candidato.
3. Incluir UX-REVIEW e este relatório; preservar demais mudanças locais sem
   publicá-las implicitamente. Revisar conteúdo e privacidade do candidato inteiro.
   Excluir referências privadas, `docs/design-reference/`, caches, binários,
   instaladores e capturas. Não há autorização para publicar documentos agora.
4. Na sessão autorizada, executar apenas checks documentais pertinentes ao
   candidato e conferir o diff staged; commit e push têm autorização específica,
   limitada à branch escolhida pelo PO. Se houver push, confirmar SHA remoto.

Não existe novo SHA de checkpoint desta missão. Documentos permanecem locais;
o comentário da Issue contém o resumo necessário à revisão. Checkpoint futuro
de runtime da 05A/Issue #1 deve ser separado desta proposta, com avaliação do PO
e validações pertinentes; não declarar aprovado a partir dos checks documentais.

## Primeira missão pequena proposta — fundação visual A

**Formalizar a exceção estrita Figtree 800 no validador**, já delimitada na
[política aprovada](VALIDATION-PROPOSAL.md). Aguardando autorização de execução;
nenhuma implementação foi iniciada.

Escopo: somente validador de pesos, regressões direcionadas e sua documentação;
permitir 800 exclusivamente em `.hero__title` no arquivo
`libs/workspace/dashboard/feature/src/lib/rails/dashboard-hero.component.scss`,
condicionado à face local em `apps/web/src/_cine-fonts.scss`. Preservar a escala
400/500/600/700, a interface, fontes, tokens e o verificador de sombras.

Critérios: teste aceita o caso exato com justificativa e face correspondente;
rejeita 800 em outro arquivo/seletor, peso não declarado e exceção sem a face.
Rodar apenas regressões do validador e check de pesos aplicável, registrando
outras falhas sem ampliar permissões. Sem build, instalador ou refinamento visual.
Após a fundação visual, propor inspeção pequena da origem/precedência/ausência
de metadados antes de classificar ou agrupar catálogos.

## Validações e limitações

- Inspeção de branch, HEAD, status, diff resumido e índice; diff check inicial
  sem erros. Git exigiu exceção de propriedade apenas por comando via
  `-c safe.directory=C:/CINE-SESSION-PLAYER`, sem configuração global.
- Shell inicial encontrou Node 26 e nenhum pnpm. Usada instalação FNM existente
  de Node 24.22.1 apenas no PATH do processo, com Corepack/pnpm 10.33.0.
  `fnm env` não pôde criar symlink por permissão; não foi necessário escalar.
- Lockfiles iguais após normalizar CRLF/LF; nenhuma instalação ou troca de revisão.
- `corepack pnpm run agents:validate`: passou, três arquivos de orientação válidos.
  Esse comando não valida automaticamente todos os documentos novos do fork;
  links locais e escopo também recebem conferência direcionada.
- Conferência direcionada: 39 links locais dos seis documentos resolvidos;
  `git diff --check` final sem erros. Comparação SHA-256: dos 137 arquivos
  anteriores, somente os quatro documentos previstos mudaram; os outros 133
  foram preservados byte a byte. Índice vazio e HEAD inalterado.
- Sem nota `.changes/`: entrega exclusivamente documental, sem comportamento
  novo. Nenhuma skill ou caminho documentado por skill foi alterado.
- Sem build, instalações, screenshots, execução do aplicativo, Nx discovery,
  testes unitários/E2E, suíte completa ou gate: não pertinentes a este escopo e
  explicitamente excluídos. Resultados anteriores não foram repetidos nem
  atribuídos a esta missão. Avaliação visual/usabilidade continuam com o PO.

Persistem todas as pendências técnicas anteriores descritas na revisão UX e nos
relatórios de origem, inclusive as 96 falhas sem origem comprovada. Não houve
validação de viabilidade das capacidades futuras nem de paridade em runtime.
Próxima ação original: PO revisar os documentos e decidir a preparação do checkpoint.

## Preparação autorizada do candidato documental

Autorização do PO: [comentário 7244697864](https://github.com/reinaldovm3/tvplayer/issues/2#issuecomment-7244697864),
confirmada nesta sessão. Preparação local, sem autorização de commit ou push.

- Candidato: UX-REVIEW e este relatório completos; WORKFLOW completo, incluindo
  protocolo anterior expressamente autorizado e complemento conciso de economia.
- DESIGN: somente a seção inicial da Issue #2. AGENTS do fork: somente as duas
  linhas de navegação para revisão/relatório. ROADMAP: seção de planejamento da
  Issue #2 e título de missões de refinamento, sem alterações anteriores da 05A.
- Excluídos: link anterior do AGENTS raiz (WORKFLOW já é alcançável pelos documentos
  incluídos), hunks da 05A, relatórios anteriores não rastreados, código, testes,
  notas de runtime, referências de design, caches e binários. Trabalho local preservado.
- O índice seletivo é candidato de revisão, não checkpoint publicado. Os documentos
  completos no diretório de trabalho conservam os hunks anteriores; não usar staging
  global. O candidato mantém o histórico remoto da 05A, sem incorporar sua entrega local.
- Conferências desta etapa: diff staged integral, conteúdo público e links locais
  no candidato, além de `git diff --cached --check`. Resultados registrados no retorno
  da Issue. Não repetidos hashes, agentes:validate ou testes anteriores; nenhuma
  orientação existente foi removida e o complemento do WORKFLOW é apenas documental.
- Sem build, instalação, implementação ou nota de release: escopo exclusivamente
  documental. Issue #1 permanece aberta e aguardando avaliação visual do PO.

Próxima ação: revisão do candidato e autorização específica do PO antes de commit,
push ou qualquer implementação. Não existe novo SHA de checkpoint.
