import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {initialHardware,operate,validHardware} from '../core/hardware.js';
import {h} from './dom.js';

const names=['Ligar','Luzes da rede','Wi-Fi','Estado da rede','Cópia P&B','Cópia colorida','Cancelar','Avisos de tinta e papel','Tampa do scanner','Tanques de tinta','Entrada de papel','Saída de papel'];
const hints=['Liga ou desliga a impressora.','A luz superior indica a rede Wi-Fi.','Usado para configurar a rede.','Um toque imprime o relatório da rede.','Copia em preto e branco.','Copia em cores sem computador.','Um toque cancela. Segurar pode iniciar a limpeza.','Gota acima e papel abaixo. São luzes, não botões.','Toque para abrir ou fechar a tampa virtual.','Compare os níveis com a linha inferior.','Coloque o A4 na entrada traseira.','Estenda a bandeja antes de imprimir.'];
const actions=['power','status','wifi','network','mono','color','cancel','status','lid','ink','paper','exit','fault','nozzle'];
names.push('Simular interrupção','Teste dos jatos');
const targets={power:0,radio:1,network:2,copy:4,colour:5,clean:6,ready:6,jets:6,stopped:7,start:7,paper:7,alerts:7,pads:7,original:8,levels:9,supply:9,refill:9,feed:10,jam:11};
export function printer3D(dialog,onPoint){
  const canvas=h('canvas',{'aria-label':'Ilustração 3D da Epson L3250'});
  const caption=h('div',{role:'status'});
  const picker=h('select',{'aria-label':'Apontar na impressora',onchange:()=>pick(Number(picker.value))},
    names.map((name,i)=>h('option',{value:i},name)));
  const keysBar=h('div',{class:'hwKeys'});
  const panel=h('section',{class:'printer3d hwUnit'},canvas,keysBar,caption);
  caption.className='hwStatus';
  let snapshot,render,cleanup,selected=7,lidOpen=false,state=initialHardware(),fitView;
  const controls=names.map((name,i)=>h('button',{class:'btn',onclick:()=>pick(i)},name));
  controls[0].classList.add('primary');
  keysBar.append(...[0,4,5,6].map(i=>controls[i]),
    h('button',{class:'btn',onclick:()=>fitView?.(true)},'Ampliar painel'),
    h('button',{class:'btn',onclick:()=>fitView?.(false)},'Ver inteira'));
  const options=h('section',{class:'printerOptions'},h('b',null,'Controles da impressora'),picker,
    h('div',{class:'hwKeys'},[2,3,8,9,10,12,13].map(i=>controls[i])));
  function pick(i){
    state=operate(state,actions[i]);
    onPoint(i,state);
  }
  function update(id,part,hardware){
    if(hardware&&validHardware(hardware))state=hardware;
    selected=part??targets[id]??7;
    lidOpen=state.open;
    picker.value=String(selected);
    controls[0].textContent=state.on?'Desligar':'Ligar';
    controls[8].textContent=lidOpen?'Fechar tampa':'Abrir tampa';
    controls[10].textContent=state.paper?'Retirar papel':'Colocar papel';
    controls[12].textContent=state.fault?'Desativar falha simulada':'Simular interrupção';
    const jobs=['','Cópia em preto e branco','Cópia colorida','Relatório de rede','Teste dos jatos','Folha interrompida após quatro linhas. Use Cancelar e confira o erro no aparelho real.'];
    let text=hints[selected]||'';
    if(part!=null){
      if(selected===12)text=state.fault?'Falha preparada. Ligue e tente uma cópia para ver a interrupção.':'Falha desativada. Tente uma nova cópia.';
      else if(selected===11)text=state.tray?'Bandeja recolhida. Toque para estender.':'Bandeja estendida.';
      else if(selected===10)text=state.paper?'Papel carregado.':'Entrada sem papel.';
      else if(selected===8)text=lidOpen?'Tampa aberta. Posicione o original no vidro.':'Tampa fechada. Escolha uma cópia.';
      else if(!state.on)text='Impressora desligada. Pressione Ligar para começar.';
      else if(selected===0)text='Pronta. Teste uma cópia ou abra o painel.';
      else if(selected===6)text='Trabalho virtual cancelado.';
      else if([2,1].includes(selected))text=state.wifi?'Wi-Fi virtual conectado.':'Wi-Fi virtual desconectado.';
      else if([3,4,5,13].includes(selected))text=!state.paper?'Coloque papel na entrada traseira.':state.job?jobs[state.job]:'Feche a tampa antes da cópia.';
      else if(selected===7)text=!state.paper?'Sem papel.':state.job===5?'Erro simulado. Cancele o trabalho.':'Sem alerta virtual.';
    }
    caption.textContent=(state.on?'Ligada':'Desligada')+' · '+text;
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
    const stock=box(-.6,2.12,-2.39,3.75,2.7,.04,0xffffff,10);stock.rotation.x=-.2;
    box(-.52,-.32,2.36,4.66,.87,.08,0x05090d,11);
    box(-.52,-.82,3.17,4.4,.14,1.96,0x37434e,11);
    const tray=box(-.52,-.93,4.31,3.7,.13,.7,graphite,11);
    box(2.65,0,2.42,1.45,2.1,.47,0x333c45,9);
    [0x080912,0x14c7df,0xec337f,0xffc81b].forEach((c,i)=>{
      const x=2.14+i*.34;
      box(x,-.12,2.67,.235,1.05,.05,0xaabcc7,9);
      box(x,-.22,2.71,.18,.77,.04,c,9);
    });
    const face=new T.Group();scene.add(face);face.position.set(-.65,.84,2.51);face.rotation.x=-.35;
    box(0,0,-.08,4.85,.79,.17,0x131921,undefined,face);
    const keys=[.075,.198,.302,.425,.555,.687,.818,.935];
    const caps=[],lights=[];
    function disk(x,y,r,z,color,id){
      const m=new T.Mesh(new T.CylinderGeometry(r,r,.065,40),new T.MeshStandardMaterial({color}));
      m.rotation.x=Math.PI/2;m.position.set(x,y,z);m.userData.id=id;face.add(m);return m;
    }
    keys.forEach((u,i)=>{
      const x=(u-.5)*4.6;
      if(i===1||i===7){
        for(const y of [.115,-.115])lights.push(disk(x,y,.058,.066,0x3a444a,i));
        return;
      }
      disk(x,0,.251,.042,0x080d13,i);
      const m=caps[i]=disk(x,0,.213,.091,0x364552,i);
      const c=h('canvas',{width:160,height:160}),ctx=c.getContext('2d');
      ctx.fillStyle='#364552';ctx.fillRect(0,0,160,160);
      ctx.lineWidth=10;ctx.lineCap='round';ctx.strokeStyle=i===5?'#52e9ff':i===6?'#ff9670':'white';
      ctx.beginPath();
      if(i===0){ctx.arc(80,83,47,-1.03,4.17);ctx.moveTo(80,22);ctx.lineTo(80,78);}
      if(i===2){for(const r of [15,41,67]){ctx.moveTo(80-r*.8,121-r*.6);ctx.arc(80,121,r,-2.5,-.64);}}
      if(i===3){ctx.rect(40,30,80,100);ctx.moveTo(80,77);ctx.lineTo(80,106);ctx.moveTo(80,54);ctx.lineTo(80,55);}
      if(i===4||i===5){ctx.rect(28,49,72,81);ctx.moveTo(55,46);ctx.lineTo(55,27);ctx.lineTo(128,27);ctx.lineTo(128,108);ctx.lineTo(105,108);}
      if(i===6){ctx.moveTo(29,47);ctx.lineTo(131,47);ctx.lineTo(80,130);ctx.closePath();}
      ctx.stroke();
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      const icon=new T.Mesh(new T.CircleGeometry(.202,40),new T.MeshBasicMaterial({map}));
      icon.position.set(0,.035,0);icon.rotation.x=-Math.PI/2;icon.userData.id=i;m.add(icon);
    });
    const sheet=new T.Group();sheet.position.set(-.48,-.46,2.41);scene.add(sheet);
    box(0,0,1.59,3.72,.035,3.18,0xffffff,11,sheet);
    const lines=Array.from({length:14},(_,i)=>box(-.18,.025,2.91-i*.195,2.9-i%3*.25,.01,.075,0x15375b,11,sheet));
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
      const closeKey=keys.findIndex((u,i)=>{
        if(!caps[i])return false;
        const pt=caps[i].getWorldPosition(new T.Vector3()).project(camera);
        return Math.hypot(e.clientX-r.left-(pt.x+1)*r.width/2,e.clientY-r.top-(1-pt.y)*r.height/2)<13;
      });
      if(hit?.object.userData.id!=null)pick(hit.object.userData.id);
      else if(closeKey>=0)pick(closeKey);
    };
    snapshot=()=>{draw();return canvas;};
    function draw(){renderer.render(scene,camera);}
    let zoomed=false;
    function fit(close){
      zoomed=close;
      const w=canvas.clientWidth,b=canvas.clientHeight;if(!w||!b)return;
      renderer.setSize(w,b,false);camera.aspect=w/b;camera.updateProjectionMatrix();
      if(close){camera.position.set(-.65,2.4,2.5+Math.max(3.2,8.4/camera.aspect));orbit.target.copy(face.position);}
      else {camera.position.set(3.8,6.2,Math.max(13,13/camera.aspect));orbit.target.set(0,.65,.5);}
      orbit.update();draw();
    }
    const observer=new ResizeObserver(()=>fit(zoomed));observer.observe(canvas);
    orbit.addEventListener('change',draw);
    fitView=fit;
    render=()=>{
      cancelAnimationFrame(frame);
      lid.rotation.x=lidOpen?-1.45:0;
      tray.position.z=state.tray?3.6:4.31;
      stock.visible=state.paper;
      sheet.visible=!!state.job;
      lines.forEach((line,i)=>{
        line.visible=state.job!==5||i<4;
        line.material.color.set([2,4,5].includes(state.job)?[0x075d95,0x009ca5,0xd73a77,0xe9b822][i%4]:0x17232d);
      });
      lights.forEach((m,i)=>m.material.emissive.set(state.on&&[state.wifi,false,state.job===5,!state.paper||state.job===5][i]?(i<2?0x13ff74:0xff540a):0));
      caps[0].material.emissive.set(state.on?0x00aa68:0);
      const target=selected===12?7:selected===13?6:selected;
      if(target<8)ring.position.copy(face.localToWorld(new T.Vector3((keys[target]-.5)*4.6,0,.16)));
      else ring.position.set(...[[0,lidOpen?4:1.5,lidOpen?-1.8:1],[2.65,0,2.8],[-.6,3,-2.45],[-.5,-.7,4]][target-8]);
      const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      function pulse(){
        const t=performance.now()-start;
        const progress=reduced?1:Math.min(t/1200,1);
        sheet.scale.z=(state.job===5 ? .43 : 1)*Math.max(.01,progress);
        caps.forEach((m,i)=>m.position.z=.091-(i===selected&&t<165&&!reduced ? .045 : 0));
        ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar((selected<8?1:1.8)*(reduced?1:1+.16*Math.sin(t/150)));
        draw();if(!reduced&&t<4800&&!panel.hidden)frame=requestAnimationFrame(pulse);
      }
      pulse();
    };
    cleanup=()=>{
      cancelAnimationFrame(frame);observer.disconnect();orbit.dispose();
      scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
      renderer.dispose();renderer.forceContextLoss();
    };
    fit(false);
  }
  function start(){
    if(!render)try{init();}catch{canvas.replaceWith(h('p',null,'3D indisponível. Use os controles virtuais.'));render=()=>{};}
    render();
  }
  dialog.addEventListener('close',()=>cleanup?.(),{once:true});
  return {panel,options,start,update,state:()=>state,snapshot:()=>snapshot?.()};
}
