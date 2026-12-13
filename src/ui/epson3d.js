import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {figures} from './epsonFigures.js';
import {h} from './dom.js';

const names=['Ligar','Luzes da rede','Wi-Fi','Estado da rede','Cópia P&B','Cópia colorida','Cancelar','Avisos de tinta e papel','Tampa do scanner','Tanques de tinta','Entrada de papel','Saída de papel'];
const hints=['Liga ou desliga a impressora.','A luz superior indica a rede Wi-Fi.','Usado para configurar a rede.','Um toque imprime o relatório da rede.','Copia em preto e branco.','Copia em cores sem computador.','Um toque cancela. Segurar pode iniciar a limpeza.','Gota acima e papel abaixo. São luzes, não botões.','Toque para abrir ou fechar a tampa virtual.','Compare os níveis com a linha inferior.','Coloque o A4 na entrada traseira.','Estenda a bandeja antes de imprimir.'];
const targets={power:0,radio:1,network:2,copy:4,colour:5,clean:6,ready:6,jets:6,stopped:7,start:7,paper:7,alerts:7,pads:7,original:8,levels:9,supply:9,refill:9,feed:10,jam:11};
export function printer3D(dialog,onPoint){
  const canvas=h('canvas',{'aria-label':'Ilustração 3D da Epson L3250'});
  const caption=h('div',{role:'status'});
  const picker=h('select',{'aria-label':'Apontar na impressora',onchange:()=>pick(Number(picker.value))},
    names.map((name,i)=>h('option',{value:i},name)));
  const panel=h('details',{class:'printer3d'},h('summary',null,'Explorar impressora em 3D'),canvas,
    h('small',null,'Modelo ilustrativo · Arraste para girar ou toque em uma peça.'),picker,caption);
  let snapshot,render,cleanup,selected=7,lidOpen=false;
  function pick(i){onPoint(i,i===8?!lidOpen:lidOpen);}
  function update(id,part,open){
    selected=part??targets[id]??7;
    lidOpen=open??(id==='original');
    picker.value=String(selected);
    caption.textContent=hints[selected];
    render?.();
  }
  function init(){
    const renderer=new T.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,90);
    scene.background=new T.Color(0xe5f0f4);
    const orbit=new OrbitControls(camera,canvas);
    orbit.enablePan=false;orbit.minDistance=3;orbit.maxDistance=32;
    scene.add(new T.HemisphereLight(0xffffff,0xc5defa,2.3));
    const light=new T.DirectionalLight(0xffffff,2.4);
    light.position.set(-3,7,6);scene.add(light);
    const graphite=0x252d37;
    function box(x,y,z,w,a,d,color=graphite,id,parent=scene){
      const mesh=new T.Mesh(new RoundedBoxGeometry(w,a,d,2,.08),new T.MeshStandardMaterial({color,roughness:.55}));
      parent.add(mesh);mesh.position.set(x,y,z);mesh.userData.id=id;return mesh;
    }
    box(0,0,0,6.8,2.1,4.7);
    box(0,1.15,0,6.86,.32,4.76,0x111a25);
    box(-.6,1.34,0,5,.05,4,0x97c6d6,8);
    const lid=new T.Group();scene.add(lid);lid.position.set(-.55,1.41,-2.15);
    box(0,0,2.17,5.55,.16,4.38,graphite,8,lid);
    box(-.6,1.93,-2.52,4.2,2.8,.14,graphite,10).rotation.x=-.2;
    box(-.6,2.12,-2.39,3.75,2.7,.04,0xffffff,10).rotation.x=-.2;
    box(-.52,-.32,2.36,4.66,.87,.08,0x05090d,11);
    box(-.52,-.82,3.17,4.4,.14,1.96,0x37434e,11);
    box(-.52,-.93,4.31,3.7,.13,.7,graphite,11);
    box(2.65,0,2.42,1.45,2.1,.47,0x333c45,9);
    [0x080912,0x14c7df,0xec337f,0xffc81b].forEach((c,i)=>{
      const x=2.14+i*.34;
      box(x,-.12,2.67,.235,1.05,.05,0xaabcc7,9);
      box(x,-.22,2.71,.18,.77,.04,c,9);
    });
    const face=new T.Group();scene.add(face);face.position.set(-.65,.84,2.51);face.rotation.x=-.35;
    box(0,0,-.08,4.85,.79,.17,0x131921,undefined,face);
    const texture=new T.TextureLoader().load(figures.panel[1],draw);
    texture.colorSpace=T.SRGBColorSpace;
    const strip=new T.Mesh(new T.PlaneGeometry(4.6,.65),new T.MeshBasicMaterial({map:texture}));
    strip.position.z=.02;face.add(strip);
    const keys=[.156,.296,.355,.448,.554,.646,.766,.825];
    const ring=new T.Mesh(new T.TorusGeometry(.24,.034,10,48),new T.MeshBasicMaterial({color:0xff531a,depthTest:false}));
    ring.renderOrder=5;scene.add(ring);
    const ray=new T.Raycaster();
    let down,frame;
    canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
    canvas.onpointerup=e=>{
      if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)return;
      const r=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
      const hit=ray.intersectObjects(scene.children,true).find(x=>x.object!==ring);
      if(hit?.object===strip)pick(keys.reduce((a,k,i)=>Math.abs(hit.uv.x-k)<Math.abs(hit.uv.x-keys[a])?i:a,0));
      else if(hit?.object.userData.id!=null)pick(hit.object.userData.id);
    };
    snapshot=()=>{draw();return canvas;};
    function draw(){renderer.render(scene,camera);}
    function fit(close){
      const w=canvas.clientWidth,b=canvas.clientHeight;if(!w||!b)return;
      renderer.setSize(w,b,false);camera.aspect=w/b;camera.updateProjectionMatrix();
      if(close){camera.position.set(-.65,2.4,2.5+Math.max(3.2,8.4/camera.aspect));orbit.target.copy(face.position);}
      else {camera.position.set(3.8,6.2,Math.max(13,13/camera.aspect));orbit.target.set(0,.65,.5);}
      orbit.update();draw();
    }
    const observer=new ResizeObserver(()=>fit(false));observer.observe(canvas);
    orbit.addEventListener('change',draw);
    panel.append(h('button',{class:'btn',onclick:()=>fit(true)},'Ampliar painel'),h('button',{class:'btn',onclick:()=>fit(false)},'Ver inteira'));
    render=()=>{
      cancelAnimationFrame(frame);
      lid.rotation.x=lidOpen?-1.45:0;
      if(selected<8)ring.position.copy(face.localToWorld(new T.Vector3((keys[selected]-.5)*4.6,0,.08)));
      else ring.position.set(...[[0,lidOpen?4:1.5,lidOpen?-1.8:1],[2.65,0,2.8],[-.6,3,-2.45],[-.5,-.7,4]][selected-8]);
      const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      function pulse(){
        const t=performance.now()-start;
        ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar((selected<8?1:1.8)*(reduced?1:1+.16*Math.sin(t/150)));
        draw();if(!reduced&&t<4800&&panel.open)frame=requestAnimationFrame(pulse);
      }
      pulse();
    };
    cleanup=()=>{
      cancelAnimationFrame(frame);observer.disconnect();orbit.dispose();texture.dispose();
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
      renderer.dispose();renderer.forceContextLoss();
    };
    fit(false);
  }
  panel.ontoggle=()=>{
    if(!panel.open)return;
    if(!render)try{init();}catch{canvas.replaceWith(h('p',null,'3D indisponível. Use o seletor e as ilustrações.'));render=()=>{};}
    render();
  };
  dialog.addEventListener('close',()=>cleanup?.(),{once:true});
  return {panel,update,snapshot:()=>panel.open&&snapshot?.()};
}
