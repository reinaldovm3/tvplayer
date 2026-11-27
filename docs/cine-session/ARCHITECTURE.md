# Arquitetura — decisão aprovada
Fork de https://github.com/4gray/iptvnator; manter Angular, TypeScript, Nx, Electron e SQLite existentes. Não migrar para React. Reutilizar serviços de playlists, portal, EPG e playback; inspecionar contratos antes de mudanças. Fixar tag estável e SHA após verificar releases e documentação dessa revisão. Node e pnpm conforme arquivos da revisão (.nvmrc, package.json); documentação consultada indicava Node 24.22.1 e pnpm 10.33.0, confirmar antes de instalar. Não substituir Node global.

## Limites
Renderer isolado; IPC mínimo e validado; rede e persistência pelos serviços existentes. Auditar armazenamento de URLs e credenciais, proteger com mecanismos Windows quando necessário. Dados e identificadores próprios, sem colidir com instalação IPTVnator. Desativar ou redirecionar updater upstream antes de distribuir. Sem nuvem obrigatória. TMDB opcional com chave do usuário, respeitando atribuição e limites. MPV incorporado é experimental: validar antes de torná-lo padrão; manter player web existente como alternativa. Auditar licença do binário MPV e FFmpeg/dependências antes de redistribuir; MIT do projeto não cobre tudo. VLC, 2k-Player e Stremio apenas referências nesta fase; não copiar código GPL sem decisão explícita de licenciamento.

## Referências
- https://github.com/4gray/iptvnator/blob/master/docs/features.md
- https://github.com/4gray/iptvnator/blob/master/docs/development/README.md
- https://github.com/4gray/iptvnator/blob/master/TRADEMARK.md
- https://github.com/mpv-player/mpv/blob/master/Copyright
