# Missão 05A — navegação fluida e refinamento visual

Data: 27/11/2026. Base: `e16053ca2aea380239098868c41126dc175f7820`.
Branch: `cine-session/development`. Implementação local, aguardando avaliação
visual do Product Owner. Sem commit, push, empacotamento ou publicação.

Atualização posterior pelo Product Owner: as alterações locais foram compiladas,
instaladas e avaliadas manualmente com resultados positivos. As limitações da
sessão automatizada abaixo permanecem como registro histórico. O refinamento
subsequente de episódios tem relatório e avaliação próprios, sem publicação.

## Entrega

- Zero fontes compatíveis: estado vazio contextual. Uma: entrada direta na rota
  original do catálogo. Múltiplas: seletor preservado. Filmes/séries aceitam
  Xtream/Stalker; TV também aceita M3U. O aviso M3U aparece somente quando
  explica a indisponibilidade do catálogo solicitado.
- O menu principal acompanha o contexto do provedor, inclusive detalhes e volta.
  Cabeçalho de ferramentas integrado à barra lateral existente; removida a barra
  flutuante de links contextuais. Busca, voltar, seleção/conta da fonte,
  categorias, rádio/grupos, bloqueio parental, downloads e demais comandos mantêm
  seus componentes, handlers e condições de disponibilidade. Não há nova aplicação.
- Home sem seções de canais assistidos e fontes recentes, seus skeletons ou
  toggles nas configurações. Registros e opções persistidas não são apagados.
  Fontes e Histórico continuam no menu; hero, filmes/séries em Continuar
  assistindo, descoberta e cores adaptativas permanecem.
- Categorias retráteis e pesquisáveis também em VOD/séries, reutilizando o painel
  existente. Botão acessível para restaurá-lo, largura inicial mais compacta e
  ajustes de largura do usuário preservados. Prefixos redundantes são tratados
  somente na apresentação, incluindo cabeçalho e escopo de busca. IDs, nomes
  armazenados, filtros e ordenação não mudam. Sem agrupamento/deduplicação.
- Notas, indicadores e placeholders harmonizados com tokens Obsidian/rosé.
  Marca, SVGs, Figtree, Chameleon e semântica dos indicadores preservados.
  Navegação compacta/telefone mantém acesso às ferramentas com rolagem.

## Arquivos e áreas alteradas

- `libs/workspace/dashboard/feature/.../rails/`: seleção compatível/direta,
  apresentação da Home e testes de biblioteca.
- `libs/workspace/shell/feature/.../workspace-shell/`: composição, estilos,
  links ativos, ferramentas integradas, painel retrátil e respectivos testes.
- `libs/workspace/shell/feature/.../workspace-context-panel/`: categorias,
  pipe de apresentação e testes; helper de escopo de busca no shell.
- `libs/portal/shared/util/`: helper público puro para rótulos de categoria.
- `libs/portal/catalog/feature/.../category-content-view/`: título apresentado.
- `libs/portal/shared/ui/.../grid-list/` e `libs/ui/styles/_content-grid.scss`:
  tokens de notas, tipos de conteúdo e placeholders.
- `apps/web/src/app/settings/settings-dashboard-section.component.html`:
  retirada dos dois controles de seções não apresentadas.
- `apps/web-e2e/playwright.cine-navigation.config.ts` e
  `apps/web-e2e/src/cine-navigation.e2e.ts`: verificações sintéticas direcionadas.
- `DESIGN.md`, `ROADMAP.md`, orientação local e contratos canônicos do shell/
  dashboard atualizados; nota `.changes/workspace-fluid-navigation.md` incluída.

Não foram alterados SQLite, importadores, motor de reprodução, launcher,
isolamento, identidade técnica, configuração do instalador, dependências,
lockfile ou Cine Session Web. Nenhum asset ou fonte foi adicionado.

## Verificações realizadas

Aplicada a política proporcional; nenhum gate completo ou instalador executado.

| Verificação direcionada | Resultado |
| --- | --- |
| Dashboard: biblioteca e aparência, 2 suítes | 12 testes passaram |
| Shell: links, rail, categorias, sidebar, header e composição, 6 suítes | 90 casos verificados; mocks/expectativas antigos corrigidos; somente suítes afetadas repetidas |
| Painel contextual, incluindo recolhimento VOD/séries | 47 casos verificados: 46 passaram na execução da suíte, último caso passou em repetição direcionada após ajustar expectativa de foco |
| Catálogo: category-content-view | 58 testes passaram |
| Playwright: navegação sem fontes, catálogo sintético e Home preenchida | 3 testes passaram; detalhe/volta acrescentados depois e caso de catálogo repetido com sucesso |
| ESLint dos TypeScript alterados/novos | Sem erros; 8 avisos de HTML ignorado pela configuração existente; templates exercitados pelo Angular/Playwright |
| Prettier dos TS/HTML/SCSS alterados/novos | Passou, somente conferência |
| `pnpm run agents:validate` | 3 arquivos de orientação válidos |
| `pnpm run release:notes:validate` | 163 notas válidas |
| `git diff --check` | Passou |

O teste de navegador usa Chrome já instalado, contexto descartável e provedor
mockado com domínios reservados, sem importar dados reais. Inclui 20 mil filmes
sintéticos, TV/séries, zero/uma/múltiplas fontes, seleção do menu, detalhes/volta,
busca e recolhimento de categorias, rótulo normalizado e ausência das barras/
seções removidas. O teste existente da Home preenchida verifica hero/controle
ambiental e separação do título em desktop, compacto e telefone. Capturas apenas
sintéticas ficam em `tmp/`, ignorado pelo Git. O volume sintético é evidência
funcional, não um benchmark de desempenho em bibliotecas reais.

Ocorrências corrigidas durante a validação: `.at()` incompatível com o lib target
do renderer, diretiva de link ativo sobrescrevendo o estado contextual, mocks do
shell e expectativas anteriores de foco/recolhimento. O navegador Playwright
embutido não estava disponível; usado Chrome existente, sem download.

### Limitação de execução Electron

O comando protegido foi utilizado. O frontend ficou disponível em
`http://localhost:4200` e sustentou os testes de navegador. Não foi observada
janela/processo Electron nem porta CDP 9222 nesta sessão. Uma tentativa posterior
do launcher terminou com código 1; o log detalhado do executor não trouxe causa
conclusiva além do aviso de prebundling/caching. Existe servidor anterior ativo
na porta 4200, portanto não se atribui a falha a uma causa sem evidência.
Não foi alterado o launcher nem utilizado lançamento direto para contornar isso.
Validação desktop de janela, arraste, comandos nativos e reprodução real fica
pendente. A aprovação manual da alpha anterior não substitui essa validação.

## Avaliação pelo Product Owner

Usar Node/pnpm existentes e iniciar pelo comando protegido, com apenas uma
sessão de desenvolvimento ativa:

```powershell
pnpm run serve:backend
```

Se a janela não abrir, preservar a mensagem do terminal para diagnóstico; não
usar Electron/Nx direto contra o perfil instalado. O frontend ativo pode ser
avaliado em `http://localhost:4200`, com limitações das capacidades de navegador.
O perfil de desenvolvimento continua separado da alpha instalada e do IPTVnator;
esta missão não copia fontes reais entre perfis.

Validar visualmente: entrada de Filmes/Séries/TV com uma fonte, seleção com duas,
estado vazio contextual, destaque do menu nos detalhes e ao voltar, ferramentas
integradas, pesquisa/recolhimento de categorias, Home preenchida sem as duas
seções, modo compacto e controles da janela. Em uma sessão desktop, confirmar
também reprodução, favoritos, histórico, progresso e persistência nos fluxos já
existentes. Não houve novo smoke de importação/reprodução/persistência real.

## Pendências preservadas

96 falhas do gate com origem não comprovada; limite de sombras; implementação
da exceção aprovada Figtree 800 no validador; títulos aparentemente duplicados
em Continuar assistindo; origem histórica dos dados da 02A não integralmente
comprovada; coexistência integral com IPTVnator e desinstalação ainda não
verificadas. Não investigadas/corrigidas nesta missão. Missão 05B não iniciada.
Pacote `docs/design-reference/`, capturas reais, listas, históricos e credenciais
não integram a entrega. Aguardar aprovação visual antes de consolidar/publicar.
