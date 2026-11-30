# Cine Session Player
Player independente para fontes autorizadas fornecidas pelo usuário. Projeto exclusivamente privado, destinado a dois usuários, sem objetivo comercial ou distribuição pública. Gratuito, sem anúncios, sem telemetria própria e sem conta obrigatória para reprodução local. Fork aprovado do IPTVnator (MIT), com marca própria e avisos de licença preservados. Cine Session Web permanece intacto.

## Plataformas e prioridades

- Windows x64 e Android ARM64 são as plataformas prioritárias.
- Diretriz permanente da [Issue #11](https://github.com/reinaldovm3/tvplayer/issues/11):
  Windows primeiro define a ordem de desenvolvimento, não a importância.
  Android deve receber experiência e funcionalidades essenciais equivalentes.
  Toda decisão futura deve avaliar compartilhamento das regras, adaptadores de
  plataforma/persistência, toque, responsividade, custo móvel e futura sincronização
  Together. Isso não autoriza APK ou Together nesta missão.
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
Identidade técnica: `cine-session-player`, `com.cinesession.player`,
`CineSessionPlayer.exe`. Primeiro instalador privado: `CineSession-Setup.exe`
(Windows x64 NSIS), gerado como `0.1.0-alpha.1` e validado pelo PO.
Dados de desenvolvimento e produção têm raízes próprias; não importar dados
do IPTVnator implicitamente. Atualizações herdadas ficam desativadas até existir
infraestrutura própria autorizada. Detalhes e limitações no
[relatório da Missão 03](MISSION-03-REPORT.md).

A política de validação foi aprovada na Missão 04, com categoria específica para
alphas privados. Nenhum validador foi desativado; a exceção estrita Figtree 800
fica para tarefa posterior. Missão 03 aprovada após revisão documental.
Missão 04 encerrada: `0.1.0-alpha.1`, sem MPV/assinatura, é o primeiro marco
operacional privado, instalado e validado manualmente pelo Product Owner.
Coexistência integral com IPTVnator e desinstalação ainda não verificadas.
Checkpoint autorizado somente em `cine-session/development`, sem upload do
instalador ou release. Missões 05A/05B registradas, sem autorização para implementar.

## Decisões de produto aprovadas

### Prioridade de protocolos — decisão da Issue #9

Em 2026-11-29, o PO definiu Xtream Codes como o único protocolo prioritário do
Cine Session Player. As próximas intervenções devem investir exclusivamente em
Xtream, sem melhorias, adaptações ou paridade funcional para Stalker/M3U.
Preservar o código e os fluxos existentes desses protocolos, evitando regressões
em componentes compartilhados. Ocultar ou desativar protocolos pertence à futura
missão de Fontes, com autorização própria; não faz parte da Issue #9.

Descobrir pela sidebar usa somente fontes Xtream: ativa compatível, única
cadastrada ou seletor quando houver múltiplas sem seleção. A entrada geral usa o
filtro de disponibilidade existente, sem faceta temática obrigatória. Rotas,
inteligência e acessos contextuais são reaproveitados; filtros continuam opcionais.
Não implementar agregação entre fontes, indexadores, consultas massivas ou novos
mecanismos de recomendação nesta missão. Fonte: [Issue #9](https://github.com/reinaldovm3/tvplayer/issues/9).

### Requisitos de produto

1. Experiência streaming premium.
2. TV ao vivo, filmes e séries; ocultar seções vazias.
3. Home cinematográfica, recomendações locais e seções configuráveis.
4. Player adaptativo: cinema, TV com painel retrátil, miniplayer.
5. Catálogo inteligente: TMDB opcional, normalização, agrupamento automático de versões, temporadas, busca e cache. Preservar fontes originais. A [decisão da Issue #13](https://github.com/reinaldovm3/tvplayer/issues/13#issuecomment-7293598207) retirou a administração manual do agrupamento.
6. Múltiplas listas, catálogo unificado, filtros, prioridade e fallback apenas entre equivalentes confiáveis.
7. Obsidian Adaptive: preto neutro e cores ambientais derivadas do conteúdo.
8. Marca Cine Session Player.
9. Integração opcional futura com Cine Session Web na V0.5; salas privadas e reprodução sincronizada no Cine Session Together, V0.4.
10. Recursos aprovados: aceleração por hardware, reconexão/fallback, áudio/legendas, proporção/zoom, atalhos configuráveis, EPG, multiview até quatro canais, prévias, continuar assistindo, próximo episódio, pular abertura/créditos, trailers, legendas externas, lista de interesse, PiP, segundo monitor, modo TV, velocidade, lembretes.
11. Perfis híbridos futuros, com histórico e preferências separados; primeiro perfil automático.
12. Instalação tradicional, dados locais, sem backup dedicado ou portátil inicialmente.
13–14. Auditoria delegada e fork IPTVnator aprovado.
