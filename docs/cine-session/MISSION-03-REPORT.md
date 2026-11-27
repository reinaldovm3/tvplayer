# Missão 03 — Identidade técnica e isolamento

Registro: 2026-11-27. Base `194cb43e57699f291a1c5f8622c4f983ca05de1a`,
branch `cine-session/development`. Implementação aprovada preliminarmente pelo
Product Owner, sujeita à auditoria dos relatórios. Checkpoint autorizado para
commit/push exclusivamente nessa branch, com exceção específica ao gate completo.
**Sem merge, release ou geração de instalador**.
Interface aprovada das missões visuais preservada.

## 1. Identidade final configurada

| Item | Valor |
| --- | --- |
| Produto / título nativo da janela | Cine Session Player |
| Pacote técnico | `cine-session-player` |
| App ID / AUMID de produção | `com.cinesession.player` |
| AUMID de desenvolvimento | `com.cinesession.player.development` |
| Executável Windows pretendido | `CineSessionPlayer.exe` |
| Instalador Windows x64 NSIS pretendido | `CineSession-Setup.exe` |
| Atalho / nome de desinstalação | Cine Session Player |
| GUID NSIS derivado do novo appId | `c1213e30-6060-5349-a84c-46581ca95592` |
| GUID derivado do appId upstream, para comparação | `3341a014-22cf-5222-8dcc-af88cb4c4b85` |

Nome técnico, metadados gerados e configuração do builder concordam. Schema
do electron-builder instalado validado sem empacotar. GUIDs calculados pelo
mesmo algoritmo/namespace da versão instalada; não são registros criados no
Windows. O appId tem formato reverse-DNS consistente; não se afirma reserva
global de domínio/marca. `app.setAppUserModelId()` usa o mesmo appId que o
builder empregará nos atalhos de produção.

`package.json` identifica os contribuidores do fork como autor técnico e mantém
o autor original em `contributors`. MIT/copyright original e `TRADEMARK.md`
não foram alterados. A configuração inclui suas cópias externas na distribuição
(`LICENSE-IPTVnator.md`, `TRADEMARK-IPTVnator.md`). Versão permanece `0.25.0`;
decidir versionamento próprio antes da primeira distribuição.

Windows é o alvo validado desta missão. Não se afirma prontidão dos pacotes
Linux/macOS: ainda há recursos/contratos específicos upstream, por exemplo
metainfo Flatpak, identidade confiável do helper MPV e ícones ICNS/Linux.
Não foi feita substituição indiscriminada de referências internas ao IPTVnator.

## 2. Ícone

Símbolo original `apps/web/src/assets/brand/cinesession-symbol.svg` preservado.
Sharp já instalado gera PNG transparente 256 × 256 e ICO com frames PNG de
16, 24, 32, 48, 64, 128 e 256 px, mantendo proporções, preenchimento e padding.
Nenhuma dependência ou fonte adicionada. Comando reprodutível:

```powershell
node tools/packaging/generate-cine-session-icons.mjs
```

PNG aplicado à BrowserWindow e ICO ao builder Windows. O smoke confirmou
carregamento do PNG pelo Electron; o teste do ICO verifica diretório de frames,
dimensões, canal alpha e equivalência do raster ao SVG original. Autorização de
uso e origem constam em `apps/electron-backend/src/assets/CINE-SESSION-NOTICE.md`.
Não se concede licença de marca a terceiros nem se atribui essa marca ao MIT
upstream. Ícone PE, atalhos e agrupamento da barra de tarefas no executável final
ainda exigem teste do pacote; desenvolvimento continua usando `electron.exe`.

## 3. Diagnóstico dos dados observados na 02A

Inspeção inicial encontrou o processo principal PID **28660**, pai **14352**,
executando Electron 43.8.12 do `node_modules` deste repositório, com entrada
`dist/apps/electron-backend/main.js`. A consulta restrita ao inspector local do
processo principal confirmou:

| Informação | Valor observado antes da recompilação |
| --- | --- |
| Nome em runtime | `iptvnator` |
| `userData` e `sessionData` reais | `%APPDATA%\Electron` |
| `IPTVNATOR_DATA_DIR` | Ausente |
| `IPTVNATOR_E2E_DATA_DIR` | Ausente |
| `IPTVNATOR_COMPILE_CACHE_DIR` | Ausente |

Os processos Chromium também tinham `--user-data-dir` apontando a essa pasta.
O launcher protegido da Missão 01 sempre definia os overrides: logo, **a
instância inspecionada estava fora de sua proteção**. O perfil era o default
Electron anterior à renomeação do app; `app.setName()` tardio não isolava os
consumidores que já haviam capturado caminhos. A entrada antiga habilitava o
compile cache antes da seleção do perfil. Execução empacotada também não
recebia proteção do launcher.

Foram consultados somente existência, tamanho e datas de arquivos/diretórios:
existiam `%APPDATA%\electron-backend` com IndexedDB/configuração e
`%USERPROFILE%\.iptvnator\databases\iptvnator.db` (~28,2 MiB). O helper SQLite
sem override resolve este último caminho. O perfil protegido antigo em
`<repositório>\tmp\cine-session-development` não foi encontrado nessa inspeção.
Não foram abertos payloads, listas, históricos, endpoints ou credenciais.

Também foram identificados dois caminhos legados: seleção automática de
`electron-backend` no bootstrap e recuperação via IPC, solicitada pelo renderer.
Eles poderiam reutilizar/restaurar dados do IPTVnator em determinadas condições.
Ambos foram retirados do caminho ativo do fork.

**Limitação histórica:** essas evidências explicam uma via concreta de acesso a
armazenamento compartilhado, mas não provam qual instância estava aberta na
02A nem qual mecanismo produziu cada fonte/favorito/histórico visto então.
Não há rastreio histórico suficiente; o conteúdo real não foi examinado.
Não se afirma que a recuperação legada tenha ocorrido, nem que o banco real
tenha sido aberto por um processo específico apenas a partir de sua existência.
Nenhum dado real foi apagado, movido, copiado ou migrado por esta missão.

## 4. Isolamento efetivo

`main.entry.ts` agora configura identidade e caminhos sincronamente, antes do
compile cache, `main.app.js`, electron-conf, seleção de servidor e SQLite.
A separação independe do launcher. No Windows:

| Dado | Desenvolvimento | Produção configurada |
| --- | --- | --- |
| Raiz `R` | `%APPDATA%\cine-session-player-development` | `%APPDATA%\cine-session-player` |
| Electron `userData` | `R\user-data` | `R\user-data` |
| Electron `sessionData` | `R\session-data` | `R\session-data` |
| Chromium: IndexedDB, Local Storage, cookies, Cache/GPUCache | Sob `R\session-data` | Sob `R\session-data` |
| electron-conf | `R\config\config.json` | `R\config\config.json` |
| SQLite e WAL/SHM | `R\databases\iptvnator.db*` | `R\databases\iptvnator.db*` |
| Projeções de servidor | `R\server-profiles\<hash>\databases` | Mesmo relativo |
| Configuração da conexão de servidor | `R\source-server.json` | Mesmo relativo |
| Hosted server interno, se usado | `R\hosted-server` | Mesmo relativo |
| Compile cache V8 | `R\v8-compile-cache` | Mesmo relativo |
| Logs / crash dumps | `R\logs`, `R\crash-dumps` | Mesmos relativos |

Nome interno `iptvnator.db` e identificadores IndexedDB/localStorage conservados
para reaproveitar os serviços, com separação física da sessão. Migrações de
esquema do próprio fork continuam funcionando; não há importação do perfil
upstream. Downloads/mídias escolhidos explicitamente pelo usuário continuam nos
destinos configurados; não são transferidos para essas pastas automaticamente.

Os helpers compartilhados recebem a raiz exclusiva por variáveis internas
existentes. Overrides herdados de caminhos IPTVnator e seleção herdada de
servidor são sobrescritos/limpos antes de qualquer leitura. O launcher normal
remove `CINE_SESSION_TEST_DATA_DIR`; somente execução não empacotada aceita
esse override explícito absoluto para automação sintética. Produção ignora-o.
Fixtures de automação source foram adaptadas para essa opção.

O processo em modo watch reiniciou automaticamente após o build. O inspector
confirmou no novo PID **9268** nome/título **Cine Session Player**, raiz
`%APPDATA%\cine-session-player-development` e os caminhos reais de userData,
sessionData, logs, crashDumps e compile cache acima. Uma segunda abertura do
mesmo perfil saiu com código zero pela instância única; o primeiro processo
permaneceu aberto. Os diretórios independentes separam o lock do IPTVnator e
da produção; testes direcionados do contrato de instância única passaram.

O E2E usou um perfil novo em `tmp/cine-session-mission03/profile-*`: confirmou
os caminhos via `app.getPath`, criação do SQLite, configuração e armazenamento
Chromium na raiz sintética. Salvou uma fonte sintética e a recuperou após
reinício. Um sentinela upstream sintético permaneceu intacto, sem banco criado
no destino dos overrides herdados. Não produziu capturas ou dados reais.
As pastas sintéticas foram mantidas em `tmp/`, ignorado; nenhum cache foi apagado.
Produção foi coberta por teste da política de caminhos com `isPackaged=true`,
**não por execução de um instalador/pacote real**.

## 5. Updater e integrações

Serviço desktop `DisabledAppUpdateService`: startup, troca de canal, consulta,
download e instalação não possuem implementação de rede/updater. IPC conserva
o contrato e retorna `unsupported`/`supportedSelfUpdate: false`; release notes
retornam conteúdo vazio. URL manual aponta ao repositório do fork, não a um
feed próprio. A consulta HTTP independente de versão nas configurações é
interrompida somente em runtime Electron; comportamento web preservado.

`electron-updater` continua instalado, sem alterar dependências, mas não é
importado pelo bootstrap ativo nem pelo chunk deferred gerado. Implementações
upstream de feeds/catálogos ficam no código sem participação no fluxo desktop.
No smoke, verificar/baixar/instalar/notas e abertura de Configurações resultaram
em **zero consultas ao feed upstream e zero chamadas fetch do main** durante a
observação; o teste unitário também cobre a chamada de startup e canais.

Configuração `publish: null`, sem feed GitHub herdado; AppImage não mantém
UpdateURL upstream. Protocolos e associações M3U/M3U8 ficam vazios para não
reivindicar os handlers do IPTVnator. Importação manual e tratamento de caminhos
de playlist no runtime foram preservados. Squirrel não é iniciado, evitando
execução de um `Update.exe` herdado. NSIS usa appId/GUID/atalho próprios,
instalação por usuário e `deleteAppDataOnUninstall: false`.

Workflows herdados de publicação e contratos de releases multi-plataforma
**não foram executados ou reconfigurados**; não devem ser usados como pipeline
do fork antes de revisão específica. Nenhuma infraestrutura de update criada.

## 6. Verificações

| Verificação | Resultado |
| --- | --- |
| Node 24.22.1 / pnpm local, lockfiles normalizados | Compatíveis; diferença inicial era CRLF, conteúdo equivalente |
| `pnpm nx show projects` | Passou; projetos/targets locais inspecionados |
| Testes Electron direcionados, seis suítes | **39 passaram**: perfil, updater desativado, recuperação legada, menu, instância única e IPC de updates |
| Testes `settings-app-update.facade.spec.ts` | **15 passaram**, incluindo bloqueio desktop e cenários web |
| Testes de identidade/metadados selecionados | **5 passaram** |
| Teste ICO/raster | **1 passou** |
| E2E Electron sintético | **1 passou**, após atualização do renderer; persistência, caminhos, ícone, título, Configurações e updater |
| Schema do builder / geração local de metadados | Passaram, sem empacotar |
| Build somente Electron, sem dependências de targets | Passou; warning de require dinâmico do frame pump MPV |
| Build somente renderer afetado | Passou; avisos Angular/imports, CommonJS Shaka e budgets SCSS, sem alterar limites |
| Lint direcionado | Sem erros após ajuste do retorno explícito no IPC inerte; warnings de non-null assertions em menu.spec e any em fixture |
| `agents:validate`, `release:notes:validate`, sintaxe launcher e `git diff --check` | Passaram; 3 guidance files e 161 notas |

Comandos principais:

```powershell
pnpm nx test electron-backend --runInBand --testPathPatterns="cine-session-profile.spec.ts|disabled-app-update.service.spec.ts|legacy-profile-recovery.spec.ts|application-menu.spec.ts|single-instance.spec.ts|app-update.events.spec.ts" --output-style=static
pnpm nx test web --runInBand --testPathPatterns=settings-app-update.facade.spec.ts --output-style=static
node --test --test-name-pattern="package identity|AppImage desktop|Cine Session does|inherited release|generated Electron" tools/packaging/electron-package-identity.test.mjs
node --test tools/packaging/cine-session-icon.test.mjs
pnpm exec playwright test --config=apps/electron-backend-e2e/playwright.cine-session.config.ts --reporter=line
pnpm nx build electron-backend --excludeTaskDependencies --output-style=static
pnpm nx build web --excludeTaskDependencies --output-style=static
node tools/packaging/generate-electron-builder-metadata.mjs
node apps/electron-backend/serve-cine-session.cjs --check
```

Uma expectativa AppImage foi corrigida após o teste demonstrar que o builder
conserva `%U` mesmo sem associação; a repetição direcionada passou. O teste
de recuperação antiga foi atualizado para verificar ausência de leitura,
cópia, diálogo e migração, conforme a nova política explícita do fork.
Não houve remoção de testes para esconder falhas nem mudança de validadores.

Não executados: gate completo, investigação das 96 falhas, novo MPV,
playback/importação de fontes reais, instalador, instalação/desinstalação,
testes de outras plataformas ou toda a suíte Electron. Um build por camada
afetada; nenhum build de worker/native/hosted repetido nesta missão.

## 7. Arquivos alterados

- `package.json`, `electron-builder.json`: identidade, distribuição, licenças e
  ausência de associações/publicação herdadas; versões de dependências intactas.
- Electron: `main.entry.ts`, `main.ts`, `serve-cine-session.cjs`, `app/app.ts`,
  `services/cine-session-identity.ts`, `cine-session-profile.ts`,
  `electron-profile-bootstrap.ts`, `legacy-profile-recovery.ts`,
  `disabled-app-update.service.ts`, `application-menu.ts`,
  `startup/deferred-events.ts`, `events/app-update.events.ts`.
- Assets Electron: `cine-session.png`, `cine-session.ico`, `CINE-SESSION-NOTICE.md`;
  ferramenta `tools/packaging/generate-cine-session-icons.mjs`.
- Renderer: somente `settings-app-update.facade.ts` e seu spec, sem markup,
  estilos ou mudanças no visual aprovado.
- Testes: specs de perfil/updater/recuperação/menu, testes de identidade e ícone;
  E2E `cine-session-isolation.e2e.ts`, config Playwright própria e adaptação dos
  launchers `electron-test-fixtures.ts` / `electron-unautomated-launch.ts`.
- Documentação: este relatório, `ARCHITECTURE.md`, `PROJECT.md`, `ROADMAP.md`,
  guidance Cine Session, guia `docs/development/README.md` e revisão separada de
  `VALIDATION-PROPOSAL.md`.
  Nota de alteração: `.changes/electron-independent-cine-session-identity.md`.
  Metadados gerados em dist/options e resultados sintéticos permanecem ignorados.

## 8. Política proposta e pendências

[VALIDATION-PROPOSAL.md](VALIDATION-PROPOSAL.md) distingue checkpoints,
mudanças críticas e releases. Continua aguardando aprovação formal; não altera
AGENTS raiz, scripts, testes, filtros ou limites. Para Figtree 800, propõe uma
exceção estrita por arquivo/seletor/propriedade/valor no hero, com testes que
rejeitem outros usos, mantendo a escala geral. Nenhum validador foi alterado.

Mantidas: **96 falhas do gate com origem não comprovada**, limite de sombras,
Figtree 800 e títulos aparentemente duplicados em Continuar assistindo.
Não foram investigadas ou corrigidas nesta missão. Antes da distribuição:

1. Aprovar política de validação e decidir pendências aplicáveis à release.
2. Revisar pipeline de publicação do fork; decidir versão e assinatura Windows.
3. Gerar pacote somente com autorização e validar PE, ícones, atalhos/AUMID,
   chaves de instalação/desinstalação e coexistência num usuário Windows descartável.
4. Verificar dados/lock isolados no executável empacotado real, persistência após
   reinício e preservação após desinstalação. Produção ignora overrides de teste:
   testes empacotados precisam de usuário/ambiente descartável, não de apontar
   um perfil real por variável herdada. Fixtures Linux empacotadas não foram validadas.
5. Conferir licenças no artefato, dependências nativas e conteúdo do ASAR; MPV
   segue ausente e fora desta missão. Revalidar playback com mídia sintética.

## 9. Primeiro instalador futuro e espaço

Comando previsto, **não executado**:

```powershell
pnpm nx run electron-backend:make --platform=windows --arch=x64 --publishPolicy=never
pnpm run verify:package-layout -- windows x64
```

O target já depende de builds Electron/renderer, workers, recursos nativos e
assets hosted internos. Não exige alterar o produto separado Cine Session Web.
Saídas esperadas: `dist/executables/CineSession-Setup.exe` e `win-unpacked/`.
O nome fixo é exclusivo para Windows x64, sem promessa de atualização automática.

Consulta ao volume encontrou aproximadamente **36 GiB livres** no início da
missão. Estimativa prudente: reservar **8–12 GiB adicionais livres** para o
primeiro empacotamento com dependências já instaladas (bundles/cache Nx,
staging, Electron descompactado, NSIS e caches de ferramentas). Não é tamanho
do instalador nem medição de pico; assinatura, runtime MPV e outros alvos podem
aumentá-la. Conferir espaço novamente antes de executar, sem apagar caches
automaticamente. Nenhum download volumoso ou instalador foi feito nesta missão.

Referências oficiais consultadas: [Electron app/paths/AUMID](https://www.electronjs.org/docs/latest/api/app),
[Windows builder](https://www.electron.build/win/),
[NSIS](https://www.electron.build/nsis/), complementadas pelo schema e código
do builder instalado. A escolha de caminhos usa `app.getPath('appData')` e
`app.setPath()` antes do ready, como exige o contrato Electron.

## 10. Consolidação autorizada do checkpoint

O Product Owner autorizou incluir este relatório e `VALIDATION-PROPOSAL.md` no
checkpoint. A proposta continua pendente de aprovação formal, sem mudar critérios
ou validadores. A exceção ao gate vale somente para esta publicação. Investigações,
testes e builds anteriores não foram repetidos para consolidar o checkpoint.

PROJECT e ROADMAP registram uso exclusivamente privado por dois usuários,
prioridades Windows x64/Android ARM64, dispositivos Android de desenvolvimento
e referência, e as seis etapas revisadas. Supabase Realtime permanece candidato
para Together; Discord para voz inicial e WebRTC nativo no backlog. Nenhuma
dessas implementações foi iniciada. Os requisitos anteriores foram redistribuídos.

Nova consulta ao volume para o checkpoint: **38.162.714.624 bytes livres,
aproximadamente 35,5 GiB**. Mantida a reserva prudente de **8–12 GiB livres**
para empacotamento, sem nova medição de pico. Há espaço suficiente nessa consulta;
nenhuma limpeza foi necessária ou executada. Conferir novamente antes de gerar
o instalador, que continua não autorizado nesta etapa.

Pendências técnicas e limitações das seções anteriores preservadas. Aguardar
autorização do Product Owner para a Missão 04.
