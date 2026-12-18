---
name: _local-edr-policy-021-file-rules
description: O GitHub (talessc74) é a fonte oficial do código; o trabalho é feito e commitado no clone git do Mac, nunca na cópia do iCloud, que é atualizada sozinha por gancho do git; nada é apagado (vai para _arquivo); todo trabalho termina em commit e push e com um relato de uma linha.
apply-to: Todo o repositório multi-agent-system e qualquer agente (local ou na nuvem) que trabalhe nele
valid-from: 2026-12-17
---

# _local-edr-policy-021: Regras de arquivos do projeto

## Context and Problem Statement

O código existia em mais de um lugar (clones git, cópia no iCloud, Downloads, Desktop), o que
abre espaço para trabalho perdido ou editado na cópia errada. O titular definiu, em 2026-12-17,
as regras abaixo, que valem para pessoas e agentes de IA. A mesma regra está no app
(`talessc74/EAI_SwiftUI`, `_local-edr-policy-003`).

## Decision Outcome

Regras de arquivos deste projeto (siga sempre):

1. A fonte oficial do código é o repositório git no GitHub (talessc74). Todo trabalho termina em
   commit e push para o GitHub. Nada fica só em pasta solta.
2. No Mac do titular, o clone do git é a pasta de trabalho. Edite e faça commit dentro dele, nunca
   na cópia do iCloud.
3. A cópia no iCloud fica em: iCloud Drive > Empresa Rádio Kactus > Projetos > <nome do app> >
   Código. Ela é atualizada sozinha por um gancho do git no Mac a cada commit ou git pull. Não
   edite essa pasta à mão.
4. Se o agente roda na nuvem, não alcança o iCloud: faz commit e push e avisa o titular para dar
   git pull no clone do Mac, que a cópia do iCloud se atualiza.
5. Se o agente roda no Mac e trabalhou fora do clone (Swift Playgrounds, Downloads, Desktop),
   leva as mudanças para o clone, faz commit e push.
6. Nunca apague nada. O que sair vai para uma pasta `_arquivo` no mesmo lugar.
7. Repositório com SwiftUI no nome é o app; sem o sufixo pode ser o site.
8. Ao terminar, diga ao titular em uma linha: o commit, se foi para o GitHub e se o iCloud já foi
   atualizado.

## Fatos do sistema (2026-12-17)

- Este repositório (`talessc74/multi-agent-system`) é o site eaijuridico.com.br; o app é
  `talessc74/EAI_SwiftUI`.
- O gancho de cópia para o iCloud (`~/.local/bin/kactus-sync-codigo`, chamado por
  `.git/hooks/post-commit` e `post-merge`) está instalado no clone `~/EAI_site/multi-agent-system`
  desde 2026-12-17, com `git config kactus.projeto 'EAI?/Site'` e `kactus.raiz` apontando para
  esse clone. A cópia fica em Projetos > EAI? > Site > Código, separada da cópia do app
  (Projetos > EAI? > Código). Os ganchos ficam fora do git: um clone novo precisa deles
  reinstalados.
- Há dois clones no Mac: `~/EAI_site/multi-agent-system` (em dia com a `main`) e
  `~/multi-agent-system` (com 1 commit local fora do GitHub, 5 atrás).
- Complementa `_local-edr-policy-002` (commits atômicos) e a autorização de deploy em
  `devops/002-production-deploy-authorization.md`.

## Assinaturas ARGUS

```
[SURGEON] Uma fonte de verdade; nada de trabalho fora do clone.
[VIGIL] Commit e push como ponto de recuperação; cópia do iCloud é derivada, não editável.
[BAU] Nada é apagado; o que sai vai para _arquivo.
[SCRIBE] Texto do titular registrado como policy; índice e README atualizados.
[HERALD] Validade a partir de 2026-12-17, validada pelo titular no pedido.
```
