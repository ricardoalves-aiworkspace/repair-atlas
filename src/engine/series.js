import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createRenderer,addStudio} from './scene.js';

export function seriesScene(canvas,item){
  const renderer=createRenderer(canvas),scene=new T.Scene();
  renderer.shadowMap.enabled=false;addStudio(scene,renderer);
  const camera=new T.PerspectiveCamera(35,1,.05,130),orbit=new OrbitControls(camera,canvas);
  const phone=item.type==='phone',game=item.type==='gaming';
  const w=phone?4.4:10,d=phone?9:6.6;
  const dark=0x182434,steel=0xb9c5d0,gold=0xd38938;
  const groups=Array.from({length:5},()=>new T.Group());
  scene.add(...groups);
  function box(i,x,y,z,a,b,c,color){
    const m=new T.Mesh(new RoundedBoxGeometry(a,b,c,2,.085),new T.MeshStandardMaterial({color,roughness:.32,metalness:color===steel ? .78:.28}));
    groups[i].add(m);m.position.set(x,y,z);return m;
  }
  box(0,0,0,0,w,.32,d,steel);
  box(0,0,.17,0,w-.24,.07,d-.25,dark);
  box(1,0,.32,phone?-2.75:-1.4,w-.45,.18,phone?2.94:3.22,0x116352);
  for(let i=0;i<10;i++)box(1,(i%5-2)*.54,.49,(phone?-2.96:-2.2)+Math.floor(i/5)*.62,.42,.15,.47,dark);
  box(1,0,.62,phone?-3:-1.86,1.15,.14,1.1,steel);
  box(2,0,.42,phone?1.08:1.71,phone?3.62:7.55,.39,phone?4.55:2.4,dark);
  if(phone){
    for(let i=0;i<3;i++){
      const lens=new T.Mesh(new T.CylinderGeometry(.4,.4,.57,32),new T.MeshStandardMaterial({color:dark,metalness:.65}));
      lens.position.set(-1.38,.77,-3.73+i*.9);groups[3].add(lens);
      box(3,-1.38,1.06,-3.73+i*.9,.32,.07,.32,0x35518a);
    }
    box(1,0,.34,3.86,3.8,.24,.75,0x146755);
    box(1,0,.48,4.28,.84,.27,.4,steel);
    box(2,.85,.73,1.05,.35,.06,5.6,gold);
  }else{
    for(const x of game?[-3.45,3.45]:[-3.45]){
      for(let i=0;i<21;i++){
        const a=i*Math.PI*2/21;
        box(3,x+.65*Math.sin(a),.61,-1.5+.65*Math.cos(a),.12,.35,.92,dark).rotation.y=a+.36;
      }
      box(3,x,.61,-1.5,.55,.42,.55,steel);
      box(3,x*.53,.78,-2.44,3.8,.14,.28,gold);
    }
    box(1,1.86,.49,-1.38,.68,.16,2.22,0x134f88);
    for(let i=0;i<3;i++)box(1,1.86,.62,-2+i*.63,.54,.12,.5,dark);
    for(let i=-1;i<=1;i++)box(2,i*2.47,.65,1.71,2.35,.07,2.23,0x304154);
  }
  if(item.code==='SM-S928B'){
    const extra=new T.Mesh(new T.CylinderGeometry(.28,.28,.44,32),new T.MeshStandardMaterial({color:dark}));
    extra.position.set(-.43,.76,-3.62);groups[3].add(extra);
  }
  for(let j=0;j<18;j++)box(1,(j-8.5)*.17,.44,phone?-1.52:-.35,.085,.06,.21,gold);
  box(4,0,1.02,0,w,.17,d,game?0x253242:0x81919e);
  const ratio=Number(item.size)/(phone?6.2:15.6);
  groups.forEach(g=>g.scale.set(ratio,1,ratio));
  const draw=()=>renderer.render(scene,camera);
  const resize=()=>{
    const a=canvas.clientWidth,b=canvas.clientHeight;if(!a||!b)return;
    renderer.setSize(a,b,false);camera.aspect=a/b;
    camera.position.set(.28,1,.56).normalize().multiplyScalar(Math.max(21,18/camera.aspect));
    orbit.target.set(0,1,0);camera.updateProjectionMatrix();orbit.update();draw();
  };
  orbit.addEventListener('change',draw);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {
    update(spread,hidden,damage,heat){
      groups.forEach((g,i)=>{g.visible=!hidden.has(i);g.position.y=i*spread;});
      groups[1].children[0].material.color.set(damage===2?0xad5924:damage===1?0x148ac4:0x116352);
      groups[4].rotation.z=damage===3 ? .09:0;
      groups[1].children[11].material.emissive.setRGB(Math.max(0,heat-40)/60,.02,0);
      draw();
    },
    close(){
      observer.disconnect();orbit.dispose();scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      scene.environment.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
