# MISSÃO 02A — OBSIDIAN ADAPTIVE

Data: 27/11/2026. Base: `5fc6055ab8419d622f7d85d844ff0a660bf29c48`.
Branch: `cine-session/development`. Primeira versão visual validada e aprovada
pelo Product Owner como checkpoint da Missão 02A. Commit e push autorizados
exclusivamente nesta branch; sem merge, force push, release, MPV, instalador
ou atualização de dependências.

## Resultado

- Tema Escuro adaptado para `#080808`, superfícies `#171717` e texto principal
  `#f5f5f5`, pelos tokens compartilhados. Outros temas continuam disponíveis.
- Português brasileiro e escuro na primeira execução; escolhas já salvas são
  preservadas. O idioma inicial também respeita a preferência de idioma espelhada.
- Monograma CS, marca CINE SESSION PLAYER e título do documento. Identidade
  técnica do Electron/instalador, banco, updater e ícones de distribuição intactos.
- Navegação Início / TV ao vivo / Filmes / Séries / Minha lista, seguida de
  Fontes, busca global quando suportada e histórico; configurações no rodapé.
- Home reutiliza hero, continuar assistindo, favoritos, ao vivo, fontes e itens
  recentemente adicionados. Filmes e séries têm trilhos separados; seções sem
  itens continuam ocultas. Primeira execução com CTA para importar fontes.
- Cor média da arte ativa, amostrada em canvas de 16 × 16, aplicada apenas a
  decoração de baixa opacidade. “Cores da arte” persiste o opt-out. CORS ou falha
  de leitura deixam o realce neutro, preservando a exibição normal da imagem.

## Reaproveitamento e limites

Se a leitura das configurações falhar, o controle de cores fica desativado e
mostra uma mensagem, evitando gravar defaults sobre preferências não carregadas.

Permanecem como base `WorkspaceShellComponent` e seus componentes de rail/header,
`WorkspaceDashboardRailsComponent`, `DashboardHeroComponent`,
`DashboardRailComponent`, `DashboardDataService`, `SettingsStore` e o kit Material.
Os estados vazios reutilizam `app-state-view`; não há outra aplicação.

As três rotas `/workspace/library/live`, `/workspace/library/movie` e
`/workspace/library/series` selecionam uma fonte e usam `buildPortalRailLinks`
para entrar no catálogo existente. M3U mantém a visualização original, que pode
conter tipos misturados. Não foi criado um catálogo global completo, classificador,
serviço de busca ou motor de recomendação. O opt-in TMDB existente é preservado.

O hero requer um candidato elegível dos serviços upstream. Um canal favorito
sem programa EPG não produz um destaque fictício. Os trilhos de filmes/séries
usam a amostra recentemente adicionada já exposta pelo dashboard, atualmente
centrada em Xtream; não representam todos os itens de todos os provedores.
Continuar assistindo depende do histórico/progresso existente.

A cor faz uma requisição anônima separada à arte, sem proxy ou enfraquecimento
de CORS/TLS. Ausência de arte, canvas indisponível e falhas usam decoração neutra.
Desativar cores remove o realce adicional; não torna as capas monocromáticas.
Texto, seleção e ações não usam a cor extraída.

A barra principal tem rótulos acima de 1000 px; em larguras menores mantém
ícones, nomes acessíveis e tooltips. Até 640 px preserva a barra horizontal.
Links contextuais continuam compactos. Não foram adicionados filtros, animações
contínuas, fontes ou bibliotecas; os controles existentes mantêm teclado e
redução de movimento.

## Arquivos e projetos afetados

| Área | Arquivos/grupos |
| --- | --- |
| Shell | rail/links, cabeçalho, estado de rota e SCSS em `libs/workspace/shell/feature`; parser e teste em `shell/util` |
| Home | página de rails e hero em `libs/workspace/dashboard/feature`; novos `cine-home-header`, `cine-library`, `dashboard-ambient.directive`, `dashboard-catalog-rails` e testes |
| Tema | `apps/web/src/_theme-palettes.scss`, `m3-theme.scss`, `index.html` |
| Inicialização | `app.component.ts`, `app-language-preference.ts` e testes |
| Preferências | `settings.interface.ts`, defaults/store em `libs/services`, testes de defaults e persistência |
| Vazio | template/SCSS de `libs/playlist/shared/ui/.../empty-state` |
| Traduções | sete mensagens novas nos 21 catálogos; boas-vindas com marca própria; Home/Minha lista em en/pt-BR |
| E2E | novo `apps/web-e2e/src/cine-session.e2e.ts`; título do fluxo básico; preferência inglesa explícita na fixture dos fluxos existentes |
| Documentação | AGENTS raiz/Cine Session, DESIGN, contratos UI/workspace shell/dashboard e este relatório |
| Nota | `.changes/workspace-obsidian-adaptive.md`, tipo `feature` |

Sem mudanças em dependências/lockfile, SQLite, importadores, engines de
reprodução, bridges, empacotamento ou Cine Session Web. O launcher protegido
da Missão 01 não foi modificado.

`docs/design-reference/` apareceu durante a execução, fora das alterações desta
missão. Foi preservado sem incorporar sua direção visual diferente da paleta
autorizada. Capturas e perfis sintéticos de teste ficam em `tmp/`, ignorado pelo Git.

## Verificações realizadas

- Node 24.22.1/pnpm 10.33.0 existentes via PATH por processo; lockfiles iguais
  após normalizar finais de linha. Sem instalação ou alteração global.
- Descoberta Nx e inspeção dos targets dos projetos de UI.
- Testes Nx focados: cores/rotas e hero/dashboard; defaults/persistência;
  rail/parser; inicialização, idioma e serviço de temas. Passaram após atualizar
  expectativas dos novos defaults e mocks da navegação.
- **2 E2E passaram** com Edge instalado e servidor Angular existente: Home
  vazia pt-BR/escura, seções vazias ocultas, toggle após reload, três rotas,
  larguras 1440/900/390, configurações, troca light/dark, importação de M3U
  sintética, favorito persistido e retorno à Home após reload.
- Smoke Electron passou: perfil vazio isolado confirmado, Home com marca,
  busca global, marca com `app-region: no-drag` e fechamento normal.
- `pnpm run serve:backend -- --check` confirmou novamente os diretórios
  protegidos e frame-copy desativado; o script permanece inalterado.
- Lint do dashboard e dos arquivos TypeScript alterados: sem erros. O target
  do dashboard informa dois avisos preexistentes de non-null assertion em
  `dashboard-rail.component.spec.ts`; o aviso do teste novo foi corrigido.
- Passaram guidance, notas de versão, i18n, pesos de fontes, ícones,
  estados/spinners, glifos de favoritos e dependências SCSS. I18n apenas informa
  três entradas antigas de baseline agora dispensáveis; o baseline não foi ampliado.

Os comandos inicialmente bloqueados por EPERM/socket foram repetidos com
permissão, daemon desativado quando necessário e Git seguro só no processo.
Um filtro regex foi interpretado pelo shell Windows; os testes foram executados
por caminhos explícitos. O E2E M3U foi corrigido para aguardar a persistência do
favorito antes de navegar e respeitar a regra do hero ao vivo com EPG.

O Chromium esperado pelo Playwright não estava instalado; foi usado o Edge,
sem download. A configuração temporária em `tmp/cine-mission02-playwright.config.ts`
seleciona apenas o novo E2E e reutiliza o servidor ativo. Não houve build de
produção redundante, worktree adicional, testes extensivos ou publicação.
Não se adicionaram filtros/animações/layers que exigem benchmark de compositing.

## Validação visual pelo Product Owner

1. No terminal configurado com FNM, confirmar Node `v24.22.1` e pnpm `10.33.0`.
   Fechar instâncias/servidores antigos de desenvolvimento, sem apagar perfis.
2. Executar `pnpm run serve:backend`. O launcher mantém o perfil em
   `tmp/cine-session-development/`, separado do IPTVnator instalado.
3. Se esse perfil já tiver preferências, selecionar português brasileiro e tema
   Escuro em Configurações. Não se força a substituição das escolhas salvas.
4. Conferir Home vazia e diálogo de importação. Com fontes autorizadas, revisar
   Início, TV, Filmes, Séries, Minha lista, busca e configurações.
5. Com histórico/catálogo/EPG disponíveis, revisar hero e trilhos, alterar “Cores
   da arte”, recarregar, redimensionar e navegar por Tab. Imagens sem CORS podem
   corretamente manter o realce neutro.
6. Validar reprodução e retorno ao catálogo com suas fontes autorizadas.
   Não compartilhar capturas com listas, endpoints ou credenciais.

## Pendências e gate

- Checkpoint visual aprovado pelo Product Owner. A validação automatizada do
  agente usou somente dados sintéticos; biblioteca representativa, retomada VOD,
  EPG e trilhos com muitos itens continuam sujeitos aos próximos testes funcionais.
- Smoke completo de reprodução por provedor e matriz Electron/PWA. A suíte
  Electron upstream contém fluxos com rótulos ingleses implícitos; a rodada
  completa e sua adequação ao novo primeiro uso não foram executadas nesta missão.
- Marca/ícone definitivos, identidade do instalador, updater, MPV e expansões de
  catálogo/player permanecem fora do escopo.

### Origem dos dados preexistentes — investigar antes do primeiro instalador

Na validação do Product Owner, o aplicativo abriu com fontes, histórico e
favoritos preexistentes, sem nova importação pelo usuário. **A origem desses
dados permanece indeterminada.** Não se atribui o ocorrido ao perfil isolado,
ao IPTVnator instalado, à recuperação legada ou a fixtures sem evidência.

Investigar antes do primeiro instalador: identificar a instância/processo e os
caminhos efetivos de banco, userData, configuração e cache; conferir seleção de
perfil, recuperação legada e estado anteriormente persistido. O smoke do agente
com perfil sintético separado não resolve a origem observada pelo usuário.
Preservar os dados; não migrar, apagar, anexar listas, históricos, credenciais ou
capturas reais ao diagnóstico público.

Esta pendência não bloqueia o checkpoint 02A nem a evolução visual atual,
conforme decisão do Product Owner. A distribuição em instalador exige sua
investigação prévia; não declarar o isolamento plenamente comprovado a partir
dos testes visuais desta missão.

Publicação autorizada somente para este checkpoint na branch de desenvolvimento.
A exceção de gate da Missão 01 não foi reutilizada. `docs/design-reference/`,
dados locais, históricos, caches e capturas ficam fora do commit.
**Aguardar nova orientação antes de ampliar o escopo.**
