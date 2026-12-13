import {guideArrow} from './guideArrow.js';
import {assemblyGroup,sequence} from '../core/disassembly.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createRenderer,addStudio} from './scene.js';

// Schematic geometry. Group indices are shared with the component picker.
export function studyScene(canvas,pi,pick){
  const renderer=createRenderer(canvas),scene=new T.Scene();
  renderer.shadowMap.enabled=false;
  addStudio(scene,renderer);
  const camera=new T.PerspectiveCamera(36,1,.05,120);
  const controls=new OrbitControls(camera,canvas);
  controls.minDistance=4;controls.maxDistance=48;
  const gray=0xa9b5c0,black=0x202937,green=0x107e59,gold=0xe6ad50;
  const arrow=guideArrow(scene);
  const parts=[];
  function box(id,x,y,z,w,b,d,color){
    const m=new T.Mesh(new RoundedBoxGeometry(w,b,d,2,Math.min(.05,b/4)),
      new T.MeshStandardMaterial({color,metalness:(color===gray||color===gold) ? .76 : .23,roughness:.35}));
    m.position.set(x,y,z);m.userData={id,y};parts.push(m);scene.add(m);
    return m;
  }
  if(pi){
    box(0,0,0,0,8.5,.16,5.6,green);
    for(const x of [-3.9,1.9])for(const z of [-2.45,2.45]){
      const hole=new T.Mesh(new T.RingGeometry(.14,.24,28),new T.MeshStandardMaterial({color:gold}));
      hole.position.set(x,.09,z);hole.rotation.x=-Math.PI/2;hole.userData={id:0};parts.push(hole);scene.add(hole);
    }
    box(1,-1.65,.21,-.45,1.66,.27,1.66,black);
    box(1,-1.65,.37,-.45,1.32,.08,1.32,gray);
    box(2,.9,.19,.27,1.2,.23,1.2,black);
    box(3,-1.65,.19,1.24,1.37,.23,.92,black);
    box(4,-1,.22,-2.36,5.2,.26,.55,black);
    for(let i=0;i<20;i++)for(const z of [-2.49,-2.23])box(4,-3.42+i*.254,.6,z,.062,.55,.062,gold);
    for(const [i,z] of [-1.96,-.16,1.72].entries()){
      box(5,3.53,.76,z,1.76,1.38,1.54,gray);
      for(const y of (i===2?[.72]:[.46,1.08])){
        box(5,4.42,y,z,.05,i===2?1:.5,1.34,black);
        box(5,4.45,y+.12,z,.04,.13,1.18,i===1?0x3571dc:gold);
      }
    }
    for(const x of [-3.1,-1.03,.35]){
      box(6,x,.29,2.58,.89,.43,.68,gray);
      box(6,x,.29,2.93,.68,.21,.06,black);
    }
    box(0,-3.63,-.22,0,1.43,.23,1.22,gray);
    box(7,-4.28,-.24,0,1.06,.12,1.03,black);
    for(let i=0;i<7;i++)box(0,-3.35,.17,-1.42+i*.4,.4,.18,.27,i%2?gray:black);
    for(let i=0;i<14;i++)box(0,-.48,.13,-1.88+i*.26,.11,.08,.14,gold);
    // Four-piece enclosure, fan lead and bonded heatsink.
    box(12,0,-.65,0,9.1,.26,6.2,0x992342);
    for(const side of [-1,1]){
      box(11,0,1.57,side*2.98,9,.33,.18,0xf0f1ed);
      box(11,side*4.45,1.57,0,.15,.33,5.9,0xf0f1ed);
    }
    box(8,0,2.33,0,9.1,.23,6.3,0xe4ebef);
    for(let i=0;i<10;i++)box(8,-1.7+i*.36,2.45,0,.15,.04,2.6,black);
    for(let i=0;i<11;i++)box(13,-2.28+i*.125,.65,-.45,.07,.52,1.32,gray);
    box(9,1.25,.28,1.88,.5,.36,.28,0xfff0d5);
    for(let i=0;i<3;i++)box(9,1.1+i*.12,1.02,1.88,.07,1.22,.07,[gold,black,0xc23425][i]);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(10,Math.sin(a)*.95,1.84,Math.cos(a)*.95,.2,.34,1.28,black).rotation.y=a+.37;
    }
    box(10,0,1.84,0,.8,.42,.8,gray);
    for(const side of [-1,1])box(10,side*1.73,1.84,0,.18,.36,5.85,black);
  }else{
    box(0,0,-.22,0,9.6,.42,6.72,gray);
    box(18,0,.02,-1.45,6.75,.16,3.34,0x17494b);
    box(19,0,.2,1.78,7.3,.35,2.61,black);
    for(let i=0;i<3;i++)box(19,-2.3+2.3*i,.39,1.78,2.22,.04,2.43,0x303748);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      box(18,-2.1+.56*Math.sin(a),.26,-1.59+.56*Math.cos(a),.09,.29,.79,black).rotation.y=a+.34;
    }
    box(18,-2.1,.27,-1.59,.61,.34,.61,gray);
    box(18,-.77,.21,-2.5,2.63,.18,.28,0xbc794f);
    box(1,0,.65,0,9.6,.27,6.72,gray);
    box(1,0,.8,1.92,3.76,.05,2.27,0x8893a1);
    for(let i=0;i<6;i++)for(let j=0;j<14;j++)
      box(1,-3.9+j*.6,.83,-2.79+i*.57,.54,.1,.51,black);
    for(const x of [.58,1.54]){
      box(x<1?2:8,x,.25,-1.27,.88,.14,2.12,green);
      box(x<1?2:8,x-.41,.33,-1.27,.08,.03,1.92,gold);
      for(let i=0;i<4;i++)box(x<1?2:8,x,.36,-2.04+i*.5,.53,.11,.4,black);
    }
    box(3,2.64,.23,-1.43,.74,.15,2.54,0x2c5183);
    for(let i=0;i<3;i++)box(3,2.64,.34,-2.15+i*.69,.61,.12,.58,black);
    for(const side of [-1,1])for(const z of [-2.45,-1.16]){
      box(4,side*4.15,.17,z,1.38,.36,1.03,gray);
      box(4,side*4.85,.17,z,.06,.19,.57,black);
    }
    function bolt(id,x,y,z){
      box(id,x,y,z,.18,.09,.18,gray);
      box(id,x,y+.05,z,.12,.025,.032,black);
    }
    for(const x of [-4.52,4.52])for(const z of [-3.05,3.05])bolt(5,x,-.46,z);
    bolt(5,0,-.46,3.05);
    box(6,.35,.41,.46,.64,.05,1.36,0x64b5d2);
    box(7,-.53,.31,.32,.78,.16,.32,0xe1e5dc);
    bolt(9,2.64,.33,-.24);
    box(10,-2.9,.23,.12,.52,.16,.33,0xebd6ad);
    box(11,-3.47,.22,-.14,.86,.07,.34,0x589cbe);
    box(12,-1.5,.26,-2.93,.65,.16,.39,black);
    box(13,-.35,.26,-2.93,.62,.16,.33,0x5d95cb);
    for(const x of [-.92,-.69])box(14,x,.43,-1.93,.065,.06,1.96,x<-.8?black:gray);
    box(16,-.8,.23,-.72,.78,.19,1.05,0x265d79);
    bolt(15,-.8,.38,-.23);
    for(const x of [-3.18,3.18])for(const z of [-2.9,-.16])bolt(17,x,.19,z);
    bolt(17,.12,.19,-2.9);
    for(const side of [-1,1]){
      box(20,side*4.19,.18,1.78,.8,.38,2.63,black);
      box(22,side*3.63,.18,-3.22,1.53,.32,.36,gray);
      bolt(24,side*3.63,.4,-3.22);
      bolt(23,side*3.47,.46,2.8);
    }
    bolt(23,0,.46,2.8);
    box(21,-4.19,.12,-.08,1.09,.19,.6,green);
    box(22,0,3.57,-3.43,9.6,6.74,.19,black);
    box(22,0,3.65,-3.32,9.23,6.12,.04,0x234466);
    box(22,0,6.82,-3.29,.12,.08,.05,gray);
  }
  let raf,underside=false;
  for(const m of parts)Object.assign(m.userData,m.position,{angle:m.rotation.y});
  const draw=()=>renderer.render(scene,camera);
  function fit(){
    const {clientWidth:w,clientHeight:d}=canvas;
    if(!w||!d)return;
    renderer.setSize(w,d,false);camera.aspect=w/d;
    controls.target.set(0,underside?0:pi?2.3:2.7,0);
    camera.position.set(.45,underside?-1:1,.78).normalize().multiplyScalar(Math.max(pi?22:25,22/camera.aspect));
    camera.updateProjectionMatrix();controls.update();draw();
  }
  const observer=new ResizeObserver(fit);observer.observe(canvas);
  controls.addEventListener('change',draw);fit();
  const ray=new T.Raycaster();
  let start;
  canvas.onpointerdown=e=>{start=[e.clientX,e.clientY];};
  canvas.onpointerup=e=>{
    if(!start||Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5)return;
    ray.setFromCamera({x:2*e.offsetX/canvas.clientWidth-1,y:1-2*e.offsetY/canvas.clientHeight},camera);
    const hit=ray.intersectObjects(parts,false).find(h=>h.object.visible);if(hit)pick(hit.object.userData.id);
  };
  return {
    snapshot(){draw();return canvas;},
    fit,
    update(selected,amount,solo,step=null,reverse=false,done=false,levels={}){
      const order=sequence(pi);
      const removed=new Set(order.slice(0,step??0));
      const training=step!==null;
      const bottom=training&&(pi?step===0:step===1);
      if(underside!==bottom){underside=bottom;fit();}
      const moving=[];
      arrow(null);
      const focus=parts.find(m=>m.userData.id===selected);
      if(training&&focus&&!done){
        const {x,y,z}=focus.userData;
        const dir=pi&&selected===7?new T.Vector3(-1,0,0):!pi&&selected===4?new T.Vector3(Math.sign(x),0,0):new T.Vector3(0,bottom?-1:1,0);
        moving.push(k=>arrow(new T.Vector3(x,y,z),dir,1.6,reverse,k));
      }
      for(const m of parts){
        const {id,y,x,z,angle}=m.userData;
        const group=assemblyGroup(pi,id);
        const captive=!pi&&id===5;
        const out=removed.has(group)&&!captive;
        const level=pi?[0,1,1,1,1.6,1,1,-1,3.4,1.3,2.1,1,0,1.4][id]:
          [0,2.6,1,1,.6,-.5,1.4,.7,1,1.55,.6,.6,.7,.7,1.4,1.6,1,.85,.4,.4,.5,.5,.2,.8,.85][id];
        const lift=!pi&&id===1&&removed.has(5)?1.6:0;
        const target=new T.Vector3(x,y+(solo?0:training?lift+((levels[group]??100)-100)*.03:level*amount),z);
        if(captive&&removed.has(5))target.y-=.12;
        if(out&&!solo){
          if(pi&&id===7)target.x-=12;
          else if(!pi&&id===4)target.x+=Math.sign(x)*12;
          else target.y+=14;
        }
        const show=solo?id===selected:!out;
        const start=m.position.clone(),was=m.visible;
        const sideFlight=(pi&&id===7)||(!pi&&id===4);
        if(training&&out&&!sideFlight)target.x+=15;
        m.material.emissive.set(selected===id?0x006159:0);
        const turn=!pi&&[5,9,15,17,23,24].includes(id);
        const winding=turn&&training&&(was!==show||(captive&&Math.abs(target.y-start.y)>.05));
        moving.push(k=>{
          m.visible=show||(k<1&&was);
          m.position.lerpVectors(start,target,k);
          m.rotation.y=angle+(winding?(show?-1:1)*Math.PI*4*k:0);
          if(was!==show&&training){
            const flight=show?1-k:k;
            if(!sideFlight)m.position.x-=flight*(1-flight)*15;
          }
        });
      }
      cancelAnimationFrame(raf);
      const begin=performance.now();
      function tick(now){
        const k=training&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1,(now-begin)/480):1;
        moving.forEach(f=>f(k*k*(3-2*k)));draw();
        if(k<1)raf=requestAnimationFrame(tick);
      }
      if(training)raf=requestAnimationFrame(tick);else tick(begin);
    },
    close(){
      cancelAnimationFrame(raf);observer.disconnect();controls.dispose();canvas.onpointerup=canvas.onpointerdown=null;
      scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
