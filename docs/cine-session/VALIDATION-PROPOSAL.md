# Política de validação proporcional do fork — aprovada

Proposta da Missão 03 aprovada formalmente pelo Product Owner na Missão 04,
em 2026-11-27, com distinção explícita para instaladores alpha privados.
Nome do arquivo preservado para manter referências. O projeto é um fork
independente, privado, para dois usuários, sem distribuição pública.
Esta aprovação não significa aprovação do gate completo.

## Pendência técnica: 96 falhas no gate

O gate executado no commit `7f8309f599ddc30452e45acf0c833b05cde5694a`,
contra a base `b4858b7f4900136504ec62ae631f8ff0dc92b336`, falhou:

| Etapa | Resultado observado |
| --- | --- |
| Build de produção e limite de tamanho inicial | Aprovados |
| Ferramentas de cobertura | 89 testes aprovados; um ignorado por exigir Bash |
| Política de cobertura | Aprovada |
| ui-playback | 1.880 testes aprovados; dois falharam; duas suítes falharam |
| electron-backend | 3.306 testes aprovados; 94 falharam; três ignorados; 18 suítes falharam |
| Demais projetos Tier A, merge e saúde da cobertura | Não concluídos após as falhas; não declarar aprovação |

As 96 falhas permanecem abertas, **sem comprovação de que sejam preexistentes**.
Ocorrer fora do diff não comprova origem. Uma investigação posterior deve comparar
base e candidato sob condições equivalentes. Nenhum teste foi desativado ou
reclassificado para ocultá-las. O lançamento Node/Corepack passou em quatro testes
direcionados e `spawn pnpm ENOENT` não reapareceu naquele gate; isso não aprova o gate.
As autorizações excepcionais de publicação anteriores valiam apenas para seus
respectivos checkpoints. As falhas não serão investigadas na Missão 04.

## Categorias aprovadas

| Categoria | Verificações exigidas | Condição para entrega |
| --- | --- | --- |
| Checkpoints de desenvolvimento | Revisão de diff/privacidade/escopo; testes de regressão e checks dos projetos afetados. UI exige revisão visual e smoke pertinente. Build somente quando necessário; validar documentação/notas aplicáveis. | Validações proporcionais ao escopo, sem gate completo automático. Registrar limitações e pendências; publicação exige autorização explícita. |
| Alterações críticas de segurança, persistência e reprodução | Testes direcionados positivos, negativos e de regressão; integração pertinente. Segurança: limites de confiança, redaction e isolamento. Persistência: esquemas históricos, ordem/idempotência e preservação de dados sintéticos. Reprodução: fluxo afetado, retorno, erros e progresso nos runtimes envolvidos. Ampliar checks conforme alcance transversal/incerto, definido antes da execução. | Falhas críticas do fluxo afetado bloqueiam a entrega. Não reduzir escopo após uma falha para obter aprovação. Electron real quando afetado, sem usar dados reais. |
| Instaladores alpha privados | Empacotamento e funcionamento real quando houver ambiente descartável seguro: identidade/versão/ícone, licenças, conteúdo, dependências nativas, isolamento, updater e integridade. Documentar riscos, limitações e pendências. Não instalar no perfil real sem autorização. | Avaliação exclusivamente privada autorizada, sem gate completo. Não declarar estabilidade nem aprovação do gate. Missão 04: Windows x64, sem MPV, assinatura ou publicação automática. |
| Releases estáveis | Gate completo na revisão candidata e contratos de empacotamento; instalação, abertura, importação/reprodução, atualização quando suportada, desinstalação e preservação de dados no Windows x64. Identidade/updater/licenças/isolamento verificados no pacote. | Bloqueios resolvidos com evidências e autorização explícita. Falhas exigem resolução ou decisão formal de aplicabilidade; exceções de checkpoints/alphas não se propagam. A origem histórica dos dados da 02A permanece uma limitação a tratar, conforme relatório da 03. |

Toda entrega registra SHA base/candidato, alterações locais, comandos, resultados,
testes ignorados e motivos, limitações e pendências. Falhas não se tornam aprovadas
por serem externas ao diff. Não remover testes, baixar limites ou alterar filtros
para esconder resultados. Exceções exigem autorização específica, com risco e
escopo registrados. Preservar contratos técnicos pertinentes do upstream.

Esta política está formalizada na orientação canônica do fork. O requisito
upstream de gate pré-push continua aplicável a contribuições ao upstream;
checkpoints do fork seguem as categorias acima e exigem autorização para push.

## Figtree 800 — exceção estrita implementada na Issue #3

Manter a escala geral 400/500/600/700. Exceção aprovada somente para
`font-weight: 800` em `.hero__title` no arquivo
`libs/workspace/dashboard/feature/src/lib/rails/dashboard-hero.component.scss`,
com a face local 800 declarada em `apps/web/src/_cine-fonts.scss`.

A Issue #3 implementa a lista mínima por arquivo, seletor, propriedade e valor,
exigindo a declaração da face local e verificando sua assinatura WOFF2 no CLI.
Testes aceitam o caso aprovado e rejeitam outros arquivos/seletores, pesos não
declarados, valores indiretos/computados e ausência da face correspondente.
A escala geral e o limite Mono permanecem. Na Missão 04 o validador continuava
pendente; esta entrega local resolve somente essa pendência, sujeita à avaliação
do PO. Sombras são uma pendência separada.
Ver [relatório da Issue #3](ISSUE-03-REPORT.md).

## Aplicação

Antes de cada missão, definir uma matriz curta de área/risco, verificações,
integrações e exclusões justificadas. Após validar manualmente o primeiro alpha
privado, o PO autorizou o checkpoint da Missão 04 somente em
`cine-session/development`, sem upload do instalador, release ou repetição de
builds/testes. Continuam abertas as 96 falhas, sombras, duplicações de catálogo e
limitações documentadas na Missão 03. Nenhum critério muda silenciosamente.
