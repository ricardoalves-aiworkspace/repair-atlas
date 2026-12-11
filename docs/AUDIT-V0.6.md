# Auditoria técnica da V0.6

Objeto: `RepairAtlas_Tecra_A50J_V06.html` (arquivo único, cerca de 50 kB), preservado sem alterações em
[`baseline/`](../baseline/RepairAtlas_Tecra_A50J_V06.html) e no primeiro commit do repositório.

## Como foi auditada

1. Leitura integral do código.
2. Execução em navegador: carregamento sem erros de console, vistas da base e da tela aberta, e uma
   desmontagem completa por script (34 passos, 27 itens removidos). Esse comportamento foi a referência
   do que não podia regredir.
3. Conferência de cada peça e de cada regra com a documentação de serviço da Dynabook.

## O que a V0.6 fazia bem (e foi mantido)

- Modelo 3D próprio do Tecra A50-J com peças clicáveis e ordem de desmontagem.
- Clique direto na peça para remover ou recolocar.
- Guia passo a passo, desfazer, reiniciar e três idiomas.
- Pré-visualização de upgrades e uma lista de "Master Eggs".
- Arquivo único que abre do disco (mantido como build opcional: `npm run build`).

## Problemas encontrados

### Motor 3D

| # | Problema | Efeito |
| --- | --- | --- |
| M1 | Motor próprio que reconstrói toda a geometria a cada quadro (WebGL com triângulos lisos e alternativa em Canvas 2D) | Sem luz, sombra ou material; custo por quadro cresce com o número de peças |
| M2 | Projeção ortográfica | Sem noção de profundidade; zoom não aproxima de verdade |
| M3 | "Virar" é só um movimento de câmera | O equipamento nunca vira; não há relação entre lado e acesso |
| M4 | Peças removidas desaparecem | Não há bancada, inventário nem como ver a peça fora do equipamento |
| M5 | Sem suporte a glTF/GLB | Impossível importar ou exportar geometria |
| M6 | Parafusos, cabos e antenas não existem como objetos | 9 parafusos "aproximados" na tampa, nenhum interno |

### Regras e simulação

| # | Problema | Efeito |
| --- | --- | --- |
| R1 | Dependências escritas em uma função `deps()` fixa | Só serve para este modelo; nenhuma regra de remontagem |
| R2 | Energia é uma caixa "confirmo que desliguei" | Bateria, carregador e botão não participam da simulação |
| R3 | Ligar é recusado se qualquer peça estiver fora | Nenhum diagnóstico: sem RAM, SSD vazio e ventilador solto dão a mesma resposta |
| R4 | Nenhuma verificação de compatibilidade | Qualquer "upgrade" é aceito |
| R5 | Bloqueios sem explicação consistente | O usuário não sabe o que falta |
| R6 | Remove teclado, touchpad e tela por um clique | O teclado deste modelo é parte da carcaça superior; a tela precisa de dobradiças e cabos |

### Interface

| # | Problema |
| --- | --- |
| U1 | Desfazer sem refazer; reiniciar não limpa modo nem alvo |
| U2 | Seletor de upgrade não atualiza a tela ao mudar (`onchange` sem `update()`) |
| U3 | A pré-visualização de eGPU/CPU mostra dois botões "Cancelar" |
| U4 | Muitos textos fora da tabela de idiomas |
| U5 | Teclas não clicáveis; não existe carregador; sem histórico, inventário, velocidade ou repetição |
| U6 | Os botões dos Surface só abrem um link externo |

### Engenharia

| # | Problema |
| --- | --- |
| E1 | Um único arquivo com motor, dados, regras, textos e interface misturados |
| E2 | Nenhum teste automatizado |
| E3 | Sem controle de versão |
| E4 | Especificações sem fonte nem nível de confiança |

## Decisão: evoluir sobre uma nova base

Os problemas M1–M6 não tinham correção incremental: iluminação, sombras, hierarquia com pivôs,
picking por raio e glTF equivalem a reescrever um motor. Entre Three.js e Babylon.js, ambos gratuitos e
de código aberto, o Three.js foi escolhido por ser menor para este uso, funcionar como módulos ES sem
etapa de build e ter exportador e carregador de glTF maduros. A versão r172 foi copiada para `vendor/`
para que o projeto não dependa de CDN.

O restante foi reorganizado em camadas (ver [ARCHITECTURE.md](ARCHITECTURE.md)) para que modelo, regras
e textos sejam dados, e não código.

## Correspondência problema → solução na V0.7

| Problema | Solução |
| --- | --- |
| M1, M2 | Cena Three.js com câmera em perspectiva, materiais PBR, luz e sombras |
| M3 | O equipamento gira de verdade; o lado define o que é acessível (`access`) |
| M4 | Bancada com lugar fixo para cada peça, bandeja de parafusos e aba Inventário |
| M5 | Peças podem ser `geo: { type: 'gltf', url }`; exportação GLB do estado atual |
| M6 | 35 parafusos, 13 conectores e cabos, 5 travas, todos independentes |
| R1 | Relações declaradas por peça (`blockedBy`, `retains`, `connects`, `host`, `safety`, `fit`…) |
| R2 | Bateria, conector da bateria, carregador e botão fazem parte do estado |
| R3 | `evaluateBoot` com códigos de falha, alertas e observações |
| R4 | Itens com formato, encaixe e classificação; encaixe incompatível é recusado com motivo |
| R5 | Todo comando devolve um código de motivo; a interface o traduz e oferece o próximo passo |
| R6 | Carcaça superior fixa; tela presa por 6 parafusos de dobradiça, cabo e antenas |
| U1–U6 | Refazer, histórico, inventário, velocidade, repetição, 100 teclas, carregador, catálogo com fichas |
| E1 | Camadas `core` / `engine` / `data` / `i18n` / `ui` |
| E2 | 41 testes automatizados |
| E3 | Git, com a V0.6 como primeiro commit |
| E4 | `conf` e `src` em cada peça, especificação e Master Egg |
