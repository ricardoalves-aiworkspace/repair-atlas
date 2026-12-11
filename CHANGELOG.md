# Histórico de alterações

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
- **Firmware e sistema** são telas educacionais próprias; não reproduzem o software do fabricante.
- **Master Eggs experimentais** são tratados como funcionais pelo simulador, com uma observação de que
  não há teste publicado neste modelo. Isso não é uma previsão sobre o equipamento real.
- Em uma aba em segundo plano o navegador pausa as animações; elas retomam ao voltar.

## 0.6 — linha de base

Protótipo em arquivo único recebido para auditoria, sem alterações: `baseline/RepairAtlas_Tecra_A50J_V06.html`.
