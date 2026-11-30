# Arquitetura — decisão aprovada
Fork de https://github.com/4gray/iptvnator; manter Angular, TypeScript, Nx, Electron e SQLite existentes. Não migrar para React. Reutilizar serviços de playlists, portal, EPG e playback; inspecionar contratos antes de mudanças. Fixar tag estável e SHA após verificar releases e documentação dessa revisão. Node e pnpm conforme arquivos da revisão (.nvmrc, package.json); documentação consultada indicava Node 24.22.1 e pnpm 10.33.0, confirmar antes de instalar. Não substituir Node global.

## Limites

Direção de protocolos aprovada na Issue #9 em 2026-11-29: priorizar exclusivamente
Xtream nas próximas intervenções. Preservar Stalker/M3U e evitar regressões em
componentes compartilhados; não criar adaptações ou paridade nesses protocolos.
Ocultação/desativação fica para a futura missão de Fontes, sem alteração de
importadores, transporte ou persistência nesta missão. Descobrir direto reutiliza
somente fontes/rotas Xtream e o filtro de disponibilidade existente, sem nova
agregação, indexadores, consultas massivas ou motor de recomendação.

Renderer isolado; IPC mínimo e validado; rede e persistência pelos serviços existentes. Auditar armazenamento de URLs e credenciais, proteger com mecanismos Windows quando necessário. Dados e identificadores próprios, sem colidir com instalação IPTVnator. Desativar ou redirecionar updater upstream antes de distribuir. Sem nuvem obrigatória. TMDB opcional com chave do usuário, respeitando atribuição e limites. MPV incorporado é experimental: validar antes de torná-lo padrão; manter player web existente como alternativa. Auditar licença do binário MPV e FFmpeg/dependências antes de redistribuir; MIT do projeto não cobre tudo. VLC, 2k-Player e Stremio apenas referências nesta fase; não copiar código GPL sem decisão explícita de licenciamento.

## Identidade desktop e persistência — Missão 03

- Produto: **Cine Session Player**; pacote técnico `cine-session-player`;
  appId/AUMID de produção `com.cinesession.player`. Windows x64 NSIS:
  `CineSessionPlayer.exe`, instalador pretendido `CineSession-Setup.exe`.
- `main.entry.ts` configura nome e caminhos **antes** do compile cache e da
  carga de `main.app.js`. Em Windows, raiz de produção
  `%APPDATA%\cine-session-player`; desenvolvimento
  `%APPDATA%\cine-session-player-development`, com AUMID `.development`.
  Não depende da presença do launcher para isolar os dados.
- Sob cada raiz: `user-data`, `session-data`, `config`, `databases`,
  `v8-compile-cache`, `logs`, `crash-dumps`; caches do Chromium ficam em
  `session-data`. SQLite mantém o nome interno `iptvnator.db` sem renomear
  esquema ou migrar dados. Perfis de servidor e hosted-server ficam na mesma
  raiz exclusiva. O renderer conserva os nomes internos de IndexedDB/localStorage,
  mas o diretório físico da sessão é próprio.
- Variáveis internas `IPTVNATOR_*` de caminhos são sobrescritas no bootstrap
  como adaptação aos helpers existentes, sem mudar PWA/backend compartilhados.
  `CINE_SESSION_TEST_DATA_DIR` permite perfil sintético absoluto somente em
  execução não empacotada; o launcher normal remove essa opção. Produção ignora-a.
- Seleção/recuperação de perfis IPTVnator desativadas; nenhum dado antigo é
  copiado, movido ou apagado. O IPC legado responde sem efeitos colaterais.
  A migração interna de esquema continua normal **dentro da raiz própria**.
- Updater desktop substituído por serviço sem dependência de electron-updater
  ou rede; IPC retorna `unsupported`. Consulta HTTP legada de versão nas
  configurações é bloqueada somente no Electron. `publish: null`, sem protocolos
  ou associações automáticas; manipulação Squirrel não é iniciada.
- MIT/copyright/atribuições originais preservados. Distribuição inclui cópias
  de LICENSE e TRADEMARK; ícone raster deriva do SVG original sem alterações.

Evidências, limitações e procedimento futuro: [MISSION-03-REPORT](MISSION-03-REPORT.md).
A política proporcional foi aprovada na Missão 04 e formalizada em
[VALIDATION-PROPOSAL](VALIDATION-PROPOSAL.md), incluindo alpha privado sem gate
completo. A exceção Figtree 800 será implementada no validador em tarefa posterior.

## Referências técnicas originais
- https://github.com/4gray/iptvnator/blob/master/docs/features.md
- https://github.com/4gray/iptvnator/blob/master/docs/development/README.md
- https://github.com/4gray/iptvnator/blob/master/TRADEMARK.md
- https://github.com/mpv-player/mpv/blob/master/Copyright
