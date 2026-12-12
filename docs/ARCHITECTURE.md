# Arquitetura

O projeto é um conjunto de módulos ES sem etapa de build. A regra que organiza tudo: **o equipamento é
um dado, não um programa.** Motor, regras e interface não conhecem o Tecra A50-J; eles leem a descrição
de um modelo e a executam.

```
            src/data  (modelos, peças de reposição, fontes)
                 │
                 ▼
  src/core ── Sim ──────────────┐   estado + regras + planejador + boot   (puro, testável em Node)
                 │ onChange     │
                 ▼              ▼
  src/engine  AtlasScene     src/main.js  interface (DOM)
  (Three.js: reconcilia       (modos, painéis, tela do equipamento)
   a cena com o estado)             │
                                    ▼
                              src/i18n  t(chave) → pt | en | fr
```

## Camadas

### `src/core` — simulação pura

Sem DOM e sem Three.js; é o que os testes de Node exercitam.

- **`sim.js` — `Sim`**: o estado (`out`, `fitted`, `lidOpen`, `flipped`, `power`, `thermal`…), os
  comandos (`remove`, `install`, `toggle`, `fitItem`, `flip`, `setLid`, `setCharger`, `pressPower`,
  `maintenance`, `loadScenario`…), desfazer/refazer por instantâneos e o registro de ações. Todo comando
  devolve `{ ok: true }` ou `{ ok: false, code, … }`. O código é o motivo do bloqueio
  (`powerOn`, `chargerConnected`, `notIsolated`, `blockedBy`, `retainedBy`, `hasChild`, `hostMissing`,
  `targetMissing`, `collision`, `mechanical`, `wrongSlot`, `needFlip`, `needUpright`, `soldered`, `undocumented`, `fixed`…), e a interface o traduz.
  `undocumented` marca peças cuja remoção as fontes usadas não descrevem: o simulador recusa e explica, em vez
  de inventar o procedimento.
  Unidades de armazenamento são os slots de `DRIVE_SLOTS` (`m2`, `m2s`, `rssd`, `sata25`, `msata`): uma unidade
  nova chega vazia (`os: false`) a menos que o item diga `preloaded`. Um processador declarado em
  `roles.cpu` que não seja soldado pode faltar; nesse caso o boot para em `noCpu`.
  Com `system.storageSoldered` (MacBook Pro 2016–2019 em diante) o armazenamento é da placa: aparece sempre
  detectado e com o sistema, sem slot. `roles.backlightConn` e `roles.keyboardConn` aceitam um cabo ou uma lista.
  Uma configuração pode trazer `ramMaxSpeed` próprio, que tem prioridade sobre `system.ramMaxSpeed` (no Latitude 5450
  a memória roda a 5200 MT/s com Core de 13ª geração e a 5600 com Core Ultra).
  Na geometria, `chassis.uniform` (com `metal` e `rough`) pinta a carcaça inferior e a tampa na cor do chassi,
  para gabinetes unibody; `battery` aceita `geo.packs` para baterias em vários blocos.
- **`guide.js` — planejador**: dado um objetivo (remover X, instalar X, montar tudo, ligar), calcula o
  **próximo passo primitivo** consultando as mesmas regras que o usuário enfrenta. Por isso o guia nunca
  propõe um passo que a simulação recusa (há um teste que verifica isso para cada peça). `Procedure`
  encadeia fases: `remove → fit → install → act → assemble → boot`.
- **`boot.js` — `evaluateBoot`**: a partir do estado, decide o resultado ao ligar: um código
  (`noPower`, `noCpu`, `noBoard`, `thermalTrip`, `noRam`, `ramUnseated`, `ramFault`, `noBootDevice`, `noOS`, `os`),
  alertas, observações e o inventário de hardware reconhecido.

### `src/engine` — cena 3D

- **`builders.js`**: geometria paramétrica (placa, SO-DIMM, M.2, ventiladores, dissipador, bateria,
  tampa, carcaça com teclado, conjunto da tela…). Tudo em milímetros. Para laptops com teclado
  removível há `keyboardPanel` (teclado como peça própria, articulado na borda da frente) e `cCover`
  com `noKeys` (só o apoio de mãos); `topCover` também aceita `noKeys` quando a moldura é fixa e o
  teclado sai por cima (ThinkPad T14 Gen 5); `bucket` aceita `openings` (baias abertas no fundo, como a da
  bateria e a da tampa de serviço); `drive25` (disco ou SSD de 2,5", altura do item) e `msata`.
- **`materials.js`**: materiais PBR compartilhados e texturas geradas em canvas (legendas de teclas,
  etiquetas).
- **`scene.js` — `AtlasScene`**: carrega um modelo e **reconcilia** a cena com o estado da simulação
  (`sync()`): compara onde cada peça está com onde deveria estar e anima a diferença. A interface nunca
  move objetos; ela envia comandos à `Sim`. Também cuida de câmera e vistas, seleção por raio, destaque,
  bancada, repetição de animação e exportação GLB.
- **`tween.js`**: fila de animações com velocidade global e modo instantâneo.

Dois referenciais, ambos em mm: `top` (posição de uso) e `service` (base para cima). Uma peça declara em
qual vive (`frame`) e de que lado é acessível (`access`).

### `src/data` — catálogo

- **`catalog.js`**: lista de modelos e busca por fabricante, modelo, código de produto ou de variante
  (um código de variante fixa aquela variante; variantes nunca são misturadas).
- **`models/<id>.js`**: identificação, variantes, especificações, notas, Master Eggs, procedimentos de
  manutenção, defeitos de diagnóstico e fontes.
- **`models/<id>.parts.js`**: geometria e a lista de peças com suas relações.
- **`items.js`**: peças de reposição que cabem em um slot (memórias, SSDs, placas Wi-Fi), com formato,
  encaixe e classificação de compatibilidade. `models: [id]` (opcional) restringe a peça aos modelos
  cuja lista oficial a cita: `itemsForSlot(tipo, modelId)` só a oferece a eles e `Sim.fitItem` a recusa
  nos outros com `notForModel`. Sem `models`, a peça é genérica.
- **Chassis compartilhados**: quando o fabricante publica um único guia para dois modelos, as peças vêm
  de uma função construtora com opções (`surface-laptop-135.parts.js` → `buildSurfaceLaptop135({ label,
  battery, rssdShape, wlanLabel })`) e o texto comum de um módulo `*.shared.js` (informações, notas,
  procedimentos, defeitos parametrizados, Master Eggs com opções). Cada modelo mantém suas próprias
  fontes: toda chave citada no módulo comum precisa existir no `sources` de cada modelo (o teste de
  dados verifica).
- **Família com interior variável (Surface Pro)**: `surface-pro.parts.js` → `buildSurfacePro(spec)`
  monta a parte comum da família (kickstand com trava `ks_open`, tampa, rSSD, tela colada com adesivo
  `disp_psa`, blindagem `disp_shield` e flex `disp_fpc`) e transforma `spec.modules` em peças: cada
  módulo declara `after` (módulos que saem antes, segundo o guia), `screws` (grupos com chave, posição e
  uso único), `covers` (blindagens/fitas que liberam os cabos) e `conns` (cabos ligados à placa).
  `system.form = 'tablet'` desliga a tampa no núcleo (`Sim.hasLid`), no planejador, na cena e na
  interface. `fit[].code = 'needFirst'` expressa "esta peça entra antes" (blindagem antes de colar).

### `src/i18n` e `src/ui`

- `t('chave', params)` para textos da interface; `tl({ pt, en, fr })` para textos que vêm dos dados.
  Um teste falha se uma chave usada no código não existir, se faltar um idioma ou se os marcadores
  `{x}` divergirem entre idiomas.
- `ui/screen.js` desenha a tela do equipamento (logotipo, erro de POST, Setup, sistema) em um canvas que
  a cena usa como textura.

## Descrição de uma peça

```js
{
  id: 'ram1', kind: 'component', group: 'memory',
  frame: 'service', access: 'bottom',          // referencial e lado de acesso
  host: 'board', blockedBy: ['cover'],         // montada na placa; a tampa impede o acesso
  name: L('Memória RAM · slot 1', 'RAM module · slot 1', 'Barrette RAM · emplacement 1'),
  pos: [x, y, z], geo: { type: 'sodimm' },     // ou { type: 'gltf', url, scale, rot }
  seatLatch: ['ram1_la', 'ram1_lb'],           // travas que a prendem
  safety: 'isolated',                          // 'off' = desligado; 'isolated' = bateria desconectada
  slot: { type: 'sodimm', forms: ['ddr4-sodimm'], shape: 'ram-ddr4-8g-3200' },
  poses: [{ when: [['ram1_la', 'out'], ['ram1_lb', 'out']], rot: [...] }],  // pose condicional: módulo inclinado
  motion: { type: 'slide', dir: [0, 0, 1], dist: 16 },  // como sai: unscrew | slide | lift
  conf: 'confirmed', src: ['mm', 'st', 'ds'], info: 'ram',
}
```

| Campo | Significado |
| --- | --- |
| `kind` | `component`, `assembly`, `panel`, `screw`, `connector`, `latch`, `frame` (fixa), `soldered` |
| `blockedBy` | peças que impedem o acesso físico |
| `retains` | para parafusos, travas e conectores: a peça que eles prendem |
| `connects` | para conectores: as duas peças ligadas eletricamente |
| `host` | a peça em que esta está montada (não se remove o hospedeiro com filhos) |
| `requiresOut` | peças que precisam estar fora antes desta |
| `fit` | regras de colisão ao recolocar (ex.: módulo inclinado impede fechar a tampa) |
| `follows` | visível apenas enquanto a peça indicada está no equipamento |
| `lidOpen` | exige a tela aberta (acesso por cima com o teclado removível); recusa `needLidOpen` |
| `lidClosed` | exige a tela fechada |
| `consumable` | peça de uso único: removê-la a marca como usada; recolocá-la gera a observação `reusedConsumables` até que `replaceConsumable` a troque por uma nova |
| `withItem` | peça que só existe quando o slot indicado tem um item (cabo do HD opcional do Inspiron 15 3520). Com o slot vazio de fábrica ela começa fora, `exists()` a ignora e a montagem completa não a exige; ao instalar um disco, o cabo aparece e precisa ser ligado |
| `nonService` | existe no equipamento mas não é peça de serviço avulsa; recusa `nonService` com explicação. Junto com `fixed` (bateria do relógio do ProBook 440 G11, que o guia manda nunca soltar), o planejador não tenta tirá-la e ela fica de fora da desmontagem completa |
| `showWhenLidOpen` | ferramenta (ex.: ventosa) mostrada só com a tela aberta |
| `conf` / `src` | nível de confiança e chaves das fontes |

O bloco `system` do modelo liga peças a papéis elétricos (slots de memória, armazenamento, ventiladores,
isolamento da bateria, porta de carga), que é o que `evaluateBoot` lê. Campos acrescentados na 0.8 para o
Surface Laptop 4:

| Campo | Significado |
| --- | --- |
| `roles.keys` | peça que carrega as teclas e o LED (se diferente de `frame`) |
| `roles.powerGate` | peças sem as quais nada liga, nem na tomada (rSSD no Surface) |
| `roles.displayConns` | todos os cabos que precisam estar ligados para haver imagem |
| `roles.wlanBuiltIn` | rótulo do Wi-Fi soldado na placa (sem slot) |
| `roles.battConn`, `fans[].conn` | podem ser `null` quando não há conector acessível |
| `isolation.rtcLoss` | `false` quando a fonte não indica perda de data e hora ao isolar |
| `roles.storage[].conn` | cabo de um disco de baia (2,5"): solto, o disco não é detectado (0.18) |
| `ramSoldered`, `ramType` | memória soldada: o sistema mostra o tipo e "conforme a configuração"; `ramType` pode ser texto traduzido (`L(...)`), como "memória unificada" no MacBook Air M3 |
| `follows` sem `host` | peça que acompanha outra sem prendê-la: o dissipador do ProBook 440 G11 sai junto com a placa-mãe, mas também pode sair sozinho |
| `roles.fans: []` | equipamento sem ventilador (MacBook Air M3): sem leitura de ventilador nem limpeza |
| `roles.heatsink` fixo | se o dissipador não pode sair (fixo, não documentado ou sem serviço), o painel não mostra os botões de pasta térmica |
| `firmware.keyLabel`, `mainTab`, `bootTab` | tecla ou combinação de entrada no Setup e nomes das abas |

## Como adicionar um equipamento

1. **Reúna fontes antes de modelar**: manual de serviço, lista de peças, fotos de desmontagem. Registre
   cada uma em `sources` e marque cada dado como `confirmed` ou `approx`.
2. Crie `src/data/models/<id>.js` com `status: 'datasheet'` (identificação, variantes, especificações,
   notas, Master Eggs). Já aparece na busca como ficha técnica.
3. Crie `<id>.parts.js`: geometria externa, depois as peças com suas relações. Reaproveite os
   construtores de `builders.js` ou aponte para arquivos GLB (`geo.type: 'gltf'`).
4. Declare `system`, `procedures`, `faults` e `upgrades`; mude para `status: 'modeled'`.
5. Registre o modelo em `catalog.js` e rode `npm test`. Os testes de dados verificam, para qualquer
   modelo: grafo de peças fechado, ausência de ciclos de dependência, peças dentro da carcaça, fontes
   resolvíveis e textos nos três idiomas.

Desktops cabem no mesmo esquema: nada no `core` pressupõe tampa, dobradiça ou bateria. Elas existem
porque o modelo as declara (`system.roles`, `lid`).

## Distribuição

- **Desenvolvimento:** `index.html` + módulos ES, sem build (`npm start`).
- **Arquivo único:** `npm run build` → `dist/repair-atlas.html`, com tudo embutido (abre do disco; é o
  que vai para o artifact).
- **App instalável:** o mesmo build gera `dist/site/` = a página + `pwa/manifest.webmanifest` + ícones de
  `pwa/icons/` + `pwa/sw.js` preenchido (nome do cache = versão + hash dos arquivos; lista de arquivos).
  O service worker só é registrado quando a página declara o manifesto e não está dentro de um frame, então
  o modo de desenvolvimento e o arquivo único não o usam. Estratégia: cache primeiro; uma versão nova
  substitui a antiga em segundo plano e a interface oferece "Recarregar".

## Decisões de projeto

- **Estado binário por peça** (`in` / `out`) mais relações. Posições intermediárias (módulo a 30°, tampa
  solta) são poses derivadas do estado de outras peças, não um estado próprio.
- **Clique age direto** (herdado da V0.6); o que não pode ser feito é explicado em um aviso com o
  próximo passo.
- **Sem bateria CMOS** no Tecra A50-J: a documentação não lista uma; o relógio é mantido pela bateria
  principal, e por isso desconectá-la gera a observação "data e hora zeradas".
- **Acesso por cima com tela aberta** (Surface): remover a tela fecha logicamente a tampa, recolocá-la a
  abre; o equipamento não pode ser virado com o teclado levantado nos ímãs (`deckLifted`). O planejador
  conhece essas duas regras e nunca entra em impasse.
- **Fichas honestas**: um equipamento sem modelo 3D é mostrado como ficha, nunca com geometria genérica.
- **Alvos de clique ampliados**: parafusos e conectores pequenos recebem um volume invisível só para
  seleção, que não é desenhado nem exportado.
