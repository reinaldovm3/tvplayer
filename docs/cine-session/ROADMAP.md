# Roadmap — prioridades aprovadas

Projeto exclusivamente privado para dois usuários, sem objetivo comercial ou
distribuição pública. Prioridade: Windows x64 e Android ARM64. Galaxy A17 4G
para desenvolvimento/testes Android; Motorola Edge 60 Neo como referência da
experiência final. Versões abaixo organizam os requisitos aprovados, sem
autorizar suas implementações nesta etapa.

## Checkpoint atual

- Missões 02A/02B/02C encerradas; base visual aprovada publicada em
  `194cb43e57699f291a1c5f8622c4f983ca05de1a`.
- Missão 03 aprovada após revisão documental;
  identidade desktop, ícones e isolamento implementados;
  updater herdado desativado. Evidências e limitações no
  [MISSION-03-REPORT](MISSION-03-REPORT.md). Checkpoint autorizado somente em
  `cine-session/development`, com exceção específica ao gate completo e inclusão
  de `VALIDATION-PROPOSAL.md`.
- Missão 04 encerrada: **0.1.0-alpha.1 é o primeiro marco operacional privado**.
  PO confirmou instalação/abertura, identidade visual preservada, primeira abertura
  sem fontes herdadas, importação Xtream Codes, catálogo, reprodução de TV/filmes/
  séries, persistência da fonte e Home preenchida após reiniciar. Evidências no
  [MISSION-04-REPORT](MISSION-04-REPORT.md). Coexistência integral com IPTVnator
  e desinstalação ainda não verificadas; assinatura e revisão dos workflows
  permanecem futuras. Política proporcional aprovada; MPV não incluído.
- Origem histórica dos dados da 02A ainda não comprovada; a instância encontrada
  na 03 demonstrou bypass do launcher, e o bootstrap agora impede esse caminho.
- Continuam abertas: títulos aparentemente duplicados em Continuar assistindo,
  96 falhas do gate sem origem comprovada, limite de sombras e Figtree 800.
- Checkpoint de encerramento autorizado somente em `cine-session/development`,
  sem upload do instalador, release, merge ou force push. Não repetir builds/testes.
  A Missão 05A foi posteriormente autorizada e implementada localmente, sem
  publicação; aguarda avaliação visual. Ver [MISSION-05A-REPORT](MISSION-05A-REPORT.md).
  A Missão 05B continua aguardando autorização.

## Missões de refinamento

### Catálogo inteligente — quatro etapas

Divisão aprovada na [Issue #11](https://github.com/reinaldovm3/tvplayer/issues/11).
As etapas 1 e 2 receberam autorização de execução do PO em 2026-11-30;
entregar PR para revisão não equivale a aprovação ou autorização das próximas.

| Etapa | Entrega | Estado |
| --- | --- | --- |
| 1 — Issue #11 | Motor puro e índice persistente incremental/reconstruível, sem migrar dados pessoais | Implementado para revisão; ver ISSUE-11-REPORT.md |
| 2 — Issue #13 | Cards únicos, indicadores e modal reutilizável de versões | Implementado para revisão nas listagens/detalhes Xtream; ver ISSUE-13-REPORT.md |
| 3 | Séries/episódios unificados, continuidade e dados pessoais preservados | Aguarda missão/autorização própria |
| 4 | Filtros finais e enriquecimento progressivo facultativo | Aguarda missão/autorização própria |

Revisão híbrida da etapa 2 desbloqueada pela decisão definitiva do PO
[7292613781](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7292613781),
no mesmo PR #14. Regra adicional por título/tipo/fonte/nota e exceções manuais
reversíveis implementadas para revisão, com risco residual aceito pelo PO.
Comparação agregada da regra implementada e validações proporcionais em
[ISSUE-13-REPORT](ISSUE-13-REPORT.md). Avaliação instalada permanece com o PO;
não antecipa etapas 3/4, Home, busca geral, instalador, APK ou Together.

Requisitos detalhados em [DESIGN](DESIGN.md#catálogo-inteligente--decisões-aprovadas-da-issue-11),
sem ampliar a antiga autorização 05B. Todas as etapas seguem a diretriz permanente
Windows/Android de [PROJECT](PROJECT.md#plataformas-e-prioridades), com equivalência
essencial, sem antecipar APK ou Together.

### Direção estratégica de protocolos — Issue #9

Decisão do PO em 2026-11-29: Xtream Codes é o único protocolo prioritário para as
próximas intervenções. Não investir em melhorias, adaptações ou paridade para
Stalker/M3U; manter o código existente e evitar regressões compartilhadas.
A ocultação/desativação dos demais protocolos será tratada na futura missão de
Fontes, com autorização própria, sem antecipá-la neste checkpoint.

Descobrir da sidebar prioriza a fonte Xtream ativa, seleciona a única Xtream ou
oferece seletor entre múltiplas sem seleção. Entrada sem faceta temática
obrigatória, com disponibilidade do catálogo pelo filtro existente; filtros e
acessos contextuais preservados. Sem agregação, indexadores, consultas massivas
ou novo motor de recomendação nesta missão. A decisão orienta também as missões
seguintes, sem autorizá-las. Ver [PROJECT](PROJECT.md) e
[relatório da Issue #9](ISSUE-09-REPORT.md).

### Revisão UX — sequência de planejamento da Issue #2

Decisões e critérios canônicos em [UX-REVIEW](UX-REVIEW.md). Sequência aprovada,
a subdividir em missões pequenas, cada uma com autorização própria:

1. Fundação visual.
2. Metadados.
3. Navegação e ajustes pontuais.
4. Inteligência do catálogo.
5. Home, Filmes, Séries e filtros.
6. Minha biblioteca.
7. Pesquisa.
8. TV ao vivo.
9. Fontes.
10. Configurações.
11. Consolidação e instalador.

Essa ordem detalha a revisão UX dentro das prioridades gerais de versões abaixo;
não antecipa Android/Together nem elimina requisitos previamente aprovados.
Classificação, agrupamento, busca por elenco e personalização leve dependem de
inspeção de viabilidade antes da implementação. A 05B continua sem autorização.
Issue #1 permanece em AGUARDANDO VALIDAÇÃO VISUAL; sua aprovação não é inferida
desta revisão. Primeira missão pequena e checkpoint seguro propostos no
[relatório da Issue #2](ISSUE-02-REPORT.md), ambos aguardando decisão do PO.

### 05A — Navegação fluida

Implementação local entregue para avaliação visual; não consolidada em checkpoint.

- Acesso direto ao catálogo quando existir apenas uma fonte.
- Eliminação da navegação secundária redundante.
- Categorias retráteis e pesquisáveis.
- Normalização visual dos nomes das categorias.
- Consistência visual das telas internas.
- Mensagens contextuais conforme o tipo de fonte.

### 05B — Catálogo inteligente

- Agrupamento seguro de versões dubladas, legendadas e diferentes resoluções.
- Seleção de versão na página de detalhes.
- Desempenho em bibliotecas extensas.
- Preservação dos identificadores e registros originais.

Essas missões não substituem os requisitos das versões abaixo nem autorizam
alterações agora. Pendências anteriores permanecem abertas.

## Fase 0 — Fundação (histórico)

Escopo original registrado no relatório Foundation: fork, revisão de referência,
dependências isoladas, execução/importação e verificação de build Windows.
Não autoriza repetir essas operações neste checkpoint.

## V0.1 — Foundation

Primeiro marco operacional privado atingido com `0.1.0-alpha.1`; coexistência
integral e desinstalação continuam pendentes. Consolidar identidade,
isolamento, coexistência e preservação de dados, mantendo marca, Obsidian Adaptive,
Home premium e fluxos existentes de fontes, TV/filmes/séries, favoritos e progresso.
Validar instalação, abertura, reprodução básica e desinstalação sem perda de dados.

## V0.2 — Playback Experience

Estabilidade, MPV, aceleração por hardware, reconexão/fallback e controles essenciais:
áudio/legendas, legendas externas, proporção/zoom, velocidade e atalhos configuráveis.
Player adaptativo com modo cinema, painel de TV retrátil e miniplayer; PiP,
segundo monitor, EPG e continuidade de reprodução, incluindo próximo episódio.
Preservar o player existente e validar requisitos/licenças antes de redistribuir MPV.

## V0.3 — Android

Primeiro APK Android ARM64 funcional. Avaliar reaproveitamento do frontend Angular
e Media3/ExoPlayer, sem migração antecipada de stack. Desenvolver/testar no Galaxy
A17 4G e validar a experiência de referência no Motorola Edge 60 Neo.

## V0.4 — Cine Session Together

Salas privadas e reprodução sincronizada entre Windows e Android, inspiradas no
Rave. Considerar Supabase Realtime como candidato para sincronizar reprodução
local de fontes autorizadas; não pressupor retransmissão de mídia ou compartilhar
credenciais das fontes. Inicialmente usar Discord para voz. WebRTC nativo no
backlog. Arquitetura, custos e limites serão avaliados em missão própria.

## V0.5 — Smart Library

Catálogo inteligente: TMDB opcional, normalização, agrupamento de versões,
temporadas, busca, cache, correção manual e preservação das fontes originais.
Múltiplas listas, catálogo unificado, filtros, prioridade e fallback apenas entre
equivalentes confiáveis. Recomendações locais, seções configuráveis, lista de
interesse, perfis híbridos com histórico/preferências separados e primeiro perfil
automático. Integração opcional com Cine Session Web, sem modificá-lo nesta etapa.

## V0.6 — Advanced Experience

Multiview até quatro canais, modo TV e demais recursos avançados: prévias,
lembretes, trailers e marcadores para pular abertura/créditos quando disponíveis.
Recursos antecipados por dependência técnica continuam pertencendo ao escopo
aprovado; esta redistribuição não elimina requisitos anteriores.

Backlog: backup dedicado, modo portátil e WebRTC nativo. Instalação tradicional
e dados locais permanecem como base. HDR, Chromecast, gravação e timeshift não
passam a ser requisitos aprovados por esta revisão.
