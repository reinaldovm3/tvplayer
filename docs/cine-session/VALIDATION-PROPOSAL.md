# Validação proporcional do fork — proposta

Revisão final proposta na Missão 03, em 2026-11-27. Aguarda aprovação formal
do Product Owner, ainda sem
efeito sobre AGENTS.md, scripts, testes, limites ou critérios vigentes.
O Cine Session Player é um fork independente de caráter hobby; seu fluxo de
desenvolvimento não pressupõe contribuição ao upstream.

## Pendência técnica: 96 falhas no gate

O gate completo executado no commit
`7f8309f599ddc30452e45acf0c833b05cde5694a`, contra a base
`b4858b7f4900136504ec62ae631f8ff0dc92b336`, terminou com falha:

| Etapa | Resultado observado |
| --- | --- |
| Build de produção e limite de tamanho inicial | Aprovados |
| Ferramentas de cobertura | 89 testes aprovados; um ignorado por exigir Bash |
| Política de cobertura | Aprovada |
| ui-playback | 1.880 testes aprovados; dois falharam; duas suítes falharam |
| electron-backend | 3.306 testes aprovados; 94 falharam; três ignorados; 18 suítes falharam |
| Demais projetos Tier A, merge e saúde da cobertura | Não concluídos após as falhas; não declarar aprovação |

As 96 falhas ficam abertas para investigação separada. Ocorreram em arquivos
fora do diff da correção, mas **não há comprovação de que sejam preexistentes**.
Não foram corrigidas, desativadas ou reclassificadas. Uma futura investigação
deve comparar candidato e base em condições equivalentes e registrar evidências
antes de atribuir origem ou regressão. Nenhuma nova execução do gate foi feita
nesta etapa.

O lançamento via Node/Corepack foi aprovado em quatro testes diretamente
relacionados, e `spawn pnpm ENOENT` não reapareceu no gate. O Product Owner
autorizou excepcionalmente apenas o push desse SHA para
`cine-session/development`. A exceção não aprova o gate nem autoriza release,
merge, force push ou futuras publicações com falha.

## Política proposta para entregas futuras

| Categoria | Validação proposta | Condição para publicação |
| --- | --- | --- |
| Checkpoints de desenvolvimento | Revisar diff, dados privados e escopo; executar testes de regressão e checks dos projetos afetados. Em UI, conferir navegação, teclado, contraste, estados vazios e smoke pelo launcher isolado. Build apenas quando necessário para verificar compilação ou integração; evitar builds equivalentes repetidos. Documentação e notas passam pelos validadores aplicáveis. | Checks definidos para a entrega aprovados; revisão visual quando pertinente; pendências e verificações não executadas explicitadas. Gate completo deixa de ser requisito automático somente após aprovação e formalização desta política. |
| Segurança, persistência e reprodução | Testes direcionados positivos, negativos e de regressão; integração Electron/IPC quando afetada. Segurança: limites de confiança, redaction e isolamento. Persistência: esquemas históricos, ordem/idempotência de migrações e preservação de dados sintéticos. Reprodução: fluxo afetado, retorno, erros e persistência de progresso, nos runtimes suportados envolvidos. | Falhas críticas abertas bloqueiam a entrega. Rodar gate completo quando a mudança tiver alcance transversal ou incerto, alterar infraestrutura de validação, dependências compartilhadas ou contratos comuns. Definir esse alcance antes da execução e não reduzi-lo após uma falha para obter aprovação. |
| Releases e instaladores | Gate completo na revisão candidata, contratos de empacotamento e testes no Windows x64. Verificar instalação, abertura, importação/reprodução, atualização quando suportada, desinstalação e preservação de dados. Conferir identidade, updater, licenças, conteúdo do artefato e isolamento em relação ao IPTVnator instalado. | Bloqueios de distribuição resolvidos com evidência e autorização explícita do Product Owner. Investigar a origem indeterminada dos dados observados na Missão 02A antes do primeiro instalador. Falhas do gate precisam de resolução ou decisão explícita e documentada de aplicabilidade; nunca presumir aprovação. |

Toda entrega deve informar o SHA testado, escopo, comandos, resultados, testes
ignorados e motivos, limitações e pendências. Falhas não se tornam aprovadas por
serem externas ao diff. Exceções exigem autorização específica, com risco e SHA
registrados; não se propagam a entregas posteriores.

Não remover testes, baixar limites ou mudar o filtro de escopo para ocultar
falhas. Mudanças futuras nos critérios devem ser propostas e revisadas de forma
explícita. Após aprovação desta proposta, formalizar as regras na orientação
canônica do fork e conciliar o requisito de gate pré-push do AGENTS.md, antes
de aplicar o novo fluxo. Preservar os contratos técnicos relevantes do upstream.

## Figtree 800 — decisão específica proposta

Manter a escala geral 400/500/600/700 e autorizar uma exceção explícita apenas
para `font-weight: 800` em `.hero__title` no arquivo
`libs/workspace/dashboard/feature/src/lib/rails/dashboard-hero.component.scss`,
com a face local 800 declarada em `apps/web/src/_cine-fonts.scss`.
O Product Owner aprovou o visual, mas ainda não aprovou a alteração do validador.

Após aprovação formal, propor ao validador uma lista mínima de exceções por
arquivo, seletor, propriedade e valor, com justificativa documentada. Os testes
devem aceitar somente esse caso e rejeitar 800 em outro seletor/arquivo, pesos
não declarados e uma exceção sem a face correspondente. Não liberar 800
globalmente, ampliar limites por conveniência ou alterar baseline silenciosamente.
Não implementar essa exceção nesta missão: o check atual continua apontando-a.
O limite de sombras é uma pendência separada, não coberta por essa proposta.

## Aplicação e aprovação

Para cada missão, registrar previamente uma matriz curta: área/risco, testes,
integração necessária e motivo de cada exclusão. Checkpoints com pendências
não críticas só podem ser publicados mediante decisão explícita para o candidato;
mudanças críticas de identidade/persistência exigem Electron real com dados
sintéticos. Release não herda exceções de checkpoints: exige evidência no pacote
e resolução ou decisão formal de aplicabilidade para cada falha aberta.

As 96 falhas não são classificadas como preexistentes. Não foram investigadas
ou executadas novamente na Missão 03. Sombras e peso 800 continuam reportados
como pendências; não são aprovação do gate.

O documento permanece uma proposta separada do checkpoint 02B/02C.
As três missões visuais foram encerradas. A Missão 03 revisa a proposta, mas
não formaliza nem aplica novos critérios. O Product Owner autorizou sua inclusão
no checkpoint da Missão 03 em `cine-session/development`, com exceção específica
ao gate completo. Essa publicação não constitui aprovação formal da política.
