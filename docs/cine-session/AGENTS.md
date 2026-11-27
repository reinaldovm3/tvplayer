# Instruções para agentes — Cine Session Player

Estas instruções complementam o [AGENTS.md da raiz](../../AGENTS.md), fonte
canônica das regras comuns e dos contratos técnicos upstream. Documentos do
projeto: [PROJECT](PROJECT.md), [ARCHITECTURE](ARCHITECTURE.md),
[DESIGN](DESIGN.md), [ROADMAP](ROADMAP.md) e [BOOTSTRAP](BOOTSTRAP.md).
O [relatório Foundation](FOUNDATION-REPORT.md) registra evidências e pendências;
não amplia o escopo autorizado. A Missão 02 autoriza a primeira interface
Obsidian Adaptive sobre a base aprovada. O checkpoint 02A foi validado pelo
Product Owner. Os resultados visuais de 02B e 02C também foram aprovados
definitivamente, com consolidação/publicação autorizadas somente em
cine-session/development. A exceção deste checkpoint preserva as pendências
documentadas no [relatório da 02C](MISSION-02C-REPORT.md); não altera validadores
ou critérios futuros. A Missão 03 está autorizada para identidade técnica,
isolamento e proposta de validação, preservando a interface aprovada.
O checkpoint da Missão 03 recebeu autorização específica de commit/push somente
em `cine-session/development`, com exceção ao gate completo, sem repeti-lo.
A proposta de validação continua pendente; aguardar autorização para a Missão 04.
Não há autorização para instalador, MPV, merge, force push, release ou ampliação
funcional. O isolamento agora é imposto pela entrada Electron, antes da
persistência; usar `pnpm run serve:backend`. A investigação solicitada no
[relatório da Missão 02A](MISSION-02-REPORT.md) está documentada no
[relatório da Missão 03](MISSION-03-REPORT.md), com suas limitações.

Leia PROJECT.md, ARCHITECTURE.md, DESIGN.md, ROADMAP.md e BOOTSTRAP.md antes de agir. Preserve as instruções upstream; em conflito, reporte antes de modificar. Projeto hobby: mudanças pequenas, objetivas, testes proporcionais, sem refatorações gratuitas. Não altere Cine Session Web. Não inclua listas, credenciais ou chaves reais em código, logs, commits ou fixtures. Não desative TLS, sandbox ou isolamento de contexto. Preserve copyright e licenças de dependências. Não publique releases nem faça merge sem autorização. Relate arquivos alterados, comandos executados, resultados reais e pendências. Entrega oficial futura: instalador Windows x64 .exe. Não declare testes não executados. Preserve a base validada na Fase 0.
