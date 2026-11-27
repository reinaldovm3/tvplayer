# Missão 04 — Primeiro instalador Windows

Encerramento em 2026-11-27. Base: `beef80ca8346340dff06eafd5af040a91c5c3109`,
branch `cine-session/development`. **0.1.0-alpha.1 é o primeiro marco
operacional privado do Cine Session Player**, validado manualmente pelo Product
Owner. Não constitui release estável ou aprovação do gate completo.

## Artefato gerado

| Item | Resultado registrado na geração |
| --- | --- |
| Instalador | `C:\CINE-SESSION-PLAYER\dist\executables\CineSession-Setup.exe` |
| Produto / executável | Cine Session Player / `CineSessionPlayer.exe` |
| Versão | `0.1.0-alpha.1` |
| Alvo | Windows x64, NSIS, instalação por usuário |
| Tamanho | 159.013.478 bytes, aproximadamente 151,6 MiB |
| SHA-256 | `F7DCFF13FD66D851011373058082ED8540389733AC30B2F9DBED8F5EA86EB516` |
| Assinatura digital | Ausente; executável e instalador com Authenticode `NotSigned` |
| App ID | `com.cinesession.player` |
| MPV | Runtime ausente, marcador de indisponibilidade presente |
| Espaço após geração | Aproximadamente 34,5 GiB livres em C:, na consulta então realizada |

Artefato, checksum auxiliar, logs e sondas permanecem locais em diretórios
ignorados. Não integrarão o checkpoint nem serão enviados ao GitHub.

## Preparação e empacotamento

Node 24.22.1 e pnpm 10.33.0 confirmados; lockfiles equivalentes após normalizar
CRLF. A versão própria é SemVer válida e foi propagada pelos mecanismos existentes
de build/metadados, sem refatorações ou atualização de dependências. No PE do
executável, ProductVersion numérico é `0.1.0.0` e FileVersion contém
`0.1.0-alpha.1`; instalador e package.json registram a versão alpha completa.

Executados uma vez, antes do adendo que transferiu a geração manual ao PO:

```powershell
pnpm nx run electron-backend:make --platform=windows --arch=x64 --publishPolicy=never --output-style=static
pnpm run verify:package-layout -- windows x64
```

Ambos passaram. O target make e suas 14 dependências concluíram em cerca de
5min18s. Foram usados os targets existentes; não houve repetição de builds
equivalentes. O builder preparou os módulos nativos existentes e baixou o runtime
Electron necessário ao pacote, sem instalar/atualizar dependências via pnpm.
Warnings de compilação e budgets não foram ocultados nem seus limites alterados.

Quando o adendo chegou, geração e verificação já estavam concluídas. Esse estado
foi informado ao PO; nenhuma nova geração foi iniciada após o adendo.
Nenhuma instalação/desinstalação foi realizada pelo agente no perfil real.

## Verificações do agente

- Identidade, versão e assinatura consultadas nos recursos PE; ícone extraído
  do executável coincide pixel a pixel, em 32 × 32, com o símbolo original.
  SVGs e interface aprovada não foram modificados.
- Verificador oficial confirmou layout e resolução do better-sqlite3 empacotado.
  O executável em modo Node executou escrita/leitura SQLite exclusivamente em
  memória, com saída zero, arquitetura x64 e dependências resolvidas somente
  dentro do pacote. Isso não foi smoke da interface gráfica.
- Licenças MIT/TRADEMARK copiadas conferem com os originais; licença Figtree e
  aviso dos ícones estão no ASAR. Avisos Electron/Chromium acompanham o runtime.
- Auditoria não encontrou perfis, listas ou bancos de usuário no pacote.
  `node_modules/@angular/forms/resources/code-examples.db` é um recurso de
  exemplos da dependência, idêntico ao arquivo instalado, não um banco do usuário.
- Sem app-update.yml/yaml; bootstrap ativo usa DisabledAppUpdateService, sem
  importar electron-updater. Não há binários MPV no pacote; ausência opcional
  aceita pelo verificador existente, sem contornar falhas ou segurança.
- SHA-256 calculado e salvo localmente. Uma tentativa adicional de teste de
  arquivo com 7zip-bin não foi executada porque esse nome de pacote não estava
  disponível; não constitui verificação de integridade adicional aprovada.
- `agents:validate`, `release:notes:validate` (162 notas) e integridade do diff
  passaram na preparação. Não foi executado gate completo.

Sem Windows Sandbox disponível, não foi aberto o app empacotado pelo agente.
Uma sonda de perfil temporário com várias variáveis encerrou com `0x80000003`;
a sonda mínima confirmou que alterar APPDATA não redirecionava appData neste
Windows. Não foi usada essa alternativa insegura para abrir o perfil de produção.

## Validação manual do Product Owner

O PO confirmou, após realizar pessoalmente a instalação:

- Instalação e abertura bem-sucedidas.
- Identidade visual preservada.
- Primeira abertura sem fontes herdadas.
- Importação Xtream Codes funcional e carregamento do catálogo.
- Reprodução de TV ao vivo, filmes e séries.
- Persistência da fonte após reiniciar.
- Home preenchida após reiniciar.

Esses resultados são evidência manual informada pelo PO, não testes repetidos
pelo agente. Nenhuma URL, credencial, nome de fonte, título do catálogo ou
captura real foi incorporado à documentação.

## Política e pendências

A [política aprovada](VALIDATION-PROPOSAL.md) foi formalizada na orientação
canônica: checkpoints proporcionais, testes/integração para mudanças críticas,
empacotamento e funcionamento real para alphas privados, critérios completos
para releases estáveis. A exceção estrita Figtree 800 foi aprovada, mas a alteração
do validador continua reservada para tarefa posterior.

Coexistência integral com IPTVnator e desinstalação **ainda não verificadas**.
A primeira abertura limpa é evidência positiva, sem encerrar a investigação da
origem histórica dos dados da 02A. Permanecem abertas: 96 falhas do gate sem
origem comprovada, limite de sombras, implementação da exceção tipográfica e
títulos aparentemente duplicados em Continuar assistindo. Sem MPV/assinatura;
nenhuma declaração de estabilidade, gate aprovado ou falhas preexistentes.

As missões 05A e 05B foram registradas no [ROADMAP](ROADMAP.md), sem implementação.
O encerramento autoriza commit/push do checkpoint somente em
`cine-session/development`, pela política proporcional. Não repetir builds ou
testes realizados; não publicar o instalador, criar release, merge ou force push.
Aguardar nova autorização do Product Owner.

No encerramento foram feitas somente revisão documental/privacidade,
validação da guidance alterada e verificação do diff. Nenhum build ou teste
da aplicação foi repetido; o instalador permanece fora do checkpoint Git.
