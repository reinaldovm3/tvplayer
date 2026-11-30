# Instruções para agentes — Cine Session Player

Estas instruções complementam o [AGENTS.md da raiz](../../AGENTS.md), fonte
canônica das regras comuns e dos contratos técnicos upstream. Documentos do
projeto: [PROJECT](PROJECT.md), [ARCHITECTURE](ARCHITECTURE.md),
[DESIGN](DESIGN.md), [ROADMAP](ROADMAP.md) e [BOOTSTRAP](BOOTSTRAP.md).
Aplicar permanentemente a equivalência essencial Windows/Android definida em
[PROJECT](PROJECT.md#plataformas-e-prioridades); avaliar impacto Android em cada
decisão, sem antecipar APK/Together. A Issue #11 autoriza somente a fundação do
catálogo e seu índice; entregas visuais e dados pessoais têm missões próprias.
A [revisão UX](UX-REVIEW.md) consolida as decisões da Issue #2, sem autorizar
implementação. Seu [relatório](ISSUE-02-REPORT.md) propõe checkpoint documental.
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
Na Missão 04, o Product Owner aprovou a política em VALIDATION-PROPOSAL.md,
incluindo alpha privado com verificações de empacotamento e funcionamento real,
sem gate completo. Windows x64 NSIS 0.1.0-alpha.1 foi gerado sem MPV/assinatura
e validado manualmente pelo PO, primeiro marco operacional privado.
Encerramento autoriza commit/push somente em `cine-session/development`, sem
upload do instalador, novos builds/testes, merge, force push ou release.
A exceção estrita Figtree 800 foi aprovada; implementar o validador em tarefa
posterior. Preservar as pendências. A Missão 05A está autorizada para navegação
e refinamento incremental, com validação proporcional e dados sintéticos, sem
commit/push, instalador ou gate completo. O PO informou avaliação manual positiva
da 05A. O refinamento local do painel de episódios está autorizado, sem publicar
ou empacotar; aguarda avaliação própria. 05B continua sem autorização.
Ver MISSION-05A-REPORT.md e MISSION-05A-EPISODES-REPORT.md.
O isolamento agora é imposto pela entrada Electron, antes da
persistência; usar `pnpm run serve:backend`. A investigação solicitada no
[relatório da Missão 02A](MISSION-02-REPORT.md) está documentada no
[relatório da Missão 03](MISSION-03-REPORT.md), com suas limitações.

Leia PROJECT.md, ARCHITECTURE.md, DESIGN.md, ROADMAP.md e BOOTSTRAP.md antes de agir. Preserve as instruções upstream; em conflito, reporte antes de modificar. Projeto hobby: mudanças pequenas, objetivas, testes proporcionais, sem refatorações gratuitas. Não altere Cine Session Web. Não inclua listas, credenciais ou chaves reais em código, logs, commits ou fixtures. Não desative TLS, sandbox ou isolamento de contexto. Preserve copyright e licenças de dependências. Não publique releases nem faça merge sem autorização. Relate arquivos alterados, comandos executados, resultados reais e pendências. Entrega oficial futura: instalador Windows x64 .exe. Não declare testes não executados. Preserve a base validada na Fase 0.
