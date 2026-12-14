# Repair Atlas — simulador virtual de hardware

Simulador educacional, gratuito e de código aberto, para aprender a desmontar, montar, reparar,
testar e fazer upgrade de computadores no navegador. Cada equipamento é um "gêmeo digital": um modelo
3D em que cada peça é um objeto independente, ligado a regras físicas e elétricas e a uma simulação do
hardware que responde ao que foi montado, desconectado ou trocado.

**Abrir o app:** https://ricardoalves-aiworkspace.github.io/repair-atlas/ (instalável no computador e no celular;
funciona sem internet depois da primeira visita).

## Assistência 3D em família

A assistência ocupa a tela toda. Em **Usar aparelho**, pressione **Ligar** ou toque na tecla de energia no próprio modelo. **Localizar botão** aproxima a câmera. Teste as cores da tela, o cabo de alimentação e a reinicialização. Use **Desmontar e montar** para entrar no guia de peças. A bancada de uso representa o aparelho montado e é independente da desmontagem. A carcaça, a posição das teclas e os acessórios são ilustrativos por categoria. Confira os controles da sua revisão antes de agir no equipamento real.

Na [Epson L3250](https://ricardoalves-aiworkspace.github.io/repair-atlas/#l3250-3d), use **Ampliar painel** e toque no botão de energia. Para praticar, escolha **Simular interrupção**, toque em **Cópia colorida** e depois em **Cancelar**. Desative a falha para repetir a cópia virtual completa. A interrupção é um exercício. Ela não identifica nem corrige a causa de um erro na impressora real. Todos os comandos operam apenas a simulação.

No catálogo, escolha **Assistência 3D** no cartão do aparelho. Gire o modelo e toque numa peça para apontá-la. Quando ela tiver uma etapa própria, use **Ver retirada** ou **Ver remontagem**. Os modelos por família são ilustrativos. Confira a revisão real e o manual do fabricante antes de intervir. A simulação tem seu próprio progresso temporário.

Para orientar outra pessoa, abra **Assistência familiar → Criar link de assistência**. Envie o link em privado e mantenha a aba aberta. A outra pessoa tem cinco minutos para aceitar. Ambas podem indicar peças e mudar a etapa. O ângulo da câmera é individual. Na Epson L3250, a sessão acompanha as perguntas do diagnóstico e os pontos do modelo, como o painel e a tampa. As marcações das listas do manual ficam no navegador local.

A sessão remota exige internet. O navegador cifra as mudanças com AES-GCM e envia os eventos pelo serviço externo ntfy.sh, que pode ver dados de conexão, como IP e horário. A chave fica no fragmento do convite. Qualquer pessoa com o link pode ler os eventos durante a sessão. Use **Encerrar** ao terminar. Se a conexão cair, crie outro link. O álbum, as notas e o histórico de reparo ficam fora da sessão.

- **Ponteiro, setas e fotos** permite congelar a vista 3D ou escolher uma foto JPG, PNG ou WebP de até 16 MB. Confira a prévia e toque em **Compartilhar imagem** para enviar uma cópia reduzida e criptografada. Evite mostrar dados pessoais. Quem tiver o convite pode guardar uma captura. A imagem não é adicionada ao álbum.
- **Apontar** destaca um toque durante cinco segundos. **Desenhar seta** marca o trajeto do dedo sobre a imagem fixa. Os dois participantes podem desfazer setas ou fechar a imagem.
- **Diagnóstico por sintoma** sincroniza a pergunta e a resposta. Conforme o modelo e a verificação, o resultado oferece a peça em 3D ou um guia fotográfico local. Na L3250, use as perguntas do próprio diagnóstico.
- **Modo fácil** aumenta a letra e os controles. **Ouvir orientação** usa a síntese de fala disponível no navegador. A voz pode depender do sistema ou de um serviço de rede.

## Caderno de manutenção

No guia do aparelho, abra **Fotos da bancada** e escolha **Novo serviço** para separar as fotos e notas de cada reparo do mesmo modelo. O progresso do simulador continua compartilhado. Arraste sobre uma foto para marcar uma peça com uma seta ou um círculo. Pause o cronômetro ao interromper o trabalho. Informe o custo das peças e o valor por hora para estimar o total.

Os registros ficam neste navegador. Antes de limpar os dados do site, use **Exportar álbum** em cada serviço para guardar uma cópia em HTML. Você pode consultar a cópia offline, mas ela não restaura os dados editáveis.

Versão atual: **0.59** · Licença: MIT · Idiomas: português (Brasil), inglês e francês.

## Encontrar e seguir um guia

Use o nome ou o código na tela inicial. Nos 11 simuladores detalhados a primeira etapa abre automaticamente. Use **Executar passo** ou **Montar desde o início**. Nos estudos por módulos e por família, escolha **Desmontar** ou **Montar**. A sequência de retorno leva em conta o que já foi retirado. O progresso fica neste navegador.

Os 75 aparelhos têm guia interativo. Os 11 simuladores com regras por modelo e os dois estudos (Raspberry Pi 5 e Framework Laptop 13 DIY) têm sequências próprias. Os outros 62 compartilham etapas e geometria por família. Esses estudos ilustrativos não indicam pontos exatos de abertura, fixação ou remoção de adesivos. Confira o manual de serviço da revisão antes de trabalhar no aparelho real.

## Inspeção e retomada

Use **Raio-X** para ver sob a tampa e **Lupa ×3** para ampliar uma área. O laboratório salva a etapa, os alvos acionados e os erros por perfil e missão no navegador. Reabra o caso para continuar ou use **Reiniciar** para apagar a tentativa. Ao terminar, compare suas escolhas com a revisão.

## Desmontagem e remontagem

O laboratório usa uma bancada didática genérica. Após retirar a tampa, libere a trava e remova o cabo e a proteção. Ligue a ponta preta a COM e a vermelha a TP para obter a leitura simulada. Após a correção, reponha a proteção, o cabo, a trava, a tampa e os quatro fixadores. O autoteste exige a bandeja vazia. Esta sequência não substitui o manual de serviço do aparelho real.

## Trilha de aprendizado

Escolha **Trilha de aprendizado** para praticar nove missões em três níveis. Abra o relato do cliente e use o modo iniciante para consultar explicações por etapa. Arraste a ferramenta até o alvo e gire os parafusos para a esquerda ou use toque e teclado. A trilha usa o histórico local do perfil e recomenda a primeira missão pendente.

As sete fotografias em src/data/partPhotos.js foram reduzidas e convertidas para WebP. Cada imagem conserva sua licença individual, indicada junto ao autor e ao link de origem na enciclopédia. A licença MIT do código não se estende às fotos.

## Aprender na bancada

Abra **Como usar** para pesquisar atividades, ferramentas e termos. No desafio do dia, escolha a ferramenta e toque nos círculos numerados. Leia a medição, escolha a causa, aplique a correção e compare o autoteste com o resultado anterior. As medições do laboratório são fictícias.

Em **Benchmark → Hardware real**, compare a suíte de rasterização Ultra do [Tom’s Hardware](https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html) ou as colunas Ultra, QHD e 4K de jogos do Notebookcheck. Os links por placa aparecem no resultado. O [índice de CPU](https://www.tomshardware.com/reviews/cpu-hierarchy,4312.html) é independente. Referências de 12/12/2026. Informe duas ofertas do mesmo upgrade e salve uma cópia por máquina. O diagnóstico por resolução é indicativo. A impressão em PDF depende do navegador.

## Benchmark e planejamento

Em **Benchmark**, selecione perfis próximos aos seus componentes e copie o PC para o plano. Escolha a tarefa e o orçamento para ver trocas compatíveis por ponto ganho por real fictício. Os nomes são etiquetas. O índice usa média harmônica ponderada de CPU e GPU com penalidade por memória insuficiente. Não estima FPS nem valida peças comerciais.

O teste local mede milhões de iterações de uma rotina inteira JavaScript por segundo. Salve a referência e repita no mesmo navegador após a troca. Para comparar medições externas, mantenha o mesmo cenário, resolução e configurações. Os dados ficam no dispositivo.

## Montar PC

No menu inicial, escolha **Montar PC**. Personalize um projeto Básico, Gaming ou Pro e resolva os avisos de compatibilidade. Em **Montagem**, instale as peças e conecte os cabos na ordem indicada. Ligue o PC, passe pelo POST e escolha USB na UEFI para instalar o Atlas OS.

Use **Salvar referência**, desligue, troque uma peça e compare o índice após reiniciar. A montagem fica salva neste navegador. Peças, consumo e desempenho são simulações didáticas.

## Catálogo de 75 aparelhos · 0.58

A expansão inclui dez torres, cinco smartphones, cinco consoles e cinco notebooks. Os filtros mostram 10 desktops, 20 smartphones, 9 consoles, 30 notebooks, 3 tablets e 3 mini PCs ou placas. Os modelos de escritório usam uma configuração ilustrativa sem GPU dedicada. Nas outras torres, há um módulo de vídeo separado. Use **Avaliação prática** para desmontar e remontar o conjunto virtual em 12 ou 14 ações.

As miniaturas representam os estudos por família. As configurações são didáticas e podem variar em relação ao equipamento físico. A fonte é tratada como módulo fechado.

## Catálogo de 50 aparelhos · 0.51

São 25 notebooks, 15 smartphones, quatro consoles, três tablets e três computadores compactos ou placas. O filtro de nível indica complexidade da atividade simulada. A dificuldade de um reparo físico depende do modelo e da intervenção.

- **11 simuladores** têm regras específicas de montagem e diagnóstico. Os dois estudos anteriores têm desmontagem guiada por módulos.
- **37 estudos por família** usam geometrias ilustrativas compartilhadas. A nova avaliação pede a retirada e a reposição de quatro módulos e permite imprimir um certificado local com pelo menos 70 pontos. O exercício não é um roteiro de assistência técnica e o certificado não tem acreditação profissional.
- **Comparar** abrange os 50 itens. **Peças** busca por nome, aparelho ou especificação apenas entre itens marcados como oficiais e vinculados ao modelo nos dados do simulador. Ausência de cadastro não indica incompatibilidade. Confira a variante e a referência exata no fabricante.

Entraram iPhone 12 a 16, Galaxy A15, A35, A55 e S25, Redmi Note 12 a 14, Latitude 5440, EliteBook 840 G10, ThinkPad T14 Gen 4, TUF Gaming A15, Nitro 5, PS4, PS5, Xbox Series X, Switch, iPad de 10ª geração, Galaxy Tab S9, Mac mini M2 e NUC 11 Pro. Os links de suporte podem abrir o portal geral da marca.

## Catálogo e oficina · 0.50

A busca inclui 11 simuladores, dois estudos com desmontagem por módulos e 12 novos estudos por família. Filtre por Samsung, ASUS, Acer ou MSI ou digite o código de um aparelho. Os novos estudos usam três geometrias didáticas compartilhadas. O link de cada ficha leva ao fabricante. A posição das peças, os danos e os valores térmicos são ilustrativos.

| Marca | Estudos |
| --- | --- |
| Samsung | Galaxy S23, S24 e S24 Ultra |
| ASUS | ROG Zephyrus G14, G16 e Zenbook 14 OLED |
| Acer | Nitro V 15, Aspire 5 e Swift 3 |
| MSI | Katana 15, Thin 15 e Cyborg 15 |

Em **Oficina**, escolha o aparelho, informe um apelido e prazo e registre o orçamento. O custo soma peças e horas de trabalho. O lucro estimado desconta esse custo do preço. As ordens ficam no navegador.

Nos simuladores originais, **Mais → Vista em corte** controla um plano nos eixos X, Y ou Z. **Mais → Bandejas** agrupa as peças retiradas. **Realismo HD** aumenta a resolução e ativa oclusão em GPUs compatíveis quando a economia está desligada.

## Bancada e diagnóstico · 0.42

- O catálogo abre sem carregar o 3D. Use o menu, os filtros ou a pesquisa. No computador, o menu lateral dá acesso direto às oficinas. No celular, toque em **Menu**.
- Abra um equipamento e ative **Ferramentas** no modo livre. Arraste a chave até um parafuso, a pinça até um conector, a espátula até uma trava ou a mão até um módulo. Também é possível selecionar a peça e tocar na ferramenta. As regras de acesso e energia do modelo continuam valendo. Feche **Ferramentas** para retomar o clique direto.
- **Diagnóstico → Desafio sem dicas** sorteia um cenário do equipamento. O app mostra o sintoma e oculta o nome da falha e a dica até a solução. Confirme a substituição do cenário atual apenas quando puder descartar a montagem em andamento.
- **Instrumentos** usa uma placa didática independente, com fonte de 5 V, quatro pontos de teste e três defeitos possíveis. Compare a tensão média com a forma de onda, mude a escala e a base de tempo e confira as temperaturas na câmera térmica. Desligue a placa virtual para medir resistência ou continuidade. Os valores são simulados.
- Em **Estudos 3D → Desmontagem**, siga a sequência dos módulos e use **Reinstalar** para voltar uma etapa. O progresso fica salvo no navegador. O [Raspberry Pi 5 com caixa e ventoinha](https://www.raspberrypi.com/products/raspberry-pi-5-case/) tem seis etapas. O [Framework Laptop 13](https://guides.frame.work/Guide/Mainboard+Replacement+for+Framework+Laptop+13/79) tem 24, incluindo conectores, memória, SSD, placa, bateria e tela. As geometrias e etapas são simplificadas por conjunto. Para reparos reais, consulte o manual da variante correspondente.

## Oficinas e aulas sem conta · 0.34

No celular, abra **Menu** na tela inicial. A bancada completa continua disponível após escolher um equipamento.

- **Estudos 3D** permite girar, separar, selecionar e isolar componentes do [Raspberry Pi 5](https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-product-brief.pdf) e do [Framework Laptop 13 DIY Intel de 11ª e 12ª geração](https://guides.frame.work/Guide/Framework+Laptop+13+DIY+Edition+Quick+Start+Guide/57). São representações didáticas simplificadas por módulos. A posição de cada componente é aproximada.
- **Microssolda e placa** alterna entre BoardView e esquema do mesmo circuito fictício. Meça F1, F2 e R1, compare com o valor esperado, ajuste o calor virtual e teste. As unidades não se aplicam a reparos reais.
- **BIOS e sistema** simula a escolha de mídia, instalação, reinício e seleção de drivers. Todo o processo é virtual.
- **Meu histórico** exporta e combina as notas do laboratório do perfil selecionado. O arquivo inclui o apelido. Carreira, configurações e estado das bancadas continuam no dispositivo.
- **Aula ao vivo** conecta um professor e um aluno. O professor envia seu código em privado, o aluno cola e conecta, depois devolve o código gerado para o professor conectar. Use Atribuir e Começar. A sala transmite mensagens, identificador da atividade, etapa e nota. Fechar a sala encerra a conexão. WebRTC pode expor o IP e falhar em redes restritas. STUN do Google é opcional. Para praticar localmente, o professor marca a opção de duas abas e o aluno usa o código em outra aba do mesmo navegador, sem código de retorno.
- **Assistente técnico** localiza peças e impedimentos em raio X. Leitura em voz alta, ditado e IA local são opcionais. O navegador pode enviar áudio ao provedor de voz após você ativar o microfone.

Veja também os [projetos de teste para Android, Windows e iOS](native/README.md).


## O que há nesta versão

| Equipamento | Estado |
| --- | --- |
| Dynabook Tecra A50-J | **3D interativo completo** (69 peças, 3 variantes) |
| Microsoft Surface Laptop 3 13,5" (1867, 1868) | **3D interativo** (37 peças, 2 variantes) |
| Microsoft Surface Laptop 4 13,5" (1950, 1951, 1958, 1959) | **3D interativo** (37 peças, 4 variantes) |
| Microsoft Surface Pro 9 (Intel, 2038) | **3D interativo** (83 peças, 1 variante) — primeiro tablet |
| Apple MacBook Pro 16" (2019, A2141) | **3D interativo** (134 peças, 2 configurações básicas) — primeiro Mac: memória, SSD, processador e GPU soldados, bateria colada, fontes comunitárias (iFixit) |
| Lenovo ThinkPad T14 Gen 5 (Intel, 2024) | **3D interativo** (83 peças, 2 configurações de referência) — primeiro ThinkPad: teclado que sai por cima sem abrir a tampa, memória DDR5 em 2 slots, módulo térmico único, manual oficial da Lenovo |
| Dell Latitude 5450 (14", 2024) | **3D interativo** (102 peças, 2 configurações de referência) — primeiro Dell: teclado que sai por dentro depois da placa-mãe, placa Wi-Fi removível, SSD M.2 2230, memória DDR5 cuja velocidade depende do processador, manual oficial da Dell |
| Apple MacBook Air 13" (M3, 2024) | **3D interativo** (135 peças, 2 configurações da Apple) — segundo Mac e o primeiro com manual oficial da Apple: sem ventilador, chip, memória e SSD na placa lógica, bateria que sai sem tirar a placa, cada porta numa placa própria |
| HP ProBook 440 G11 (14", 2024) | **3D interativo** (90 peças, 2 configurações de referência) — HP atual: bateria presa por travas giratórias, placa de E/S separada com rede e USB, touchpad que sai por dentro, placa-mãe que sai com o dissipador, guia oficial da HP |
| Dell Inspiron 15 3520 (15,6", 2022) | **3D interativo** (83 peças, 2 configurações de referência) — notebook barato de grande venda: teclado numérico, memória DDR4 em 2 slots, SSD M.2 2230 ou 2280, baia de HD de 2,5" opcional (o cabo só existe com o disco), placa de E/S presa pela dobradiça, manual de serviço online da Dell |
| HP ProBook 650 G1 (15,6", 2013) | **3D interativo** (100 peças, 1 configuração de referência) — primeiro com bateria externa, disco de 2,5", mSATA, drive óptico e processador em soquete |

Os modelos 5G do Pro 9 (1996 / 1997) têm outro guia de serviço e outro interior: a busca os encontra, a
ficha diz que não são simulados. Os códigos 1872/1873 e 1953/1979 abrem estudos esquemáticos de 15" separados dos simuladores de 13,5".

O catálogo agrupa modelos em `src/data/chassis.js`. Cada grupo descreve o alcance do compartilhamento. O agrupamento visual não autoriza substituição de peças. As referências, regras e guias de cada modelo permanecem independentes.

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
  variantes Microsoft e de terceiros, 78 teclas, tela de setup UEFI genérica (Volume + e Power), 5 defeitos de
  diagnóstico, 4 procedimentos e 8 Master Eggs (3 oficiais, 1 condicional, 1 experimental,
  3 incompatíveis) — 3 podem ser experimentados.

### Microsoft Surface Laptop 3 13,5"

A Microsoft publica **um único guia de serviço e uma única lista de peças** para o Laptop 3 e o Laptop 4
de 13,5". Por isso os dois usam as mesmas 37 peças 3D, a mesma ordem e as mesmas regras (montadas por
`buildSurfaceLaptop135`), e o Laptop 3 muda só o que as fontes dizem ser diferente:

- Intel Core i5-1035G7 / i7-1065G7 (10ª geração) com Iris Plus; Wi-Fi 6 e Bluetooth 5.0; teclado metálico
  (1868) ou Alcantara (1867).
- **rSSD com números de peça próprios** (8LT-00006, 8LV-00009, 8LX-00009, 8LU-00005). O simulador só
  oferece e só aceita, em cada modelo, os rSSD Microsoft listados para ele; o de outro modelo é recusado
  com a explicação (`notForModel`).
- **Bateria sem capacidade**: a Microsoft não publica os Wh do Laptop 3 de 13,5", então nenhuma é afirmada
  nem desenhada na peça.
- 9 Master Eggs (3 oficiais, 3 condicionais, 3 incompatíveis): a troca de bateria é condicional, com o guia
  de terceiros da iFixit como fonte (o simulador continua sem removê-la), e o Linux é condicional
  (tela sensível ao toque e caneta dependem do kernel linux-surface).

### Dell Inspiron 15 3520 (15,6", 2022)

Ordem, pré-requisitos, parafusos e cabos vêm do **Service Manual online da Dell** (revisão A06, julho de 2026);
especificações, do **manual de configuração e especificações** da Dell. Os dois foram lidos no site da Dell,
resumidos com palavras próprias e vinculados. Sem logotipo no 3D; tela de setup genérica ("BIOS Setup", tecla F2,
menus Main, Security, Boot e Exit, como o manual diz).

- **Tampa inferior:** 6 parafusos M2x5 e 2 cativos; abrir com espátula plástica pelos recortes em U perto das
  dobradiças. O último passo é soltar o **cabo da bateria** (isolamento) e segurar o botão liga/desliga por 5 s.
- Peças do cliente: **2 slots DDR4** (até 16 GB; 2666 MT/s sem USB-C) · **SSD M.2 2230 ou 2280** sob uma placa
  térmica (1 × M2x2) · **placa sem fio** (suporte, 1 × M2x3.5, 2 antenas) · **ventilador** (2 × M2x5) ·
  **alto-falantes** (sem parafusos) · **HD de 2,5"** opcional (4 × M2x3.5, cabo com trava).
- Técnico: **bateria de 3 células** (3 × M2x3) · **dissipador** (4 cativos, ordem inversa) · **touchpad** (bateria
  fora e cabo do HD solto; suporte com 3 parafusos) · **tela** (placa sem fio fora, 4 × M2.5x5, cabos da tela e dos
  alto-falantes, antenas fora das guias) · **placa de E/S** (soltar e levantar a dobradiça do lado dela) · **botão
  liga/desliga** · **conector do carregador** · **placa-mãe** (8 cabos, 3 × M2x3.5 + 1 × M2x2; processador
  integrado) · **apoio de mãos com teclado** (o que sobra).
- As configurações de referência não têm HD: a baia fica vazia e o cabo dele não existe. O Master Egg do HD mostra
  a instalação completa (disco, 4 parafusos e cabo). Ficam de fora: bateria de 4 células (sem HD), chassi de
  alumínio, USB-C, MX550, botão com leitor de digitais e o desmonte interno da tela.

### HP ProBook 440 G11 (14", 2024)

Ordem, pré-requisitos, parafusos e cabos vêm do **Maintenance and Service Guide oficial da HP** (1ª edição,
abril de 2024), resumido com palavras próprias e vinculado. Sem logotipo da HP no 3D e na tela de setup (tela
genérica "Computer Setup", tecla F10, menus Main, Security e Advanced, como o guia diz).

- **Tampa inferior:** 5 parafusos cativos; soltar as bordas com ferramenta plástica começando perto das dobradiças.
- **Cabo da bateria** é o isolamento: todo procedimento interno do guia começa por ele. O cabo da bateria do
  relógio (RTC) nunca deve ser solto, diz o guia: no simulador essa peça não sai.
- Autorreparo do cliente: **blindagem e 2 slots DDR5-5600** (até 32 GB) · **SSD M.2 2280** (2 parafusos; um
  2230 entra com suporte de parafuso) · **módulo WLAN** (protetor das antenas, branco no Main, preto no Aux,
  1 × M2.0×3.0).
- Técnico autorizado: **bateria** (2 travas giratórias) · **alto-falantes** (4 × M2.0×2.0) · **ventilador** (cabo
  da câmera no clipe, 3 × M2.0×4.0) · **dissipador** (4 cativos, na ordem marcada) · **leitor de digitais**
  (bateria fora, alto-falante levantado) · **placa de E/S** (ventilador fora, 5 parafusos, porta da rede) ·
  **placa do SSD** · **touchpad** (sai por dentro: 4 × M2.0×2.0 + 3 × M1.6×2.0).
- **Placa-mãe:** bateria e ventilador fora, 8 cabos, 3 × M2.0×1.8 + 3 × M2.0×4.0 e o suporte plástico de E/S;
  o dissipador pode ficar nela. **Tela:** antenas, cabo da tela, clipe da dobradiça e 6 × M2.5×4.0.
- O teclado faz parte da carcaça superior: é o que resta no fim.

### Apple MacBook Air 13" (M3, 2024)

Ordem, pré-requisitos, chaves, torques e números de peça de cada parafuso vêm do **manual de reparo oficial
da Apple** (Self Service Repair, edição online); especificações, da página técnica da Apple. Tudo resumido
com palavras próprias e vinculado. Sem logotipo da Apple no 3D e na tela de inicialização (tela genérica
"Startup Options": segurar o botão liga, como diz a página de suporte da Apple).

- **Carcaça inferior:** 4 parafusos Pentalobe (cor do Mac) e 4 presilhas internas soltas com ventosa.
- **Cabo flex da bateria** (cobertura com 2 × 3IP) é o isolamento, logo no começo, como no manual.
- **Bateria sem tirar a placa lógica:** cabo do trackpad, 4 parafusos da bandeja (2 × 4IP, 2 × 3IP) e
  4 tiras adesivas por estiramento. **Trackpad:** 10 × 5IP; desce pela carcaça com o Mac aberto.
- **Tampas das dobradiças** (1 × 3IP cada) → **alto-falantes com antena** (cobertura, cabo flex, cabo
  coaxial, 2 × 4IP e 1 × 5IP; o direito também pede a cobertura dos conectores da tela, cujo parafuso do
  meio sai primeiro) → **placa de áudio** e **sensor de ângulo da tampa** (1 × 1IP).
- **Placas das portas:** fita e cobertura de entrada/saída (4 × 3IP), duas placas USB-C (2 × 5IP cada) e
  MagSafe 3 com cunha, atrás da dobradiça esquerda.
- **Tela:** os dois alto-falantes fora, cabos da tela e da câmera, cabo do sensor de ângulo, 6 × 8IP.
- **Placa lógica:** 9 cabos, 2 × 3IP do dissipador (que sai junto) e 7 × 5IP. Só depois dela sai o
  **Touch ID**, que é o botão liga. O teclado faz parte da carcaça superior: trocar é tirar tudo.
- Peças em par, como no manual: os dois alto-falantes; tela com sensor de ângulo; placa lógica com Touch ID.

### Dell Latitude 5450 (14", 2024)

Ordem, parafusos, conectores (JEDP1, JFAN1, JRTC1…), pré-requisitos, especificações, menus do BIOS e
códigos do LED de diagnóstico vêm do **Owner's Manual oficial da Dell** (edição online, revisão A07,
outubro de 2026), resumido com palavras próprias e vinculado. Sem logotipo da Dell no 3D e na tela de setup
(tela genérica "BIOS Setup", tecla F2).

- **Tampa inferior:** 8 parafusos cativos; abrir com estilete plástico pela borda de cima.
- **Cabo da bateria** é o ponto de isolamento (o manual prefere o Modo de serviço, B + liga/desliga, que
  o simulador não tem) → **2 slots DDR5** (5200 MT/s com Core de 13ª geração, 5600 com Core Ultra; até
  64 GB) · **SSD M.2 2230** sob blindagem térmica (2 × M2x3) · **placa Wi-Fi** (suporte com parafuso
  cativo, 2 antenas; RTL8852BE ou AX211).
- **Bateria de botão** (o cabo passa sobre o ventilador) → **ventilador** (JFAN1, fita, 2 × M2x5) ·
  **dissipador** (4 parafusos cativos, de 4 para 1) · **bateria** (5 parafusos cativos).
- Placa Wi-Fi fora → **alto-falantes** → **estrutura interna** (8 × M2x3) → **tela** (suporte do cabo,
  JEDP1, 4 × M2.5x5) e **placa-mãe** (suportes, cabos JIR1/JUSH1/JITP1, 3 × M2x5 do suporte USB-C, 3 × M2x4).
- Depois da placa-mãe: **botão liga/desliga** (2 × M2x2.5) e **teclado** (cabos no touchpad, 17 × M2x2).
  O apoio de mãos com o touchpad é o que resta.
- Iris Xe (Core de 13ª geração) e Arc (Core Ultra H) só com dois módulos; com um, UHD / Intel Graphics.

### Lenovo ThinkPad T14 Gen 5 (Intel, 2024)

Ordem, parafusos (tamanho, cor e torque), conectores e pré-requisitos vêm do **Hardware Maintenance
Manual oficial da Lenovo** (4ª edição, fevereiro de 2026); medidas, portas, memória e bateria vêm da
**PSREF** da Lenovo. Os dois são resumidos com palavras próprias e vinculados. Sem logotipo da Lenovo no 3D
e na tela de setup (tela genérica "UEFI Setup", tecla F1).

- **Teclado:** 2 parafusos soltos por baixo; por cima, com a tela aberta, empurrar em direção à tela,
  virar sobre o apoio de mãos e soltar 2 conectores. Não depende da tampa inferior.
- **Tampa inferior:** 7 parafusos cativos e ganchos nos cantos traseiros (menos de 5 kg de força).
- **SSD** M.2 2280 (1 parafuso M2.0 × 2,5 mm, 0,18 N·m) · **tampa de blindagem** → **2 slots DDR5-5600**
  (até 64 GB; DDR4 recusado; módulo 4800 reduz a velocidade) · **suporte de E/S** (3 parafusos) ·
  **módulo térmico** (ventilador + dissipador, 5 parafusos cativos; pasta nova ao reinstalar).
- **Bateria** (2 parafusos cativos) é o ponto de isolamento → alto-falantes (4 parafusos), bateria de
  botão, trackpad (mylar e 7 parafusos M1.6 × 2,1 mm).
- **Placa USB** (suporte RJ45 com 2 parafusos, cabo, 1 parafuso) → **botão liga/desliga** (2 parafusos).
- **Tela:** suporte de E/S fora, cabos da tela, das antenas e da câmera, 6 parafusos M2.5 × 4,5 mm.
- **Placa-mãe:** exige quase tudo fora (menos a tela) e 3 parafusos. Processador e Wi-Fi são soldados.
- Gráficos Intel Arc só com processador H e dois módulos (canal duplo), como diz a PSREF.

### Apple MacBook Pro 16" (2019, A2141)

A Apple não publica manual de serviço deste modelo. As especificações vêm da página oficial da Apple;
ordem, parafusos e cabos vêm dos **guias comunitários do iFixit** (carcaça inferior, bateria, trackpad,
tela, alto-falante) e do teardown, **resumidos com palavras próprias** e sempre vinculados. A interface
mostra essas fontes como comunitárias, não como do fabricante. Não há logotipo da Apple no 3D nem na tela
de inicialização.

- **Carcaça inferior:** 6 Pentalobe P5 (4 × 3,7 mm, 2 × 7,3 mm) e presilhas ocultas (ventosa e palhetas).
- **Isolamento:** adesivo da placa da bateria → cabo de dados ZIF → parafuso T5 pancake de 6,7 mm →
  conector de energia da bateria.
- **Trackpad:** suporte (2 × T3), cabo colado na bateria, 13 × T5 (9 × 5,8 mm, 4 × 4,9 mm); sai por cima
  com a tela aberta.
- **Tela:** tampa e suporte do flex, tampas das dobradiças, 3 antenas, placa da tela (4 × T5), barra de
  antenas (16 × P2), molas e dobradiças.
- **Placa lógica:** cerca de 20 cabos (Touch ID, fone, Touch Bar, sensor de ângulo, Thunderbolt de cada
  lado, teclado, luz do teclado ×2, alto-falantes, ventiladores, microfones) e 11 parafusos. Processador,
  GPU, memória, SSD, T2 e Wi-Fi são **soldados**: explicados, nunca removidos.
- **Bateria colada:** só sai depois da placa lógica e do trackpad (parafuso T5 da placa da bateria +
  removedor de adesivo).
- **Ventiladores e dissipador:** os guias lidos não documentam a remoção. O simulador **não os remove** e
  explica por quê (motivo novo `undocumented`); a limpeza é feita no lugar.
- Firmware: tela educacional genérica "Recovery" (Command + R ao ligar, segundo a Apple).

### HP ProBook 650 G1

Modelado a partir do guia de manutenção oficial da HP (documento c04823617, que cobre 640 G1, 645 G1,
650 G1 e 655 G1). Os passos são **resumidos com palavras próprias** e o guia é sempre vinculado: a HP
o destina a assistências autorizadas, e o texto e os desenhos não são copiados.

- **Por baixo, sem abrir:** trava → bateria (é o ponto de isolamento; a bateria RTC separada guarda o
  relógio) → parafuso opcional e trava → tampa de serviço. Dela saem memória (2 slots DDR3L-1600, até
  16 GB), disco de 2,5" (4 parafusos cativos), placa Wi-Fi (2 parafusos + suporte), mSATA (2 parafusos,
  vazio de fábrica) e bateria RTC.
- **Drive óptico:** 1 parafuso cativo + lingueta; sai deslizando pela lateral.
- **Teclado:** 2 parafusos por baixo; por cima, com a tela aberta, abas traseiras → gira sobre o apoio de
  mãos → cabo ZIF. Com o teclado solto o laptop não pode ser virado.
- **Interior:** ventilador (cabo + 2) → dissipador (4 parafusos na ordem estampada 1–4; material
  térmico refeito sempre) → **processador em soquete** (meia volta no parafuso T8). Sem processador a
  placa liga sem POST (código novo `noCpu`).
- **Carcaça superior:** 14 T8 sob borrachas + 2 T8 na baia óptica + 3 T8 na baia da bateria + 2 Phillips;
  depois tela (6 T8 + 2 Torx), alto-falantes, placa USB (4), conector de alimentação e placa-mãe (5 Torx + 1).
- **Contradições do guia** ficam nas observações da ficha (capacidades de bateria divergentes,
  pré-requisitos do disco e da tela, "4 × 4 GB" com só 2 slots, nome da etapa "base enclosure").
- A HP não publica configurações fechadas no guia: a variante é uma **configuração de referência**
  (i5-4300M, 4 GB, HDD 500 GB, Wi-Fi AC 7265) montada com opções da lista de peças.

### Microsoft Surface Pro 9 (Intel) e a família Surface Pro

Primeiro tablet do simulador. Não há tampa: o botão "Abrir tela" e a vista "Teclado" não aparecem, e
qualquer comando de tampa é recusado com explicação (`noLid`). A ordem segue o guia oficial do Pro 9:

- **Tela para baixo:** abrir o kickstand a ~90° → tampa do rSSD (sem ferramenta) → parafuso 3IP → rSSD.
  O kickstand sai com 1 parafuso por dobradiça (parafusos novos com Loctite na volta).
- **Tela para cima:** a tela é **colada**. Exige o rSSD fora; cortar o adesivo (peça de uso único), levantar
  pela borda de cima, tirar a tampa de blindagem (uso único) e soltar o cabo flex. Na volta, a blindagem
  precisa estar no lugar **antes** de colar (`needFirst`). Com a tela levantada o tablet não pode ser virado.
- **Interior:** Surflink (2 parafusos) → módulo térmico + ventilador (14 parafusos; módulo e parafusos novos
  em cada reparo) → conector da bateria (o único ponto de isolamento) → bateria (8 × 4IP + 1 × 3IP, nunca
  reutilizar). Alto-falantes (3 + 2), deck Wi-Fi (6 parafusos, 3 cabos) e, depois dele, as câmeras;
  placa dos botões (2 parafusos) → clipes → botões; placa-mãe (5 parafusos, 2 antenas).
- Novos avisos de boot: botões ausentes = não liga; câmera solta = `cameraNotDetected`.

**A pergunta "os outros Surface Pro são iguais?"** — conferida nos guias oficiais: Pro 8, Pro X, Pro 9,
Pro 10 e Pro 11 **começam igual** (kickstand, tampa, rSSD, tela colada), mas o **interior muda a cada
geração**: o Pro 10/11 tira os botões antes do módulo térmico e permite reutilizá-lo; o Pro 8 tem
12 parafusos no térmico e a tampa abre com ferramenta de SIM; o Pro X só publica rSSD, kickstand e tela
(descolada à mão); o Pro 9 5G troca o deck Wi-Fi por um deck de câmeras. O **Pro 12"** é outra arquitetura
(sem rSSD, USB-C no lugar do Surface Connect). Por isso o 3D e as regras vêm de um **construtor genérico**
(`buildSurfacePro`): cada modelo entra com os módulos, parafusos e pré-requisitos do seu próprio guia.
Hoje só o Pro 9 (Intel) está catalogado; os outros entram quando cada um tiver seus dados verificados.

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

O resultado fica em `dist/repair-atlas.html` (cerca de 1 MB, sem requisições externas).

O mesmo comando gera também `dist/site/`: o app **instalável** (PWA), com manifesto, ícones e um
service worker que guarda tudo para uso **offline**.

## Instalar no computador e no celular

O app instalável precisa estar num endereço HTTPS. O caminho gratuito é o GitHub Pages:

1. Crie um repositório público no GitHub e envie este projeto para a branch `main`.
2. No repositório: **Settings → Pages → Source: GitHub Actions**.
3. A cada envio para `main`, o workflow [.github/workflows/pages.yml](.github/workflows/pages.yml)
   roda os testes, gera `dist/site/` e publica em `https://<usuário>.github.io/<repositório>/`.

Com o endereço aberto:

- **Windows / Mac / Linux (Edge ou Chrome):** ícone "Instalar app" na barra de endereço. Ele abre em
  janela própria, com ícone no menu Iniciar ou no Dock.
- **Android (Chrome):** menu ⋮ → "Instalar app" ou "Adicionar à tela inicial".
- **iPhone / iPad (Safari):** botão Compartilhar → "Adicionar à Tela de Início".

Depois da primeira visita o app abre **sem internet**. Quando sai uma versão nova, ela é baixada em
segundo plano e o app mostra um aviso com o botão "Recarregar"; a sessão aberta nunca é recarregada
sozinha.

Qualquer outro servidor HTTPS de arquivos estáticos serve: basta copiar a pasta `dist/site/`.

## Testes

```powershell
npm test
```

204 testes automatizados (Node, sem navegador) cobrem as regras de dependência, o planejador de passos,
a desmontagem e remontagem completas dos onze equipamentos modelados, os cenários de boot, upgrades, manutenção, diagnóstico, a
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
- **Surface Laptop 3**: as mesmas 30 peças confirmadas e 7 aproximadas do Laptop 4 (mesmo guia).
  Processador, memória (8 ou 16 GB, sem velocidade publicada), Wi-Fi, portas, peso e dimensões vêm da
  página de especificações da Microsoft. A capacidade da bateria **não** é afirmada.
- **HP ProBook 650 G1 — confirmado** (97 das 100 peças): existência, quantidade e tipo de cada
  parafuso, cabos, ordem de remoção e números de peça, a partir do guia oficial. **Aproximado** (3 peças
  e todas as posições): o empilhamento dos dois slots de memória, a leitura da etapa "base enclosure" como
  remoção da carcaça superior e a ordem da tela depois dela. As posições internas foram estimadas a partir
  dos desenhos do guia; as dimensões externas (378 × 257 × 25,3 mm) são as oficiais.
- **MacBook Pro 16" 2019 — fonte comunitária**: 108 das 134 peças estão como confirmadas pelos guias
  do iFixit (que não são da Apple). **Aproximado** (26 peças e todas as posições): os trechos lidos só como
  resumo (parafusos da placa lógica, molas e dobradiças, parafuso da placa da bateria, retirada da bateria),
  conector dos microfones, ventiladores e dissipador. Dimensões, peso e configurações são as da Apple.
- **ThinkPad T14 Gen 5 — confirmado** (81 das 83 peças) pelo manual oficial e pela PSREF.
  **Aproximado** (2 peças e todas as posições): a identidade do cabo solto antes do ventilador (lido como o
  da câmera) e o Wi-Fi tratado como soldado (o manual não lista placa WLAN). O manual manda desativar a
  bateria no UEFI antes de qualquer peça; o simulador não tem esse modo e usa a retirada da bateria como
  isolamento, por isso memória e SSD pedem a bateria fora (está nas observações).
- **Dell Latitude 5450 — confirmado** (100 das 102 peças) pelo manual oficial. **Aproximado** (2 peças e
  todas as posições): a cor do segundo cabo de antena e o cabo do leitor de digitais ligado à placa do botão.
  O tamanho dos parafusos cativos não está no manual. O Modo de serviço não é simulado (o cabo da bateria
  faz o isolamento) e o simulador não pisca os códigos do LED de diagnóstico: eles estão nas observações.
- **MacBook Air 13" M3 — confirmado** (131 das 135 peças) pelo manual oficial da Apple. **Aproximado** (4
  peças e todas as posições): onde se ligam os cabos da placa de áudio, do sensor de ângulo e do Touch ID (o
  manual não diz; a ordem dele indica que não é na placa lógica) e a "cobertura dos cabos flex da tela", que o
  manual cita só no procedimento da tela. O comprimento dos parafusos aparece só nas imagens do manual, então
  não é afirmado.
- **HP ProBook 440 G11 — confirmado** (88 das 90 peças) pelo guia oficial da HP. **Aproximado** (2 peças e
  todas as posições): o quinto parafuso da placa de E/S (o guia dá a medida de quatro) e a ordem entre o SSD e a
  placa do SSD. As configurações juntam opções do guia; a versão modelada é a de tampa plástica e só WLAN.
- **Dell Inspiron 15 3520 — confirmado** (81 das 83 peças) pelo manual de serviço e pelas especificações da Dell.
  **Aproximado** (2 peças e todas as posições): as cores dos dois cabos de antena (o manual não diz). As
  configurações juntam opções que a Dell lista; a versão modelada é a de chassi plástico, bateria de 3 células e
  sem USB-C.
- **Simulado, não reproduzido**: o firmware e o sistema na tela são telas educacionais próprias. Não
  copiam o software da Dynabook, da Microsoft, da HP, da Apple, da Lenovo, nem o Windows ou o macOS.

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
tools/                servidor estático, cópia do Three.js, build (arquivo único e PWA), ícones
pwa/                  manifesto, service worker e ícones do app instalável
.github/workflows/    publicação no GitHub Pages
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
- O simulador não desenha logotipos de fabricantes (nem na tampa, nem na moldura, nem nas telas de firmware). As
  telas de setup e de inicialização são genéricas: mostram só os nomes de menus e as teclas que os manuais citam.
- Nenhuma API paga ou serviço externo é necessário para executar.

## Catálogo e bancada

Escolha um aparelho pelo nome, fabricante ou código. A primeira visita abre uma demonstração em três etapas, disponível também em **Como usar**. Em **Interior**, **Explodido** e **Raio X**, as etiquetas permitem selecionar componentes sem desmontá-los. Em **Bancada**, tocar em uma peça executa a ação de simulação. Use o botão ao lado do zoom para ampliar a área 3D e Esc para voltar.

O catálogo mostra até três sessões recentes. O navegador guarda localmente a última montagem de cada modelo, incluindo a variante e o diagnóstico. Trocar de variante, reiniciar ou iniciar outro desafio substitui essa montagem. A câmera, o histórico de desfazer e o roteiro guiado não são restaurados ao recarregar. Limpar os dados do site apaga as sessões e os recordes.

Em **Diagnóstico**, cada desafio começa com 100 pontos. Pedir uma dica custa 25 pontos e cada ação recusada custa 5. O recorde por falha é atualizado quando o sistema inicia sem alertas com a tampa instalada.

## Laboratório e ferramentas

No catálogo, use a estrela para guardar favoritos, **Comparar** para confrontar duas fichas e **Laboratório** para acessar nove atividades em três níveis. Os sete tipos de equipamento do laboratório são maquetes genéricas, separadas dos modelos documentados. Leituras elétricas, sintomas, correções e resultados de autoteste são fictícios. O multímetro mostra leituras predefinidas. Não use essas atividades como instruções de reparo real.

Escolha um apelido e pressione **Aplicar** antes de começar. Cada erro custa 10 dos 100 pontos iniciais. Com pelo menos 70 em cada caso, é possível imprimir um certificado de prática sem acreditação profissional. Em **Professor**, destaque uma atividade ou imprima o histórico local. Os perfis usam apelidos, sem autenticação ou sincronização. Todos os usuários do mesmo navegador podem ver esses registros. Use apelidos sem dados pessoais e limpe os dados do site para apagá-los.

Na bancada, **/** abre a pesquisa de peças, **M** alterna a lupa e **F** alterna a tela cheia quando suportada. O controle de histórico navega entre os estados da sessão atual. Uma nova ação após voltar no tempo descarta os estados seguintes. Em Configurações, escolha acabamento da bancada, áudio, FPS e oclusão ambiente. O efeito exige suporte a texturas de ponto flutuante e fica desativado no modo de economia de GPU.

O **Assistente técnico** em Ferramentas consulta a ficha, as regras de montagem, o inventário de itens e a simulação de inicialização. As respostas automáticas são locais. Opcionalmente, o navegador pode gerar um complemento se já tiver a API LanguageModel e um modelo disponível. O app não baixa modelos nem envia perguntas a serviços externos. Confira as respostas geradas nas fontes da ficha.

## Central de treinamento · 0.26

A central mostra o perfil escolhido no laboratório. Cada aprovação soma a pontuação em XP. A primeira aprovação no desafio do dia vale mais 50 XP. Os níveis avançam a cada 300 XP. A semana começa na segunda-feira local. O ranking compara os perfis deste navegador. Na carreira, cada perfil administra créditos fictícios, aceita orçamentos, compra kits e conclui as ordens por meio das atividades do laboratório. O tempo avança por ações, inclusive tentativas. Os preços em ₡ são fictícios.

- **Eletrônica** usa um divisor ideal de 5 V com dois resistores. Selecione a ponta e toque na ilha, ou arraste. A fonte deve estar desligada para medir resistência e continuidade ou trocar um resistor. As temperaturas são ilustrativas. A soldagem virtual representa a alteração elétrica, sem simular a física da solda.
- **Danos** no menu inicial permite praticar sem afetar uma montagem. Nos exercícios, ative a opção para que erros de ferramenta interrompam o trabalho até o reparo. Na bancada, use Ferramentas e Simular danos para aplicar defeitos que alteram o próximo teste de inicialização. Desativar suspende os efeitos. Reparar remove o defeito.
- **Biblioteca e editor** salva no IndexedDB. Cadastre peças, indique quais devem sair antes, escreva as instruções e use Praticar. Vincule malhas de GLB ou glTF autossuficiente. Pacotes JSON de até 32 MiB incluem a foto e o modelo. Revise os dados e os direitos de uso antes de compartilhar. O editor não envia arquivos automaticamente.
- **Comunidade** lê sob demanda até 100 issues abertas do repositório, via API pública do GitHub. Para contribuir, use Compartilhar roteiro e copie o JSON de texto no corpo de uma issue com título iniciado por `[Atlas]`. Não inclua cercas de Markdown. O roteiro é público, sem foto, sem malha e sem revisão automática. A disponibilidade depende do GitHub Issues e da cota da API.
- **3D** permite exportar uma peça em GLB, em metros, pela janela de inspeção. Use Camadas para revelar o interior dos SSDs e a superfície de processadores compatíveis. Contatos, inscrições funcionais, texturas e encapsulamentos são aproximações didáticas. Não são desenhos de fabricação.
- **360° · WebXR** abre uma cópia da vista atual com rotação livre. Requer HTTPS, suporte do navegador e permissões do dispositivo para AR com detecção de superfície ou VR imersiva. Em AR toque para posicionar, depois toque para girar. Em VR use o gatilho para girar. Use os controles do sistema para encerrar a sessão. A desmontagem permanece na bancada convencional.
