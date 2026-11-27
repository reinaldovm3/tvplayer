# MISSÃO 01 — FOUNDATION

Data: 27/11/2026. Escopo: Windows 11 x64, fundação técnica do fork.
Resultado: diretrizes conciliadas e inicialização de desenvolvimento isolada;
MPV investigado e procedimento de instalador identificado. Distribuição e
reformulação visual permanecem pendentes. Nenhum push, merge ou release.

## 1. Diretrizes e limites

Lidos integralmente o AGENTS.md original e os seis documentos iniciais desta
pasta: AGENTS, PROJECT, ARCHITECTURE, DESIGN, ROADMAP e BOOTSTRAP.
Os contratos técnicos upstream continuam na raiz; foi acrescentada apenas uma
seção curta do fork e navegação para os documentos Cine Session.

- Angular, Electron, TypeScript, Nx, SQLite, aliases e limites de projetos são preservados.
- Privacidade, migrações, logs redigidos, testes proporcionais e licenças continuam obrigatórios.
- Fase 0 é o escopo atual. As funcionalidades e o design do roadmap são direção futura,
  não autorização para implementá-los nesta missão.
- Fluxos upstream de publicação em master, tags, website e anúncios não autorizam
  publicação pelo fork. O alvo inicial é somente Windows x64, com publicação desativada.
- A restrição de não desativar sandbox impede adotar frame-copy nesta fase:
  o contrato upstream informa que esse motor relaxa o sandbox do renderer.
  O launcher fixa esse experimento em `0`; native-view pode ser avaliado separadamente.
- O mecanismo `IPTVNATOR_E2E_DATA_DIR` também é documentado para desenvolvimento
  vazio em `docs/development/README.md`, embora o README do banco o rotule
  como E2E. Não foi necessário alterar schema nem serviços para isolar dados.

## 2. Repositório e referência upstream

| Item | Evidência |
| --- | --- |
| Fork / origin | `https://github.com/reinaldovm3/tvplayer.git` |
| Upstream já configurado | `https://github.com/4gray/iptvnator.git` |
| Branch atual | `cine-session/development` |
| HEAD de referência auditado | `9dc3b384c75b0b5f517c6a6698eac059b428619e` |
| Assunto | `perf(tv): reuse the sorted Xtream catalog across pages (#2356)` |
| Última release estável consultada | `v0.25.0` |
| Commit local da tag estável | `73d8898855642e2819d6a8b60f082e4c01aff827` |
| Distância | HEAD contém 139 commits após `v0.25.0` |
| Licença do código | MIT, copyright 2019–2026 4gray, em `LICENSE.md` |
| Estado inicial | Apenas `docs/cine-session/` não rastreado; sem alterações rastreadas |

O HEAD não tem tag. As referências locais origin/master e upstream/master
contêm esse commit; não houve fetch, checkout, reset, commit ou criação de tag.
A página oficial de releases redirecionou `latest` para
[v0.25.0](https://github.com/4gray/iptvnator/releases/tag/v0.25.0).
Isso não torna os 139 commits seguintes uma release estável.

Decisão pragmática: preservar o checkout operacional e registrar seu SHA como
base auditada da missão. A tag acima é a referência estável para comparação.
Antes da V0.1, decidir explicitamente se o fork mantém este snapshot ou se
valida a tag em outro worktree. Não retroceder esta branch automaticamente.

## 3. Ambiente e isolamento

`.nvmrc`: Node `24.22.1`; packageManager: pnpm `10.33.0` via Corepack.
O shell do agente inicialmente resolveu Node `26.13.0` e não encontrou pnpm.
Foi usado apenas PATH por processo apontando para a instalação FNM existente
de Node 24.22.1; nenhuma configuração global foi alterada.

Os hashes brutos dos dois lockfiles diferem por finais de linha. Após normalizar
CRLF/LF, `pnpm-lock.yaml` e `node_modules/.pnpm/lock.yaml` são idênticos.
Não há evidência de dependências obsoletas; não houve checkout nem instalação
nova nesta missão. As dependências já instaladas foram preservadas.

### Risco encontrado

Sem override, SQLite usa `~/.iptvnator/databases/iptvnator.db`; esse arquivo
existe no perfil do usuário. Há também persistência Electron em diretórios
upstream no AppData. Não foi lido o conteúdo desses arquivos.

`app.setName('iptvnator')`, electron-conf e a recuperação de perfil
`electron-backend` mantêm a identidade original. Portanto, a execução anterior
sem override podia compartilhar dados com IPTVnator. Não foi possível atribuir
os dados existentes ao app instalado ou ao desenvolvimento, nem comprovar
qual perfil as instâncias já abertas utilizam. Elas não foram encerradas.

### Proteção implementada

`pnpm run serve:backend` agora passa por
`apps/electron-backend/serve-cine-session.cjs`, antes de iniciar Nx/Electron.
O launcher exige a versão de Node da revisão e fixa os caminhos abaixo,
substituindo overrides herdados:

| Dado | Caminho relativo ao repositório |
| --- | --- |
| Raiz | `tmp/cine-session-development/` |
| SQLite | `tmp/cine-session-development/databases/iptvnator.db` |
| Chromium / Electron | `tmp/cine-session-development/user-data/` |
| electron-conf | `tmp/cine-session-development/config/` |
| Cache de compilação | `tmp/cine-session-development/v8-compile-cache/` |

O diretório `tmp/` já é ignorado pelo Git. Não houve cópia, migração ou remoção
dos dados originais. O perfil novo começa vazio; a lista já importada não é
transferida. Inspeção sem abrir o app:

```powershell
pnpm run serve:backend -- --check
```

O isolamento se aplica ao comando acima e a seus descendentes. `pnpm nx serve
electron-backend`, Electron direto, scripts alternativos e instaladores não
passam pelo launcher: não utilizá-los sem isolamento explícito. Instâncias já
abertas devem ser fechadas pelo usuário e reiniciadas pelo comando protegido.
O smoke desta missão abriu e fechou outra instância com perfil vazio separado,
confirmando por Electron que `userData` aponta para o caminho isolado.

## 4. Embedded MPV no Windows x64

Estado local: existe apenas `embedded-mpv-unavailable.txt` no diretório nativo
gerado; o addon não está disponível. Build Tools 2022 foi informado pelo usuário;
a compilação nativa com esses tools não foi executada nesta missão.

Procedimento do upstream desta revisão, conforme
`docs/architecture/embedded-mpv-native.md`, `tools/embedded-mpv/README.md` e
`.github/workflows/build-and-make.yaml`:

1. Validar `tools/embedded-mpv/windows-runtime-pin.json`.
2. Obter o asset **dev LGPL x86_64, sem v3**, verificando seu SHA-256.
   Instalar apenas um `mpv.exe` no PATH não fornece a integração Windows.
3. Usar o stager oficial: ele extrai headers, import library, DLL e manifest
   para `vendor/embedded-mpv/win32-x64/`.
4. Compilar o addon para a versão de Electron do projeto, com o runtime staged;
   recompilar backend para copiar os artefatos. Não usar addon compilado para Node comum.
5. Validar native-view com mídia sintética/local autorizada e depois o pacote x64.
   Manter Video.js como alternativa e não promover MPV a padrão nesta fase.

Comandos PowerShell para uma futura validação local, no Node/pnpm da revisão:

```powershell
pnpm embedded-mpv:windows-runtime-pin:check
$mpvPin = Get-Content tools/embedded-mpv/windows-runtime-pin.json -Raw | ConvertFrom-Json
pnpm embedded-mpv:stage-runtime:windows-archive -- $mpvPin.asset.url $mpvPin.asset.sha256
$env:IPTVNATOR_EMBEDDED_MPV_PLATFORM = 'win32'
$env:IPTVNATOR_EMBEDDED_MPV_ARCH = 'x64'
$env:IPTVNATOR_REQUIRE_EMBEDDED_MPV = '1'
pnpm nx run electron-backend:build-embedded-mpv
pnpm run build:backend
$env:IPTVNATOR_ENABLE_EMBEDDED_MPV_EXPERIMENT = '1'
pnpm run serve:backend
```

Usar terminal dedicado e fechá-lo ao terminar para descartar essas variáveis.
O stager tenta tar com suporte ao arquivo e depois 7z; conferir um extrator
compatível antes do download.
Preservar o basename da DLL exigido pela import library, por exemplo
`libmpv-2.dll`; o helper também precisa dessa DLL ao seu lado. O pacote com
addon exige helper, frame reader e manifest válidos, mesmo mantendo frame-copy desativado.

### Pin e licenciamento

O pin local validou: release `2026-11-07-55d3feb45c`, asset
`mpv-dev-lgpl-x86_64-20261107-git-55d3feb45c.7z`, SHA-256
`17bff1d2e90ad06a9d98ce0fae738feb64feaf10ddd804870e0144111a9715df`.
Em 27/11 tem aproximadamente 20 dias: supera o limiar upstream de atualização
de 14 dias e se aproxima da retenção declarada de 30 dias. A página da release
foi consultada, mas download e checksum dos bytes não foram executados.
Se indisponível, preparar uma atualização pontual e revisável do pin;
nunca substituir checksum por um valor não verificado.

O [site do MPV](https://mpv.io/installation/) aponta builds Windows de terceiros;
não são binários oficiais certificados. O [fornecedor zhongfly](https://github.com/zhongfly/mpv-winbuild)
declara libmpv LGPLv2.1+ com FFmpeg LGPLv3 estático e ressalva a compatibilidade
transitiva. O [Copyright do MPV](https://github.com/mpv-player/mpv/blob/master/Copyright)
explica que `-Dgpl=false` sozinho não garante conformidade.

O stager valida integridade/layout, não toda a cadeia de licenças. A licença MIT
do aplicativo não cobre automaticamente DLL, FFmpeg e dependências. Antes de
redistribuir, reunir fontes correspondentes exatas, scripts/flags/patches,
avisos e textos de licença e condições de substituição/relink aplicáveis,
incluindo as dependências estáticas. A [orientação do FFmpeg](https://ffmpeg.org/legal.html)
descreve sua via recomendada com linking dinâmico e fontes correspondentes.
Não presumir que a DLL monolítica satisfaz essa via sem análise adicional.

Recomendação: validar MPV localmente em etapa própria; para primeiro instalador
distribuível, preferir inicialmente o player existente se a cadeia de licenças
do MPV ainda não estiver resolvida. Não baixar DLLs aleatórias, espelhar o
arquivo como solução permanente ou desativar proteções Windows/TLS para fazê-lo funcionar.

## 5. Primeiro instalador .exe

O projeto já usa electron-builder com NSIS. Não é necessário trocar stack.
O alvo `electron-backend:make` inclui build Electron/renderer/remote-control,
metadados e os assets hosted-backend/hosted-PWA; esses assets internos não
representam alteração no projeto Cine Session Web.

Procedimento técnico identificado no schema local do nx-electron e no CI:

```powershell
pnpm nx run electron-backend:make --platform=windows --arch=x64 --publishPolicy=never
pnpm run verify:package-layout -- windows x64
```

Com MPV obrigatório, manter as três variáveis de plataforma/arquitetura/require
da seção anterior durante build, make e verificação. Sem MPV, deixar require
ausente ou `0`; runtime presente porém inválido continua sendo erro.

Saída configurada hoje: `dist/executables/iptvnator-0.25.0-windows-x64-setup.exe`
e diretório `win-unpacked/`. Este é o nome esperado pela configuração atual,
**não um artefato produzido ou aprovado para distribuição**. Não foi executado
make nesta missão, cujo pedido é identificar o procedimento; produzir e instalar
um pacote com a identidade atual pode colidir com o IPTVnator instalado.

Antes de instalar/distribuir o fork:

- Definir appId, nome executável/produto, versão e ícone próprios; preservar MIT
  e cumprir `TRADEMARK.md`. A identidade atual ainda é `com.fourgray.iptvnator`.
- Implementar diretórios próprios no bootstrap do app empacotado, incluindo
  banco/config/cache e recuperação legada; o launcher dev não protege o pacote.
- Desativar ou redirecionar updater em runtime e metadados. Alterar só `publish`
  é insuficiente: `appUpdateRepository()` ainda aponta stable e nightly para 4gray.
- Revisar associação M3U/M3U8 e identidade de instalação/desinstalação para
  coexistência; validar em perfil Windows descartável antes do uso principal.
- Fazer smoke de instalação, abertura, mídia local, persistência, fechamento e
  desinstalação. Assinatura de código deve ser planejada antes de distribuição
  ampla; não desativar Smart App Control/SmartScreen como procedimento do produto.

## 6. Verificação e entrega

Executados: leitura de arquivos e contratos; inspeção Git com
`git -c safe.directory=C:/CINE-SESSION-PLAYER`; verificação de versões e lockfiles;
`pnpm nx show projects`; check do launcher; check sintático Node; validação do
pin Windows; smoke Electron curto com Playwright e perfil vazio separado.

Nx falhou inicialmente com `spawn EPERM` no sandbox. Reexecutado com permissão
fora do sandbox, descobriu os projetos normalmente. O smoke GUI também foi
executado com permissão. O check inicial do launcher revelou o separador `--`
encaminhado pelo pnpm; o parser foi corrigido e o check repetido com sucesso.
Não houve alteração global de safe.directory ou FNM/Node.

Validações finais: `pnpm run agents:validate` passou (3 arquivos de guidance);
`pnpm run release:notes:validate` passou (156 notas); `node --check` do launcher
e `git diff --check` passaram. Asserções curtas confirmaram o caminho fixo e o
bloqueio de overrides herdados, com e sem o separador `--` do pnpm. Essa última
checagem também precisou ser repetida fora do sandbox por bloqueio de subprocesso.
O smoke Electron retornou `isolatedUserData: true` e `windowOpened: true`, com
fechamento normal. O script temporário e o perfil sintético do smoke estão em
`tmp/`, ignorado pelo Git. Não foi necessário alterar skills nem executar
`skills:validate`.

Não executados: suites extensivas, importação/reprodução/persistência novas,
compilação MPV, make/instalação NSIS ou checks de PR/publicação. Frontend,
backend, Electron e importação confirmados antes da missão são evidência
informada pelo usuário, não testes repetidos pelo agente. Não se afirma
reprodução funcional nem ausência de conflitos históricos a partir desse relato.

Arquivos alterados/criados pela missão: AGENTS.md da raiz, package.json
(somente script), launcher CJS, docs/development/README.md,
docs/cine-session/AGENTS.md e este relatório. Nota interna adicionada em
`.changes/electron-cine-session-dev-isolation.md`. Os outros cinco documentos
Cine Session já estavam não rastreados e foram preservados.

Próximos passos recomendados: fechar instâncias antigas e usar o launcher
protegido; decidir a base de versão; concluir identidade/updater/dados do pacote;
validar playback com fonte sintética; então gerar e testar o NSIS local.
MPV é uma validação separada, com gate técnico e de licenças.
**Reformulação visual aguarda autorização explícita.**
