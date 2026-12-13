import {h} from './dom.js';
import {figures} from './epsonFigures.js';

export const interrupted={
  stopped:['Imprimiu poucas linhas e parou?','Não mande imprimir de novo. Fotografe a mensagem de erro no computador e observe as luzes à direita do painel. Não puxe a folha. Qual destas situações você vê?',[
    ['Sem alerta de tinta ou papel','os'],['Só a luz do papel acesa ou piscando','paper'],['Tinta e papel piscando','pads'],['Todas as luzes piscam','fatal'],['Só a gota ou outro aviso','alerts']]],
  pads:['Tinta e papel piscam juntos ou alternados','A Epson associa esses dois padrões a avisos das almofadas que absorvem tinta. Confira o texto do erro no computador. Pare os testes e procure assistência Epson. Não zere o contador nem faça limpeza.',[]],
  fatal:['Todas as luzes piscam','Pode haver uma obstrução. Aguarde o mecanismo parar. Consulte o guia antes de retirar papel visível. Nunca force o carro. Feche as tampas e desligue e ligue pelo botão. Se o erro voltar, pare os testes.',[['O erro voltou','service'],['O painel voltou ao normal','os']],6],
  os:['Cancele o trabalho que travou','Primeiro escolha o computador usado para imprimir. Vamos retirar só o documento travado da fila para ele não voltar a imprimir durante o teste.',[['Windows','win'],['Mac','mac'],['Já cancelei e a fila está vazia','ready']]],
  win:['Windows • abra a fila','Clique em Iniciar e digite “Impressoras e scanners”. Abra o resultado e escolha a Epson L3250. Clique em Abrir fila de impressão. Clique com o botão direito no seu documento travado e escolha Cancelar. Os nomes variam conforme a versão.',[['A fila ficou vazia','ready'],['O trabalho não sai da fila','blocked'],['A Epson não aparece','driver']]],
  mac:['Mac • abra a fila','Abra o menu Apple e entre em Ajustes do Sistema. Escolha Impressoras e Scanners, depois a Epson L3250 e Fila de Impressão. Clique no × ao lado do seu trabalho travado. Os nomes variam conforme a versão.',[['A fila ficou vazia','ready'],['O trabalho não sai da fila','blocked'],['A Epson não aparece','driver']]],
  blocked:['A fila continua travada','Salve os arquivos abertos e reinicie o computador. Confira a fila antes de imprimir novamente. Se o trabalho continuar preso, anote a mensagem e peça ajuda para revisar o serviço de impressão do computador.',[['A fila ficou vazia','ready'],['Continua travada','service']]],
  ready:['A folha saiu?','Se o trabalho ainda estiver ativo, pressione Cancelar uma vez e aguarde. Não segure o botão, pois isso pode iniciar uma limpeza. Só continue com a impressora parada, sem erro e sem folha presa.',[['Saiu e o painel está normal','levels'],['A folha ficou presa','jam'],['O painel indica erro','stopped']]],
  levels:['Confira os quatro tanques','Olhe as janelas na frente, à direita. Se uma cor estiver na linha inferior ou abaixo, reponha antes do teste. Coloque papel comum A4 na entrada traseira e estenda a bandeja de saída.',[['Há tinta e papel','original'],['Preciso repor tinta','supply']],],
  supply:['Reponha antes de testar','Abra o guia de abastecimento e confira a identificação de cada cor. Depois de fechar os tanques, volte aqui.',[['Abasteci e coloquei papel','original']],4],
  original:['Coloque uma página colorida no vidro','Use uma página com texto e cores até perto do fim. Levante apenas a tampa de documentos. Vire o lado impresso para baixo, alinhe ao canto indicado e feche a tampa.',[['Documento no vidro','colour']]],
  colour:['Faça uma cópia em cores','Na própria impressora, aperte uma vez o botão marcado, à esquerda de Cancelar. Aguarde a folha sair. Este teste funciona sem o computador.',[['Saiu inteira, com cores normais','connection'],['Saiu inteira, mas faltam cores ou linhas','jets'],['Também parou após poucas linhas','localError'],['Apareceu luz de erro','stopped']]],
  localError:['A cópia também parou','O problema se repetiu sem o computador. Não envie mais arquivos nem inicie uma limpeza com erro ativo. Fotografe o painel e guarde a folha parcial. Se estiver presa, use o guia de papel. Se a falha persistir sem obstrução, procure assistência.',[['Papel preso','jam'],['Conferir as luzes','stopped'],['Sem papel preso ou aviso claro','service']]],
  jets:['Teste os jatos de tinta','Só faça isto com papel, tinta suficiente e sem erro. Desligue pelo botão de energia. Segure Cancelar e pressione Ligar. Solte ambos assim que ligar. Aguarde a folha de teste.',[['O teste saiu inteiro','patterns'],['Também parou ou deu erro','localError']]],
  patterns:['Qual desenho se parece com o seu?','Compare os pequenos traços de cada cor. Escolha o exemplo mais próximo. As imagens são do manual Epson, página 140.',[['Linhas completas','align'],['Algumas falhas','clean'],['Quase tudo em branco','severe']]],
  align:['Os jatos parecem completos','Evite limpeza. Confira o original colorido e limpe o vidro com pano macio seco. Se só a cópia muda de cor, verifique o scanner. Se a cópia estiver normal, teste o computador.',[['A cópia está normal','connection'],['Ainda sai com cores erradas','service']]],
  clean:['Limpeza normal','Só com pequenas falhas no teste, impressora ligada, tinta suficiente e sem erros, segure Cancelar por 5 segundos. Aguarde a luz de energia parar de piscar. Não desligue nem abra durante a limpeza. Após até três limpezas sem melhora, desligue e espere pelo menos 12 horas.',[['Repetir o teste de jatos','jets'],['Já fiz três limpezas sem melhora','severe']]],
  severe:['Evite limpezas em sequência','Consulte “Limpeza intensa” no PDF oficial antes de prosseguir. Ela consome muita tinta e exige ao menos um terço em cada tanque. Se surgir erro ou se tiver dúvida, procure assistência.',[]],
  connection:['A cópia saiu inteira','A impressora conseguiu trabalhar sozinha. Agora vamos testar a conexão e o arquivo. Como o computador envia a impressão?',[['Pelo Wi-Fi','radio'],['Pelo cabo USB','cable'],['Não sei','identify']]],
  identify:['Procure o cabo de dados','Se um cabo liga a impressora ao computador, confira se a impressora selecionada usa essa conexão. O cabo da tomada só fornece energia. Sem cabo de dados, confira o Wi-Fi.',[['Wi-Fi','radio'],['USB','cable']]],
  radio:['Confira o Wi-Fi','Veja se a luz superior ao lado do botão Wi-Fi está acesa e fixa. Confirme que o computador está na mesma rede doméstica, fora da rede de visitantes. A luz inferior indica Wi-Fi Direct.',[['Mesma rede e luz superior fixa','sample'],['Preciso reconectar','network']]],
  cable:['Teste outra porta USB','Com a fila vazia, conecte o cabo diretamente a outra porta do computador, sem hub. Se possível, teste outro cabo de impressora. Selecione a Epson L3250 USB.',[['Pronto para testar','sample']]],
  sample:['Imprima uma página diferente','Abra um documento simples com pelo menos dez linhas de texto. Confira a prévia, escolha a Epson L3250, papel A4 comum e uma cópia. Envie uma vez. Se surgir erro, guarde o texto exato.',[['Saiu inteira','file'],['Parou de novo sem alerta no painel','computer'],['Surgiu um alerta no painel','stopped'],['Saiu inteira com cores trocadas','jets']]],
  computer:['O erro só apareceu pelo computador','Como a cópia funcionou e dois arquivos falharam, confira a conexão e atualize o driver da L3250 pelo suporte Epson. Guarde a mensagem exata. Se persistir, informe ao suporte que a cópia colorida completou e a impressão pelo computador parou.',[['Ver instalação do driver','driver'],['Pedir ajuda','service']]]
};

const pictures={
  stopped:['panel','À direita • gota em cima, papel embaixo',82.5],
  start:['panel','Luzes de tinta e papel',82.5],paper:['panel','Papel • luz inferior à direita',82.5],
  pads:['panel','Observe as duas luzes da direita',82.5],
  ready:['panel','Cancelar • toque uma vez',76.6],clean:['panel','Cancelar • segure por 5 segundos',76.6],
  levels:['front','Entrada traseira e bandeja de saída'],original:['glass','Lado impresso contra o vidro'],
  colour:['panel','Cópia em cores • um toque',64.6],copy:['panel','Cópia em preto e branco',55.4],
  jets:['panel','Cancelar à direita e Ligar à esquerda',76.6,15.6],
  radio:['panel','Luzes de rede à esquerda do botão Wi-Fi',29.6],
  jam:['jam','Retire apenas papel acessível, sem forçar'],fatal:['jam','Verifique se há papel preso']
};

export function visual(id){
  if(id==='win'||id==='mac'){
    const steps=id==='win'?['⊞  Iniciar','Impressoras e scanners','Epson L3250','Abrir fila de impressão','Seu documento → Cancelar']:['Ajustes do Sistema','Impressoras e Scanners','Epson L3250','Fila de Impressão','Seu documento → ×'];
    return h('div',{class:'epPath'},h('small',null,'CAMINHO NO COMPUTADOR · EXEMPLO'),steps.map((label,i)=>h('div',null,h('b',null,i+1),label)));
  }
  if(!pictures[id])return null;
  const [key,label,...points]=pictures[id];
  const [page,src]=figures[key];
  return h('figure',{class:'epPic'},h('div',null,h('img',{src,alt:label}),points.map(x=>h('i',{style:'left:'+x+'%'}))),
    h('figcaption',null,h('b',null,label),h('small',null,'Epson · Manual L3250/L3251, p. ',page)));
}

export function shareStep(id){
  const url=new URL(location.href);
  url.hash='l3250-parou/'+id;
  const output=h('div',{role:'status'});
  return h('div',{class:'epShare'},h('button',{class:'btn',onclick:async()=>{
    try{await navigator.clipboard.writeText(url.href);output.textContent='Link copiado. Cole na conversa para abrir esta etapa.';}
    catch{const input=h('input',{readOnly:true,value:url.href,'aria-label':'Link da etapa'});output.replaceChildren(input);input.select();}
  }},'Copiar link desta etapa'),output);
}
