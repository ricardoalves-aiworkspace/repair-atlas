import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {h,clear} from './dom.js';
import {modal} from './workshop.js';
import {say as s} from '../core/training.js';
import {validParts} from '../core/campus.js';
import {t} from '../i18n/index.js';

const btn=(name,onclick,cls='')=>h('button',{class:'btn '+cls,onclick},name);
const limit=32*1024*1024;
async function store(action,arg){
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('atlas-library',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('kits',{keyPath:'id'});
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('kits',action==='getAll'?'readonly':'readwrite');
      const req=tx.objectStore('kits')[action](arg);
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close();}
}
function fileData(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}
function decode(uri){
  return Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0)).buffer;
}
async function viewer(canvas,asset){
  const manager=new T.LoadingManager();
  manager.setURLModifier(url=>{
    if(!/^(data:|blob:)/.test(url))throw Error('Embedded assets only');
    return url;
  });
  const gltf=await new GLTFLoader(manager).parseAsync(decode(asset),'');
  if(!canvas.isConnected)return;
  const scene=gltf.scene,meshes=[];
  scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
  if(!meshes.length)throw Error();
  const bounds=new T.Box3().setFromObject(scene);
  const radius=bounds.getBoundingSphere(new T.Sphere()).radius;
  if(!Number.isFinite(radius)||radius<=0)throw Error();
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const camera=new T.PerspectiveCamera(36,1,radius/1000,radius*100);
  const controls=new OrbitControls(camera,canvas);
  bounds.getCenter(controls.target);
  camera.position.copy(controls.target).addScaledVector(new T.Vector3(.4,.65,1).normalize(),radius*3.5);
  const sun=new T.DirectionalLight(0xffffff,2.4);
  sun.position.set(1,4,3);
  scene.add(sun,new T.HemisphereLight(0xffffff,0x8597ab,2));
  const draw=()=>renderer.render(scene,camera);
  controls.addEventListener('change',draw);
  controls.update();
  const resize=new ResizeObserver(()=>{
    if(!canvas.clientHeight)return;
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();draw();
  });
  resize.observe(canvas);
  return {meshes,draw,stop(){
    controls.dispose();resize.disconnect();renderer.dispose();renderer.forceContextLoss();
  }};
}
function fresh(){return {id:crypto.randomUUID(),title:'',parts:[],photo:'',model:''};}
export function library(){
  const root=modal(s('Biblioteca e editor','Library & editor','Bibliothèque et éditeur'));
  let kit=fresh(),view,items=[],version=0;
  const alertBox=h('p',{role:'status'});
  const invalid=()=>{alertBox.textContent=s('Confira o nome, a sequência e os arquivos incorporados (até 32 MB).','Check the name, sequence and embedded files (up to 32 MB).','Vérifiez le nom, la séquence et les fichiers incorporés (32 Mo max).');};
  const valid=()=>kit.title.trim()&&validParts(kit.parts)&&JSON.stringify(kit).length<=limit;
  const menu=h('div',{class:'rowline'}),editor=h('div'),preview=h('div');
  const title=h('input',{placeholder:s('Nome do equipamento','Device name','Nom de l’appareil'),maxLength:100,oninput:e=>kit.title=e.target.value});
  function upload(label,accept,field){
    return h('label',{class:'choice'},label,h('input',{type:'file',accept,onchange:async e=>{
      const file=e.target.files[0];if(!file)return;
      e.target.value='';
      try{
        if(file.size>limit)throw Error();
        if(field==='kit'){
          const value=JSON.parse(await file.text());
          if(typeof value.title!=='string'||!validParts(value.parts)||
            (value.photo&&!/^data:image\/(png|jpeg|webp);base64,/.test(value.photo))||
            (value.model&&(!/^data:[^,]*;base64,/.test(value.model)||typeof value.model!=='string')))throw Error();
          kit={...fresh(),title:value.title.slice(0,100),parts:value.parts,photo:value.photo||'',model:value.model||''};
        }else{
          if(field==='photo'&&!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error();
          kit[field]=await fileData(file);
        }
        await open();
      }catch{invalid();}
    }}));
  }
  async function refresh(){
    try{items=await store('getAll',undefined);}catch{alertBox.textContent=t('lab.unsaved');}
    clear(menu,btn(s('Novo','New','Nouveau'),()=>{kit=fresh();open();}),items.map(item=>btn(item.title,()=>{kit=structuredClone(item);open();})));
  }
  async function open(){
    const stamp=++version;
    title.value=kit.title;view?.stop();view=null;
    alertBox.textContent='';
    const canvas=h('canvas',{class:'preview-canvas'});
    clear(preview,kit.photo&&h('img',{src:kit.photo,alt:kit.title}),kit.model&&canvas);
    draw();
    if(kit.model){
      try{
        const next=await viewer(canvas,kit.model);
        if(stamp!==version){next?.stop();return;}
        view=next;draw();
      }catch{if(stamp===version)invalid();}
    }
  }
  function move(i,j){
    const parts=[...kit.parts];
    [parts[i],parts[j]]=[parts[j],parts[i]];
    const updated=parts.map(p=>({...p,before:p.before.map(k=>k===j?i:k===i?j:k)}));
    if(!validParts(updated)){invalid();return;}
    kit.parts=updated;draw();
  }
  function draw(){
    clear(editor,kit.parts.map((p,i)=>h('div',{class:'card'},
      h('div',{class:'rowline'},i+1,h('input',{value:p.name,placeholder:t('tree.title'),maxLength:100,oninput:e=>p.name=e.target.value}),
        i>0&&btn('↑',()=>move(i,i-1)),i<kit.parts.length-1&&btn('↓',()=>move(i,i+1)),
        btn('×',()=>{kit.parts.splice(i,1);for(const a of kit.parts)a.before=a.before.filter(k=>k!==i).map(k=>k>i?k-1:k);draw();})),
      h('textarea',{value:p.note,maxLength:500,placeholder:s('Procedimento','Procedure','Procédure'),oninput:e=>p.note=e.target.value}),
      view&&h('select',{onchange:e=>p.mesh=+e.target.value},h('option',{value:-1},'—'),view.meshes.map((m,j)=>h('option',{value:j,selected:p.mesh===j},j+1,' · ',m.name||'Mesh'))),
      i>0&&h('div',{class:'rowline'},s('Retirar antes','Remove first','Retirer avant'),kit.parts.slice(0,i).map((a,j)=>h('label',null,h('input',{type:'checkbox',checked:p.before.includes(j),onchange:e=>{p.before=e.target.checked?[...p.before,j]:p.before.filter(k=>k!==j);}}),j+1))))));
  }
  function rehearse(){
    if(!valid())return invalid();
    const removed=new Set();
    const panel=modal(kit.title);
    const place=preview.parentNode;
    panel.append(preview);
    const steps=h('div');panel.append(steps);
    panel.closest('dialog').onclose=e=>{
      place.insertBefore(preview,editor);
      view?.meshes.forEach(m=>m.visible=true);view?.draw();e.target.remove();
    };
    function render(){
      view?.meshes.forEach((m,j)=>m.visible=!kit.parts.some((p,i)=>p.mesh===j&&removed.has(i)));view?.draw();
      clear(steps,h('progress',{value:removed.size,max:kit.parts.length}),kit.parts.map((p,i)=>{
        const locked=removed.has(i)?kit.parts.some((a,j)=>!removed.has(j)&&a.before.includes(i)):p.before.some(k=>!removed.has(k));
        return h('button',{class:'choice',disabled:locked,onclick:()=>{if(removed.has(i))removed.delete(i);else removed.add(i);render();}},
          (removed.has(i)?'✓ ':'')+(i+1)+' · '+p.name,h('small',null,p.note));
      }));
    }
    render();
  }
  const repo='ricardoalves-aiworkspace/repair-atlas';
  const community=h('div');
  async function browse(){
    clear(community,'…');
    try{
      const response=await fetch('https://api.github.com/repos/'+repo+'/issues?state=open&per_page=100',{credentials:'omit'});
      if(!response.ok)throw Error();
      const entries=[];
      for(const issue of await response.json()){
        if(issue.pull_request||!issue.title?.startsWith('[Atlas]'))continue;
        try{
          const value=JSON.parse(issue.body);
          if(!validParts(value.parts)||typeof value.title!=='string')continue;
          entries.push(btn(value.title.slice(0,100)+' · @'+issue.user.login,()=>{
            kit={...fresh(),title:value.title.slice(0,100),parts:value.parts.map(({name,note,before})=>({name,note,before,mesh:-1}))};
            open();
          }));
        }catch{ /* Ignore issues outside the supported text format. */ }
      }
      clear(community,entries.length?entries:s('Sem roteiros disponíveis.','No guides available.','Aucun guide disponible.'));
    }catch{clear(community,s('GitHub indisponível. Importe um pacote local.','GitHub unavailable. Import a local kit.','GitHub indisponible. Importez un fichier local.'));}
  }
  async function share(){
    if(!valid())return invalid();
    const draft=JSON.stringify({title:kit.title,parts:kit.parts.map(({name,note,before})=>({name,note,before}))},null,2);
    const pane=modal(s('Compartilhar roteiro','Share guide','Partager la fiche'));
    const field=h('textarea',{readOnly:true,value:draft,rows:9,style:'width:100%'});
    pane.append(h('p',null,s('Copie o texto e cole no corpo de uma issue pública com o título [Atlas] e o nome do modelo. Revise antes de publicar. Fotos e modelos não estão incluídos.','Copy into a public GitHub issue with a title starting [Atlas]. Review before publishing. Photos and models are excluded.','Collez le texte dans une issue publique avec un titre commençant par [Atlas]. Vérifiez avant publication. Photos et modèles exclus.')),field,
      h('a',{href:'https://github.com/'+repo+'/issues/new',target:'_blank',rel:'noopener'},'GitHub ↗'));
    field.select();
  }
  root.closest('dialog').addEventListener('close',()=>{version++;view?.stop();});
  root.classList.add('library');
  root.append(menu,title,h('div',{class:'fileGrid'},upload('GLB / glTF','.glb,.gltf','model'),upload(s('Foto','Photo','Photo'),'image/jpeg,image/png,image/webp','photo'),upload(s('Importar','Import','Importer'),'.json','kit')),
    h('small',null,s('Use GLB ou glTF com recursos incorporados. A exportação inclui a foto e o modelo.','Use self-contained GLB or glTF. Export includes photo and model.','Utilisez un GLB ou glTF autonome. L’export inclut la photo et le modèle.')),
    alertBox,preview,editor,
    h('div',{class:'rowline'},btn('+ '+t('tree.title'),()=>{if(kit.parts.length<100)kit.parts.push({name:'',note:'',before:[],mesh:-1});draw();}),
      btn(s('Salvar','Save','Enregistrer'),async()=>{if(!valid())return invalid();try{await store('put',kit);await refresh();alertBox.textContent=t('lab.local');}catch{alertBox.textContent=t('lab.unsaved');}},'primary'),
      btn(s('Praticar','Practice','Pratiquer'),rehearse),
      btn(s('Exportar pacote','Export package','Exporter le fichier'),()=>{
        if(!valid())return invalid();
        const url=URL.createObjectURL(new Blob([JSON.stringify(kit)],{type:'application/json'}));
        h('a',{href:url,download:'repair-atlas-kit.json'}).click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      }),
      btn(s('Excluir','Delete','Supprimer'),async()=>{if(confirm(kit.title+' · '+s('Excluir?','Delete?','Supprimer ?'))){await store('delete',kit.id);kit=fresh();open();refresh();}})),
    h('h4',null,s('Comunidade','Community','Communauté')),
    h('small',null,s('Roteiros de terceiros, sem verificação. Carregar consulta as últimas 100 issues públicas no GitHub.','Unverified guides. Load queries the latest 100 public issues on GitHub.','Fiches non vérifiées. Chargement des 100 dernières issues publiques sur GitHub.')),
    h('div',{class:'rowline'},btn(s('Carregar roteiros','Load guides','Charger les fiches'),browse),btn(s('Compartilhar roteiro','Share guide','Partager la fiche'),share)),community);
  refresh();open();
}
