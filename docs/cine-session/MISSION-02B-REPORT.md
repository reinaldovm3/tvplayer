# Missão 02B — Obsidian Adaptive × Cine Session

Base: `7f8309f599ddc30452e45acf0c833b05cde5694a`.
Branch: `cine-session/development`. Relato técnico da entrega 02B; a tipografia
final é a da 02C. Ambas receberam aprovação visual definitiva do Product Owner
e autorização para um único checkpoint nessa branch.

## Resultado

A interface existente recebe a marca original Cine Session, tipografia local,
realces veludo/rosé, cabeçalho compacto, seletor de catálogos mais discreto e
refinamentos nos detalhes VOD. Permanecem a base Obsidian, os cards compactos,
os serviços existentes e o ambiente Chameleon opcional. As decisões estão no
[DESIGN.md](DESIGN.md). Resultado visual definitivamente aprovado pelo Product Owner.

Não houve nova aplicação, dependência, atualização, instalador ou mudança de
identidade técnica. Cine Session Web, launcher de isolamento, persistência,
IPC, motores de reprodução e critérios de validação não foram modificados.
O pacote de referência foi lido como material visual, preservado e não é
importado pela aplicação em runtime.

## Arquivos e decisões

- `apps/web/src/m3-theme.scss`, `_theme-palettes.scss`, `_cine-fonts.scss` e
  `styles.scss`: tokens permanentes de marca, Figtree com fallback Inter,
  fontes locais, branco quente, seleção/foco e scrollbar mais discreto.
- `workspace-shell-rail.component.{html,scss,spec.ts}`: composição horizontal
  com SVGs originais, símbolo compacto responsivo e nome acessível do link.
  No Claro, uma base preta mantém as cores e os dois “i” originais.
- `workspace-shell-header.component.{html,spec.ts}`: elimina o rótulo repetido
  “Busca” no campo, preservando input, paleta de comandos e escopo removível.
  As buscas global, por fonte/categoria e em configurações continuam distintas.
- `cine-home-header.component.{ts,scss}`: cabeçalho menor, sem a assinatura
  textual repetida e sem a frase solicitada; controle ambiental em rosé.
- `cine-library.component.{ts,scss}`: links compactos para as mesmas rotas de
  TV/Filmes/Séries por fonte. M3U mantém sua navegação original.
- `dashboard-hero.component.scss` e `dashboard-rail.component.scss`: títulos
  em Big Shoulders Display, com os pôsteres, trilhos e geometria reaproveitados.
- `playlist-switcher.component.scss` e `empty-state.component.{html,scss}`:
  seletor global discreto e símbolo original no estado vazio; frase removida.
- `content-hero.component.scss`, `meta-chip.component.scss`,
  `detail-action-button.component.scss` e `_detail-view-actions.scss`: título
  de detalhes, pílula de tipo, status legível, separador da sinopse e Candy
  apenas na borda das ações principais, com fundo opaco e texto contrastante.
  A página de detalhes e seus estados browse/watch são preservados; não foi
  criada uma nova janela modal. Gêneros continuam usando os dados existentes.
- `apps/web/src/m3-theme.spec.ts`: expectativas dos valores visuais aprovados
  atualizadas; verificações de contraste e demais presets preservadas.
- `apps/web-e2e/src/cine-session.e2e.ts`: validação da marca, responsividade,
  temas, importação, favorito, seletor, contraste e detalhes/reprodução VOD.
- `docs/architecture/{iptvnator-ui-guidelines,workspace-shell,workspace-dashboard}.md`:
  contratos canônicos atualizados para os refinamentos efetivos do fork.
- `.changes/workspace-cine-session-identity.md`: nota da mudança visível.

## Assets incorporados

Esta seção registra os assets da entrega 02B. No checkpoint consolidado, a
lista final de fontes é a da 02C: cinco pesos Figtree e sua licença OFL, sem
Big Shoulders ou seu aviso não utilizado.

Somente estes SVGs originais foram copiados para `apps/web/src/assets/brand/`:

- `cinesession-symbol.svg` — estado vazio, 64 px.
- `cinesession-symbol-small.svg` — navegação, 28 px.
- `cinesession-wordmark.svg` — wordmark colorido original, sem redesenho.

Em `apps/web/src/assets/fonts/cine-session/`: Figtree Latin 400/500/600/700 e
Big Shoulders Display Latin 700, total aproximado de 60 KiB em cinco WOFF2.
Os oito assets foram comparados por SHA-256 com os originais fornecidos e
permanecem idênticos. Os pesos 800 não foram importados para manter a escala
técnica atual; não houve modificação dos arquivos de fonte.

As licenças completas SIL OFL 1.1 e avisos acompanham os arquivos, obtidos do
repositório oficial Google Fonts: [Figtree](https://github.com/google/fonts/blob/main/ofl/figtree/OFL.txt)
e [Big Shoulders Display](https://github.com/google/fonts/blob/main/ofl/bigshouldersdisplay/OFL.txt).
Procedência e carregamento estão no [README das fontes](../../apps/web/src/assets/fonts/cine-session/README.md).
Nenhuma fonte remota é necessária para esses novos assets. Inter multilíngue e
JetBrains Mono permanecem disponíveis. Nenhum conteúdo pessoal da referência
foi incorporado.

## Verificações realizadas

Node 24.22.1 e pnpm 10.33.0 usados pelo FNM/Corepack existente, com PATH apenas
no processo. Lockfiles equivalentes após normalização de quebras de linha;
nenhuma instalação. Descoberta Nx e targets efetivos inspecionados.

| Verificação | Resultado |
| --- | --- |
| Dashboard: aparência, preferência ambiental, hero e rail | 4 suítes, 45 testes aprovados |
| Shell: marca, busca e escopos | 2 suítes, 59 testes aprovados |
| Components: detalhes e pílulas, pelo executor existente | 69 suítes, 570 testes aprovados |
| Seletor de fontes | 2 suítes, 11 testes aprovados |
| Tema e contraste dos tokens | 2 suítes, 62 testes aprovados |
| E2E de primeiro uso e M3U/favoritos | 2 fluxos aprovados |
| E2E adicional VOD sintético | 1 fluxo aprovado |
| Lint dos projetos com target disponível | 5 projetos, sem erros; 227 avisos reportados |
| Pesos, tokens Material, ícones, favoritos, estados, foco e referências de tema | Validadores aprovados |
| Notas e orientação de agentes | Aprovados |
| Diff, assets e launcher `--check` | Aprovados; perfil local configurado e frame-copy desativado |
| Escala de estilos | Falhou: 84 sombras distintas para baseline 83; detalhes abaixo |

Os testes foram chamados por `pnpm nx test` nos projetos
`workspace-dashboard-feature`, `workspace-shell-feature`, `components`,
`playlist-shared-ui` e `web`, com caminhos dos specs relacionados e dois
workers. O executor de `components` expande a seleção para os specs da
biblioteca; o total real de 570, e não apenas dois arquivos, está registrado.
São 747 testes unitários aprovados no conjunto final.

Lint: `pnpm nx run-many -t lint -p workspace-dashboard-feature,workspace-shell-feature,components,playlist-shared-ui,ui-styles,web --parallel=2 --output-style=static`.
`ui-styles` não possui target lint; os cinco demais foram executados.

E2E: Edge já instalado, servidor existente em `http://localhost:4200`,
contextos novos sem dados do perfil Electron e configuração local em
`tmp/cine-mission02-playwright.config.ts`. Os três fluxos passaram juntos na
execução final (18,2 s), após verificações focadas durante a preparação.
Nenhum Chromium ou pacote foi baixado. O tema Claro foi salvo e confirmado
novamente após retornar à Home, antes da captura e da medição de contraste.
O VOD usa somente metadados/imagens sintéticos interceptados e o clipe
`apps/web-e2e/src/fixtures/playback/episode.webm` já existente. Confirma a
reprodução automática, retorno aos detalhes e nova reprodução pelo botão.
O contraste rasterizado mantém o limite de 4,5:1, medido após a transição
existente terminar, sem forçar opacidade nem mudar os estilos do aplicativo.

Na preparação desse smoke, os seletores foram ajustados ao português padrão,
à seleção explícita do título e ao retorno normal do estado watch para browse.
As tentativas de preparação falharam; o resultado final aprovado é o registrado
acima. Nenhuma correção de comportamento da aplicação foi necessária para isso.

Os primeiros comandos bloqueados por `spawnSync git EPERM` foram repetidos
com permissão. O primeiro teste de tema apontou expectativas antigas de paleta;
foram atualizados somente os valores que a missão altera, sem remover testes.

## Check de escala e limites de validação

O check de escala não está aprovado. Para investigar sem checkout ou worktree,
foi usado o próprio parser `findLiterals` do validador sobre os arquivos atuais
e sobre o conteúdo Git do HEAD, substituído em memória nos arquivos alterados.
A base apresentou 49 valores distintos de fonte e 84 de sombra. O candidato
final usa 45 de fonte, preserva as 84 sombras e não altera o baseline
45/83. O resultado final do comando acusa o excesso de sombras.
Essa comparação comprova apenas a contagem deste check na base; **não comprova
a origem das 96 falhas do gate completo**, que continuam indeterminadas.
Não se corrigiram estilos de outros subsistemas nem se alterou o ratchet.

Gate completo, build de produção, ratchet de bytes iniciais, matriz completa
Electron/PWA e matriz de reprodução por provedor não foram executados nesta
missão. Não estão declarados aprovados. Não houve novo filtro, máscara,
animação ou scroller arredondado que exigisse benchmark de compositing.
A proposta local `VALIDATION-PROPOSAL.md` continua pendente de aprovação
formal; scripts, limites e requisito vigente de gate pré-push não foram mudados.

O comando `pnpm run serve:backend` foi tentado pelo launcher protegido, mas
não abriu uma segunda instância porque a porta 4200 já estava ocupada pelo
servidor deste workspace. O servidor existente compilou e serviu os refinamentos
nos E2E. Nenhum processo do usuário foi encerrado. `pnpm run serve:backend --check`
confirmou os caminhos configurados e frame-copy `0`; isso não resolve a origem
dos dados preexistentes relatados na Missão 02A.

## Capturas sintéticas

Arquivos locais em `tmp/cine-02b-screenshots/`, fora do versionamento:

- [Home vazia, Escuro](../../tmp/cine-02b-screenshots/home-empty-dark.png)
- [Home vazia, Claro](../../tmp/cine-02b-screenshots/home-empty-light.png)
- [Navegação compacta](../../tmp/cine-02b-screenshots/library-compact.png)
- [Home com favorito sintético](../../tmp/cine-02b-screenshots/home-synthetic-favorite.png)
- [Seletor com fonte sintética](../../tmp/cine-02b-screenshots/source-selector-synthetic.png)
- [Detalhes VOD sintéticos](../../tmp/cine-02b-screenshots/vod-details-synthetic.png)

As capturas foram revisadas; não contêm listas, histórico, endpoints ou imagens
reais do usuário. Não houve captura do perfil Electron existente.

## Pendências e validação pelo Product Owner

1. Fechar normalmente os servidores/instâncias de desenvolvimento que já
   estejam usando a porta 4200. Não apagar bancos, perfis ou caches.
2. No terminal FNM do projeto, conferir Node 24.22.1 e pnpm 10.33.0 e executar
   `pnpm run serve:backend`. O launcher de isolamento permanece inalterado.
3. Revisar a composição da marca e os dois “i”, Home, seletor, busca e
   configurações em larguras diferentes. Conferir foco e modos Claro/Escuro.
4. Com fontes autorizadas, conferir hero, trilhos, tipos/gêneros/status,
   detalhes e retorno da reprodução. Ativar/desativar cores da arte e confirmar
   que a marca permanece igual. Não compartilhar capturas com conteúdo real.

O Product Owner observou títulos aparentemente duplicados no carrossel
**Continuar assistindo**. Registrar como pendência funcional: investigar a
identidade e a apresentação dos itens em etapa posterior, sem deduplicação,
correção ou atribuição de causa neste checkpoint. Também permanecem a origem
indeterminada dos dados observados na Missão 02A (investigar antes do primeiro
instalador) e as 96 falhas do gate, sem classificação como preexistentes.
Bibliotecas densas, detalhes Xtream/Stalker em cada tema, drag/no-drag nativo
e reprodução Electron com provedores reais ainda exigem validação apropriada.

O Product Owner autorizou consolidar 02B e 02C e publicar exclusivamente em
`cine-session/development`, por exceção às pendências documentadas: 96 falhas
do gate completo, limite de sombras e peso 800. A exceção autoriza este
checkpoint; não aprova os checks que falharam nem dispensa validações futuras.
Não repetir o gate completo ou builds nesta consolidação e não alterar a UI
aprovada. `docs/design-reference/`, dados, caches e capturas ficam fora do
checkpoint. `VALIDATION-PROPOSAL.md` permanece local para revisão separada.
Sem merge, force push ou release. A Missão 03 exige nova autorização.
