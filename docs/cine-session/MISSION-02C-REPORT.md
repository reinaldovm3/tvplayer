# Missão 02C — polimento visual

Continuação das alterações locais da Missão 02B, aprovadas visualmente pelo
Product Owner. Branch `cine-session/development`, base técnica
`7f8309f599ddc30452e45acf0c833b05cde5694a`. O resultado visual final de 02B e
02C recebeu aprovação definitiva do Product Owner, com consolidação e
publicação autorizadas em um único checkpoint nessa branch.

## Resultado

Figtree substitui Big Shoulders Display na interface; a marca original continua
intacta. A navegação ganha grupos visuais, ícones lineares, seleção discreta e
Configurações com texto no rodapé. Em PT-BR, os acessos e mensagens usam
Favoritos e Histórico. A Home preenchida mantém seu cabeçalho e controle
ambiental acima do hero, sem sobreposição.

Não houve alteração de rotas, chaves de tradução, identificadores, banco,
reprodução, importação, preferência ambiental ou regras de capacidade.
Angular, Electron, SQLite, launcher protegido e perfil de desenvolvimento
permanecem os mesmos. Não houve instalação, atualização, download, novo
worktree ou build de produção. O servidor de desenvolvimento existente foi
reutilizado para compilar e servir os componentes nos testes.

## Correção estrutural da Home

O hero mantinha uma margem superior negativa de 24 px para cancelar o gutter
da página. Essa regra era anterior ao cabeçalho adicionado acima dos trilhos.
Com a margem inferior de 12 px do cabeçalho, o banner invadia seus últimos
12 px; a arte, pintada depois, podia encobrir parte do título.

O novo E2E importa oito filmes e uma série sintéticos por um proxy interceptado
e adiciona um favorito VOD pela própria interface, ativando o hero pelos
serviços existentes. Nenhum sinal interno da UI ou dado real foi injetado.
Após preparar corretamente a fixture, o teste falhou antes da correção e
passou depois com a mesma asserção geométrica:

| Estado em 1440 px | Fim do cabeçalho | Início do hero | Separação |
| --- | --- | --- | --- |
| Antes | 120 px | 108 px | −12 px: sobreposição |
| Depois | 120 px | 132 px | +12 px: espaço livre |

Foi removida somente a compensação superior negativa. O bleed lateral, o fade
inferior e a composição dos pôsteres continuam. Não se adicionou z-index,
overflow ou altura fixa para esconder a colisão. O cabeçalho mantém fluxo
normal, título com entrelinha confortável e controle ambiental alinhado por
flex, com quebra de linha quando faltar espaço.

O teste final verifica hero ativo, visibilidade e ausência de outra camada
sobre o título com `elementFromPoint`, em 1440/900/390 px, além do controle
ambiental e de Configurações no layout estreito.

## Tipografia e assets

| Papel | Família e peso |
| --- | --- |
| Hero da Home | Figtree 800 |
| Páginas, cabeçalhos compartilhados e carrosséis | Figtree 700 |
| Filmes/séries em cards, overlays e detalhes | Figtree 600 |
| Navegação | Figtree 500 |
| Descrições e informações secundárias | Figtree 400 |

`--app-font-display` passa a ser um alias da família principal. O `@font-face`
de Big Shoulders foi substituído pelo peso Figtree 800 já fornecido em
`docs/design-reference/fonts/`. O respectivo WOFF2 de display foi retirado do
runtime; permanecem cinco WOFF2 ativos, agora todos Figtree. Não se introduziu
outra família, pacote ou fonte de rede. O arquivo 800 foi comparado por SHA-256
com o original e o navegador confirmou seu carregamento real, sem negrito
sintético. A licença Figtree OFL acompanha as fontes; o aviso da antiga fonte
permanece somente local, fora do checkpoint.
Inter continua como fallback multilíngue e JetBrains Mono nos papéis de código.

Os três SVGs da marca foram comparados por SHA-256 com os originais: idênticos.
Não foram alterados paths, símbolo, wordmark, proporções, cores ou os dois “i”.
Os materiais originais em `docs/design-reference/` não foram modificados.

**Divergência explícita de validação:** a hierarquia 800 foi solicitada pelo
Product Owner nesta missão e tem arquivo local real. O validador upstream
continua exigindo 400/500/600/700 e rejeita o `font-weight: 800` do hero.
Esse check foi executado e falhou; não se declara aprovação. Nenhum validador,
teste, baseline ou critério foi alterado para ocultar a divergência. Antes de
uma futura publicação sujeita ao gate, é necessário conciliar explicitamente
esse critério com o requisito visual aprovado. Não se amplia a exceção a outras
famílias, papéis ou a JetBrains Mono.

## Barra lateral e nomenclatura

- Primeiro grupo: Início, TV ao vivo, Filmes, Séries e Favoritos.
- Separador; segundo grupo: Fontes, Pesquisa global e Histórico. Pesquisa
  global mantém sua disponibilidade original por runtime: aparece no Electron;
  o teste de grupos inclui esse destino, sem habilitar uma função nova na PWA.
- Rodapé: separador e Configurações, com ícone e texto alinhados aos demais.
  Os controles de servidor e links contextuais dos provedores são preservados.
- Não há cabeçalhos textuais de grupo. No Escuro, fundo Obsidian `#080808`,
  seleção `#322324`, foreground `#ee9d9c` e separadores `#282424`; ferramentas
  ficam neutras. O modo Claro mantém cores de contraste adequadas ao tema.
- Itens de 42 px, raio moderado, sem sombra/contorno decorativo na seleção.
  O foco por teclado continua explícito. Abaixo de 1000 px os rótulos se ocultam;
  abaixo de 640 px permanece a navegação horizontal com Configurações acessíveis.
- Os ícones principais e de Configurações usam primitivas SVG nativas com
  `currentColor`, 20 px e traço uniforme 1,6. São uma adaptação de apresentação
  dos mesmos destinos e significados, sem biblioteca ou fonte de ícones nova.
  O coração segue o registro `APP_ICONS`; estrela permanece avaliação. Nos
  contextos dos provedores, os Material Icons existentes são preservados.
- Foram substituídos 17 valores PT-BR, incluindo carrosséis, páginas, tooltips,
  comandos e mensagens. Uma comparação com o JSON do HEAD confirmou as mesmas
  chaves e interpolações e a ausência dos dois rótulos antigos no dicionário.
  Outras línguas e os identificadores internos não foram renomeados.

## Arquivos desta etapa

O diff total do workspace continua incluindo a 02B. Principais arquivos tocados
especificamente na 02C:

- `apps/web/src/{m3-theme.scss,_theme-palettes.scss,_cine-fonts.scss}` e assets
  locais de fonte: família, peso 800 e tokens de navegação.
- `apps/web/src/assets/i18n/pt-BR.json`: somente valores de apresentação.
- `apps/web/src/app/settings/settings.component.scss`: título de página 700.
- `workspace-shell-rail.component.{ts,html,scss,spec.ts}` e
  `workspace-shell-rail-links.component.{ts,html,scss}`: agrupamento, alinhamento,
  responsividade, seleção e regressão dos destinos existentes.
- Novo `workspace-navigation-icon.component.ts`, no projeto shell existente:
  ícones vetoriais de apresentação, com fallback Material para nomes desconhecidos.
- `dashboard-hero.component.scss`, `cine-home-header.component.scss`,
  `cine-library.component.scss` e `dashboard-rail.component.scss`: tipografia,
  metadados e remoção da margem responsável pela sobreposição.
- `_content-grid.scss`, `_panel-header.scss`, `content-hero.component.scss`,
  `meta-chip.component.scss` e `detail-section-header.component.scss`: hierarquia
  de títulos e textos pelos componentes compartilhados existentes.
- Novo `apps/web-e2e/src/cine-session-filled-home.e2e.ts`: catálogo sintético,
  hero ativo, regressão geométrica, fontes, cores, rótulos e responsividade.
- `apps/web-e2e/src/cine-session.e2e.ts`: opção de diretório de capturas por
  variável de ambiente, para executar os fluxos da 02B sem sobrescrever suas
  imagens anteriores. A configuração local continua em `tmp/`.
- `DESIGN.md`, contratos canônicos de UI/shell/dashboard e README das fontes:
  decisões efetivas, preservando o histórico da 02B.
- `.changes/workspace-cine-session-polish.md`: nota da mudança visível.

## Verificações

Node 24.22.1 e pnpm 10.33.0 existentes, com PATH apenas no processo. Lockfiles
equivalentes e descoberta Nx confirmada, sem reinstalação de dependências.

| Verificação diretamente relacionada | Resultado |
| --- | --- |
| Shell: marca, grupos, destinos, footer e busca | 2 suítes, 60 testes aprovados |
| Dashboard: aparência, ambiente, hero e carrosséis | 4 suítes, 45 testes aprovados |
| E2E Home preenchida | Falha geométrica reproduzida antes; aprovado depois em 1440/900/390 px |
| E2E de primeiro uso/temas, M3U/favoritos e VOD/reprodução da 02B | 3 fluxos aprovados |
| Lint shell/dashboard | Sem erros; quatro avisos em specs reportados |
| Lint dos dois arquivos E2E após revisão | Sem erros; novo teste final sem avisos |
| Tokens de tema, ligatures, registro de favoritos e i18n | Aprovados |
| Chaves/interpolações PT-BR e hashes de marca/peso 800 | Preservados |
| Notas e orientação de agentes | Aprovadas |
| Pesos tipográficos upstream | Falhou no hero 800 explicitamente solicitado; sem alteração do check |

Comandos e escopo:

- `pnpm nx test workspace-shell-feature --runTestsByPath ... --maxWorkers=2`:
  somente os specs de rail e header.
- `pnpm nx test workspace-dashboard-feature --runTestsByPath ... --maxWorkers=2`:
  somente aparência, cabeçalho, hero e rail.
- `pnpm nx run-many -t lint -p workspace-shell-feature,workspace-dashboard-feature --parallel=2`.
- `pnpm exec eslint apps/web-e2e/src/cine-session-filled-home.e2e.ts apps/web-e2e/src/cine-session.e2e.ts`.
- `pnpm exec playwright test --config=tmp/cine-mission02c-playwright.config.ts`:
  novo E2E sintético no Edge existente; última execução aprovada em 7 s.
- Configuração da 02B para os três fluxos existentes, com
  `CINE_SESSION_SCREENSHOTS_DIR=tmp/cine-02c-regression-screenshots` no processo;
  18,6 s na execução aprovada.
- Checks individuais `styles:font-weights:check`, `styles:theme-references:check`,
  `styles:icon-ligatures:check`, `ui:favorite-glyph:check`, `i18n:check`,
  `agents:validate` e `release:notes:validate`. I18n apenas informa três entradas
  antigas de baseline que podem ser reduzidas; o baseline não foi modificado.

Os logs locais ficam em `tmp/cine-02c-*.log`. Foram executados 105 testes
unitários e quatro fluxos E2E, sem suíte completa. O teste do hero verificou
carregamento real da Figtree 800, seleção nas cores solicitadas sem box-shadow,
labels PT-BR e controle ambiental funcional. A fixture foi preparada por etapas;
suas falhas iniciais de resposta do proxy e seleção do favorito não foram
tratadas como falhas da aplicação. A evidência de regressão utiliza a fixture
completa, antes e depois da mudança de margem.

## Capturas e validação visual

Somente dados sintéticos, em arquivos locais fora do versionamento:

- [Sobreposição antes](../../tmp/cine-02c-home-overlap-before.png)
- [Home preenchida depois, desktop](../../tmp/cine-02c-screenshots/home-filled-desktop.png)
- [Home preenchida, compacto](../../tmp/cine-02c-screenshots/home-filled-compact.png)
- [Home preenchida, telefone](../../tmp/cine-02c-screenshots/home-filled-phone.png)
- Regressões de tema Claro/Escuro e detalhes VOD em
  `tmp/cine-02c-regression-screenshots/`. As imagens originais da 02B permaneceram
  na pasta anterior. Nenhuma captura do perfil real do Electron foi feita.

Para revisar no aplicativo: encerrar normalmente instâncias/servidores de
desenvolvimento que ocupem a porta 4200 e executar `pnpm run serve:backend`
no terminal FNM do projeto. Não apagar perfis ou dados. Conferir marca, pesos,
grupos, foco e Configurações em larguras diferentes; com catálogo autorizado,
revisar Home/hero e alternar Cores da arte. Não compartilhar capturas com dados
reais. O launcher de isolamento permanece inalterado.

## Limites e pendências preservadas

Não foram executados gate completo, builds de produção, benchmark amplo,
empacotamento ou teste nativo de janela/drag regions. Não há aprovação implícita
dessas etapas. Não foram introduzidos filtros, máscaras, animações ou scrollers
arredondados. A validação automatizada desta missão usa o renderer web em
contextos novos; navegação Electron específica e controle nativo da janela
permanecem sujeitos à conferência manual apropriada.

As 96 falhas anteriores não foram investigadas nem corrigidas. A pendência do
limite de sombras não foi investigada, corrigida ou revalidada nesta missão.
A origem dos dados observados na 02A continua pendente. O Product Owner
observou títulos aparentemente duplicados no carrossel **Continuar assistindo**:
pendência funcional para investigação posterior, sem correção, deduplicação ou
atribuição de causa neste checkpoint. A proposta geral de validação permanece sem
aprovação formal. Nenhum critério foi alterado silenciosamente.

## Aprovação e publicação do checkpoint

A aprovação visual definitiva abrange as Missões 02B e 02C. A publicação foi
autorizada exclusivamente em `cine-session/development`, por exceção às
pendências de 96 falhas do gate completo, limite de sombras e peso 800.
Essas pendências continuam abertas; a autorização não transforma os resultados
em aprovação dos validadores nem altera critérios para entregas futuras.

Nesta consolidação, preservar a UI aprovada, não repetir o gate completo ou
builds e não executar correções funcionais. Incluir somente os SVGs usados,
os cinco WOFF2 Figtree e sua licença OFL, além do código, testes e documentação.
O aviso da antiga fonte Big Shoulders fica fora do checkpoint, pois o arquivo
da fonte já foi retirado do runtime.

Excluir dados privados, listas, históricos, credenciais reais, caches, capturas
e o pacote `docs/design-reference/`. Preservar `VALIDATION-PROPOSAL.md` local,
sem incorporá-lo à publicação. Sem merge, force push ou release. Aguardar
autorização para a Missão 03 — Identidade técnica e isolamento.
