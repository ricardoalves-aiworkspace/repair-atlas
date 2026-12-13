import {h,clear} from './dom.js';
import {say as s,tools} from '../core/training.js';
import {tl} from '../i18n/index.js';
import {modal} from './workshop.js';

export const useTool=()=>({
  esd:s('A pulseira ESD protege os circuitos de descargas de eletricidade estática. Conecte-a à bancada virtual antes de abrir o aparelho.','The strap protects circuits from static discharge. Connect it before opening.','Le bracelet protège des décharges statiques. Branchez-le avant ouverture.'),
  driver:s('A chave gira os parafusos que prendem a tampa. Solte os quatro cantos para revelar a placa.','The driver releases the four screws holding the cover.','Le tournevis libère les quatre vis du capot.'),
  pry:s('A espátula libera as travas da tampa sem torcer o aparelho. Passe pelos quatro pontos da borda.','The spudger releases clips. Work around the four edges.','La spatule libère les quatre clips du bord.'),
  meter:s('O multímetro mede tensão em volts (V) ou resistência em ohms (Ω). Aqui, toque no ponto de teste para ler também o relatório do simulador.','The meter reads volts or ohms. Touch the test point to collect the simulation report too.','Le multimètre mesure volts ou ohms. Touchez le point pour obtenir aussi le rapport.'),
  pin:s('A pinça reposiciona conectores pequenos. Alinhe o cabo à saída de vídeo.','Tweezers align the small video connector.','La pince aligne le connecteur vidéo.'),
  brush:s('O pincel remove a poeira que bloqueia a passagem de ar ou de luz. Limpe a área marcada.','Brush dust off the marked area to unblock air or light.','Retirez la poussière qui bloque l’air ou la lumière.'),
  paste:s('A pasta preenche pequenas folgas entre o processador e o dissipador para transferir calor. Aplique no processador virtual.','Paste fills small gaps to transfer heat to the cooler. Apply it to the CPU.','La pâte conduit la chaleur au radiateur. Appliquez-la au processeur.'),
  service:s('O utilitário aplica a correção escolhida ao módulo virtual. A confirmação no modelo representa a troca ou recuperação da peça.','The utility simulates the selected replacement or recovery. Confirm on the module.','L’outil simule la réparation choisie. Confirmez sur le module.'),
  test:s('O autoteste repete a verificação inicial. Compare os resultados antes e depois para confirmar se a falha foi resolvida.','Repeat the initial check and compare before and after.','Répétez le contrôle et comparez les résultats.')
});
export const lessons=()=>[
  s('A fonte alimenta a placa. No teste virtual, a saída esperada é 12 V. A leitura de 0 V com a fonte inativa explica a ausência de energia.','The supply powers the board. Expect 12 V. An inactive supply reads 0 V.','Le bloc alimente la carte. On attend 12 V au lieu de 0 V.'),
  s('O dissipador afasta o calor do processador. Com poeira, o calor se acumula. A 99 °C o PC simulado desliga por proteção.','A clogged heatsink traps heat. This PC shuts down at 99 °C.','Le radiateur obstrué provoque un arrêt à 99 °C.'),
  s('POST é o teste ao ligar. ECC detecta erros de memória. Os 38 erros se concentram no módulo de RAM do encaixe B2.','POST checks startup. ECC reports memory errors in slot B2.','Le POST vérifie le démarrage. ECC signale des erreurs mémoire en B2.'),
  s('O SSD guarda o sistema. NVMe é o protocolo de acesso. Se o SSD não aparece na lista, o computador não consegue iniciar por ele.','NVMe connects the system drive. An absent drive cannot boot.','Le SSD NVMe contient le système. Absent, il ne peut pas démarrer.'),
  s('Carga atual e capacidade são diferentes. Restam apenas 48% da capacidade original da bateria, que pode perder tensão sob carga.','Charge differs from capacity. At 48% battery health, voltage may drop under load.','La capacité restante de 48 % peut provoquer une chute de tension.'),
  s('O áudio confirma que o console iniciou. A interrupção no conector HDMI impede que a imagem chegue à tela.','Audio confirms startup. A broken HDMI path blocks video.','Le son confirme le démarrage. La liaison HDMI coupe la vidéo.'),
  s('O sensor usa luz para detectar papel. Poeira pode bloquear a luz e simular uma folha presa.','Dust blocks the optical paper sensor.','La poussière bloque le capteur optique.'),
  s('Resistência indica oposição à corrente. Nesta simulação, 0,02 Ω fica muito abaixo dos 80 Ω esperados na placa isolada.','0.02 Ω is far below the expected 80 Ω on this isolated board.','0,02 Ω est très inférieur aux 80 Ω attendus sur cette carte isolée.'),
  s('A UEFI prepara o hardware para iniciar. A soma de verificação inválida indica que o conteúdo do firmware foi alterado.','UEFI starts the hardware. An invalid checksum suggests damaged firmware.','L’UEFI initialise le matériel. La somme invalide indique une altération.'),
  s('SO-DIMM é um formato compacto de memória. O encaixe B está ausente do inventário, embora o notebook tenha dois módulos de 8 GB. Confira os grampos.','SO-DIMM is compact RAM. Slot B is missing despite two 8 GB modules. Check the clips.','La SO-DIMM est compacte. Le système ne voit pas le second module de 8 Go. Vérifiez les clips.')
];
export const guideTitle=()=>s('Como usar','How to use','Mode d’emploi');
export function guide(nav,start){
  const root=modal(guideTitle()),list=h('div');
  const open=fn=>()=>{root.closest('dialog').close();fn();};
  const descriptions=moduleTips();
  const entries=[
    ...Array.from(nav.children,(b,i)=>[b.textContent,descriptions[i],open(()=>b.click())]),
    [s('Montar PC','Build PC','Monter un PC'),s('Comece em Básico. CPU processa instruções, RAM guarda dados em uso, SSD mantém arquivos e GPU gera a imagem. Resolva os avisos, instale as peças e escolha USB na primeira partida.','Start with Basic. Install parts, then boot from USB.','Choisissez Base puis installez et démarrez sur USB.')],
    ['Benchmark',s('FPS são quadros por segundo. Compare duas placas no mesmo jogo e resolução. Use o teste local de CPU para repetir uma medição antes e depois da troca.','Compare frames per second at matching settings. Repeat the local CPU test after upgrading.','Comparez les images par seconde à réglages identiques.')],
    [s('Catálogo e comparação','Catalog and comparison','Catalogue et comparaison'),s('Busque o modelo na tela inicial. Abra o cartão para explorar a vista explodida ou marque a estrela para guardar nos favoritos. Use Comparar para ver dois aparelhos lado a lado.','Search and open a model, star a favorite or compare two devices.','Cherchez, ajoutez un favori ou comparez deux appareils.')],
    ['POST · BIOS · UEFI',s('POST é o autoteste ao ligar. BIOS e UEFI são programas da placa-mãe que preparam os componentes e procuram o disco de inicialização.','POST tests hardware. BIOS or UEFI initializes devices and finds a boot drive.','Le POST teste les composants. Le BIOS ou l’UEFI choisit le disque de démarrage.')],
    ['CPU · GPU',s('A CPU executa instruções. A GPU desenha a imagem. Se reduzir a resolução aumentar muito os FPS, investigue primeiro a carga gráfica.','CPU runs instructions. GPU draws frames. Test lower resolutions to assess graphics load.','CPU pour les instructions, GPU pour les images. Comparez deux résolutions.')],
    ['RAM · SSD · NVMe',s('A RAM mantém dados enquanto o PC está ligado. O SSD conserva arquivos mesmo desligado. NVMe é um protocolo usado por SSDs para acessar dados.','RAM holds working data. SSDs retain files. NVMe is a storage protocol.','La RAM est temporaire. Le SSD conserve les fichiers. NVMe est un protocole.')],
    [s('Fonte · tensão · potência','PSU · voltage · power','Alimentation · tension · puissance'),s('A fonte converte a energia para os componentes. Volts (V) medem a tensão. Watts (W) medem potência. Uma fonte de 650 W não consome 650 W o tempo inteiro.','The supply powers parts. Volts measure voltage. Watts measure power. A 650 W supply does not draw 650 W constantly.','Le bloc alimente les composants. Volts pour la tension et watts pour la puissance.')],
    [s('Osciloscópio e câmera térmica','Scope and thermal camera','Oscilloscope et caméra thermique'),s('O osciloscópio mostra como a tensão varia no tempo. A câmera térmica localiza pontos quentes. Em Instrumentos, compare a placa normal com uma falha no mesmo ponto TP.','View voltage over time or locate hot spots. Compare a healthy board and fault at the same TP.','Comparez tension et chaleur au même point sur deux cartes.')],
    ...Object.entries(useTool()).map(([id,desc])=>[tl(tools[id]),desc])
  ];
  const search=h('input',{class:'findPart',type:'search',placeholder:s('Buscar ferramenta ou atividade','Find a tool or activity','Chercher un outil ou une activité'),oninput:draw});
  function draw(){
    const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const hits=entries.filter(([name,desc])=>normalize(name+' '+desc).includes(normalize(search.value)));
    clear(list,hits.length?hits.map(([name,desc,fn])=>h('details',{class:'learnEntry',open:!!search.value},h('summary',null,name),h('p',null,desc),
      fn&&h('button',{class:'btn',onclick:fn},s('Abrir','Open','Ouvrir')))):s('Nenhum resultado','No results','Aucun résultat'));
  }
  root.append(h('h2',null,s('Primeiro reparo','First repair','Première réparation')),
    h('p',null,s('Leia o sintoma. Selecione uma ferramenta e toque nos círculos do aparelho. Use a medição para escolher a causa, aplique a correção e confirme no autoteste.','Read the symptom, select a tool and touch the circles. Diagnose, fix and verify.','Lisez le symptôme, choisissez un outil et touchez les cercles. Diagnostiquez et vérifiez.')),
    h('button',{class:'btn primary',onclick:open(start)},s('Praticar agora','Practice now','Pratiquer')),h('h3',null,s('Para que serve?','What is it for?','À quoi ça sert ?')),search,list);
  draw();
}
export const moduleTips=()=>[
    s('Treine um reparo. Escolha um sintoma, use as ferramentas e compare a leitura final. Com 70 pontos você passa.','Choose a symptom, repair and verify. Pass with 70 points.','Choisissez un symptôme et validez avec 70 points.'),
    s('Explore peças sem prova. Abra um aparelho, gire o modelo e separe as camadas para localizar os componentes.','Rotate a device and separate layers to find parts.','Tournez et séparez les couches pour repérer les pièces.'),
    s('Aprenda a interpretar medições. Escolha um instrumento e observe a grandeza e a unidade da leitura.','Choose an instrument and interpret its units.','Choisissez un instrument et interprétez ses unités.'),
    s('Estude a placa que liga os componentes. Examine os contatos e pratique a correção virtual de conexões.','Inspect board contacts and practice virtual repair.','Examinez les contacts et simulez une réparation.'),
    s('Descubra o que acontece ao ligar o PC. Confira se o disco foi reconhecido antes de escolher a ordem de partida.','Check disk detection before choosing the boot order.','Vérifiez le disque puis l’ordre de démarrage.'),
    s('Use em aula para acompanhar uma atividade com o professor. Escolha seu papel para começar.','Choose a classroom role and follow a lesson.','Choisissez votre rôle pour suivre un cours.'),
    s('Exporte seu progresso em JSON antes de trocar de navegador. Importe o arquivo para recuperá-lo.','Export progress as JSON and import it later.','Exportez la progression en JSON puis importez-la.'),
    s('Relacione tensão, corrente e resistência. Mude um valor por vez e observe o efeito no circuito.','Change one electrical value and observe its effect.','Modifiez une grandeur et observez le circuit.'),
    s('Veja como um erro afeta a peça. Escolha um cenário e identifique o dano antes de tentar recuperar o aparelho.','Explore damage scenarios and recovery.','Identifiez les dégâts avant la réparation.'),
    s('Administre uma oficina. Confira o defeito, estime o custo e conclua o serviço para ganhar reputação.','Estimate costs and complete repairs to build reputation.','Estimez les coûts et gagnez en réputation.'),
    s('Consulte ou crie conteúdo de estudo. Abra uma entrada e use o editor para registrar seu caso.','Browse or create study material.','Consultez ou créez une fiche.'),
    s('Confira os casos aprovados, a sequência de dias e as metas que faltam.','Review passed cases, streaks and goals.','Consultez réussites et objectifs.')
  ];
