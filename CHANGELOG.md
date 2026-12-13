# Histórico de alterações

## 0.59 — 2026-12-13

- Busca por modelo e código como entrada principal. Desmontagem e montagem nos 75 aparelhos, com indicação do nível de detalhe, retomada local e alternativa textual.

## 0.58 — 2026-12-13

- Inspeção com raio-X e lupa, cabo flexível, ações por aparelho, missão de RAM de notebook, retomada local e revisão dos erros.

## 0.57 — 2026-12-12

- Ferramentas detalhadas, zoom de bancada, defeitos visuais, duas pontas de prova, bandeja e remontagem obrigatória antes do autoteste.

## 0.56 — 2026-12-12

- Professor virtual com orientações por etapa, pistas dos clientes, ferramentas por arraste e giro, trilha de oito missões e enciclopédia fotográfica offline.

## 0.55 — 2026-12-12

- Desafio com pontos de ação em 3D, orientação, registro e verificação. Guia pesquisável na tela inicial.
- Referências de hardware, jogos, diagnóstico, cotações, histórico local e relatório para impressão.

## 0.54 — 2026-12-12

- Benchmark local de CPU, comparação de medições e planejamento de upgrades por orçamento.
- Montagem livre, loja simulada, três pedidos, falhas, refrigeração, RGB e ajustes na UEFI.

## 0.53 — 2026-12-12

- Montagem guiada de PC em 3D com três projetos, compatibilidade, cabeamento, inicialização virtual e comparação de upgrades.

## 0.52 — 2026-12-12

- Catálogo de 75 aparelhos, incluindo 10 desktops.
- Exercícios por configuração de torre e miniaturas dos estudos por família.

## 0.51 — 2026-12-12

- Mais 25 estudos de aparelhos, categorias e nível do exercício.
- Comparação dos 50 aparelhos e pesquisa de peças vinculadas ao modelo.
- Avaliação prática e certificado local nos estudos por família.

## 0.50 — 2026-12-12

- Doze estudos 3D por família, busca por código e quatro novos fabricantes.
- Vista em corte, bandejas, qualidade HD e simulações simplificadas de danos e temperatura.
- Orçamentos e ordens locais para 25 aparelhos.

## 0.42 — 2026-12-12

- Catálogo redesenhado, ilustração isométrica, menu lateral e pesquisa dos estudos 3D.
- Reflexos em metais escovados, sombra de contato, chave animada, cabos flexíveis e encaixes.
- Ferramentas por arraste ou seleção, desafios aleatórios sem dicas e instrumentos virtuais de medição e imagem térmica.
- Desmontagem e remontagem didáticas por módulos do Raspberry Pi 5 e Framework Laptop 13.

## 0.34 — 2026-12-12

- Histórico portátil e sala individual de exercícios sem login.
- Assistente com voz opcional e localização de componentes em 3D.
- Microssolda, BoardView, esquema e instalação de sistema simulados.
- Estudos 3D do Raspberry Pi 5 e Framework Laptop 13 DIY.
- Projetos de teste baseados em WebView para Android, Windows e iOS.

## 0.26 — 2026-12-12

- Central de treinamento com desafios, XP, carreira local, conquistas e visualização em lista.
- Circuito interativo, simulação opcional de danos, editor de pacotes e biblioteca de roteiros.
- Detalhes de componentes, GLB individual, inspeção 360° e acesso experimental a AR e VR via WebXR.

## 0.18 — 2026-12-12

### Novo

- **Dell Inspiron 15 3520 (15,6", Intel, 2022)** em 3D interativo, com simulação. 83 peças (40 parafusos),
  2 configurações de referência montadas com opções da Dell ("Core i3 · 8 GB · 256 GB" com Realtek RTL8821CE;
  "Core i5 · 16 GB · 512 GB" com Intel AX201), 13 procedimentos, 10 defeitos, 9 Master Eggs, 10 observações. Ordem,
  pré-requisitos, parafusos e cabos vêm do **Service Manual online da Dell** (revisão A06); especificações, do
  manual de configuração e especificações. Lidos no site da Dell, resumidos com palavras próprias e vinculados. Tela
  de setup genérica ("BIOS Setup", F2), sem logotipo.
- Primeiro modelo de consumo barato: teclado com teclado numérico, memória DDR4-2666, baia de HD de 2,5" opcional,
  placa de E/S presa pela dobradiça e tela que leva junto o cabo dos alto-falantes.
- Peças restritas ao Inspiron: DDR4-2666 de 8 GB, Realtek RTL8821CE, Intel AX201 (opção da Dell), SSD M.2 2230 de
  512 GB, SSD de 2 TB, HD de 1 TB 5400 rpm e SSD SATA de 2,5" (condicional: a Dell só lista HD na baia).

### Motor

- Campo `withItem`: uma peça (o cabo do HD) só existe quando o slot indicado tem item. Com a baia vazia de fábrica,
  o cabo começa fora e a montagem não o exige; ao instalar um disco, ele aparece e precisa ser ligado.
- `roles.storage[].conn`: o disco de baia só é detectado com o cabo ligado.
- Baia de disco vazia aparece como "vazio" no painel Sistema e na aba Boot, não mais como "ausente" (vale também
  para o ProBook 650 G1).

### Testes

- `npm test`: **204/204** (14 novos do Inspiron: boot das duas configurações, parafusos por medida, isolamento,
  baia vazia sem cabo nem parafusos e HD que some com o cabo solto, slot de SSD 2230/2280, placa de E/S pela
  dobradiça e cabo flexível com o ventilador fora, tela com placa sem fio, alto-falantes e antenas, placa-mãe,
  botão liga/desliga e conector do carregador, itens dos Master Eggs, desmontagem e remontagem completas,
  planejador em todas as peças, todos os procedimentos, 10 defeitos).
- Navegador (painel do app): busca "inspiron", portas dos dois lados conferidas, desmontagem completa automática
  (81 peças na bancada), remontagem com teste (sistema carregado: Core i3-1215U, Intel UHD, 8 GB DDR4-2666 em canal
  único, SSD 256 GB, RTL8821CE com 2/2 antenas; alerta de pasta antiga porque o dissipador saiu), tela de setup F2,
  Master Egg do HD (cabo ligado, 4 parafusos, disco vazio reconhecido), troca da tela até "equipamento testado";
  sem erros no console.

### Não testado / limites

- Bateria de 4 células, chassi de alumínio, configuração com USB-C (memória a 3200 MT/s), gráficos MX550, botão
  com leitor de digitais e o desmonte interno da tela não são modelados; estão nas observações.
- O manual não diz a cor de cada cabo de antena nem onde fica cada peça com medidas: posições são aproximadas.

## 0.17.1 — 2026-12-12

### Alterado

- Sem logotipos de fabricantes, antes da publicação aberta: saíram o logotipo de quatro quadrados da tampa dos
  Surface Laptop, o texto "dynabook" da tampa e da moldura do Tecra, e o nome e o logotipo do fabricante nas
  telas de setup do Surface ("UEFI"), do ProBook 650 G1 ("Computer Setup") e do Tecra ("Setup Utility"). A tela
  do MacBook Pro 16" passou a se chamar só "Recovery". O código que desenhava os quatro quadrados foi removido.
- Publicação pelo GitHub Pages (app instalável e offline). Conferido num celular de verdade: instalou e abriu sem
  internet.

## 0.17 — 2026-12-11

### Novo

- **HP ProBook 440 G11 (14", Intel Core Ultra, 2024)** em 3D interativo, com simulação. 90 peças (45 parafusos),
  2 configurações de referência montadas com opções do guia ("Core Ultra 5 · 16 GB · 512 GB" com Intel Graphics
  e Realtek RTL8852CE; "Core Ultra 7 · 32 GB · 1 TB" com Intel Arc e Intel AX211), 11 procedimentos, 9 defeitos,
  7 Master Eggs, 10 observações. Ordem, pré-requisitos, parafusos, cabos, especificações e menus do setup vêm do
  **Maintenance and Service Guide oficial da HP** (1ª edição, abril de 2024, N81605-001), resumido com palavras
  próprias e vinculado. Tela de setup genérica ("Computer Setup", F10), sem logotipo.
- Primeiro modelo com bateria presa por travas giratórias, placa de E/S separada (rede e USB-A), touchpad que sai
  por dentro e placa-mãe que sai sem tirar o dissipador. A bateria do relógio fica marcada como "não desconectar".
- Peças: módulo Wi-Fi Realtek RTL8852CE e SSD M.2 2230 (que o guia mostra preso no slot de 2280), restritos ao
  440 G11. Os módulos DDR5-5600 de 8 e 16 GB, o 4800 e o com defeito também servem a ele; a placa Intel AX211
  também.

### Testes

- `npm test`: **186/186** (13 novos do 440 G11: boot das duas configurações, parafusos por medida, isolamento e
  bateria do relógio, blindagem da memória e protetor das antenas, slot que aceita 2280 e 2230, leitor de digitais e
  placa de E/S, touchpad por dentro, placa-mãe com o dissipador e tela, peças soldadas e fixas, desmontagem e
  remontagem completas, planejador em todas as peças, todos os procedimentos, 9 defeitos).
- Navegador (painel do app): busca "440 g11", tampa aberta, desmontagem completa automática (87 de 87) com tudo na
  bancada, remontagem com teste (sistema carregado: Core Ultra 5 125U, Intel Graphics, 16 GB DDR5-5600 em canal
  duplo, SSD 512 GB, RTL8852CE com 2/2 antenas; alerta de pasta antiga porque o dissipador saiu), tela de setup F10,
  cartão de pasta térmica presente na Manutenção, troca da placa de E/S até o fim, interface em inglês sem texto em
  português; sem erros no console. Tela de celular (375 px) conferida: abas e barra de ferramentas rolam de lado.

### Não testado / limites

- Módulo e placa WWAN, cartão nano-SIM, gráficos RTX 2050, tampas metálicas (com outra fixação do SSD), tela de
  toque e o desmonte interno da tela não são modelados; estão nas observações.
- As posições internas são aproximadas; o tamanho dos parafusos cativos e do quinto parafuso da placa de E/S não
  está no guia.
- O 3D usa uma altura só (17,0 mm); o guia dá 10,9 mm na frente.

## 0.16 — 2026-12-11

### Novo

- **Apple MacBook Air 13" (M3, 2024, Mac15,12)** em 3D interativo, com simulação. 135 peças (81 parafusos),
  2 configurações da Apple ("M3 · 16 GB · 256 GB" com GPU de 8 núcleos; "M3 · 16 GB · 512 GB" com GPU de
  10 núcleos), 9 procedimentos, 8 defeitos, 7 Master Eggs, 12 observações. Ordem, pré-requisitos, chaves,
  torques e números de peça dos parafusos vêm do **manual de reparo oficial da Apple** (Self Service Repair,
  edição online); especificações, da página técnica da Apple. Resumido com palavras próprias e vinculado.
  Tela de inicialização genérica ("Startup Options", segurar o botão liga), sem logotipo.
- Primeiro equipamento **sem ventilador**: sem leitura de ventilador, sem limpeza e sem pasta térmica; o
  dissipador é fixo e sai com a placa lógica.
- Primeiro Mac com fonte oficial do fabricante. Bateria que sai **sem tirar a placa lógica**; Touch ID
  (o botão liga) que só sai depois da placa; teclado que faz parte da carcaça superior; peças trocadas em
  par como o manual pede (alto-falantes; tela com sensor de ângulo; placa lógica com Touch ID).

### Alterado

- A linha de memória soldada aceita texto traduzido ("memória unificada" / "unified memory" / "mémoire
  unifiée"), no sistema simulado e na tela de setup.
- O cartão de pasta térmica na Manutenção só aparece quando o dissipador pode sair. Antes ele aparecia
  também nos Surface Laptop 3/4 e no MacBook Pro 2019, onde o dissipador é fixo e o botão não levava a nada.

### Testes

- `npm test`: **169/169** (12 novos do Air: boot de fábrica, contagem dos parafusos por número de peça,
  isolamento pelo cabo flex da bateria, bateria sem tirar a placa, parafuso do meio da cobertura da tela
  primeiro, pré-requisitos da tela, Touch ID depois da placa e Mac que não liga sem ele, peças soldadas e
  fixas, desmontagem e remontagem completas, planejador em todas as peças, todos os procedimentos, 8 defeitos).
- Navegador (painel do app): busca "air m3" e "macbook air", tampa aberta com a fileira de funções,
  desmontagem completa automática (129 de 129) com tudo na bancada, remontagem com teste (sistema carregado:
  M3 8C/8C, 16 GB de memória unificada soldada, SSD soldado, Wi-Fi 6E com 2/2 antenas), tela "Startup
  Options" genérica, Manutenção com 9 procedimentos e sem cartão de pasta, troca da bateria até o fim.

### Não testado / limites

- As posições internas são aproximadas; o comprimento dos parafusos aparece só nas imagens do manual e não é
  afirmado.
- Onde se ligam os cabos da placa de áudio, do sensor de ângulo e do Touch ID não está escrito no manual
  (marcados como aproximados).
- O Assistente de Reparo (configuração das peças depois da troca), que o manual pede, não é simulado: ele
  aparece nas observações, nos Master Eggs e nos procedimentos.
- Configurações de 8 e 24 GB e o modelo de 15" não são modelados.

## 0.15 — 2026-12-11

### Novo

- **Dell Latitude 5450 (14", Intel, P165G)** em 3D interativo, com simulação. 102 peças (62 parafusos),
  2 configurações de referência montadas com opções do manual ("Core i5 · 16 GB · 512 GB" com DDR5-5200 e
  Iris Xe; "Core Ultra 5 · 16 GB · 512 GB" com DDR5-5600 e Arc), 7 procedimentos, 8 defeitos, 7 Master Eggs,
  10 observações. Ordem, parafusos, conectores, especificações, menus do BIOS e códigos de LED vêm do
  Owner's Manual oficial da Dell (edição online, rev. A07), resumido com palavras próprias e vinculado. Tela
  de setup genérica ("BIOS Setup", F2), sem logotipo.
- Primeiro modelo com teclado que sai **por dentro**, depois da placa-mãe, e primeiro com placa Wi-Fi
  removível fora do Tecra.
- Peças: SO-DIMM DDR5-5200 de 8 e 16 GB, placas Wi-Fi Intel AX211 e Realtek RTL8852BE, SSDs M.2 2230 de
  256 GB a 2 TB e um SSD 2280 (incompatível, explicado), todos restritos ao Latitude 5450.
- Motor: uma configuração pode limitar a memória com `ramMaxSpeed` (no Dell, depende do processador);
  novo tipo de slot de armazenamento `m2s` (M.2 2230 sob blindagem).

### Alterado

- Os módulos DDR5 (5600 de 8/16/32 GB, 4800 e o com defeito) agora servem ao T14 Gen 5 e ao Latitude 5450;
  os ids perderam o sufixo `-t14`. A nota do módulo 4800 deixou de citar 5600.
- As placas Wi-Fi AX201, AX210 e AX211 antigas, cujas notas falam do Tecra, ficaram restritas ao Tecra.

### Testes

- `npm test`: **153/153** (14 novos do Latitude: boot de fábrica a 5200 e 5600 com Iris Xe e Arc, contagem e
  medidas dos parafusos do manual, cabo da bateria como isolamento, placa Wi-Fi e o que depende dela,
  ventilador preso pelo cabo da bateria de botão, 64 GB / 5600 num Core i5 / DDR4, Arc só com dois módulos,
  SSD 2230 de 2 TB e 2280 recusado, teclado por dentro, pré-requisitos da placa-mãe e botão liga, peças
  soldadas, desmontagem e remontagem completas, planejador em todas as peças, 8 defeitos).
- Navegador (painel do app): busca "5450", desmontagem completa automática (100 de 100) e remontagem com
  teste (POST e sistema carregado, Core i5, Iris Xe, 16 GB DDR5-5200 em canal duplo, AX211), tela de setup
  (F2), limpeza do ventilador e troca do teclado até o fim, com o teclado saindo por dentro; sem erros no
  console.

### Não testado / limites

- Modo de serviço (B + liga/desliga), códigos do LED piscando, intrusão de chassi e reset do relógio não são
  simulados; estão nas observações.
- WWAN, gaveta nano-SIM, leitor de smart card e placa USH, gráficos RTX 2050 e o desmonte interno da tela não
  são modelados.
- Teclado e suporte são uma peça só (o manual separa o teclado do suporte com mais 4 parafusos).
- As posições internas são aproximadas; não há CAD nem medidas dos desenhos.
- A animação do teclado saindo por dentro foi vista só no estado final (teclado fora, poço vazio).

## 0.14.1 — 2026-12-11

### Alterado

- Cada configuração tem um nome simples, como "Core Ultra 5 · 16 GB · 512 GB" ou "Intel · teclado de metal".
  O nome aparece no seletor, na busca e na ficha, em português, inglês e francês.
- O código do fabricante (por exemplo 1951, A2141, 21ML) saiu do seletor e da busca. Ele fica na ficha, em
  letra menor, e a busca por código continua funcionando.
- "Variantes" passou a se chamar "Configurações".

### Testes

- `npm test`: 135/135. Navegador: seletor de 4 modelos, busca por "1951" e "thinkpad", ficha do T14.

## 0.14 — 2026-12-11

### Novo

- **Lenovo ThinkPad T14 Gen 5 (Intel, 21ML / 21MM)** em 3D interativo, com simulação. 83 peças
  (45 parafusos), 2 configurações de referência montadas com opções da PSREF (Core Ultra 5 125U com 16 GB;
  Core Ultra 7 155H com 32 GB e gráficos Arc), 5 procedimentos, 8 defeitos, 7 Master Eggs, 11
  observações. Ordem, parafusos, torques, conectores e pré-requisitos vêm do Hardware Maintenance Manual
  oficial da Lenovo (4ª edição, fevereiro de 2026); medidas, portas, memória e bateria vêm da PSREF. Os
  dois são resumidos com palavras próprias e vinculados. Tela de setup genérica, sem logotipo.
- Peças: módulos SO-DIMM DDR5-5600 de 8, 16 e 32 GB, DDR5-4800 (condicional), DDR5 com defeito
  (diagnóstico), DDR4 (incompatível, explicado) e SSD de 2 TB, todos restritos ao T14 Gen 5.
- Motor: `topCover` aceita `noKeys` (moldura fixa com teclado removível por cima); `roles.keyboardConn`
  aceita vários conectores; cabo de antena cinza.

### Corrigido

- O SSD de 2 TB genérico tinha uma nota que só vale para o Tecra; agora ele é restrito ao Tecra, e o T14
  tem o próprio item.

### Testes

- `npm test`: **135/135** (12 novos do T14: boot de fábrica com DDR5 em canal duplo, contagem e medidas
  dos parafusos do manual, teclado por cima sem abrir a tampa, bateria como isolamento, DDR5/DDR4/4800,
  gráficos Arc só com dois módulos, pré-requisitos da tela e da placa-mãe, botão liga atrás da placa USB,
  peças soldadas, desmontagem e remontagem completas, planejador em todas as peças, 8 defeitos).
- Navegador (painel do app): busca "21ML", tampa aberta, desmontagem completa automática (80 de 80) e
  remontagem com teste (POST e sistema carregado, 16 GB DDR5-5600 em canal duplo), tela de setup (F1), guia
  de troca do teclado e teclado virado sobre o apoio de mãos; sem erros no console.

### Não testado / limites

- O passo do manual que desativa a bateria no UEFI não é simulado; o simulador usa a retirada da bateria
  como isolamento (memória e SSD pedem a bateria fora, o manual só pede a tampa).
- O manual mostra SSD curto com suporte em alguns modelos; o simulador segue a PSREF (2280).
- WWAN, antenas WWAN, gaveta nano-SIM, leitor de smart card e NFC não são modelados (estão nas
  observações). T16 Gen 3, P14s Gen 5 AMD e T14 Gen 5 AMD, cobertos pelo mesmo manual ou família, não
  estão modelados.
- As posições internas são estimadas dos desenhos do manual; não há CAD.

## 0.13 — 2026-12-11

### Novo

- **Apple MacBook Pro 16" (2019, A2141)** em 3D interativo, com simulação. 134 peças (81 parafusos),
  5 procedimentos, 9 defeitos, 6 Master Eggs (memória, SSD e Touch ID incompatíveis; bateria, tela e
  trackpad condicionais), 12 observações. A Apple não publica manual deste modelo: ordem e fixadores vêm
  dos guias comunitários do iFixit e do teardown, resumidos com palavras próprias e vinculados; as
  especificações e as duas configurações básicas vêm da Apple. Sem logotipo no 3D e na tela de
  inicialização.
- Motor: `system.storageSoldered` (SSD soldado sempre presente e com o sistema); motivo de bloqueio
  `undocumented` (a fonte não documenta a remoção, então o simulador não inventa o procedimento);
  `backlightConn` aceita vários cabos; bateria desenhada em vários blocos (`geo.packs`);
  `chassis.uniform` com `metal`/`rough` para gabinetes unibody (carcaça inferior e tampa na cor do
  chassi).

### Corrigido

- O aviso de placa de portas desconectada citava RJ-45, USB-A e microSD em qualquer laptop; agora é genérico.

### Testes

- `npm test`: **119/119** (11 novos do MacBook: boot com SSD e memória soldados, contagem de parafusos dos
  guias, isolamento pelo conector da bateria, trackpad por cima, peças soldadas e não documentadas, bateria
  só depois da placa lógica, Touch ID como botão liga, desmontagem e remontagem completas, planejador em
  todas as peças, limpeza dos ventiladores, 9 defeitos).
- Navegador (painel do app): busca "A2141", tampa aberta (teclado com Touch Bar e trackpad grande), laptop
  virado (carcaça prateada), guia de troca da bateria passo a passo até o interior (ventiladores, heat
  pipes, placa lógica, blocos da bateria); sem erros no console.

### Não testado / limites

- As posições internas são estimadas de fotos de teardown; não há CAD.
- Os passos 70 em diante do guia da bateria não foram lidos; os passos 59–69 e os 27–39 do guia da tela
  foram lidos como resumo. O que vem deles está marcado como aproximado.
- Fitas sobre os ZIF, arruelas do trackpad, sensor de ângulo, Touch Bar e Touch ID como peças, e a
  subdesmontagem da tela não são simulados (estão nas observações).
- O guia automático de troca de bateria no navegador foi acompanhado até o passo 24 de 86; o restante foi
  verificado pelos testes em Node.

## 0.12 — 2026-12-11

### Novo

- **HP ProBook 650 G1** em 3D interativo, com simulação, a partir do guia de manutenção oficial da HP
  (c04823617). 100 peças (59 parafusos), 5 procedimentos, 8 defeitos, 10 Master Eggs, 11 observações
  com as contradições do guia. Primeiro modelo com bateria removível por fora, tampa de serviço, disco
  de 2,5", slot mSATA, drive óptico, teclado removível como peça própria e **processador em soquete**.
  Os passos são resumidos com palavras próprias e o guia é vinculado; nada do texto ou dos desenhos da HP
  foi copiado. A tampa do 3D não tem logotipo.
- Peças de reposição do 650 G1 no catálogo (números de peça HP): memórias DDR3L de 2, 4 e 8 GB, discos de
  500 GB e 1 TB, SSD de 256 GB, mSATA de 128 GB, placas Wi-Fi 7265 e AR9485; mais DDR4 e NVMe como
  exemplos incompatíveis (não encaixam, com o motivo).
- Motor: construtores `keyboardPanel`, `drive25` e `msata`; `bucket` com aberturas no fundo; `cCover`
  sem teclas; portas VGA, DisplayPort, SD e ExpressCard. Boot: código `noCpu` (processador em soquete
  retirado: liga sem POST). Unidades de 2,5" e mSATA chegam vazias como os SSDs M.2.

### Corrigido

- Textos de boot e firmware que diziam "SSD" e "aba Boot" para qualquer laptop agora falam em "unidade de
  armazenamento" e "Setup do firmware" (o 650 G1 inicia de um disco rígido e restaura pelo menu Advanced).

### Testes

- `npm test`: **104/104** (13 novos do 650 G1: ordem pela trava e tampa, contagem de parafusos do guia,
  isolamento pela bateria, memória empilhada e DDR4 recusada, 16 GB em canal duplo, teclado com a tela
  aberta, ordem 1–4 do dissipador, processador em soquete e `noCpu`, TPM soldado, disco novo vazio até a
  restauração, desmontagem e remontagem completas, planejador em todas as peças, 8 defeitos).
- Navegador (painel do app): busca "650 G1", tampa aberta (teclado com bloco numérico), laptop virado
  (baia da bateria, tampa de serviço, parafusos T8), desmontagem completa 94/94, remontagem e boot ao
  sistema, limpeza do ventilador passo a passo (interior visível com o teclado virado); sem erros no console.

### Não testado / limites

- As posições internas são estimadas dos desenhos do guia; não há CAD nem fotos medidas.
- A WWAN, o modem, o leitor de smart card, o cabo serial, a GPU dedicada e a subdesmontagem da tela e da
  carcaça superior (botões, TouchPad, leitor de digitais) estão nas observações, mas não são simulados.
- O drive óptico não é um slot: trocar por um segundo disco é descrito no Master Egg, não simulado.

## 0.11 — 2026-12-11

### Novo

- **App instalável (PWA)** no computador e no celular. `npm run build` gera também `dist/site/`: a
  mesma página com manifesto, ícones (192, 512, "maskable" e o do iPhone) e um service worker que guarda
  o app inteiro para uso offline. Versão nova: baixada em segundo plano, com aviso "Recarregar" que só
  fecha quando tocado; a sessão aberta nunca é recarregada sozinha.
- **Publicação automática no GitHub Pages** (`.github/workflows/pages.yml`): testes → build → publicação.
- **Celular:** cabeçalho em três linhas (marca e idiomas, busca, modelo e variante); em telas de toque,
  botões, abas e seletores com 40 px de altura e campo de busca com 16 px (o iPhone não dá zoom). Um toque
  com o dedo tolera mais deslocamento (12 px) antes de virar giro da câmera.
- Ícones desenhados por código (`npm run icons`, sem dependências).
- O arquivo único (`dist/repair-atlas.html`) e o artifact continuam sem manifesto nem service worker,
  que não funcionam em páginas abertas do disco ou em visualizações isoladas.

### Testes

- `npm test`: **87/87** (3 novos: manifesto e ícones, service worker, cabeçalho da página).
- Navegador (painel do app, 375 × 812 com toque emulado): o service worker registra e guarda os 8
  arquivos; a página é servida do cache (0 bytes transferidos); uma versão nova é instalada sozinha e o
  aviso "Recarregar" aparece, fica na tela e recarrega; sem rolagem lateral; sem erros no console.

### Não testado

- Instalação de fato no Windows, Android e iPhone (precisa do endereço HTTPS publicado).
- Uso com a rede realmente cortada: a parada do servidor local foi bloqueada nesta sessão; o modo offline
  foi verificado pela página vinda do cache.
- Gestos de toque reais (girar e aproximar com os dedos) num aparelho.
- O workflow do GitHub Pages ainda não rodou: o projeto não tem repositório no GitHub.

## 0.10 — 2026-12-11

### Novo

- **Microsoft Surface Pro 9 (Intel, modelo 2038)** em 3D interativo, com simulação: o primeiro tablet.
  83 peças (48 parafusos), ordem, quantidades, chaves (3IP / 4IP / 5IP), números de peça e peças de uso
  único do guia oficial e da lista de peças do Pro 9. 5 procedimentos, 5 defeitos, 8 Master Eggs. A ficha
  de dados do Pro 9 (sem 3D) foi substituída pelo modelo; `src/data/models/surface.js` foi removido.
- **Construtor genérico da família Surface Pro** (`buildSurfacePro`): kickstand, tampa, rSSD e tela colada
  são comuns; o interior vem de `spec.modules` (módulos, parafusos, blindagens, cabos e pré-requisitos por
  geração). Um teste monta uma especificação no formato do Pro 10/11 para provar que outra ordem é só dado.
- **Formato tablet** no núcleo (`system.form: 'tablet'` → `Sim.hasLid = false`): comandos de tampa
  recusados com `noLid`; ligar e virar sem tampa; tela levantada impede virar; sem botão "Abrir tela" nem
  vista "Teclado"; vista "Tela" de cima.
- Regras novas: `fit[].code` (código de recusa próprio; `needFirst` = "esta peça entra antes"); papéis de
  boot `powerButton` (sem a placa dos botões, nada liga) e `cameras` (aviso `cameraNotDetected`); trocar um
  módulo de uso único que carrega a interface térmica (`replaceConsumable`) deixa a pasta "nova".
- Construtores 3D `tabletDisplay`, `kickstand` e `thermalModule`; heat pipes com altura configurável; grupo
  de peças "Câmeras".
- rSSD do Pro 9 (TGB / TGI / TH1 / TH8-00001) restritos ao modelo.

### Corrigido

- A nota de peças de uso único reutilizadas citava só "pés e parafusos"; agora é genérica.

### Pesquisa (guias oficiais da Microsoft)

- Pro 8, Pro X, Pro 9, Pro 10 e Pro 11 compartilham a parte da frente do procedimento; o interior difere a
  cada geração. O Pro 12" (2025) é outra arquitetura (sem rSSD, USB-C no lugar do Surface Connect). O Pro 9
  5G (1996 / 1997) tem guia e interior próprios. Só o Pro 9 Intel está catalogado.
- Contradições no próprio guia do Pro 9, registradas na ficha: bateria "nove parafusos" na remoção × 8 + 1
  na instalação e na lista (o simulador usa 8 + 1); parafuso do rSSD "reutilizado" na remoção × "novo" na
  instalação (o simulador permite reutilizar).

### Testes

- `npm test`: **84/84** (14 novos: 10 do Pro 9 e da família, 4 de integridade do novo modelo).
- Navegador (painel do app): Pro 9 carrega (83 peças); botões de tampa e vista "Teclado" ocultos;
  desmontagem completa pela interface (80 de 80 itens, 82 passos) e remontagem + teste (83 passos) →
  Windows inicia, com o aviso de pasta térmica e a nota de peças de uso único reutilizadas, como o guia
  manda; sem erros no console. Neste teste a janela não estava desenhando quadros, então as animações
  rodaram com o relógio das animações avançado à mão; o resultado do 3D foi conferido por capturas de tela.

### Não testado / limites

- Animação em tempo real do Pro 9 com a janela visível; layouts de 768 e 375 px.
- Posições internas aproximadas; SDT (preparação da tela e da bateria) explicado, não simulado.
- Cabos flex das câmeras: soltá-los com o deck Wi-Fi no lugar é aproximação do simulador; para tirar a
  placa-mãe o simulador exige soltar todos os cabos ligados a ela (o procedimento oficial não lista).

## 0.9 — 2026-12-11

### Novo

- **Microsoft Surface Laptop 3 13,5"** (modelos 1867 Alcantara e 1868 metálico) em 3D interativo, com
  simulação. A Microsoft publica um único guia de serviço e uma única lista de peças para o Laptop 3 e o
  Laptop 4 de 13,5": as 37 peças, a ordem e as regras são as mesmas. Muda o que as fontes dizem ser
  diferente: processador Intel de 10ª geração com Iris Plus, Wi-Fi 6 e Bluetooth 5.0, números de peça
  do rSSD, peso por acabamento, bateria sem capacidade publicada. 2 variantes, 4 procedimentos,
  5 defeitos e 9 Master Eggs (3 oficiais, 3 condicionais, 3 incompatíveis).
- **Peças de reposição por modelo**: campo `models` em `items.js`; os rSSD Microsoft do Laptop 3
  (8LT-00006, 8LV-00009, 8LX-00009, 8LU-00005) e do Laptop 4 só aparecem e só encaixam no modelo
  certo. Recusa nova `notForModel`, explicada nos três idiomas.
- **Chassi compartilhado**: `surface-laptop-4.parts.js` virou `surface-laptop-135.parts.js` com
  `buildSurfaceLaptop135(opções)`; informações, notas, procedimentos, defeitos e Master Eggs comuns
  foram para `surface-laptop-135.shared.js`.

### Corrigido

- **Fonte da bateria do Laptop 4**: os 47,4 Wh / 45,8 Wh vêm da página do Surface Laptop 4 for Business
  na Microsoft Store, não do guia de serviço nem da lista de peças, como a 0.8 citava. A fonte foi
  acrescentada e as citações corrigidas.
- **Master Egg "eGPU" do Laptop 4**: passa a citar a página do Surface Thunderbolt 4 Dock, em que a
  Microsoft lista o modelo entre os aparelhos USB-C (não USB4/Thunderbolt 4).
- **Wi-Fi**: a nota dizia "soldado"; a fonte só diz que não é peça de serviço e o guia não mostra módulo
  removível. O texto agora diz isso e que a solda não foi verificada (Laptop 3 e 4).
- A ficha antiga do Laptop 3 (só dados) foi retirada de `surface.js`; os códigos 1872/1873 (15") abrem
  o Laptop 3 de 13,5" sem fixar variante.

### Testado nesta versão

**Automatizado — `npm test`, 70 de 70 passam**

- Os 9 testes do Surface rodam agora para o Laptop 3 e o Laptop 4 (18 no total): boot de fábrica, ordem
  oficial, isolamento pelo rSSD, peças que não são de serviço e soldadas, 2242 recusado, rSSD novo vazio
  → restauração, peças de uso único, desmontagem e remontagem completas, planejador peça a peça,
  5 defeitos.
- Novo: cada modelo só oferece e só aceita os seus rSSD Microsoft; o 2230 genérico serve aos dois.
- Novo: Laptop 3 dá boot com i5-1035G7 e Iris Plus; a bateria não afirma Wh.
- Novo (dados): toda peça usada por variante, Master Egg ou defeito existe e é permitida no seu modelo.
- Atualizado: a busca por "1867" fixa a variante Alcantara; "1873" abre o Laptop 3 sem variante.

**Em navegador real (painel integrado)**

| Verificação | Resultado |
| --- | --- |
| Busca "1868" abre o Laptop 3 com as duas variantes | passou |
| Modo Upgrade lista só os rSSD do Laptop 3 e os genéricos | passou |
| Upgrade guiado para 512 GB pela interface, com animação (35 passos), até o fim | passou |
| Boot com o rSSD novo: vazio (`noOS`); "Restaurar imagem" → sistema | passou |
| Laptop 4 não lista mais os rSSD do Laptop 3 | passou |
| Ficha e Master Eggs do Laptop 3 em português, inglês e francês | passou |
| Console sem erros | passou |
| Build de arquivo único: Laptop 3 carrega (37 peças), sem requisições externas | passou |

**Não testado nesta versão**

- Layout em 768 e 375 px com os Surface.
- Desmontagem completa animada pela interface (coberta pelos testes automatizados).

### Limites conhecidos (Surface Laptop 3)

- Só o 13,5" Intel. O 15" (1872 Intel, 1873 AMD) tem placa e chassi próprios e não é simulado.
- O 3D é o mesmo do Laptop 4, em preto; o acabamento Alcantara, as cores e a disposição exata do teclado
  não são desenhados.
- Memória (8 ou 16 GB) e processador (i5 ou i7) variam por configuração e não são fixados por variante.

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
