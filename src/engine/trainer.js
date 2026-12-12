import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRenderer, addStudio } from './scene.js';

const sizes = { desktop:[8,10], gaming:[9,11], mini:[6,6], mobile:[4,8], server:[14,7], console:[10,6], printer:[10,8] };
export function trainingScene(canvas,type,caseId) {
  const renderer = createRenderer(canvas);
  renderer.shadowMap.enabled = false;
  const scene = new T.Scene();
  addStudio(scene, renderer, 20);
  const camera = new T.PerspectiveCamera(34,1,.05,150);
  const controls = new OrbitControls(camera,canvas);
  controls.enablePan = false;
  controls.minDistance=5; controls.maxDistance=50;
  const [w,d] = sizes[type];
  const body = new T.Group(), lid = new T.Group(), instrument = new T.Group();
  scene.add(body,lid,instrument);
  const steel=0x9daab5, dark=0x232c3d, teal=0x00aaa4, gold=0xe99543;
  function box(parent,x,y,z,a,b,c,color) {
    const m=new T.Mesh(new RoundedBoxGeometry(a,b,c,2,.06),new T.MeshStandardMaterial({color,metalness:color === steel ? .75 : .22,roughness:.42}));
    parent.add(m); m.position.set(x,y,z); return m;
  }
  function fan(x,z,r) {
    const rotor=new T.Group(); body.add(rotor); rotor.position.set(x,.62,z);
    for (let i=0;i<16;i++) {
      const angle=i*Math.PI/8;
      box(rotor,Math.sin(angle)*r*.54,0,Math.cos(angle)*r*.54,.1,.23,r*.78,dark).rotation.y=angle+.32;
    }
    box(rotor,0,0,0,r*.55,.28,r*.55,steel);
  }
  box(body,0,-.24,0,w,.54,d,dark);
  box(body,0,.07,0,w-.35,.16,d-.35,0x15594c);
  for(let i=0;i<18;i++) {
    const x=(i%6-2.5)*w*.14,z=(Math.floor(i/6)-1)*d*.31;
    box(body,x,.2,z,w*.078,.12,d*.095,i%4?dark:steel);
    box(body,x,.16,z+.36,w*.085,.02,.05,gold);
  }
  if(type==='mobile') {
    box(body,0,.38,1.15,3.35,.45,4.8,0x384150);
    box(body,0,.62,1,2,.04,1.2,steel);
    for(let i=0;i<3;i++) box(body,-1.25+i*.89,.45,-3,.7,.4,.7,dark);
  } else if(type==='printer') {
    for(const z of [-2,2]) {
      const roller=new T.Mesh(new T.CylinderGeometry(.42,.42,9,32),new T.MeshStandardMaterial({color:dark}));
      roller.rotation.z=Math.PI/2;roller.position.set(0,.75,z);body.add(roller);
    }
    box(body,0,.5,0,9,.16,.23,steel); box(body,-2,1,0,2,1.1,1.8,teal);
    box(body,0,0,-5.1,6,.1,3,0xf5fafc);
  } else {
    fan(-w*.22,-d*.22,Math.min(w,d)*.19);
    box(body,w*.2,.36,-d*.2,w*.26,.3,d*.25,steel);
    for(let i=0;i<7;i++) box(body,w*(.09+i*.035),.58,-d*.2,.08,.32,d*.22,steel);
    for(let i=0;i<(type==='server'?6:2);i++) box(body,-w*.33+i*.38,.6,d*.19,.2,.92,d*.33,teal);
    if(type==='gaming'||type==='console') {
      box(body,1,.52,2,5,.42,2.3,dark); fan(.1,2,1); fan(2.25,2,1);
    }
    if(type==='server') for(let i=0;i<5;i++) box(body,i*2.6-5.2,.5,3,2.4,.62,.84,steel);
  }
  box(lid,0,1.22,0,w,.25,d,type==='printer'?0xf0f1f3:0x48566c);
  for(let i=0;i<9;i++) box(lid,0,1.36,i*.16-.65,w*.46,.04,.07,dark);
  const screws=[];
  for(const x of [-1,1]) for(const z of [-1,1]) screws.push(box(lid,x*(w/2-.34),1.37,z*(d/2-.34),.23,.06,.23,steel));
  const target=[
    [-2.2,.85,3.25],[w*.2,.85,-d*.2],[-w*.33+.38,1.1,d*.19],[1.55,.7,1.48],
    [0,.72,1],[4.35,.65,1.3],[-2,1.6,0],[0,.74,0],[-.35,.74,1.35]
  ][caseId]||[0,.75,0];
  const [tx,ty,tz]=target;
  const module=box(body,tx,ty-.12,tz,caseId===0?2.7:1.1,.32,caseId===0?1.9:.75,dark);
  const indicator=box(body,tx,ty+.08,tz,.68,.1,.35,gold);
  const strap=box(body,-w/2,1.48,0,.42,.18,.95,teal);
  strap.visible=false;
  const dust=[];
  if(caseId===1||caseId===6)for(let i=0;i<20;i++)dust.push(box(body,tx+Math.sin(i)*.66,ty+.2,tz+Math.cos(i*3)*.6,.23,.16,.2,0xb69d79));
  const tip=box(instrument,0,.96,0,.13,1.9,.13,steel);
  const handle=box(instrument,0,2.5,0,.46,1.55,.46,teal);
  const extra=[];
  function detail(tool,x,y,z,a,b,c,color,angle=0) {
    const m=box(instrument,x,y,z,a,b,c,color);
    m.rotation.z=angle; extra.push({tool,m});
  }
  for(const side of [-1,1]){
    detail('pin',side*.19,1.1,0,.08,2.15,.17,steel,side*.12);
    detail('meter',side*.48,1.04,0,.14,2,.14,side>0?0xcf3942:dark);
  }
  for(let i=0;i<9;i++)detail('brush',(i-4)*.095,.33,0,.075,.65,.32,gold);
  detail('brush',0,.84,0,.98,.43,.36,steel);
  detail('pry',0,.18,0,.75,.32,.18,teal);
  detail('meter',0,2.7,0,1.6,1.7,.58,gold);
  detail('meter',0,3.05,.31,1.23,.54,.05,dark);
  detail('paste',0,1.55,0,.57,1.38,.57,0xeef1f4);
  detail('paste',0,2.96,0,.86,.17,.79,steel);
  instrument.visible=false;
  let markers=[],action='';
  function position(index){
    if(action==='driver'||action==='pry')return screws[index].position.clone();
    if(action==='esd')return strap.position.clone();
    if(action==='test')return new T.Vector3(0,.8,0);
    return new T.Vector3(tx,ty+.25,tz);
  }
  function draw(){
    renderer.render(scene,camera);
    markers.forEach((m,i)=>{
      const pt=position(i).project(camera);
      m.style.left=Math.max(7,Math.min(93,50+pt.x*50))+'%';
      m.style.top=Math.max(10,Math.min(90,50-pt.y*50))+'%';
    });
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setSize(width,height,false);camera.aspect=width/height;
    camera.position.set(.23,1,.58).normalize().multiplyScalar(Math.max(d*2.15,w*2.22/camera.aspect));
    camera.updateProjectionMatrix();controls.update();draw();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  controls.addEventListener('change',draw);resize();
  function showTool(tool){
      for(const {tool:id,m} of extra)m.visible=tool===id;
      tip.visible=!['pin','meter'].includes(tool);
      handle.visible=tool!=='meter';
      tip.scale.x=tool==='pry'?3:1;
      handle.material.color.set(tool==='meter'?gold:teal);
      instrument.visible=!['test','esd','service'].includes(tool);
  }
  const ray=new T.Raycaster();
  let raf;

  return {
    drag(x,y,index,angle=0){
      if(action==='esd')return;
      cancelAnimationFrame(raf);
      instrument.visible=false;
      if(x!==null){
        const rect=canvas.getBoundingClientRect();
        const point=position(Math.max(0,index));
        const cursor=new T.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height);
        ray.setFromCamera(cursor,camera);
        const plane=new T.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new T.Vector3()),point);
        if(index>=0||ray.ray.intersectPlane(plane,point)){
          showTool(action);
          instrument.position.copy(point);
          instrument.rotation.y=angle;
        }
      }
      draw();
    },
    mark(tool,buttons){
      if(tool&&tool!=='esd'&&!['driver','pry'].includes(tool))lid.visible=false;
      action=tool;markers=buttons;draw();
    },
    release(i){screws[i].visible=false;draw();},
    animate(tool) {
      if(tool==='esd')strap.visible=true;
      if(tool==='brush')dust.forEach(m=>m.visible=false);
      if(['service','paste','pin','brush'].includes(tool)){
        module.material.color.set(teal);
        indicator.material.color.set(0xb2ffb5);
      }
      if(tool==='meter')indicator.material.color.set(0xff6944);
      cancelAnimationFrame(raf);
      const start=performance.now(), opening=['driver','pry'].includes(tool);
      if(!opening && tool!=='esd')lid.visible=false;
      showTool(tool);
      function tick(now) {
        const k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/600);
        instrument.position.set(opening?w/2-.34:tx+(tool==='brush'?Math.sin(k*12):0), (opening?1.4:ty+.22)+Math.abs(k-.5)*2,opening?d/2-.34:tz);
        instrument.rotation.y=tool==='driver'?k*18:0;
        if(opening){lid.position.y=k*2;lid.position.x=k*w;lid.visible=k<1;}
        if(k===1)instrument.visible=false;
        draw(); if(k<1)raf=requestAnimationFrame(tick);
      }
      raf=requestAnimationFrame(tick);
    },
    close(){
      observer.disconnect();cancelAnimationFrame(raf);controls.dispose();
      scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
