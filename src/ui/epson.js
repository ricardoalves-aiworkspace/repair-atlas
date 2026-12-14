export const printerName='Epson EcoTank L3250';
import {benchHeader} from './benchHeader.js';
import {validHardware} from '../core/hardware.js';
import {familyTools} from './familyTools.js';
import {printer3D} from './epson3d.js';
import {familyLink} from './familyLink.js';
import {interrupted,visual,shareStep} from './epsonVisual.js';
import {figures} from './epsonFigures.js';
import {h,clear} from './dom.js';

const tasks = [
  ['Primeira instalação', 'Preparar a impressora e carregar a tinta', [
    'Coloque a impressora em uma superfície plana. Retire as fitas e proteções de transporte. Deixe espaço atrás para o papel.',
    'Com o aparelho desligado, abasteça os quatro tanques conforme a seção “Repor tinta”. Feche as tampas antes de ligar.',
    'Instale o Epson Smart Panel no celular, ligue a impressora e selecione a configuração de um novo produto. Siga as instruções de carga inicial do aplicativo ou da folha “Comece aqui” que acompanha o produto.',
    'Durante a carga, não desligue nem abra a unidade do scanner. Espere a luz de energia parar de piscar. Parte da tinta preenche os tubos na primeira utilização.',
    'Carregue papel comum e faça uma cópia. Se ela sair completa, a impressora está pronta para configurar a impressão nos seus dispositivos.'
  ]],
  ['Conectar ao Wi-Fi', 'Usar a rede do roteador e testar a conexão', [
    'Conecte o celular à rede doméstica de 2,4 GHz. Tenha a senha em mãos e aproxime a impressora do roteador.',
    'No Epson Smart Panel, toque em + e adicione a L3250. Permita o acesso à rede local e siga as instruções para informar a senha.',
    'Se preferir usar WPS e o roteador tiver essa função, pressione WPS nele. Em seguida, segure Wi-Fi na impressora por cerca de 5 segundos até as luzes de rede piscarem alternadamente. Aguarde a luz Wi-Fi ficar acesa.',
    'No computador, instale o software da L3250 pelo suporte da Epson e escolha a conexão sem fio. Teste com uma página.',
    'Se não conectar, coloque papel e pressione brevemente o botão de estado da rede. Consulte o código do relatório no manual da Epson. Evite compartilhar a folha de estado da rede, que pode conter credenciais.'
  ]],
  ['Imprimir e copiar', 'Carregar papel e tirar cópias sem computador', [
    'Abra o suporte traseiro e estenda a bandeja de saída. Coloque papel A4 no centro, com a borda curta primeiro e a face imprimível para cima. Encoste as guias sem apertar.',
    'Para imprimir um arquivo, escolha a L3250 no menu Imprimir, confira o tamanho e o tipo de papel e envie uma página de teste.',
    'Para copiar, levante apenas a tampa de documentos. Apoie o original com a face para baixo no canto marcado no vidro. Feche a tampa suavemente.',
    'Pressione uma vez o botão de cópia em preto e branco ou em cores. Para interromper, pressione Cancelar. Retire o original ao terminar.'
  ]],
  ['Digitalizar em PDF', 'Salvar um documento no celular ou computador', [
    'Coloque a face escrita contra o vidro, alinhada ao canto indicado. Feche a tampa sem pressionar o documento.',
    'No celular, abra Digitalizar no Epson Smart Panel. No computador, abra o Epson Scan 2. Selecione a L3250.',
    'Escolha PDF e, para texto comum, experimente 300 dpi. Confira na prévia se as bordas aparecem e ajuste a área se necessário.',
    'Digitalize, escolha a pasta e salve. Abra o PDF para conferir orientação e legibilidade antes de retirar o original.'
  ]],
  ['Repor tinta', 'Identificar as cores e evitar vazamentos', [
    'Confira visualmente os níveis. Reabasteça antes de imprimir abaixo da linha inferior. Na versão brasileira, use a série Epson 544. Confira a etiqueta do aparelho se ele veio de outro país.',
    'Mantenha o aparelho nivelado. Proteja a bancada, abra a cobertura dos tanques e destampe apenas a cor desejada. BK é preto, C é ciano, M é magenta e Y é amarelo.',
    'Confira a cor novamente e encaixe a garrafa de pé sobre a entrada correspondente. Deixe a tinta fluir sem apertar nem agitar a garrafa.',
    'Ao atingir a linha superior, retire a garrafa na vertical. Não tente completar além da marca. Tampe o tanque e a garrafa antes de passar à próxima cor.',
    'Feche a cobertura. Se colocou a cor errada, interrompa o uso e procure assistência antes de imprimir ou limpar o cabeçote.'
  ]],
  ['Falhas ou listras', 'Testar os jatos antes de gastar tinta com limpeza', [
    'Confira os níveis de tinta e resolva qualquer alerta de papel. Coloque papel comum e desligue pelo botão de energia.',
    'Segure Cancelar e pressione Ligar. Quando a impressora ligar, solte os dois botões. Aguarde a impressão do padrão de jatos.',
    'Se todas as linhas estiverem completas, encerre o teste sem limpar. Confira o tipo de papel e o alinhamento no utilitário Epson. Se quase todo o padrão estiver ausente, consulte “Limpeza intensa” no manual oficial antes de continuar.',
    'Apenas se houver pequenas lacunas, com a impressora ligada e sem erros, segure Cancelar por 5 segundos. Não abra a unidade nem desligue enquanto a luz de energia piscar.',
    'Quando a luz estabilizar, repita o teste de jatos. Pare se as linhas estiverem completas. Após até 3 limpezas sem melhora, desligue e espere pelo menos 12 horas antes de testar novamente. A limpeza intensa consome muita tinta e exige pelo menos um terço em cada tanque.'
  ]],
  ['Papel preso', 'Abrir, retirar o papel e fechar a unidade', [
    'Se somente a luz de papel piscar, cancele a impressão no computador e aguarde o mecanismo parar. Retire com cuidado o papel preso na entrada traseira.',
    'Se ainda houver papel dentro, abra a tampa frontal e levante a unidade inteira do scanner até ouvir o clique. Mantenha a impressora nivelada.',
    'Com a mão dentro da impressora, nunca toque nos botões. Evite cabos, tubos e a fita translúcida. Retire somente o papel acessível, sem forçar o carro. Se houver resistência, pare e procure assistência.',
    'Confira se não sobraram fragmentos. Retire as mãos, abaixe a unidade do scanner com cuidado e feche a tampa frontal.',
    'Recarregue papel plano, ajuste as guias e pressione uma vez um dos botões de cópia para limpar o erro. Se continuar piscando, consulte o suporte.'
  ]],
  ['Luzes do painel', 'Identificar o aviso antes de agir', [
    'Observe quais luzes estão acesas e quais piscam. Use apenas a orientação correspondente ao seu caso.',
    'Energia piscando durante uma operação indica atividade. Espere terminar antes de desligar pelo botão.',
    'Luz de papel acesa sozinha indica falta de papel ou alimentação de várias folhas. Recarregue e pressione um dos botões de cópia. Se piscar sozinha, abra “Papel preso”.',
    'Se tinta e papel piscarem juntas ou alternadamente, verifique a mensagem no computador. Pode ser necessário substituir uma almofada de tinta. Procure assistência Epson e não tente zerar o contador.',
    'Para outras combinações, consulte “Estado das luzes do produto” no manual oficial. Anote o padrão e a mensagem antes de contatar o suporte.'
  ]]
];

export function matchesEpson(query) {
  const q=query.toLowerCase().replace(/[\s-]/g,'');
  return !q || ['epsonecotankl3250','impressoraepsonl3250','multifuncional','impressoral3250'].some(term=>term.includes(q)) || /l3250(?![0-9])/.test(q);
}

export function openEpson(diagnose=false,offer,expand=false){
  const body=h('div');
  const dialog=h('dialog',{class:'epsonGuide hwDialog',lang:'pt-BR','aria-label':'Manual Epson EcoTank L3250',onclose:()=>dialog.remove()},
    h('header'),body,
    h('a',{href:'https://files.support.epson.com/docid/cpd6/cpd60187.pdf',target:'_blank',rel:'noopener'},'Manual oficial da Epson · PDF ↗'));
  let current='start',path=[];
  const printer=printer3D(dialog,(i,open)=>{
    printer.update(current,i,open);
    link.publish([current,i,open]);
  });
  const link=familyLink(dialog,'l3250-3d',offer,value=>{
    if(!Array.isArray(value)||typeof value[0]!=='string'||!Object.hasOwn(printHelp,value[0]))return false;
    const [id,i,open]=value;
    if(i!=null&&(!Number.isInteger(i)||i<0||i>13||!validHardware(open)))return false;
    if(open!=null&&!validHardware(open))return false;
    if(id!==current||!body.querySelector('.epShare'))help(id,[...path,current],false);
    printer.update(id,i,open);
  });
  const tools=familyTools(dialog,link,printer.snapshot,()=>{
    const step=body.querySelector('h2');
    return [step?.textContent,body.querySelector('p')?.textContent,printer.panel.querySelector('[role=status]')?.textContent,
      ...Array.from(body.querySelectorAll('label,.choice'),b=>b.innerText)].filter(Boolean).join('. ');
  });
  const rail=h('aside',{class:'hwRail'},body,printer.options,link.panel,tools,dialog.querySelector('a'));
  const stage=h('section',{class:'hwStage'},h('small',null,'EPSON L3250 · SIMULAÇÃO 3D'),printer.panel);
  stage.prepend(h('div',{class:'hwTabs'},
    h('button',{class:'btn primary',onclick:()=>help('stopped')},'Imprime e para'),
    h('button',{class:'btn',onclick:()=>help('start')},'Diagnóstico'),
    h('button',{class:'btn',onclick:menu},'Guia de uso')));
  dialog.append(h('div',{class:'hwLayout'},stage,rail));
  benchHeader(dialog,printerName);
  const key='atlas.l3250.steps.v1';
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key))||{}; } catch {}
  function menu(){
    rail.prepend(printer.options);
    printer.panel.hidden=false;
    link.panel.hidden=false;
    clear(body,h('h2',null,'O que você quer fazer?'),h('p',null,'Guia de uso e manutenção • Português'),
      h('button',{class:'btn primary',onclick:()=>help('start')},'Não consigo imprimir →'),
      h('button',{class:'choice epEntry',onclick:()=>help('stopped')},'Imprime poucas linhas e para →'),
      tasks.map(([title,desc,steps],i)=>{
        const count=steps.filter((_,j)=>saved[i+'-'+j]).length;
        return h('button',{class:'choice',onclick:()=>show(i)},h('b',null,title,' →'),h('span',null,desc),count&&h('small',null,count,' de ',steps.length,' etapas')||null);
      }));
    rail.scrollTop=0;
  }
  function help(id,history=[],publish=true){
    rail.prepend(body);
    current=id;path=history.slice(-100);
    link.panel.hidden=printer.panel.hidden=false;
    printer.update(id);
    if(publish)link.publish([id,null,printer.state()]);
    const [title,description,answers,task]=printHelp[id];
    const heading=h('h2',{tabIndex:-1},title);
    clear(body,h('button',{class:'btn',onclick:menu},'← Manual da L3250'),heading,!['power','radio','network','copy','colour','clean','ready','jets','stopped','start','paper','alerts','pads'].includes(id)&&visual(id),
      h('p',{style:'font-size:16px;line-height:1.6'},description),
      task!=null&&h('button',{class:'btn primary',onclick:()=>show(task,()=>help(id,history))},'Abrir guia · ',tasks[task][0]),
      answers.map(([label,next],index)=>h('button',{class:'choice',onclick:()=>help(next,[...history,id])},id==='patterns'&&h('img',{class:'epPattern',alt:'',src:figures[['clear','gaps','blank'][index]][1]}),label)),
      history.length>0&&h('button',{class:'btn',onclick:()=>help(history.at(-1),history.slice(0,-1))},'← Voltar'),
      id!=='start'&&h('button',{class:'btn',onclick:()=>help('start')},'Recomeçar'),shareStep(id));
    heading.focus({preventScroll:true});
    rail.scrollTop=history.length?body.offsetTop-rail.offsetTop:0;
  }
  function show(i,returnToHelp){
    rail.prepend(body);
    const [title,desc,steps]=tasks[i];
    const status=h('p',{role:'status'});
    const bar=h('progress',{max:steps.length,'aria-label':'Etapas marcadas'});
    const back=h('button',{class:'btn',onclick:returnToHelp||(()=>{menu();body.querySelectorAll('.choice:not(.epEntry)')[i].focus();})},returnToHelp?'← Voltar ao diagnóstico':'← Todas as tarefas');
    function update(){
      bar.value=steps.filter((_,j)=>saved[i+'-'+j]).length;
      status.textContent=bar.value+' de '+steps.length+' etapas marcadas';
      try { localStorage.setItem(key,JSON.stringify(saved)); } catch { status.textContent+=' · progresso temporário'; }
    }
    clear(body,back,h('h2',null,title),h('p',null,desc),bar,status,
      steps.map((step,j)=>{
        const id=i+'-'+j;
        return h('label',null,h('input',{type:'checkbox',checked:!!saved[id],onchange:e=>{saved[id]=e.target.checked;update();}}),h('span',null,h('b',null,j+1,'. '),step));
      }),h('button',{class:'btn',onclick:()=>{steps.forEach((_,j)=>delete saved[i+'-'+j]);show(i,returnToHelp);}},'Desmarcar etapas'));
    update();
    back.focus();
    rail.scrollTop=0;
  }
  menu();
  document.body.append(dialog);
  dialog.showModal();
  printer.update('start');printer.start();
  if(typeof diagnose==='string'&&Object.hasOwn(printHelp,diagnose))help(diagnose);
  else if(diagnose===true)help("start");
}

// Each answer points to another question. Optional fourth field opens a manual task.
export const printHelp = {
  ...interrupted,
  start:['Não consigo imprimir','Olhe o painel da L3250. Se acabou de ligar, espere a impressora terminar de iniciar. O que você vê?',[
    ['Imprime poucas linhas e para','stopped'],['Está ligada, sem aviso de erro','copy'],['Nenhuma luz acende','power'],['Luz do papel acesa ou piscando','paper'],['Luz da tinta ou várias luzes piscando','alerts']]],
  power:['A impressora liga?','Com as mãos secas, confira se o cabo está bem encaixado nas duas pontas. Teste uma tomada que funciona e aperte Ligar uma vez. Se houver cheiro de queimado ou cabo danificado, interrompa o uso.',[
    ['Ligou sem erros','copy'],['Apareceu um aviso','start'],['Continua apagada ou há dano','service']]],
  paper:['Como está a luz do papel?','Procure o símbolo de uma folha. Se a luz da gota também piscar, escolha a última opção.',[
    ['Fica acesa','feed'],['Pisca sozinha','jam'],['A gota também pisca','alerts']]],
  feed:['Recoloque o papel','Retire as folhas da entrada traseira. Coloque algumas folhas A4 lisas no centro e encoste as guias sem apertar. Aperte uma vez o botão de cópia em preto e branco. Aguarde a fila anterior terminar.',[
    ['O aviso sumiu','copy'],['Agora pisca','jam'],['Ainda não puxa papel','service']]],
  jam:['Pode haver papel preso','Cancele a impressão. Abra o passo a passo abaixo antes de mexer no interior. Não force o papel nem pressione botões com a mão dentro da impressora.',[
    ['Retirei o papel e o aviso sumiu','copy'],['Não consegui retirar ou o erro voltou','service']],6],
  alerts:['Confira o aviso de erro','Se a gota e o papel piscam juntos ou alternadamente, pode haver um aviso das almofadas de tinta. Não zere o contador. Se só a gota acender na primeira instalação, confira se a carga inicial terminou. Consulte a mensagem no Epson Smart Panel.',[
    ['O aviso sumiu','copy'],['O aviso continua','service']],7],
  copy:['Vamos testar uma cópia?','Sem usar o celular ou computador, coloque papel A4 atrás. Ponha um documento com texto virado para baixo no vidro, feche a tampa e aperte uma vez Cópia em preto e branco. Como saiu a folha?',[
    ['A cópia saiu boa','device'],['Saiu em branco ou com falhas','ink'],['Não puxou papel','feed'],['Apareceu uma luz de erro','start'],['Nada aconteceu','service']]],
  ink:['Confira a tinta e os jatos','Veja se o texto estava virado para o vidro e se a tinta está acima da linha inferior. Se estiver baixa, reponha antes de testar. Com tinta suficiente, abra o teste de jatos abaixo. Evite limpezas seguidas.',[
    ['Preciso repor tinta','refill'],['Agora a cópia está boa','device'],['Segui o guia e continua falhando','service']],5],
  refill:['Reponha a tinta','Use o guia abaixo para identificar cada cor. Feche os tanques antes de testar novamente.',[['Já abasteci','copy']],4],
  device:['De onde você quer imprimir?','A cópia funcionou. Agora vamos testar o caminho entre o aparelho e a impressora.',[
    ['Celular ou tablet','phone'],['Computador pelo Wi-Fi','wifi'],['Computador por cabo USB','usb']]],
  phone:['O celular encontra a L3250?','Conecte o celular ao Wi-Fi da casa, na mesma rede da impressora. Abra o Epson Smart Panel, permita acesso à rede local e toque em + se precisar adicionar a L3250. Tente imprimir uma foto pelo aplicativo.',[
    ['A foto imprimiu','file'],['Não encontra a impressora','network'],['Encontra, mas não imprime','retry']]],
  wifi:['Confira a rede do computador','Confirme que o computador e a L3250 estão na mesma rede doméstica. Evite a rede de visitantes. A luz Wi-Fi da impressora está acesa e fixa?',[
    ['Sim','queue'],['Não ou não sei','network']]],
  network:['Reconecte a L3250','Se mudou o roteador ou a senha, configure a impressora novamente pelo Epson Smart Panel na rede de 2,4 GHz. Use o guia abaixo. Depois, tente imprimir uma página.',[
    ['Imprimiu','done'],['O computador encontra, mas não imprime','queue'],['Ainda não imprime','retry']],1],
  usb:['Confira o cabo USB','Encaixe o cabo diretamente no computador, sem adaptador múltiplo. Experimente outra porta USB. No menu Imprimir, selecione a L3250 conectada por USB.',[
    ['Imprimiu','done'],['Ainda não imprime','queue']]],
  queue:['Confira a fila de impressão','No Windows, abra Configurações → Impressoras e scanners → Epson L3250 → Abrir fila. No Mac, abra Ajustes do Sistema → Impressoras e Scanners → L3250 → Fila. Retome se estiver pausada e cancele apenas os seus trabalhos travados. Tente imprimir uma página de texto.',[
    ['A página saiu','file'],['A L3250 não aparece','driver'],['A página não saiu','retry']]],
  driver:['Instale a impressora','Procure a EcoTank L3250 no suporte oficial da Epson. Instale o software do seu sistema e selecione Wi-Fi ou USB conforme a conexão usada. Teste uma página.',[
    ['Imprimiu','done'],['Ainda não imprime','service']]],
  retry:['Reinicie e teste uma vez','Se não há carga de tinta ou limpeza em andamento, desligue pelo botão e espere a luz apagar. Ligue novamente. Reabra o aplicativo, selecione a L3250 e tente imprimir só uma página.',[
    ['Imprimiu','done'],['No computador, preciso instalar a L3250','driver'],['Continua sem imprimir','service']]],
  file:['Teste o documento original','O teste funcionou. Abra o arquivo original, confirme na prévia se há conteúdo e escolha Epson L3250 em vez de Salvar como PDF. Imprima apenas a primeira página. Se só esse arquivo falhar, abra uma cópia em PDF em outro aplicativo.',[
    ['Funcionou','done'],['Só esse arquivo falha','document'],['Nenhum arquivo imprime agora','retry']]],
  document:['O problema parece estar no arquivo','Peça outra cópia do documento e confirme se ele permite impressão. Como o teste funcionou, evite gastar tinta com limpeza do cabeçote.',[]],
  done:['Impressão confirmada','Antes de enviar o restante, confira se não há cópias repetidas aguardando na fila.',[]],
  service:['Vamos pedir ajuda','Anote quais luzes estão acesas ou piscando, se a cópia funcionou e a mensagem de erro. Mostre essas informações ao suporte da Epson. Não envie senhas nem abra a carcaça.',[]]
};
