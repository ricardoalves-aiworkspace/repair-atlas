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
      hole.position.set(x,.09,z);hole.rotation.x=-Math.PI/2;scene.add(hole);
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
    box(7,-3.63,-.22,0,1.43,.23,1.22,gray);
    box(7,-4.28,-.24,0,1.06,.12,1.03,black);
    for(let i=0;i<7;i++)box(0,-3.35,.17,-1.42+i*.4,.4,.18,.27,i%2?gray:black);
    for(let i=0;i<14;i++)box(0,-.48,.13,-1.88+i*.26,.11,.08,.14,gold);
  }else{
    box(0,0,-.22,0,9.6,.42,6.72,gray);
    box(0,0,.02,-1.45,6.75,.16,3.34,0x17494b);
    box(0,0,.2,1.78,7.3,.35,2.61,black);
    for(let i=0;i<3;i++)box(0,-2.3+2.3*i,.39,1.78,2.22,.04,2.43,0x303748);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      box(0,-2.1+.56*Math.sin(a),.26,-1.59+.56*Math.cos(a),.09,.29,.79,black).rotation.y=a+.34;
    }
    box(0,-2.1,.27,-1.59,.61,.34,.61,gray);
    box(0,-.77,.21,-2.5,2.63,.18,.28,0xbc794f);
    box(1,0,.65,0,9.6,.27,6.72,gray);
    box(1,0,.8,1.92,3.76,.05,2.27,0x8893a1);
    for(let i=0;i<6;i++)for(let j=0;j<14;j++)
      box(1,-3.9+j*.6,.83,-2.79+i*.57,.54,.1,.51,black);
    for(const x of [.58,1.54]){
      box(2,x,.25,-1.27,.88,.14,2.12,green);
      box(2,x-.41,.33,-1.27,.08,.03,1.92,gold);
      for(let i=0;i<4;i++)box(2,x,.36,-2.04+i*.5,.53,.11,.4,black);
    }
    box(3,2.64,.23,-1.43,.74,.15,2.54,0x2c5183);
    for(let i=0;i<3;i++)box(3,2.64,.34,-2.15+i*.69,.61,.12,.58,black);
    for(const side of [-1,1])for(const z of [-2.45,-1.16]){
      box(4,side*4.15,.17,z,1.38,.36,1.03,gray);
      box(4,side*4.85,.17,z,.06,.19,.57,black);
    }
  }
  const draw=()=>renderer.render(scene,camera);
  function fit(){
    const {clientWidth:w,clientHeight:d}=canvas;
    if(!w||!d)return;
    renderer.setSize(w,d,false);camera.aspect=w/d;
    controls.target.set(0,.8,0);
    camera.position.set(.45,1,.78).normalize().multiplyScalar(Math.max(18.5,20/camera.aspect));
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
    const hit=ray.intersectObjects(parts,false)[0];if(hit)pick(hit.object.userData.id);
  };
  return {
    fit,
    update(selected,amount,solo){
      for(const mesh of parts){
        const {id,y}=mesh.userData;
        mesh.visible=!solo||id===selected;
        const level=pi?[0,1,1,1,1.6,1,1,-1][id]:[0,2.6,1,1,.6][id];
        mesh.position.y=y+(solo?0:level*amount);
        mesh.material.emissive.set(selected===id?0x048a86:0);
      }
      draw();
    },
    close(){
      observer.disconnect();controls.dispose();canvas.onpointerup=canvas.onpointerdown=null;
      scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
