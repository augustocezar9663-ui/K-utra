# K-utra — instruções para o Claude

Este repositório guarda projetos de sites.

## Design: use sempre a skill `impeccable`

- Em TODO trabalho de site (criar, redesenhar, ajustar layout, tipografia, cores,
  animações, landing pages, componentes), invoque a skill `impeccable`
  (`/impeccable`) antes de escrever ou alterar a interface, e siga as orientações dela.
- Antes de considerar um site pronto, rode `/impeccable audit` e `/impeccable polish`
  no projeto e corrija o que for apontado.
- Os hooks em `.claude/settings.json` executam o detector do impeccable a cada
  edição de arquivo de UI; trate os achados antes de encerrar a tarefa.
- A skill está em `.claude/skills/impeccable/` (versão 4.13.16, fonte:
  github.com/pbakaus/impeccable). O binário do motor é baixado do GitHub
  Releases na primeira execução e não é versionado.
