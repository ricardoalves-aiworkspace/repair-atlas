import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createRenderer, addStudio } from './scene.js';

const sizes = { laptop:[12,8],desktop:[8,10], gaming:[9,11], mini:[6,6], mobile:[4,8], server:[14,7], console:[10,6], printer:[10,8] };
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
  } else if(type==='laptop'){
    for(const x of [-4.2,4.2]){
      fan(x,-2.2,1.28);
      box(body,x,.34,0,1.42,.42,1.2,dark);
      box(body,x,.46,-3.76,2,.36,.24,steel);
    }
    for(let i=0;i<4;i++)box(body,-3.8+i*2.53,.46,2.36,2.45,.6,2.48,0x242c38);
    for(let i=0;i<2;i++)box(body,0,.63,-2.6+i*.35,7,.16,.26,0xc37a42);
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
  const top=type==='printer'?2.36:type==='server'?1.92:1.63;
  box(lid,0,top,0,w,.25,d,({laptop:0xa4abb4,console:0xe9ebee,mobile:0x283954,gaming:0x272738})[type]||0x48566c);
  if(type==='mobile')for(let i=0;i<3;i++){
    const lens=new T.Mesh(new T.CylinderGeometry(.31,.31,.14,24),new T.MeshStandardMaterial({color:0x101724,metalness:.75}));
    lens.position.set(-1.2+i*.87,top+.17,-2.82);lid.add(lens);
  }
  if(type==='console')for(let i=0;i<15;i++)box(lid,-3+i*.42,top+.15,1.78,.22,.06,.8,dark);
  for(let i=0;i<9;i++) box(lid,0,top+.14,i*.16-.65,w*.46,.04,.07,dark);
  const screws=[];
  for(const x of [-1,1]) for(const z of [-1,1]) screws.push(box(lid,x*(w/2-.34),top+.15,z*(d/2-.34),.23,.06,.23,steel));
  const target=[
    [-2.2,.85,3.25],[w*.2,.85,-d*.2],[-w*.33+.38,1.1,d*.19],[1.55,.7,1.48],
    [0,.72,1],[3.65,.65,1.3],[-2,1.6,0],[0,.74,0],[-.35,.74,1.35],[0,.77,-.72]
  ][caseId]||[0,.75,0];
  const [tx,ty,tz]=target;
  const clips=[],memory=new T.Group(),plug=new T.Group();
  body.add(memory,plug);
  memory.position.set(tx,ty,tz);
  if(type==='laptop'){
    box(memory,0,0,0,3,.1,1.18,0x186c57);
    for(let i=0;i<6;i++)box(memory,-1.15+i*.46,.11,0,.36,.12,.68,dark);
    for(let i=0;i<24;i++)if(i!==9)box(memory,-1.33+i*.116,.07,.51,.08,.05,.15,gold);
    for(const sign of [-1,1])clips.push(box(body,sign*1.58,ty+.08,tz,.16,.36,.8,steel));
    memory.rotation.z=.095;
  }
  plug.position.set(tx,ty+.16,tz);
  if([0,4,5].includes(caseId)){
    box(plug,0,0,0,1.12,.18,.62,caseId===5?steel:dark);
    for(let i=0;i<9;i++)box(plug,-.45+i*.11,.1,.15,.065,.04,.22,gold);
    if(caseId===5)plug.rotation.y=.42;
  }
  const module=box(body,tx,ty-.12,tz,caseId===0?2.7:1.1,.32,caseId===0?1.9:.75,dark);
  const indicator=box(body,tx,ty+.08,tz,.68,.1,.35,gold);
  if(type==='laptop')module.visible=indicator.visible=false;
  const strap=box(body,-w/2,top+.2,0,.42,.18,.95,teal);
  strap.visible=false;
  const dust=[];
  if(caseId===1||caseId===6)for(let i=0;i<20;i++)dust.push(box(body,tx+Math.sin(i)*.66,ty+.2,tz+Math.cos(i*3)*.6,.23,.16,.2,0xb69d79));
  // Removable shield and ribbon on the educational fixture.
  const side=tx>0?-1:1,level=ty+.36;
  const shield=new T.Group(),ribbon=new T.Group(),damage=new T.Group();
  body.add(shield,ribbon,damage);
  shield.position.set(tx,level,tz);
  box(shield,0,0,0,2.45,.12,1.48,steel);
  for(let n=-3;n<=3;n++)box(shield,n*.23,.07,0,.11,.035,.84,dark);
  const jack=box(body,tx+side*1.4,level,tz,.48,.18,.88,dark);
  const latch=box(body,jack.position.x,level+.14,tz,.22,.13,.83,gold);
  ribbon.position.copy(jack.position);
  const strips=[];
  for(let i=0;i<10;i++){
    const strip=new T.Group();ribbon.add(strip);strips.push(strip);
    box(strip,0,0,0,.108,.05,.62,0xc27735);
    for(let j=-2;j<=2;j++)box(strip,0,.03,j*.1,.108,.018,.04,0xffcb74);
  }
  function bend(t){
    let x=-side*.06,y=.11;
    strips.forEach((part,i)=>{
      const theta=t*(1.25-.16*i);
      const dx=-side*.1*Math.cos(theta),dy=.1*Math.sin(theta);
      part.rotation.z=-side*theta;
      part.position.set(x+dx/2,y+dy/2,0);
      x+=dx;y+=dy;
    });
  }
  bend(0);
  const pads=[],probes=[];
  for(const sign of [-1,1]){
    const x=tx+sign*.79;
    pads.push(box(body,x,ty+.16,tz,.33,.08,.33,gold));
    const probe=new T.Group();body.add(probe);probes.push(probe);
    probe.position.set(x,ty+.2,tz);probe.rotation.z=-sign*.38;
    box(probe,0,.22,0,.07,.44,.07,steel);
    box(probe,0,.9,0,.2,1.08,.2,sign>0?0xe84541:dark);
    box(probe,0,.45,0,.35,.09,.35,sign>0?0xe84541:dark);
    const wire=new T.CatmullRomCurve3([[0,1.4,0],[sign*.3,1.85,.4],[sign*1.3,.6,1.4],[sign*2,.3,2.9]].map(v=>new T.Vector3(...v)));
    probe.add(new T.Mesh(new T.TubeGeometry(wire,18,.04,6,false),new T.MeshStandardMaterial({color:sign>0?0xeb3935:dark})));
    probe.visible=false;
  }
  if([0,7].includes(caseId)){
    for(let i=0;i<13;i++)box(damage,tx+.32*Math.sin(i),ty+.15,tz+.23*Math.cos(i*3),.2,.06,.19,i%3?0x281813:0x85451a);
  }
  if([2,3,5].includes(caseId)){
    for(let i=-2;i<=2;i++)box(damage,tx+i*.13,ty+.16,tz,.08,.08,.48,i===1?0x52b699:gold).rotation.y=i===1?.83:0;
    indicator.rotation.y=.32;
  }
  if(caseId===4)box(damage,tx,ty+.17,tz,.72,.08,.12,0xdb4c32);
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
  for(let i=0;i<10;i++){
    const angle=i*Math.PI/5;
    detail('driver',.22*Math.cos(angle),2.52,.22*Math.sin(angle),.065,1.17,.065,dark);
  }
  detail('driver',0,1.91,0,.57,.13,.57,gold);
  detail('driver',0,3.29,0,.51,.1,.51,dark);
  detail('pry',0,.18,0,.75,.32,.18,teal);
  detail('meter',0,2.7,0,1.6,1.7,.58,gold);
  detail('meter',0,3.05,.31,1.23,.54,.05,dark);
  detail('paste',0,1.55,0,.57,1.38,.57,0xeef1f4);
  detail('paste',0,2.96,0,.86,.17,.79,steel);
  instrument.visible=false;
  let markers=[],action='';
  function position(index){
    if(['driver','pry','snap','tighten'].includes(action))return screws[index].position.clone();
    if(action==='esd')return strap.position.clone();
    if(action==='sodimm')return clips[index].position.clone();
    if(action==='meter')return pads[index].position.clone();
    if(['lock','unlock','plug','unplug'].includes(action))return latch.position.clone();
    if(action==='test'||action==='close')return new T.Vector3(0,top+.18,0);
    return new T.Vector3(tx,ty+.25,tz);
  }
  let lens,px=.5,py=.5;
  function draw(){
    renderer.render(scene,camera);
    if(lens&&!lens.hidden){
      const ctx=lens.getContext('2d'),r=canvas.getBoundingClientRect();
      const size=canvas.width*132/Math.max(1,r.width)/3;
      ctx.fillStyle='#122535';ctx.fillRect(0,0,280,280);
      ctx.drawImage(canvas,px*canvas.width-size/2,py*canvas.height-size/2,size,size,0,0,280,280);
      lens.style.left=px<.5?'auto':'5px';lens.style.right=px<.5?'5px':'auto';
    }
    markers.forEach((m,i)=>{
      const pt=position(i).project(camera);
      m.style.left=Math.max(7,Math.min(93,50+pt.x*50))+'%';
      m.style.top=Math.max(10,Math.min(90,50-pt.y*50))+'%';
    });
  }
  let zoomed=false;
  function frame(){
    controls.target.set(zoomed?tx+side*.3:0,zoomed?ty:0,zoomed?tz:0);
    const distance=zoomed?Math.max(7,7/camera.aspect):Math.max(d*2.4,w*2.45/camera.aspect);
    camera.position.set(.16,1,.48).normalize().multiplyScalar(distance).add(controls.target);
    camera.updateProjectionMatrix();controls.update();draw();
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    renderer.setSize(width,height,false);camera.aspect=width/height;
    frame();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  controls.addEventListener('change',draw);resize();
  function showTool(tool){
      if(tool==='tighten')tool='driver';
      if(['unlock','lock','plug','unplug','battery','supply','hdmi','sodimm','insert'].includes(tool))tool='pin';
      if(['seat','lift','close','snap'].includes(tool))tool='pry';
      for(const {tool:id,m} of extra)m.visible=tool===id;
      tip.visible=!['pin','meter'].includes(tool);
      handle.visible=tool!=='meter';
      tip.scale.x=tool==='pry'?3:1;
      handle.material.color.set(tool==='meter'?gold:teal);
      instrument.visible=!['test','esd','service'].includes(tool);
  }
  const ray=new T.Raycaster();
  let raf,settle;

  return {
    center(){frame();},
    inspect(el,x,y){
      lens=el;
      const rect=canvas.getBoundingClientRect();
      if(x!=null){px=(x-rect.left)/rect.width;py=(y-rect.top)/rect.height;}
      draw();
    },
    xray(on){
      for(const layer of [lid,shield,ribbon])layer.traverse(m=>{
        if(!m.material)return;
        m.material.transparent=on;m.material.opacity=on?.12:1;
        m.material.depthWrite=!on;m.material.needsUpdate=true;
      });
      draw();
    },
    clip(i){clips[i].rotation.z=i?-.9:.9;draw();},
    focus(step){
      if(!['meter','diagnosis'].includes(step)&&probes.some(p=>p.visible)){probes.forEach(p=>p.visible=false);draw();}
      const closeUp=!['esd','driver','pry','close','tighten','snap','test'].includes(step);
      if(zoomed!==closeUp){zoomed=closeUp;frame();}
    },
    probe(i){probes[i].visible=true;draw();},
    drag(x,y,index,angle=0,probe=null){
      if(action==='esd')return;
      instrument.scale.setScalar(zoomed?.68:1);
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
          if(action==='sodimm')return clips[index].position.clone();
    if(action==='meter'){
            for(const d of extra)d.m.visible=false;
            tip.visible=handle.visible=true;
            handle.material.color.set(probe===1?0xe84541:dark);
          }
          instrument.position.copy(point);
          instrument.rotation.y=angle;
        }
      }
      draw();
    },
    mark(tool,buttons){
      if(tool){
        if(settle){settle();settle=null;}
        cancelAnimationFrame(raf);instrument.visible=false;
        if(!['esd','driver','pry','tighten','snap','test'].includes(tool))lid.visible=false;
      }
      action=tool;markers=buttons;draw();
    },
    release(i,install){screws[i].visible=install;draw();},
    animate(tool,instant=false) {

      if(tool==='sodimm')memory.rotation.x=-.42;
      if(tool==='insert'){
        clips.forEach(m=>m.rotation.z=0);
        memory.rotation.set(0,0,0);
      }
      if(tool==='esd')strap.visible=true;
      if(tool==='unlock'||tool==='lock')latch.rotation.z=tool==='unlock'?side*1.25:0;
      // Finish any interrupted tween before starting the next operation.
      if(settle){settle();settle=null;}
      let movePlug;
      if(tool==='supply'||tool==='battery'||tool==='hdmi'||(tool==='service'&&[0,4].includes(caseId))){
        const startZ=plug.position.z,endZ=tool==='service'||tool==='hdmi'?tz:tz-.68;
        movePlug=t=>{
          plug.position.z=startZ+(endZ-startZ)*t;
          plug.position.y=ty+.16+.24*Math.sin(t*Math.PI);
          if(tool==='hdmi')plug.rotation.y=.42*(1-t);
        };
        settle=()=>movePlug(1);
      }
      if(tool==='unplug'||tool==='plug'){
        ribbon.visible=true;
        settle=()=>{ribbon.visible=tool==='plug';bend(0);ribbon.position.copy(jack.position);};
      }
      if(tool==='lift'||tool==='seat'){
        shield.visible=true;
        settle=()=>{shield.visible=tool==='seat';shield.position.y=level;};
      }
      if(tool==='close'){lid.position.set(0,0,0);lid.visible=true;}
      if(tool==='test')strap.visible=false;
      if(tool!=='meter')probes.forEach(p=>p.visible=false);
      if(tool==='brush')dust.forEach(m=>m.visible=false);
      if(['service','paste','pin','brush','insert'].includes(tool)){
        damage.visible=false;indicator.rotation.y=0;module.material.color.set(teal);
        indicator.material.color.set(0xb2ffb5);
      }
      if(tool==='meter')indicator.material.color.set(0xff6944);
      cancelAnimationFrame(raf);
      const start=performance.now(), opening=['driver','pry'].includes(tool);
      if(instant){
        if(settle){settle();settle=null;}
        if(['driver','pry'].includes(tool))lid.visible=false;
        instrument.visible=false;return;
      }
      if(tool==='meter'||tool==='test'||tool==='snap'||tool==='tighten'||tool==='close'){
        instrument.visible=false;draw();return;
      }
      if(!opening&&tool!=='esd')lid.visible=false;
      showTool(tool);
      instrument.scale.setScalar(zoomed?.68:1);
      const connector=['unlock','lock','unplug','plug'].includes(tool);
      function tick(now) {
        const k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/600);
        instrument.position.set(opening?w/2-.34:tx+(tool==='brush'?Math.sin(k*12):0), (opening?top+.15:ty+.22)+Math.abs(k-.5)*2,opening?d/2-.34:tz);
        if(movePlug){movePlug(k);instrument.position.copy(plug.position);instrument.position.y+=.1;}
        if(connector)instrument.position.set(jack.position.x,level+.2+Math.sin(k*Math.PI)*.3,tz);
        if(tool==='paste')instrument.position.y=ty+.17+(1-k)*.9;
        instrument.rotation.y=tool==='driver'?k*18:connector?Math.sin(k*Math.PI)*.48:0;
        if(opening){lid.position.y=k*2;lid.position.x=k*w;lid.visible=k<1;}
        if(tool==='unplug'||tool==='plug'){
          const t=tool==='unplug'?k:1-k;
          bend(t);ribbon.position.y=level+t*.58;
          ribbon.position.x=jack.position.x-side*t*.43;
          instrument.position.copy(ribbon.position);instrument.position.y+=.22;
        }
        if(tool==='lift'||tool==='seat')shield.position.y=level+1.6*(tool==='lift'?k:1-k);
        if(k===1){instrument.visible=false;if(settle){settle();settle=null;}}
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
