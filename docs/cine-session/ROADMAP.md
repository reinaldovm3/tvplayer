# Roadmap — prioridades aprovadas

Projeto exclusivamente privado para dois usuários, sem objetivo comercial ou
distribuição pública. Prioridade: Windows x64 e Android ARM64. Galaxy A17 4G
para desenvolvimento/testes Android; Motorola Edge 60 Neo como referência da
experiência final. Versões abaixo organizam os requisitos aprovados, sem
autorizar suas implementações nesta etapa.

## Checkpoint atual

- Missões 02A/02B/02C encerradas; base visual aprovada publicada em
  `194cb43e57699f291a1c5f8622c4f983ca05de1a`.
- Missão 03: aprovação preliminar, sujeita à auditoria dos relatórios;
  identidade desktop, ícones e isolamento implementados;
  updater herdado desativado. Evidências e limitações no
  [MISSION-03-REPORT](MISSION-03-REPORT.md). Checkpoint autorizado somente em
  `cine-session/development`, com exceção específica ao gate completo e inclusão
  de `VALIDATION-PROPOSAL.md`, ainda pendente de aprovação formal. Sem instalador.
- Antes da instalação privada: validar pacote Windows x64 real, instalação paralela,
  atalhos/AUMID, persistência e desinstalação; decidir assinatura e versão do fork;
  revisar workflows herdados; aprovar política proporcional e tratar pendências
  de validação conforme decisão formal. MPV permanece fora desta missão.
- Origem histórica dos dados da 02A ainda não comprovada; a instância encontrada
  na 03 demonstrou bypass do launcher, e o bootstrap agora impede esse caminho.
- Continuam abertas: títulos aparentemente duplicados em Continuar assistindo,
  96 falhas do gate sem origem comprovada, limite de sombras e Figtree 800.
- Aguardar autorização do Product Owner para iniciar a Missão 04.

## Fase 0 — Fundação (histórico)

Escopo original registrado no relatório Foundation: fork, revisão de referência,
dependências isoladas, execução/importação e verificação de build Windows.
Não autoriza repetir essas operações neste checkpoint.

## V0.1 — Foundation

Primeiro instalador Windows x64 funcional para uso privado. Consolidar identidade,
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
