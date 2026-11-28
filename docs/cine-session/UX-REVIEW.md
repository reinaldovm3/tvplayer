# Revisão UX — decisões aprovadas na Issue #2

Data: 2026-11-28. Fonte: [Issue #2](https://github.com/reinaldovm3/tvplayer/issues/2),
de autoria do PO; execução exclusivamente documental autorizada nesta sessão.
Este é o documento canônico da revisão de produto. Aprovação dos requisitos
não é autorização para implementá-los. Histórico de entregas em [DESIGN](DESIGN.md),
sequência em [ROADMAP](ROADMAP.md), execução em [WORKFLOW](WORKFLOW.md) e
estado local/checkpoint no [relatório da Issue #2](ISSUE-02-REPORT.md).

## Evidências e limites

As necessidades abaixo consolidam a entrevista aprovada pelo PO. Não houve
nova inspeção visual nem reprodução de problemas nesta missão. O estado atual
é descrito pelos documentos locais e pelo relatório da Issue #1; não equivale
a comprovação de defeito em runtime. A Issue #1 permanece aberta em
AGUARDANDO VALIDAÇÃO VISUAL, conforme seu comentário de conclusão.

Lacunas registradas: pesquisa avançada integrada por navegação ainda não unifica
os motores; categorias adaptativas atuais não comprovam classificação inteligente;
Favoritos por tipo ainda não constitui Minha biblioteca; a compactação de Fontes
da Issue #1 não satisfaz automaticamente o redesenho integral futuro.
Metadados inconsistentes, descoberta, apresentação inicial de TV e consistência
visual são necessidades relatadas pelo PO, ainda sem diagnóstico causal aqui.

## Decisões e critérios de aceitação por área

| Área | Direção aprovada e problema a resolver | Critérios verificáveis para missão futura |
| --- | --- | --- |
| Identidade | Experiência streaming premium Obsidian Adaptive. | Preservar marca própria, Figtree e rosé; navegação e descoberta devem refletir a experiência aprovada. Avaliação estética pelo PO; licenças e créditos legais preservados. |
| Home | Home cinematográfica com hero e fileiras; reduzir conteúdo operacional. | TV ao vivo fora por padrão; não preencher seções vazias com conteúdo fictício. Habilitar/desabilitar/reordenar seções apenas se viabilidade leve for demonstrada; preservar preferências existentes ou propor compatibilidade explícita antes de alterá-las. |
| Sidebar | Preservar a sidebar atual com modo compacto expansível sob demanda. | Alternância acessível por teclado, foco e nomes legíveis; preferência persistida e restaurada no perfil. Preservar destinos, capacidades e acessos existentes. |
| Filmes/Séries | Descoberta por fileiras temáticas e capas informativas. | Título limpo, ano, gênero e avaliação somente quando disponíveis; acesso aos itens originais e estados vazios/erro preservados. Fileiras não devem exigir carregar todo o catálogo. |
| Gêneros/Filtros | Cabeçalho minimalista; categorias inteligentes prioritárias. | Categorias originais acessíveis secundariamente; filtros e escopos por fonte preservados; rótulos de apresentação não reescrevem nomes ou IDs originais. Classificação incerta não oculta conteúdo. |
| Detalhes | Preservar a apresentação atual; corrigir metadados e inconsistências. | Corrigir somente com dados verificáveis, mantendo origem e fallback; ausência de informação não gera ano, gênero ou avaliação inventados. Sem redesenho dos detalhes. |
| Player/episódios | Preservar player e painel; sinopse integral expansível. | Ler mais/Ler menos acessível, mostrando texto completo quando existente; alternar sem interromper reprodução, recriar player ou redimensionar vídeo. Verificar progresso e seleção de episódio no fluxo afetado. |
| TV ao vivo | Entrada com favoritos, programação atual, categorias inteligentes e todos os canais. | EPG somente quando disponível e atual; todos os canais continuam acessíveis. Agrupamento seguro mantém versões selecionáveis e distingue regionais/eventos; player amplo, canais e EPG retráteis, guia alternativo quando suportado. Ausência de EPG tem estado explícito, sem programação fictícia. |
| Pesquisa | Pesquisa local unificada por relevância e tipo. | Títulos originais/traduzidos e elenco quando disponíveis; versões agrupadas conservadoramente, histórico local e filtros avançados integrados e por fonte. Preservar acessos atuais até comprovar paridade; TMDB opcional, sem dependência obrigatória de rede. |
| Minha biblioteca | Favoritos, Minha lista e Histórico em abas compactas por tipo. | Sem player permanente vazio; preservar favoritos/histórico/progresso. Marcar/desmarcar assistido, remover histórico, retomar/reiniciar com efeitos delimitados e verificáveis. Independente de Cine Session Web. |
| Fontes | Redesenho integral em cards, preservando importadores. | Adicionar/editar/atualizar/desativar/remover; filtros por tipo, contagens, disponibilidade e última atualização reais. Prioridade explícita, credenciais ocultas e detalhes secundários recolhidos. Sem inventar saúde ou confundir desativação com exclusão; paridade dos métodos de importação existentes. |
| Configurações | Organizar por finalidade e corrigir inconsistências. | Aparência, Reprodução, Biblioteca, Fontes, Metadados, Atalhos, Armazenamento e Sobre; rosé/Figtree, controles, menus, diálogos e PT-BR consistentes. Remover branding residual preservando créditos legais e comportamento das opções. |

## Preservações obrigatórias

- Preservar stack Angular/Electron/SQLite, aliases e contratos upstream, isolamento
  de dados, funcionalidades e preferências existentes. Não alterar Cine Session Web.
- Preservar registros e identificadores originais, fontes, favoritos, histórico e
  progresso. Agrupamento é uma projeção reversível, sem fusão destrutiva de dados.
- Preservar motores, importadores, EPG existente, player, painel e detalhes atuais,
  exceto mudanças pontuais autorizadas em missão própria. Não ampliar IPC ou
  persistência implicitamente a partir desta especificação.
- Dados exclusivamente sintéticos em evidências públicas; credenciais ocultas,
  logs redigidos, licenças e proteções de segurança preservados.
- Não declarar resolvidas as pendências anteriores: duplicações aparentes em
  Continuar assistindo, 96 falhas sem origem comprovada, sombras, validador Figtree
  800, origem histórica dos dados da 02A, coexistência integral e desinstalação.

## Condições de viabilidade — decisões técnicas ainda abertas

| Capacidade | Inspeção necessária antes de implementar | Limite conservador |
| --- | --- | --- |
| Classificação local | Mapear campos reais por tipo/fonte, cobertura, atualização e custo incremental; validar amostra sintética ambígua. | Sem consultas massivas; carregamento sob demanda e cache; manter categoria original quando incerto. |
| Agrupamento de versões | Definir identidade/equivalência, confiança, seleção de versão, invalidação e reversibilidade; casos de homônimos, anos, regionais e eventos distintos. | Não agrupar apenas por título normalizado; sem apagar registros ou unir favoritos/progresso implicitamente. |
| Pesquisa por elenco | Verificar presença, origem e indexabilidade dos dados, comportamento offline e custo da consulta local. | Campo ausente não exige enriquecimento em massa; TMDB continua opt-in e opcional. |
| Personalização leve | Inspecionar modelo de seções, preferência atual, restauração, acessibilidade, carga e quantidade de estado adicional. | Se exigir editor amplo, dependências ou reestruturação relevante, reportar ao PO e manter a base atual até decisão. |
| Metadados e sinais reais | Mapear precedência, origem, ausência, cache e validade de metadados, disponibilidade, contagens e atualização. | Não inferir disponibilidade de uma data ou inventar informação; apresentar ausência sem falsa certeza. |

Nenhuma dessas inspeções de viabilidade foi concluída nesta missão documental.
As condições são portas de decisão, não promessas de capacidade já existente.
Custos e limites devem ser apresentados por missão antes de uma escolha ampla.

## Execução e aceitação

Seguir a ordem da Issue #2 registrada no ROADMAP; dividir por fluxo e critério
verificável. Cada missão identifica área/risco, arquivos e contratos pertinentes,
regressões direcionadas, exclusões justificadas e avaliação do PO necessária.
Persistência/reprodução/IPC exigem as integrações do contrato afetado; missões
documentais não exigem build ou E2E. Aplicar a [política](VALIDATION-PROPOSAL.md)
sem propagar exceções antigas. Registrar decisões, mudanças, validações reais,
limitações e pendências no documento canônico e na Issue autorizada.

Não iniciar missão de implementação, checkpoint, commit, push, merge ou instalador
com base apenas neste documento. A próxima autorização cabe ao Product Owner.
