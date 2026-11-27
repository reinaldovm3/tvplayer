# Cine Session Player
Player independente para fontes autorizadas fornecidas pelo usuário. Projeto exclusivamente privado, destinado a dois usuários, sem objetivo comercial ou distribuição pública. Gratuito, sem anúncios, sem telemetria própria e sem conta obrigatória para reprodução local. Fork aprovado do IPTVnator (MIT), com marca própria e avisos de licença preservados. Cine Session Web permanece intacto.

## Plataformas e prioridades

- Windows x64 e Android ARM64 são as plataformas prioritárias.
- Galaxy A17 4G: dispositivo de desenvolvimento e testes Android.
- Motorola Edge 60 Neo: dispositivo Android de referência para a experiência final.
- Ordem aprovada: instalador Windows funcional; experiência de reprodução;
  primeiro APK Android; Together; biblioteca inteligente; recursos avançados.
  Os requisitos existentes permanecem aprovados, redistribuídos no [ROADMAP](ROADMAP.md).
- Together prevê salas privadas e reprodução sincronizada Windows/Android,
  inspiradas no Rave. Supabase Realtime é candidato para sincronizar o estado
  de reprodução local de fontes autorizadas, sem decisão de implementação.
  Discord será usado inicialmente para voz; WebRTC nativo fica no backlog.
  Nenhuma integração, infraestrutura ou implementação dessas etapas foi iniciada.

## Estado desktop — Missão 03

Missões 02A, 02B e 02C encerradas, com interface aprovada e preservada.
Identidade técnica local: `cine-session-player`, `com.cinesession.player`,
`CineSessionPlayer.exe`. Primeiro instalador pretendido: `CineSession-Setup.exe`
(Windows x64 NSIS), ainda não gerado nem autorizado para distribuição.
Dados de desenvolvimento e produção têm raízes próprias; não importar dados
do IPTVnator implicitamente. Atualizações herdadas ficam desativadas até existir
infraestrutura própria autorizada. Detalhes e limitações no
[relatório da Missão 03](MISSION-03-REPORT.md).

A proposta de validação permanece em revisão separada; nenhum validador foi
alterado. Missão 03 aprovada preliminarmente, sujeita à auditoria dos relatórios.
Checkpoint autorizado exclusivamente em `cine-session/development`, com exceção
específica ao gate completo. Inclui relatório e proposta de validação, sem
aprovação formal desta última. Aguardar autorização para a Missão 04.

## Decisões de produto aprovadas
1. Experiência streaming premium.
2. TV ao vivo, filmes e séries; ocultar seções vazias.
3. Home cinematográfica, recomendações locais e seções configuráveis.
4. Player adaptativo: cinema, TV com painel retrátil, miniplayer.
5. Catálogo inteligente: TMDB opcional, normalização, agrupamento de versões, temporadas, busca, cache e correção manual; preservar fontes originais.
6. Múltiplas listas, catálogo unificado, filtros, prioridade e fallback apenas entre equivalentes confiáveis.
7. Obsidian Adaptive: preto neutro e cores ambientais derivadas do conteúdo.
8. Marca Cine Session Player.
9. Integração opcional futura com Cine Session Web na V0.5; salas privadas e reprodução sincronizada no Cine Session Together, V0.4.
10. Recursos aprovados: aceleração por hardware, reconexão/fallback, áudio/legendas, proporção/zoom, atalhos configuráveis, EPG, multiview até quatro canais, prévias, continuar assistindo, próximo episódio, pular abertura/créditos, trailers, legendas externas, lista de interesse, PiP, segundo monitor, modo TV, velocidade, lembretes.
11. Perfis híbridos futuros, com histórico e preferências separados; primeiro perfil automático.
12. Instalação tradicional, dados locais, sem backup dedicado ou portátil inicialmente.
13–14. Auditoria delegada e fork IPTVnator aprovado.
