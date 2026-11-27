# Fase 0 — tarefa inicial para Codex
1. Confirme que o remoto origin é o fork do usuário, nunca o upstream original. Adicione upstream se necessário. Não modifique o Cine Session Web.
2. Inspecione tags/releases e selecione uma revisão estável; registre SHA, licença, versões de Node/pnpm e instruções de build. Não assuma que master é estável.
3. Leia AGENTS.md upstream e documentação da revisão. Use gerenciador de versões isolado. Instale com lockfile congelado (pnpm install --frozen-lockfile se aplicável).
4. Execute comando de desenvolvimento documentado (pnpm run serve:backend na documentação auditada). Use dados isolados quando suportado. Não altere código para maquiar falhas.
5. Valide abertura, importação de M3U pública autorizada, reprodução, fechamento e persistência; avalie MPV incorporado separadamente. Não exponha credenciais. Execute build/empacotamento documentado para Windows x64, sem publicar.
6. Reporte SHA, versões, comandos, resultados, caminho do artefato se produzido, erros e recomendações. Pare no gate para aprovação antes do redesign.
