# Histórico de alterações

## 0.8 — 2026-12-11

### Novo

- **Microsoft Surface Laptop 4 13,5"** (modelos 1950, 1951, 1958, 1959) em 3D interativo, com
  simulação, a partir do guia oficial de desmontagem e da lista de peças de serviço da Microsoft:
  37 peças (11 parafusos, 6 cabos, a trava magnética do teclado, o teclado removível, a tela, o rSSD, a
  carcaça inferior, 5 itens do conjunto inferior que não são peças de serviço e 2 soldados), 78 teclas,
  4 variantes, 4 procedimentos, 5 defeitos de diagnóstico e 8 Master Eggs com fonte.
- **Motor**: peças que exigem a tela aberta (`lidOpen`), peças de uso único (`consumable`, com
  observação no boot e ação "usar peça nova"), peças que não são de serviço (`nonService`), portão de
  energia (`powerGate`), Wi-Fi soldado, memória soldada, vários cabos de vídeo, tecla de Setup e nomes
  de abas por modelo (o "F2" do POST e do Setup deixou de ser fixo), rótulos de variante traduzíveis. Bloqueio novo `deckLifted`: não se vira o equipamento com o teclado levantado.
- **Planejador**: assenta um teclado levantado (religando o cabo) antes de virar; abre a tela quando a
  peça exige.
- **Peças de reposição**: rSSD Microsoft de 128 GB a 1 TB com números de peça; 2230 de 2 TB
  (condicional); 2242 e 2280 recusados no encaixe, com explicação.
- **Construtores 3D**: carcaça inferior, teclado removível com origem na borda frontal (inclina 45°),
  pés, ventosa, logotipo de quatro quadrados, conector magnético Surface.

### Testado nesta versão

**Automatizado — `npm test`, 54 de 54 passam** (9 novos em `tests/surface.test.js`)

- Estado de fábrica: boot no sistema, memória soldada LPDDR4x, Wi-Fi integrado, 256 GB.
- Ordem oficial: pés → parafusos → tela aberta → ventosa → cabo → teclado; cada atalho é recusado
  com o código certo.
- Sem rSSD: isolado, e não liga nem com carregador (`noPower`, portão `rssd`).
- Bateria, placa, ventilador, dissipador e alto-falantes recusados como `nonService`; processador e
  memória como `soldered`.
- 2242 recusado (`mechanical`); rSSD Microsoft novo vazio → `noOS` → restauração → sistema.
- Peças de uso único: observação após recolocar; some ao trocar por novas.
- Desmontagem completa (incluindo a tela) e remontagem devolvem o estado de fábrica e dão boot.
- Planejador: para cada peça removível, remove, remonta e dá boot sem passo recusado.
- Os 5 defeitos mostram o sintoma e são resolvidos.
- Dados e idiomas: os testes genéricos já cobrem o novo modelo.

**Em navegador real (painel integrado)**

| Verificação | Resultado |
| --- | --- |
| Busca pelo número de modelo "1951" e abertura do Surface | passou |
| Ordem oficial executada passo a passo; teclado inclina 45° pela borda frontal | passou |
| Interior visível depois do teclado e do rSSD | passou |
| Remontagem e boot: sistema, observação de peças reutilizadas, aba Sistema | passou |
| Setup "Surface UEFI" na tela do equipamento | passou |
| Inglês e francês | passou |
| Tecra continua carregando e funcionando após as mudanças no motor | passou |
| Build de arquivo único: Surface carrega, sem requisições externas | passou |

**Não testado nesta versão**

- Desmontagem completa do Surface **pela interface** com animação: foi feita pelos testes automatizados
  e, no navegador, até o rSSD; a reprodução automática do modo Desmontagem completa não foi até o fim
  porque o painel do navegador estava oculto, e o navegador pausa animações nesse estado.
- Layout em 768 e 375 px com o Surface.

### Limites conhecidos (Surface Laptop 4)

- **Posições aproximadas**: não há CAD; as posições internas vêm dos desenhos do guia.
- **Conjunto inferior indivisível**: bateria, placa, ventilador e alto-falantes não são peças de serviço
  avulsas na lista da Microsoft; aparecem, mas não saem.
- **Não afirmado**: capacidade e velocidade da memória e processador exato por SKU; versões do Wi-Fi e
  do Bluetooth.
- **Modelo de 15"** não está modelado.
- **Acabamento**: preto em todas as variantes (cosmético).

## 0.7 — 2026-12-11

Reescrita sobre Three.js a partir da auditoria da V0.6 ([docs/AUDIT-V0.6.md](docs/AUDIT-V0.6.md)). A
V0.6 original está preservada em `baseline/` e no primeiro commit.

### Novo

- **Motor**: Three.js r172 com câmera em perspectiva, materiais PBR, sombras, rotação livre, zoom,
  deslocamento e 9 vistas que se ajustam ao formato da janela.
- **Modelo do Tecra A50-J**: 69 peças independentes (35 parafusos, 13 conectores e cabos, 5 travas,
  tampa, 12 componentes, conjunto da tela, carcaça fixa e processador soldado), 100 teclas clicáveis,
  portas identificadas, carregador, bancada e bandeja de parafusos.
- **Interações físicas**: abrir/fechar a tela, virar o equipamento, conectar o carregador, botão
  liga/desliga, teclas, parafusos um a um, travas, cabos, remoção e reinstalação de cada peça.
- **Regras físicas e elétricas** declaradas nos dados, com dependências inversas na remontagem,
  colisões (módulo inclinado ou placa sem parafuso impedem fechar a tampa) e motivo para todo bloqueio.
- **Planejador de passos** que deriva o guia das próprias regras.
- **Seis modos**: Livre, Guiado (com pré-visualização 3D, função, especificações e compatibilidade),
  Upgrade, Manutenção (limpeza, pasta térmica, troca de bateria, inspeção), Diagnóstico (7 defeitos) e
  Desmontagem completa com remontagem e teste.
- **Simulação de hardware**: POST, 9 resultados de boot, 20 alertas, 5 observações, Setup de firmware
  simulado (com restauração de imagem em SSD vazio) e sistema educacional que lista o hardware.
- **Catálogo**: busca por fabricante, modelo, código de produto e de variante; 3 variantes do Tecra;
  fichas verificadas de Surface Laptop 3, Laptop 4 e Pro 9.
- **Master Eggs**: 20 para o Tecra (5 oficiais, 4 condicionais, 6 experimentais, 5 incompatíveis) e
  fichas para os Surface, todos com fonte; 7 podem ser experimentados no simulador.
- **Interface**: inventário, histórico, desfazer/refazer, reiniciar, velocidade e repetição da
  animação, câmera automática, identificação ao passar o mouse, três idiomas completos, layout para
  janelas estreitas.
- **glTF/GLB**: exportação do estado atual do equipamento e suporte a peças em GLB.
- **Engenharia**: camadas separadas, 41 testes automatizados, build opcional de arquivo único, Git.

### Corrigido em relação à V0.6

- O teclado não é mais removível (é parte da carcaça superior neste modelo); a tela exige dobradiças,
  cabo e antenas.
- Ligar deixou de ser recusado em bloco: cada situação tem seu diagnóstico.
- Upgrades incompatíveis são recusados com explicação.
- Refazer, limpeza de estado ao reiniciar, botões duplicados e textos fora da tabela de idiomas.

### Testado nesta versão

**Automatizado — `npm test`, 41 de 41 passam**

- Regras: orientação, segurança elétrica, cadeia física, colisões na remontagem, desfazer/refazer.
- Planejador: nunca propõe um passo recusado (verificado para cada peça); peças soldadas e fixas
  resultam em bloqueio explicado; fechar o equipamento não entra em laço.
- Desmontagem completa e remontagem devolvem o estado exato de fábrica.
- Boot: sem RAM, RAM mal encaixada, RAM com defeito, RAM incompatível, SSD vazio e restauração, bateria
  desconectada com e sem carregador, ventilador desconectado, dissipador ausente.
- Upgrades: 8 + 16 GB em canal duplo com Iris Xe; módulo mais lento limita a velocidade; 64 GB marcado
  como acima do máximo oficial; placa Wi-Fi não suportada não é reconhecida.
- Manutenção e os 7 cenários de diagnóstico (sintoma e solução).
- Dados: grafo de peças fechado, sem ciclos, peças dentro da carcaça, fontes resolvíveis.
- Idiomas: todas as chaves existem em pt, en e fr com os mesmos marcadores.

**Em navegador real (painel de navegador integrado, 1440 × 900, e também 768 e 375 px de largura)**

| Verificação | Resultado |
| --- | --- |
| Carregamento sem erros de console | passou |
| Clique real: tecla, botão liga/desliga, parafuso, tampa bloqueada, plugue do carregador, tela | passou |
| Aviso de bloqueio com explicação e atalho para o próximo passo | passou |
| Desmontagem completa pela interface (69 passos) e remontagem (71 passos) com boot | passou |
| Todos os 69 objetos voltam à posição e rotação exatas após remontar | passou |
| Trajetos de animação contínuos (amostrados quadro a quadro) | passou |
| Módulo de memória inclina ao soltar as travas; tampa recusada sobre módulo inclinado | passou |
| Guiado: pré-visualização 3D e guia até a memória | passou |
| Upgrade: 16 GB no slot 2 → 24 GB, canal duplo, Iris Xe | passou |
| Upgrade: DDR5 recusado no encaixe, com explicação | passou |
| Master Egg "experimentar": AX210 instalada e marcada como não verificada | passou |
| Manutenção: os 4 procedimentos, do início ao teste final | passou |
| Diagnóstico: os 7 defeitos mostram o sintoma; SSD vazio resolvido pelo Setup | passou |
| Desfazer, refazer, reiniciar, inventário, histórico | passou |
| Repetir animação | passou |
| Busca no catálogo, ficha do Surface Pro 9, troca de variante | passou |
| Inglês e francês (interface, painéis e tela do equipamento) | passou |
| Exportação GLB e releitura do arquivo (68 de 68 peças nomeadas) | passou |
| Peça carregada de um GLB: aparece, é selecionável, segue a simulação | passou |
| Layout em 768 px e 375 px | passou |
| Build de arquivo único: sem requisições externas, desmontagem e remontagem completas | passou |

**Não testado**

- O arquivo de `dist/` aberto por `file://` (foi testado servido por `localhost`).
- O botão GLB da barra até o salvamento do arquivo (a exportação em si foi testada; o download não).
- Toque em tela sensível, Firefox e Safari.
- Leitores de tela e navegação só por teclado.
- Desempenho medido em hardware modesto.

### Limites conhecidos

- **Posições internas aproximadas**: a posição exata de parafusos, conectores e componentes na base vem
  de fotos, não de CAD. A estrutura, as quantidades e a ordem de desmontagem são confirmadas.
- **Conjunto da tela indivisível**: painel, moldura, webcam, microfones e antenas saem como uma peça. A
  documentação descreve a subdesmontagem (fitas adesivas, moldura de encaixe), mas ela não é simulada.
- **Não modelados, com o motivo na aba Ficha**: módulo WWAN e leitor de smart card (opcionais de
  fábrica, ausentes na configuração simulada); almofadas térmicas (a documentação consultada não as
  descreve); bateria CMOS (não há pilha moeda: a bateria principal mantém o relógio).
- **Botão liga/desliga**: a posição no teclado é aproximada.
- **Pasta térmica** é um estado (de fábrica, limpa, nova), sem representação 3D.
- **Surface Laptop 3, Laptop 4 e Pro 9**: apenas ficha técnica. Não há modelo 3D nem simulação.
  (O Laptop 4 de 13,5" foi modelado na 0.8.)
- **Firmware e sistema** são telas educacionais próprias; não reproduzem o software do fabricante.
- **Master Eggs experimentais** são tratados como funcionais pelo simulador, com uma observação de que
  não há teste publicado neste modelo. Isso não é uma previsão sobre o equipamento real.
- Em uma aba em segundo plano o navegador pausa as animações; elas retomam ao voltar.

## 0.6 — linha de base

Protótipo em arquivo único recebido para auditoria, sem alterações: `baseline/RepairAtlas_Tecra_A50J_V06.html`.
