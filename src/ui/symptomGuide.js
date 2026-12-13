import {h,clear} from './dom.js';
import {say as s} from '../core/training.js';

// A symptom only points to a guide after a relevant check. Never infer a board
// failure, or substitute a different repair when the requested kind is absent.
export function checksFor(model){
  const type=model.type||model.system?.form||'laptop';
  const mobile=['phone','tablet'].includes(type);
  const notebook=['laptop','gaming'].includes(type);
  const handheld=type==='handheld';
  const portable=mobile||notebook||handheld;
  const checks=[];
  function add(kinds,title,check,question,reason,alternative){
    checks.push({kinds,title,check,question,reason,alternative});
  }
  if(portable){
    add(['battery'],
      s('Bateria dura pouco','Short battery life','Autonomie réduite'),
      s('Veja quais apps consomem mais energia. Confira a saúde da bateria nas configurações ou no diagnóstico do fabricante.','Check power use by app and check battery health in settings or the manufacturer’s diagnostics.','Vérifiez la consommation des applis et l’état de la batterie dans les réglages ou le diagnostic du fabricant.'),
      s('O sistema recomenda trocar a bateria?','Does the system recommend replacing the battery?','Le système recommande-t-il de changer la batterie ?'),
      s('O alerta reforça a suspeita de desgaste da bateria.','The alert points to possible battery wear.','Cet avertissement suggère une usure de la batterie.'),
      s('Compare a autonomia após limitar os apps de maior consumo.','Compare battery life after limiting power-hungry apps.','Comparez l’autonomie après avoir limité les applis énergivores.'));
    add(['charging'],
      s('Não carrega','Not charging','Ne charge pas'),
      s('Com o aparelho frio e seco, teste outro cabo e carregador compatíveis em uma tomada funcional. Não insira objetos na porta.','Once cool and dry, try another compatible cable and charger at a working outlet. Keep objects out of the port.','Une fois l’appareil froid et sec, essayez un autre câble et chargeur compatibles sur une prise fonctionnelle. Ne rien insérer dans le port.'),
      s('A carga continua falhando com esses acessórios?','Does charging still fail with these accessories?','La charge échoue-t-elle toujours avec ces accessoires ?'),
      s('A conexão de carga merece uma avaliação. A bateria e o circuito de alimentação também podem causar a falha.','The charging port warrants inspection. The battery or power circuit could also be involved.','Le port de charge mérite un contrôle. La batterie ou le circuit d’alimentation peuvent aussi être en cause.'),
      s('Teste um acessório por vez para identificar o cabo ou carregador defeituoso.','Test one accessory at a time to isolate the faulty cable or charger.','Testez les accessoires séparément pour isoler le câble ou le chargeur en cause.'));
    add(['screen'],
      s('Tela preta ou com linhas','Black screen or lines','Écran noir ou strié'),
      s('Verifique o brilho e observe se há som, vibração ou imagem em outra tela compatível.','Check brightness and look for sounds, vibration or output on a compatible external display.','Vérifiez la luminosité, les sons, les vibrations ou l’image sur un écran externe compatible.'),
      s('A tela falha mesmo com sinais de que o aparelho está ligado?','Is the screen faulty while the device shows signs of power?','L’écran présente-t-il un défaut alors que l’appareil réagit ?'),
      s('O painel ou o cabo da tela pode estar envolvido.','The panel or display cable may be involved.','La dalle ou la nappe d’écran peut être en cause.'),
      s('Sem sinais de funcionamento, confira primeiro a alimentação.','If the device shows no signs of life, check power first.','En l’absence de réaction, commencez par vérifier l’alimentation.'));
  }else{
    add(['power'],
      s('Não liga','No power','Ne démarre pas'),
      s('Verifique se a tomada funciona e se o cabo de alimentação está intacto e bem encaixado. Não abra a fonte.','Check that the outlet works and the power cable is intact and secure. Never open a power supply.','Vérifiez la prise et le branchement du cordon intact. N’ouvrez jamais le bloc d’alimentation.'),
      s('Continua sem luzes, som ou movimento da ventoinha?','Still no lights, sound or fan activity?','Toujours aucun voyant, bruit ou mouvement du ventilateur ?'),
      s('A entrada de alimentação precisa de avaliação. Um técnico pode verificar a fonte fechada e o botão de energia.','The power input needs checking. A technician can assess the sealed supply and power button.','L’entrée d’alimentation doit être contrôlée. Un technicien peut vérifier le bloc fermé et le bouton.'),
      s('Se há atividade e falta imagem, verifique a entrada do monitor e o cabo de vídeo.','With signs of power but no image, check the monitor input and video cable.','Si l’appareil réagit sans image, vérifiez l’entrée du moniteur et le câble vidéo.'));
  }
  if(!mobile&&model.name!=='Raspberry Pi 5'&&!model.name.startsWith('MacBook Air')){
    add(['fan','cooling'],
      s('Aquece ou faz barulho','Heat or fan noise','Chauffe ou bruit'),
      s('Desligue e deixe esfriar. Verifique por fora se as saídas de ar estão livres. Evite novos testes se houve desligamento por calor.','Turn off and let it cool. Check vents externally. Avoid more tests after a thermal shutdown.','Éteignez et laissez refroidir. Vérifiez les aérations de l’extérieur. Après une coupure thermique, évitez de nouveaux essais.'),
      s('Você ouviu raspagem ou viu um alerta da ventoinha?','Did you hear scraping or see a fan warning?','Avez-vous entendu un frottement ou vu une alerte du ventilateur ?'),
      s('Esses sinais justificam verificar a ventoinha antes de usar o aparelho de novo.','These signs warrant checking the fan before further use.','Ces signes justifient un contrôle du ventilateur avant réutilisation.'),
      s('Libere espaço ao redor das saídas de ar. Se o calor persistir, solicite uma avaliação.','Clear space around the vents. If heat persists, request service.','Dégagez les aérations. Si la chaleur persiste, faites contrôler l’appareil.'));
  }
  if(mobile||handheld||notebook){
    add(['speaker'],
      s('Som baixo ou distorcido','Quiet or distorted audio','Son faible ou déformé'),
      s('Desative o Bluetooth, confira o volume e compare dois apps com fones e com o alto-falante.','Turn off Bluetooth, check volume and compare headphones and the speaker in two apps.','Désactivez le Bluetooth et vérifiez le volume. Comparez le casque et le haut-parleur dans deux applis.'),
      s('Só o alto-falante falha nos dois apps?','Does only the speaker fail in both apps?','Seul le haut-parleur fonctionne mal dans les deux applis ?'),
      s('O defeito pode estar no alto-falante ou na grade.','The speaker or grille could be involved.','Le haut-parleur ou la grille sont à vérifier.'),
      s('Confira a saída de áudio selecionada e as configurações de cada app.','Check the selected audio output and each app’s settings.','Vérifiez la sortie audio et les réglages de chaque appli.'));
  }
  if(mobile)for(const rear of [true,false]){
    add([rear?'rearCamera':'frontCamera'],
      rear?s('Câmera traseira falha','Rear camera issue','Caméra arrière'):s('Câmera frontal falha','Front camera issue','Caméra avant'),
      s('Retire a capa, confira as permissões e alterne entre as câmeras em dois apps.','Remove the case, check permissions and switch cameras in two apps.','Retirez la coque, vérifiez les autorisations et changez de caméra dans deux applis.'),
      s('Apenas essa câmera falha nos dois apps?','Does only this camera fail in both apps?','Seule cette caméra échoue dans les deux applis ?'),
      s('O problema pode estar nesse módulo ou na conexão dele.','The camera module or its connection could be involved.','Le module photo ou sa connexion peuvent être en cause.'),
      s('Verifique se há atualização do app e do sistema antes de investigar uma peça.','Check app and system updates before investigating hardware.','Vérifiez les mises à jour de l’appli et du système avant d’examiner le matériel.'));
  }
  if(notebook)add(['keyboard'],
    s('Teclas não respondem','Unresponsive keys','Touches inactives'),
    s('Confira o idioma do teclado e teste as mesmas teclas com um teclado externo.','Check the keyboard layout and try the same keys on an external keyboard.','Vérifiez la disposition du clavier et essayez les mêmes touches sur un clavier externe.'),
    s('A falha acontece só no teclado integrado?','Is only the built-in keyboard affected?','Seul le clavier intégré est touché ?'),
    s('O teclado integrado ou a conexão dele pode precisar de revisão.','The built-in keyboard or its connection may need checking.','Le clavier intégré ou sa connexion mérite un contrôle.'),
    s('Revise o idioma e as configurações de acessibilidade.','Review language and accessibility settings.','Vérifiez la langue et les options d’accessibilité.'));
  if(notebook||type==='desktop'||type==='mini'||type==='console'){
    add(['storage'],
      s('Erro de armazenamento','Storage error','Erreur de stockage'),
      s('Se os dados ainda estão acessíveis, faça uma cópia. Confira a mensagem de erro sem formatar ou reinstalar.','Back up accessible data. Read the error without formatting or reinstalling.','Sauvegardez les données accessibles. Lisez l’erreur sans formater ni réinstaller.'),
      s('O diagnóstico do aparelho acusa falha na unidade interna?','Do device diagnostics flag the internal drive?','Le diagnostic signale-t-il un défaut du disque interne ?'),
      s('A unidade pode estar falhando. Priorize a recuperação dos arquivos antes de qualquer troca.','The drive may be failing. Prioritize data recovery before replacement.','Le disque peut être défaillant. Récupérez les fichiers avant tout remplacement.'),
      s('Confira o espaço livre e anote o código do erro.','Check free space and note the error code.','Vérifiez l’espace libre et notez le code d’erreur.'));
  }
  if(notebook||type==='desktop'||type==='mini')add(['ram'],
    s('Travamentos frequentes','Frequent freezes','Blocages fréquents'),
    s('Salve o trabalho e consulte o resultado do diagnóstico de memória do fabricante.','Save your work and check the manufacturer’s memory diagnostic result.','Enregistrez vos fichiers et consultez le résultat du diagnostic mémoire du fabricant.'),
    s('O diagnóstico identificou um erro de RAM?','Did diagnostics report a RAM error?','Le diagnostic a-t-il signalé une erreur de RAM ?'),
    s('O módulo ou o encaixe da memória pode estar envolvido.','The memory module or slot may be involved.','Le module mémoire ou son logement peut être en cause.'),
    s('Veja se o problema ocorre só em um programa e confira as atualizações.','Check whether only one app freezes and look for updates.','Vérifiez si une seule appli se bloque et recherchez les mises à jour.'));
  return checks;
}

export function matchingGuide(check,answer,options){
  if(answer!=='yes')return null;
  for(const kind of check.kinds){
    const found=options.find(option=>option.kind===kind);
    if(found)return found;
  }
  return null;
}

export function symptomGuide(model,options,onChoose,issue,onChange){
  const root=h('section',{class:'symptomGuide'});
  const checks=checksFor(model);
  const warning=s('Se houver inchaço, cheiro de queimado, líquido ou calor extremo, interrompa o uso. Não carregue nem abra o aparelho. Procure assistência.','If swollen, wet, extremely hot or smelling burnt, stop use. Do not charge or open the device. Seek service.','En cas de gonflement, liquide, forte chaleur ou odeur de brûlé, arrêtez toute utilisation. Ne chargez pas et n’ouvrez pas l’appareil. Consultez un technicien.');
  const button=(label,onclick,primary=false)=>h('button',{type:'button',class:primary?'btn primary':'btn',onclick},label);
  const heading=title=>h('h3',{tabIndex:-1},title);
  const reset=()=>button(s('← Outro sintoma','← Other symptom','← Autre symptôme'),()=>start(true));
  function focus(){root.querySelector('h3').focus();}
  let remote=false;
  function notify(index,answer){
    if(!remote)onChange?.(index,answer);
  }
  function start(moveFocus=false){
    if(moveFocus)notify(-1,0);
    clear(root,heading(s('O que acontece com o aparelho?','What happens to your device?','Quel est le problème ?')),
      h('p',{class:'symptomCaution'},warning),
      h('div',{class:'symptomChoices'},checks.map(check=>button(check.title,()=>ask(check)))));
    if(moveFocus)focus();
  }
  function ask(check){
    notify(checks.indexOf(check),0);
    clear(root,reset(),heading(check.title),h('p',{class:'symptomCaution'},warning),h('p',null,check.check),h('b',null,check.question),
      h('div',{class:'symptomActions'},
        button(s('Sim','Yes','Oui'),()=>result(check,'yes')),
        button(s('Não','No','Non'),()=>result(check,'no')),
        button(s('Ainda não verifiquei','Not checked yet','Pas encore vérifié'),()=>result(check,'unknown'))));
    focus();
  }
  function result(check,answer){
    notify(checks.indexOf(check),['','yes','no','unknown'].indexOf(answer));
    const guide=matchingGuide(check,answer,options);
    const unknown=answer==='unknown';
    const positive=answer==='yes';
    clear(root,h('div',{class:'symptomActions'},
        button(s('← Rever resposta','← Review answer','← Revoir la réponse'),()=>ask(check)),reset()),
      heading(check.title),h('p',null,positive?check.reason:unknown?check.check:check.alternative),
      h('p',{class:'symptomNote'},unknown?
        s('Faça a verificação só se for seguro. Depois, volte à pergunta para registrar o resultado.','Only check if safe. Then return to the question to enter the result.','Vérifiez seulement si cela est sûr. Revenez ensuite à la question avec le résultat.'):
        positive&&!guide?
        s('Não há guia específico para esse sintoma neste modelo. Consulte o suporte do fabricante antes de abrir.','No matching guide is available for this model. Consult manufacturer support before opening.','Aucun guide adapté pour ce modèle. Consultez le fabricant avant ouverture.'):
        guide?s('A triagem não confirma a causa. Confira a revisão do aparelho e leia o guia antes de decidir pela troca.','This check cannot confirm the cause. Verify the device revision and read the guide before deciding on replacement.','Ce contrôle ne confirme pas la cause. Vérifiez la version de l’appareil et lisez le guide avant tout remplacement.'):
        s('Se o problema continuar, anote os sinais e procure assistência.','If the issue persists, note the symptoms and seek service.','Si le problème persiste, notez les symptômes et consultez un technicien.')),
      guide&&button(s('Ver guia','View guide','Voir le guide')+' · '+guide.label+' →',()=>onChoose(guide.kind),true));
    focus();
  }
  const initial=checks.find(c=>c.kinds.includes(issue));
  if(initial){start();ask(initial);}else start();
  root.follow=(index,answer)=>{
    if(index< -1||index>=checks.length||answer<0||answer>3)return false;
    remote=true;
    try{
      if(index===-1)start();
      else if(!answer)ask(checks[index]);
      else result(checks[index],['','yes','no','unknown'][answer]);
    }finally{remote=false;}
    return true;
  };
  return root;
}
