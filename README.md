# Repair Atlas — simulador virtual de hardware

Simulador educacional, gratuito e de código aberto, para aprender a desmontar, montar, reparar,
testar e fazer upgrade de computadores no navegador. Cada equipamento é um "gêmeo digital": um modelo
3D em que cada peça é um objeto independente, ligado a regras físicas e elétricas e a uma simulação do
hardware que responde ao que foi montado, desconectado ou trocado.

Versão atual: **0.8** · Licença: MIT · Idiomas: português (Brasil), inglês e francês.

## O que há nesta versão

| Equipamento | Estado |
| --- | --- |
| Dynabook Tecra A50-J | **3D interativo completo** (69 peças, 3 variantes) |
| Microsoft Surface Laptop 3 | Ficha técnica verificada — 3D ainda não modelado |
| Microsoft Surface Laptop 4 13,5" (1950, 1951, 1958, 1959) | **3D interativo** (37 peças, 4 variantes) |
| Microsoft Surface Pro 9 | Ficha técnica verificada — 3D ainda não modelado |

O Surface Laptop 3 e o Surface Pro 9 aparecem na busca e têm variantes, especificações, particularidades e
Master Eggs com fonte, mas **não têm modelo 3D nem simulação**. A interface diz isso em vez de mostrar um
laptop genérico. O Surface Laptop 4 de 15" também não está modelado (tem placa e chassi diferentes).

### Dynabook Tecra A50-J

- Rotação livre, zoom, deslocamento, 9 vistas, aproximação automática da câmera.
- Abrir/fechar a tela, virar o equipamento, conectar o carregador, apertar o botão liga/desliga e
  qualquer tecla (100 teclas clicáveis).
- 67 itens removíveis (66 presentes de fábrica; o segundo slot de memória vem vazio): 35 parafusos
  individuais, 13 conectores e cabos, 5 travas, a tampa, 12 componentes e o conjunto da tela. A carcaça
  superior com teclado é fixa e o processador é soldado — ambos são identificados como tal e não têm
  remoção simulada.
- Seis modos: Livre, Guiado (com pré-visualização 3D da peça), Upgrade, Manutenção, Diagnóstico e
  Desmontagem completa (com remontagem e teste).
- Toda ação bloqueada explica o motivo e oferece o próximo passo.
- Simulação de hardware: POST, tela de erro, Setup de firmware simulado e um sistema educacional que
  lista o que foi reconhecido (memória, canal duplo, gráficos, SSD, Wi-Fi e antenas, bateria,
  ventiladores, temperatura).
- Inventário das peças removidas, histórico, desfazer/refazer, reiniciar, velocidade e repetição da
  animação, exportação do estado atual em GLB.
- 20 Master Eggs classificados (5 oficiais, 4 condicionais, 6 experimentais, 5 incompatíveis), cada um
  com fonte; os impossíveis trazem a explicação técnica.

### Microsoft Surface Laptop 4 13,5"

Modelado a partir do guia oficial de desmontagem e da lista de peças de serviço da Microsoft. Usa o mesmo
motor, os mesmos modos e as mesmas regras do Tecra, com o que é próprio deste equipamento:

- Acesso **por cima**: pés adesivos → 4 parafusos Torx Plus 5IP sob os pés → tela aberta → teclado
  (C-cover) levantado com ventosa, preso por ímãs → cabo flexível → teclado removido.
- O **rSSD** é o ponto de isolamento: sem ele o equipamento não liga nem na tomada, como diz o guia.
  Removê-lo é o primeiro passo antes de qualquer outro componente.
- **Bateria, placa, ventilador, dissipador e alto-falantes** são do conjunto inferior e não são peças de
  serviço avulsas: o simulador explica isso em vez de removê-los. **Processador e memória LPDDR4x são
  soldados.**
- **Peças de uso único** (pés, parafusos do teclado e das dobradiças, blindagens): podem ser recolocadas,
  mas o sistema avisa e o painel da peça oferece "usar peça nova".
- Tela removível (4 cabos sob blindagens, 2 parafusos internos e 4 das dobradiças), rSSD 2230 com
  variantes Microsoft e de terceiros, 78 teclas, Setup "Surface UEFI" (Volume + e Power), 5 defeitos de
  diagnóstico, 4 procedimentos e 8 Master Eggs (3 oficiais, 1 condicional, 1 experimental,
  3 incompatíveis) — 3 podem ser experimentados.

## Como executar

Não há etapa de build. É preciso apenas um servidor de arquivos estáticos (módulos ES não carregam de
`file://`):

```powershell
npm start
```

Depois abra `http://localhost:5173/`. O Three.js já está em `vendor/`; `npm install` só é necessário
para os testes de build (`esbuild`) ou para atualizar a cópia do Three.js (`npm run vendor`).

Para gerar um único arquivo HTML que abre direto do disco, como a V0.6:

```powershell
npm run build
```

O resultado fica em `dist/repair-atlas.html` (cerca de 0,9 MB, sem requisições externas).

## Testes

```powershell
npm test
```

54 testes automatizados (Node, sem navegador) cobrem as regras de dependência, o planejador de passos,
a desmontagem e remontagem completas dos dois equipamentos modelados, os cenários de boot, upgrades, manutenção, diagnóstico, a
integridade do catálogo e a paridade dos três idiomas. Os testes em navegador real feitos nesta versão
e seus resultados estão em [CHANGELOG.md](CHANGELOG.md).

## Precisão: o que é confirmado e o que é aproximado

Cada peça, especificação e Master Egg carrega um nível de confiança e as fontes, visíveis na interface.

- **Tecra — confirmado em fonte** (56 das 69 peças): existência, quantidade, tipo de fixação, conectores, ordem
  de desmontagem e dependências, a partir do manual de manutenção, do guia de tratamento seletivo, da
  lista de peças e do guia de CRU da Dynabook.
- **Tecra — aproximado** (13 peças, além de todas as posições): a posição exata de cada parafuso, conector e
  componente dentro da base e a forma das peças foram estimadas a partir de fotos de desmontagem. Não há
  dados CAD do fabricante; as dimensões externas (358,2 × 236,9 × 19,9 mm) são as oficiais.
- **Surface Laptop 4 — confirmado** (30 das 37 peças): sequência, fixadores (tipo e quantidade), cabos,
  peças de serviço e números de peça do rSSD, a partir do guia e da lista de peças da Microsoft.
- **Surface Laptop 4 — aproximado** (7 peças e todas as posições): forma e posição dos pés, do
  dissipador, do ventilador e dos alto-falantes; posições de parafusos e cabos. A capacidade e a
  velocidade da memória e o processador exato de cada SKU **não** são afirmados (variam por
  configuração e a fonte consultada não os fixa por número de modelo). O acabamento 3D é preto em todas as
  variantes; isso é cosmético e dito na ficha.
- **Simulado, não reproduzido**: o firmware e o sistema na tela são telas educacionais próprias. Não
  copiam o software da Dynabook, da Microsoft nem o Windows.

Limites conhecidos desta versão estão listados no fim do [CHANGELOG.md](CHANGELOG.md).

## Estrutura

```
index.html            página e mapa de importação
src/core/             simulação pura (sem DOM, sem 3D): regras, planejador, boot
src/engine/           cena Three.js: construtores de geometria, materiais, animação
src/data/             catálogo: modelos, peças de reposição, fontes
src/i18n/             textos em pt, en, fr
src/ui/               utilitários de DOM e a tela do equipamento
tests/                testes automatizados
tools/                servidor estático, cópia do Three.js, build de arquivo único
baseline/             a V0.6 original, sem alterações
docs/                 arquitetura e auditoria da V0.6
```

Leia [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) para o desenho do sistema e para o passo a passo de
como adicionar um equipamento, e [docs/AUDIT-V0.6.md](docs/AUDIT-V0.6.md) para a auditoria que motivou
a reescrita.

## Licenças e fontes

- Código e dados deste repositório: MIT.
- Three.js r172 (MIT), copiado em `vendor/three/` com a licença.
- Nenhum modelo 3D, imagem ou texto de terceiros foi incorporado: toda a geometria é gerada por código
  e os manuais são apenas citados e vinculados. Nomes de produtos e marcas pertencem aos seus donos e
  são usados para identificação.
- Nenhuma API paga ou serviço externo é necessário para executar.
