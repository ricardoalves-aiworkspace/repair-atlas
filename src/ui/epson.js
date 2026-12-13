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

export function openEpson(){
  const body=h('div');
  const dialog=h('dialog',{class:'epsonGuide',lang:'pt-BR','aria-label':'Manual Epson EcoTank L3250',onclose:()=>dialog.remove()},
    h('header',null,h('strong',null,'Epson EcoTank L3250'),h('button',{class:'btn',onclick:()=>dialog.close()},'Fechar')),body,
    h('a',{href:'https://files.support.epson.com/docid/cpd6/cpd60187.pdf',target:'_blank',rel:'noopener'},'Manual oficial da Epson · PDF ↗'));
  const key='atlas.l3250.steps.v1';
  let saved={};
  try { saved=JSON.parse(localStorage.getItem(key))||{}; } catch {}
  function menu(){
    clear(body,h('h2',null,'O que você quer fazer?'),h('p',null,'Guia de uso e manutenção • Português'),
      tasks.map(([title,desc,steps],i)=>{
        const count=steps.filter((_,j)=>saved[i+'-'+j]).length;
        return h('button',{class:'choice',onclick:()=>show(i)},h('b',null,title,' →'),h('span',null,desc),count&&h('small',null,count,' de ',steps.length,' etapas')||null);
      }));
    dialog.scrollTop=0;
  }
  function show(i){
    const [title,desc,steps]=tasks[i];
    const status=h('p',{role:'status'});
    const bar=h('progress',{max:steps.length,'aria-label':'Etapas marcadas'});
    const back=h('button',{class:'btn',onclick:()=>{menu();body.querySelectorAll('button')[i].focus();}},'← Todas as tarefas');
    function update(){
      bar.value=steps.filter((_,j)=>saved[i+'-'+j]).length;
      status.textContent=bar.value+' de '+steps.length+' etapas marcadas';
      try { localStorage.setItem(key,JSON.stringify(saved)); } catch { status.textContent+=' · progresso temporário'; }
    }
    clear(body,back,h('h2',null,title),h('p',null,desc),bar,status,
      steps.map((step,j)=>{
        const id=i+'-'+j;
        return h('label',null,h('input',{type:'checkbox',checked:!!saved[id],onchange:e=>{saved[id]=e.target.checked;update();}}),h('span',null,h('b',null,j+1,'. '),step));
      }),h('button',{class:'btn',onclick:()=>{steps.forEach((_,j)=>delete saved[i+'-'+j]);show(i);}},'Desmarcar etapas'));
    update();
    back.focus();
    dialog.scrollTop=0;
  }
  menu();
  document.body.append(dialog);
  dialog.showModal();
}
