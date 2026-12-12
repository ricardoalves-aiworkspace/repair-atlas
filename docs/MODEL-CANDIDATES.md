# Próximos modelos: candidatos com manual oficial

Pesquisa de 2026-12-11. Objetivo: escolher os próximos laptops a modelar no Repair Atlas, um de cada
vez, só a partir de documentação oficial do fabricante (ordem de remoção, parafusos, pré-requisitos,
números de peça). Nada aqui foi modelado ainda.

**Conclusão:** começar pelo **Lenovo ThinkPad T14 Gen 5**. Depois vêm o **Dell Latitude 5450** e o
**MacBook Air 13" M3**. Os três têm manual oficial hospedado pelo próprio fabricante e são de
fabricantes entre os quatro maiores. HP, ASUS e Acer ficam depois: o manual oficial não foi localizado
no site do fabricante (HP) ou a documentação pública é parcial (ASUS) ou inexistente (Acer).

## 1. O que os dados de mercado permitem dizer

Os relatórios públicos de mercado (IDC, Omdia/Canalys, TechInsights) dão **participação por
fabricante, não por modelo**. Não existe ranking público confiável de "modelos de laptop mais
vendidos"; por isso este documento escolhe **linhas de alto volume** de cada grande fabricante, não
"os modelos mais vendidos".

Q3 2026, PCs (desktops + notebooks), dados preliminares da IDC divulgados em 2026-10-08:

| Fabricante | Unidades | Participação |
| --- | ---: | ---: |
| Lenovo | 14,9 mi | 23,8% |
| HP | 10,3 mi | 16,5% |
| Dell | 7,6 mi | 12,1% |
| Apple | 5,9 mi | 9,5% |

- Fonte: matérias que citam a IDC ([InfotechLead](https://infotechlead.com/devices/global-pc-shipments-fall-20-1-in-q3-2026-as-higher-prices-hit-demand-98740),
  [TweakTown](https://www.tweaktown.com/news/114035/pc-shipments-fell-by-a-massive-20-percent-year-over-year-last-quarter-and-yes-its-due-to-the-memory-crisis/index.html)).
  **O comunicado original da IDC não foi aberto**; só a manchete aparece na
  [sala de imprensa da IDC Ásia/Pacífico](https://www.idc.com/ap/about/press-room/).
- Só notebooks, Q3 2026: a [Omdia](https://omdia.tech.informa.com/pr/2026/oct/global-pc-shipments-fall-21percent-in-3q26-as-pull-forward-demand-subsides)
  dá 46,4 mi de unidades, com a HP em 2º. A [TechInsights](https://www.techinsights.com/blog/market-data-notebook-pcs)
  dá 46,6 mi, com a Apple passando a Dell e ficando em 3º. As duas fontes **não concordam** sobre o 3º lugar.
- ASUS e Acer vêm logo abaixo dos quatro maiores; os números exatos delas não foram conferidos.

## 2. Candidatos

"Hospedagem" diz onde o manual foi encontrado: **fabricante** = domínio do próprio fabricante;
**cópia** = revendedor ou site de manuais (precisa ser trocada pela versão oficial antes de modelar).

| Modelo | Fabricante | Manual | Hospedagem | O que cobre (segundo o índice ou a descrição) | Observações |
| --- | --- | --- | --- | --- | --- |
| ThinkPad T14 Gen 5 (Intel e AMD), T16 Gen 3, P14s Gen 5 AMD | Lenovo | [Hardware Maintenance Manual](https://download.lenovo.com/pccbbs/mobiles_pdf/t14g5_t16g3_p14sg5_hmm_en.pdf) | fabricante | Manual de serviço completo (HMM). Um único manual cobre 3 modelos | A cópia em inglês achada é a 1ª edição (abril de 2024); a [versão japonesa](https://download.lenovo.com/pccbbs/mobiles_pdf/t14g5_t16g3_p14sg5_hmm_ja.pdf) já está na 5ª edição (abril de 2025). Usar a edição mais nova |
| ThinkPad T14 Gen 4 / P14s Gen 4 | Lenovo | [HMM](https://download.lenovo.com/pccbbs/mobiles_pdf/t14_gen4_p14s_gen4_hmm_en.pdf) | fabricante | HMM | Geração anterior; útil para comparar com o Gen 5 |
| ThinkPad E14 Gen 5 / E16 Gen 1 | Lenovo | [HMM](https://download.lenovo.com/pccbbs/mobiles_pdf/e14_gen5_e16_gen1_hmm_en.pdf) | fabricante | HMM | Linha de entrada da ThinkPad |
| Latitude 14 5450 | Dell | [Página de manuais](https://dell.com/support/product-details/en-us/product/latitude-14-5450-laptop/resources/manuals) + [guias 3D](https://www.dell.com/support/product-details/en-in/product/latitude-14-5450-laptop/resources/3dguides) | fabricante | Owner's Manual com capítulo de remoção e instalação; guias 3D oficiais de bateria, memória, ventilador, dissipador, placa-mãe, tela, teclado etc. | A página carrega o PDF por script, então o link direto não foi obtido. Revisão mais recente vista: A04, novembro de 2024 (em cópia de terceiros) |
| Inspiron 15 3530 | Dell | [Guias 3D](https://www.dell.com/support/product-details/en-us/product/inspiron-15-3530-laptop/resources/3dguides) | fabricante (guias 3D) / cópia (manual) | Guias 3D oficiais; Owner's Manual achado só em [cópia de revendedor](https://media.croma.com/image/upload/v1738912418/306647_User%20Manual.pdf) | Linha de consumo da Dell |
| MacBook Air 13" M3 (2024) | Apple | [Repair Manual](https://support.apple.com/119579) | fabricante | Manual de reparo oficial (Self Service Repair): carcaça inferior, bateria, tela, placa lógica, trackpad, vista explodida com peças e ferramentas | Memória e armazenamento soldados (nenhum upgrade). Bom para ensinar o que **não** se troca |
| EliteBook 840 G11 | HP | Maintenance and Service Guide | **cópia** ([ManualsLib](https://manualslib.com/manual/3470819/Hp-Elitebook-840-G11.html?page=107)) | Remoção e substituição, números de peça de reposição | O PDF oficial da HP não foi localizado; a HP o publica em hp.com/support → Manuals |
| ProBook 440 G11 | HP | Maintenance and Service Guide (1ª edição, abril de 2024, N81605-001) | **cópia** ([revendedor](https://www.campuspoint.de/media/custom/upload/File-1714834122.pdf)) | Peças de reposição, remoção e substituição | Mesma situação do EliteBook |
| IdeaPad Slim 5 (várias gerações) | Lenovo | HMMs | **cópia** (revendedores, [ManualsLib](https://manualslib.com/manual/3002198/Lenovo-Ideapad-Slim-5.html)) | HMM por geração (Gen 8, 10 e 11) | O link oficial em download.lenovo.com não foi localizado; cada geração tem manual próprio |
| Vivobook Go 15 (E1504FA) | ASUS | [Página de suporte](https://www.asus.com/us/supportonly/e1504fa/helpdesk_service_guide/) | fabricante | Lista "Service Manual" e "Customer self repair guide" | Os PDFs não foram abertos. Os guias de autorreparo da ASUS cobrem só tampa, SSD e RAM ([exemplo](https://dlcdnets.asus.com/pub/ASUS/nb/X415JAB/X415JAB_Customer_Self_Repair_Guide_20210923.pdf)) |
| Aspire (qualquer) | Acer | — | — | Nenhum manual de serviço oficial público foi encontrado | Os guias da própria Acer remetem ao portal CSD da Acer; só há cópias de origem incerta. [Fórum da Acer](https://community.acer.com/en/discussion/361746/service-manual-disassembly-vn7-791g-591g) |

**Peças atualizáveis (RAM, M.2, bateria): não confirmadas.** Nenhum dos manuais foi lido por inteiro
nesta pesquisa. Isso precisa ser conferido no manual de cada modelo antes de modelar.

## 3. Ordem sugerida e por quê

1. **Lenovo ThinkPad T14 Gen 5.** — **modelado na versão 0.14** (Intel; 4ª edição do HMM, fevereiro de 2026).
   - Manual completo hospedado pela Lenovo, e a Lenovo é a maior fabricante.
   - Um só manual cobre T14 Gen 5, T16 Gen 3 e P14s Gen 5: dá para usar um construtor comum, como já
     foi feito para os Surface Laptop 3/4.
   - A Lenovo publica HMMs de quase toda a linha ThinkPad, então o caminho se repete para os próximos.
2. **Dell Latitude 5450.** — **modelado na versão 0.15** (Intel; Owner's Manual online, revisão A07).
   - A Dell (3º lugar) publica Owner's Manual e guias 3D oficiais: dois documentos para conferir um
     contra o outro.
   - O manual foi lido nas páginas HTML públicas da Dell, sem baixar o PDF.
3. **Apple MacBook Air 13" M3.** — **modelado na versão 0.16** (manual de reparo oficial, edição online).
   - Manual oficial detalhado, e a Apple é o único dos quatro maiores que cresceu no Q3 2026
     (segundo a TechInsights).
   - Quase tudo é soldado: serve para ensinar bloqueios e peças não substituíveis, não upgrades.
4. **HP ProBook 440 G11** (a HP é a 2ª maior). — **modelado na versão 0.17** (Maintenance and Service Guide
   oficial, baixado do servidor da HP). O EliteBook 840 G11 fica para depois.
5. **Dell Inspiron 15 3520** (linha de consumo da Dell, entre os notebooks baratos mais vendidos). — **modelado
   na versão 0.18** (Service Manual online da Dell, revisão A06, e manual de configuração e especificações,
   lidos no site da Dell, sem baixar). O Inspiron 15 3530 tem guias 3D oficiais e fica como próximo da linha.
6. **ASUS e Acer: por último.**
   - ASUS: documentação pública parcial (autorreparo de RAM e SSD); falta conferir o manual completo
     de algum Vivobook.
   - Acer: nada oficial público.

## 4. Limites desta pesquisa

- Os números de mercado vêm de matérias que citam a IDC; o comunicado original não foi aberto.
- Os manuais foram **localizados**, não lidos: conteúdo, edição e cobertura vêm do índice ou da
  descrição exibidos na busca.
- Links de revendedores e sites de manuais (campuspoint.de, manualslib.com, croma.com) são cópias.
  Antes de modelar, trocar pela versão oficial e conferir a edição.
- Nenhum PDF foi baixado.
- Os modelos atuais podem já ter sucessores (por exemplo, ThinkPad T14 Gen 6). Escolher a geração pelo
  manual mais completo disponível, não pela mais nova.
