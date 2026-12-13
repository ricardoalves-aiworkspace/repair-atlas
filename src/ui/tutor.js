import {h,clear} from './dom.js';
import {say as s,cases,tools,titles} from '../core/training.js';
import {tl} from '../i18n/index.js';
import {component,course,rotation} from '../core/course.js';
import {photos} from '../data/partPhotos.js';
import {modal} from './workshop.js';

const button=(label,onclick)=>h('button',{class:'btn',onclick},label);
export const atlasTitle=()=>s('Enciclopédia visual','Visual encyclopedia','Encyclopédie visuelle');
export const pathTitle=()=>s('Trilha de aprendizado','Learning path','Parcours');
function cards(){
  return {
    power:[s('Fonte de alimentação','Power supply','Alimentation'),s('Converte a energia da tomada em tensões usadas pela placa e pelos discos. Identifique a caixa metálica e o feixe de cabos.','Converts wall power to DC. Look for the metal case and cables.','Convertit le courant secteur. Repérez le boîtier et les câbles.'),s('Sem luzes ou ventoinhas. Uma fonte real pode reter carga perigosa mesmo desligada. Não abra a caixa.','No lights or fans. Never open a real supply. It can retain dangerous charge.','Aucun voyant. Ne jamais ouvrir une alimentation réelle, même débranchée.')],
    cpu:['CPU · '+s('Processador','Processor','Processeur'),s('Executa instruções. A tampa metálica transfere calor para o dissipador.','Runs instructions. The metal cap transfers heat to the cooler.','Exécute les instructions. Le capot transmet la chaleur au radiateur.'),s('Queda de velocidade e desligamentos sob carga podem indicar refrigeração insuficiente.','Slowdowns and shutdowns under load can indicate poor cooling.','Des arrêts en charge peuvent indiquer une surchauffe.')],
    ram:['RAM · DIMM',s('Guarda temporariamente os dados em uso. Procure chips alinhados e contatos dourados. A foto mostra duas gerações antigas com encaixes diferentes.','Temporary working storage. Notice the chips and notches on two older generations.','Mémoire temporaire. Observez les encoches de deux anciennes générations.'),s('Erros no teste de partida, travamentos ou falhas repetidas em um encaixe.','Boot errors, freezes or repeated slot errors.','Erreurs au démarrage ou blocages répétés.')],
    ssd:['SSD · M.2 NVMe',s('Armazena o sistema e arquivos sem energia. M.2 descreve o formato e NVMe é o protocolo. Observe o recorte para fixação.','Keeps files without power. M.2 is a form factor and NVMe a protocol.','Conserve les fichiers. M.2 est le format et NVMe le protocole.'),s('Disco ausente na UEFI ou sistema não encontrado. Confira o reconhecimento antes de reinstalar.','Drive absent in UEFI or missing OS. Check detection first.','Disque absent dans l’UEFI ou système introuvable.')],
    battery:[s('Bateria','Battery','Batterie'),s('Armazena energia. O percentual de carga indica quanto resta hoje. A saúde compara a capacidade atual com a original.','Charge shows energy left. Health compares capacity with the original.','La charge indique le niveau. La santé compare la capacité à celle d’origine.'),s('Autonomia curta ou desligamento com carga indicada. Se houver inchaço, interrompa o uso.','Short runtime or sudden shutdown. Stop use if swollen.','Autonomie réduite. Cessez l’utilisation en cas de gonflement.')],
    hdmi:['HDMI',s('Leva áudio e vídeo digitais à tela. Identifique o plugue achatado com dois cantos inclinados.','Carries digital audio and video. Look for two angled corners.','Transporte son et image. Repérez les deux angles coupés.'),s('Tela sem sinal ou imagem intermitente. Compare cabo, entrada e saída antes de culpar a placa.','No signal or flicker. Check cable and input first.','Écran noir ou instable. Vérifiez le câble et l’entrée.')],
    board:[s('Placa-mãe','Motherboard','Carte mère'),s('Liga processador, memória e periféricos. Observe as trilhas e os encaixes. O firmware inicializa os componentes antes do sistema.','Connects CPU, memory and peripherals. Firmware initializes hardware.','Relie processeur et mémoire. Le micrologiciel initialise le matériel.'),s('Reinícios antes do POST ou proteção elétrica. Leituras diferentes ajudam a distinguir firmware e falha elétrica.','Boot loops or protection trips. Separate firmware and power faults.','Redémarrage en boucle ou protection électrique. Distinguez logiciel et alimentation.')]
  };
}
export function encyclopedia(initial='power',practice){
  const root=modal(atlasTitle()),body=h('div'),items=cards();
  const select=h('select',{'aria-label':atlasTitle(),onchange:draw},Object.entries(items).map(([key,[title]])=>h('option',{value:key,selected:key===initial},title)));
  const link=(text,href)=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},text);
  function draw(){
    const k=select.value,[title,description,symptoms]=items[k],[file,author,license,src]=photos[k];
    const url={'CC BY-SA 4.0':'licenses/by-sa/4.0','CC BY 4.0':'licenses/by/4.0','CC0':'publicdomain/zero/1.0'}[license];
    clear(body,h('figure',{class:'partPhoto'},h('img',{src,alt:title}),h('figcaption',null,link(author+' · Wikimedia Commons','https://commons.wikimedia.org/wiki/File:'+file),' · ',url?link(license,'https://creativecommons.org/'+url+'/'):license,' · WebP ↓')),
      h('h3',null,title),h('p',null,description),h('b',null,s('Sinais para investigar','Signs to investigate','Signes à vérifier')),h('p',null,symptoms),
      practice&&cases.filter(c=>component[c.id]===k).map(c=>button(s('Praticar','Practice','Pratiquer')+' · '+tl(c.symptom),()=>{root.closest('dialog').close();practice(c);})));
  }
  root.append(select,body);draw();
}
export function roadmap(rows,open){
  const root=modal(pathTitle()),{path,done,next}=course(rows);
  function go(c){root.closest('dialog').close();open(c);}
  clear(root,h('p',null,s('Resolva cada caso com 70 pontos ou mais. Você pode repetir qualquer missão.','Earn 70 points per case. Replay any mission.','Obtenez 70 points par cas. Rejouez à volonté.')),
    h('progress',{max:path.length,value:done.length}),' ',done.length,' / ',path.length,
    next?button(s('Continuar','Continue','Continuer')+' → '+tl(next.symptom),()=>go(next)):h('strong',null,' ✓'),
    [s('Fundamentos','Basics','Bases'),s('Diagnóstico','Diagnosis','Diagnostic'),s('Avançado','Advanced','Avancé')].map((label,i)=>[
      h('h3',null,i+1,' · ',label),path.filter(c=>c.level===i).map(c=>h('div',{class:'courseRow'},
        button((done.includes(c)?'✓ ':c===next?'→ ':'')+tl(titles[c.type])+' · '+tl(c.symptom),()=>go(c)),
        button(cards()[component[c.id]][0],()=>encyclopedia(component[c.id],go))))]));

}
const clients=['Ana','Caio','Lia','Rui','Bia','Ian','Eva','Leo','Sol','Iara'];
export function interview(c){
  const clue=[
    s('Testei a tomada com outro equipamento. Nenhum LED acende neste PC.','The outlet works. No LEDs light up.','La prise fonctionne. Aucun voyant.'),
    s('Só acontece durante jogos. A ventoinha fica muito barulhenta.','Only in games. The fan gets loud.','En jeu seulement. Le ventilateur devient bruyant.'),
    s('O painel registra sempre o mesmo encaixe B2.','The panel repeatedly reports slot B2.','Le panneau indique toujours B2.'),
    s('Depois do transporte, o disco sumiu da lista de partida.','The drive disappeared after transport.','Après transport le disque a disparu.'),
    s('No carregador funciona. Fora dele a porcentagem cai de repente.','Works plugged in. Charge drops abruptly unplugged.','Sur secteur tout va bien. Sinon la charge chute.'),
    s('O mesmo cabo e a mesma TV funcionam com outro aparelho.','Another device works with this TV and cable.','Ce câble et cet écran fonctionnent ailleurs.'),
    s('Retirei a folha e o aviso continua.','Paper removed, warning persists.','Papier retiré, alerte persistante.'),
    s('A fonte de teste também entra em proteção com esta placa.','A test supply also trips on this board.','Une autre alimentation se coupe également.'),
    s('A atualização foi interrompida. Nem o logotipo aparece mais.','An update was interrupted. No logo appears.','Mise à jour interrompue. Plus de logo.'),
    s('Instalei dois módulos de 8 GB. Um dos grampos ficou levantado.','I fitted two 8 GB modules. One clip stayed up.','J’ai installé deux modules de 8 Go. Un clip est resté levé.')
  ][c.id];
  return h('details',{class:'interview'},h('summary',null,clients[c.id],' · ',s('Perguntar quando começou e o que já foi testado','Ask what happened and what was tested','Demander les circonstances et les essais')),h('p',null,'“',clue,'”'));
}
export function tutor(step,help,lesson){
  return h('div',{class:'coach'},h('b',null,s('Professor virtual','Virtual tutor','Tuteur virtuel')),
    h('p',null,help[step]?tl(tools[step])+' · '+help[step]:lesson),
    step==='diagnosis'&&s('Qual alternativa explica essa leitura?','Which option explains the reading?','Quelle hypothèse explique cette mesure ?'),
    step==='correction'&&s('Escolha a ação que resolve a causa identificada.','Choose the action that fixes this cause.','Choisissez l’action qui corrige la cause.'));
}

// Pointer capture keeps the virtual tool attached to a finger outside its handle.
export function manipulate(stage,targets,step,view,probe=null){
  const twist=step==='driver'||step==='tighten';
  const handle=button(probe===null?'✥ '+tl(tools[step]):probe===0?'− COM':'+ V / Ω',()=>targets.find((b,i)=>!b.disabled&&(probe===null||i===probe))?.focus());
  handle.classList.add('dragHandle');
  if(probe!==null)handle.classList.add(probe?'positive':'negative');
  let origin;
  function reset(){
    origin=null;handle.style.transform='';view?.drag(null);
    targets.forEach(b=>b.classList.remove('ready'));
  }
  function hover(e){
    const hit=targets.find((b,i)=>{
      const r=b.getBoundingClientRect();
      return (probe===null||i===probe)&&!b.disabled&&Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<30;
    });
    targets.forEach(b=>b.classList.toggle('ready',hit===b));return hit;
  }
  handle.onpointerdown=e=>{
    if(!e.isPrimary)return;
    handle.setPointerCapture(e.pointerId);
    origin=[e.clientX,e.clientY];
  };
  handle.onpointermove=e=>{
    if(!origin||!e.isPrimary)return;
    handle.style.transform='translate('+(e.clientX-origin[0])+'px,'+(e.clientY-origin[1])+'px)';
    const hit=hover(e);
    view?.drag(e.clientX,e.clientY,targets.indexOf(hit),0,probe);
  };
  handle.onpointercancel=reset;
  handle.onpointerup=e=>{
    if(!origin||!e.isPrimary)return;
    const hit=hover(e);
    reset();
    if(hit){
      if(twist){hit.focus();hit.classList.add('engaged');view?.drag(e.clientX,e.clientY,targets.indexOf(hit));}
      else hit.click();
    }
  };
  if(twist)targets.forEach(b=>{
    let start,turn=0;
    const angle=e=>{
      const r=b.getBoundingClientRect();
      return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);
    };
    b.onpointerdown=e=>{
      if(!e.isPrimary)return;
      b.setPointerCapture(e.pointerId);start=angle(e);turn=0;
    };
    b.onpointermove=e=>{
      if(start===undefined||!e.isPrimary)return;
      const next=angle(e);
      turn+=rotation(start,next);start=next;
      view?.drag(e.clientX,e.clientY,targets.indexOf(b),turn);
      b.style.transform='translate(-50%,-50%) rotate('+turn+'rad)';
      if(step==='tighten'?turn>=Math.PI/2:turn<=-Math.PI/2){start=undefined;b.style.transform='';view?.drag(null);b.click();}
    };
    b.onpointerup=b.onpointercancel=()=>{start=undefined;b.style.transform='';if(!b.disabled)view?.drag(null);};
  });
  stage.after(handle);
  return handle;
}
