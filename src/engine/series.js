import {guideArrow} from './guideArrow.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createRenderer,addStudio} from './scene.js';

export function seriesScene(canvas,item,pick){
  const renderer=createRenderer(canvas),scene=new T.Scene();
  renderer.shadowMap.enabled=false;addStudio(scene,renderer);
  const camera=new T.PerspectiveCamera(35,1,.05,130),orbit=new OrbitControls(camera,canvas);
  const phone=['phone','tablet','handheld'].includes(item.type),compact=['mini','console'].includes(item.type),game=item.type==='gaming';
  const handheld=item.type==='handheld',tablet=item.type==='tablet';
  const tower=item.type==='desktop',surface=item.shell==='sl15';
  const layer=i=>tower?[0,1,2,3,5,2,2,3][i]:surface?[0,0,3,1,-2][i]:i;
  const direction=i=>surface&&i===4?-1:1;
  const w=tower?9:handheld?9:tablet?6.4:phone?4.4:compact?8:10,d=tower?10:handheld?5:phone?9:compact?8:6.6;
  const dark=0x182434,steel=0xb9c5d0,gold=0xd38938;
  const arrow=guideArrow(scene);
  // Nominal case width and height (mm), finish and rear lens layout.
  const profile={
    A2221:[75.7,150.9,0x9cc8ac,'pair'],A2215:[71.4,144,0x626d63,'triple'],A3102:[70.6,146.6,0x48566a,'triple'],
    'SM-S901B':[70.6,146,0x8c9f90,'line'],'SM-S911B':[70.9,146.3,0x777f68,'line'],'SM-S921B':[70.6,147,0x686481,'line'],
    'SM-S928B':[79,162.3,0x98958d,'line'],A2403:[71.5,146.7,0x345373,'pair'],
    A2633:[71.5,146.7,0x8cabc3,'diagonal'],A2882:[71.5,146.7,0xc3bddc,'diagonal'],
    A3090:[71.6,147.6,0xb3cdd3,'diagonal'],A3287:[71.6,147.6,0x627bea,'pair'],
    A2638:[71.5,146.7,0x899db1,'triple'],A2890:[71.5,147.5,0x675b74,'triple'],A3106:[76.7,159.9,0x938e82,'triple']
  }[item.code];
  const groups=Array.from({length:item.builder?21:tower?8:5},()=>new T.Group());
  scene.add(...groups);
  function box(i,x,y,z,a,b,c,color){
    const m=new T.Mesh(new RoundedBoxGeometry(a,b,c,2,.085),new T.MeshStandardMaterial({color,roughness:.32,metalness:color===steel ? .78:.28}));
    groups[i].add(m);m.position.set(x,y,z);return m;
  }
  box(0,0,0,0,w,.32,d,steel);
  box(0,0,.17,0,w-.24,.07,d-.25,dark);
  if(surface){
    // Layer study: display, removable SSD, keyboard deck, feet.
    box(0,0,.28,1.55,8,.18,2.5,dark);
    box(0,0,.29,-1.45,8,.2,2.45,0x156353);
    box(1,0,.55,-3.2,w,.25,6.5,steel).rotation.x=1.52;
    box(1,0,.57,-3.04,w-.25,.06,6.24,dark).rotation.x=1.52;
    groups[1].children.forEach(part=>part.position.y+=3.08);
    box(3,-3,.55,-1.4,.85,.16,1.28,0x20446d);
    box(3,-3,.64,-1.4,.66,.04,.78,steel);
    box(2,0,.87,0,w,.2,d,steel);
    for(let r=0;r<6;r++)for(let k=0;k<14;k++)box(2,(k-6.5)*.55,1,-2.55+r*.55,.49,.08,.45,dark);
    box(2,0,1,1.92,3,.05,1.9,0x98a7b8);
    for(const x of [-4.4,4.4])for(const z of [-2.8,2.8])box(4,x,-.21,z,.5,.15,.45,dark);
  }else if(tower){
    // Tower on its side, service panel facing the camera.
    const office=item.layout==='office',gaming=item.layout==='gaming';
    for(const x of [-4.38,4.38])box(0,x,1.45,0,.18,2.9,9.8,dark);
    for(const z of [-4.83,4.83])box(0,0,1.45,z,8.7,2.9,.15,dark);
    box(1,-.9,.43,-.91,6.35,.19,7.1,office?0x126455:0x20354b);
    box(1,-1.45,.62,-2.08,1.95,.19,1.9,steel);
    for(let i=0;i<12;i++)box(1,-3.7+i*.27,.63,-4.03,.18,.21,.36,steel);
    for(let i=0;i<3;i++)box(1,-1,.62,.44+i*.91,4.92,.28,.18,dark);
    for(let i=0;i<4;i++)box(1,.36+i*.38,.66,-2.12,.22,.23,3.26,dark);
    for(let i=0;i<(gaming?4:2);i++){
      const x=.36+i*(gaming ? .38:.76);
      box(5,x,1.05,-2.12,.16,.95,3.12,office?0x167957:dark);
      box(5,x,1.54,-2.12,.17,.06,3.1,gaming?0x49d1cf:steel);
    }
    box(2,2.98,.66,2,1.84,.66,2.88,steel);
    box(2,2.98,1.01,2,1.45,.06,2.29,dark);
    box(6,-1.97,1.41,3.72,4.33,2.1,1.81,0x313f52);
    for(let i=0;i<17;i++)box(6,-3.85+i*.23,2.47,3.7,.12,.04,1.24,dark);
    function rotor(id,x,y,z,r){
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7;
        box(id,x+Math.sin(a)*r*.61,y,z+Math.cos(a)*r*.61,r*.14,.2,r*.76,0x344659).rotation.y=a+.42;
      }
      box(id,x,y,z,r*.51,.26,r*.51,steel);
    }
    for(let i=0;i<11;i++)box(3,-2.45+i*.2,1.13,-2.09,.09,.82,2.04,steel);
    rotor(3,-1.45,1.7,-2.09,1.05);
    if(!office){
      box(7,-.85,1.35,1.07,5.98,.81,1.83,dark);
      for(const x of [-2.65,-.84,.97])rotor(7,x,1.88,1.06,.83);
      box(7,-.85,1.54,2.01,5.7,.11,.08,gaming?0x41dfba:gold);
    }
    box(4,0,3.05,0,w,.17,d,office?steel:dark);
    for(let i=0;i<14;i++)box(4,-3.4+i*.29,3.15,-2,.1,.04,2.2,0x526477);
    if(item.builder){
      for(const x of [-3.8,2])for(const z of [-4.1,2.3])box(8,x,.31,z,.2,.23,.2,gold);
      box(9,-1.45,.76,-2.08,1.62,.15,1.56,steel);
      box(10,-1.45,.85,-2.08,.52,.045,.54,0xe4ecee);
      const line=(id,color,...coords)=>{
        const path=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)));
        groups[id].add(new T.Mesh(new T.TubeGeometry(path,32,.075,8,false),new T.MeshStandardMaterial({color})));
        for(const [x,y,z] of [coords[0],coords.at(-1)])box(id,x,y,z,.33,.24,.36,color);
      };
      line(11,0x46b3bb,[.16,1.18,3.68],[3.94,1,3.8],[3.93,1,-1.3],[2.12,.87,-1.3]);
      line(12,0xe4a355,[-3.99,1.6,3.27],[-4.1,1.83,-1],[-4.08,1.39,-3.84],[-3.1,.97,-3.63]);
      line(13,0xdacc92,[-.54,1.61,-2.05],[-.24,1.63,-3.47],[.12,.86,-3.94]);
      line(14,0x9574cd,[4.18,1.66,4.5],[1.76,1.22,4.03],[1.73,.82,2.28]);
      line(15,0xfe5b50,[1.9,.76,2.1],[2.12,1.35,2.65],[2.57,1,2.65]);
      line(16,0x669de0,[.16,1.72,3.87],[2.85,1.24,3.39],[3.09,1,2.65]);
      for(const i of [0,1])line(17+i,0xff8925,[.1,1.87+i*.31,3.04],[.84+i*.39,2.34,2.66],[.84+i*.39,1.66,1.87]);
      line(19,0x447cd8,[-4.49,1.36,1.1],[-5.8,1.26,.9],[-6.1,.7,-2.15]);
      line(20,0x404854,[-4.48,1.31,3.6],[-5.7,.6,3.94],[-6.7,.6,3.58]);
      line(3,0x219cb9,[-1.4,1.87,-2],[1.4,2.1,-3.2],[3.5,2,-3.6]);
      line(3,0x2269b6,[-1.7,1.87,-2],[.7,2,-1.4],[3.5,2,-.7]);
      box(3,3.5,1.5,-2.1,1.1,.8,3.8,dark);
      // Transparent window keeps installed components visible after closing the case.
      groups[4].children[0].material.setValues({transparent:true,opacity:.15,depthWrite:false});
    }
  }else if(compact){

    const mini=item.type==='mini';
    const xbox=item.brand==='Microsoft',pro=item.name.includes('Pro');
    if(!mini){
      if(item.name.startsWith('PlayStation 5')){
        for(const side of [-1,1]){
          for(let i=0;i<12;i++){
            const t=(i-5.5)/5.5;
            box(4,side*(3.68+.34*t*t),2.06+.23*t*t,t*3.74,.66,.22,.73,0xe1e6f1).rotation.x=-.12*t;
          }
          box(4,side*3.23,2,0,.05,.04,7.4,0x4f94fe);
        }
      }
      if(item.name==='Xbox Series S'){
        const vent=new T.Mesh(new T.CylinderGeometry(2.32,2.32,.13,64),new T.MeshStandardMaterial({color:0x11161f}));
        vent.position.set(-.95,2.06,0);groups[4].add(vent);
        for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++)if(j*j+k*k<=29)box(4,-.95+j*.38,2.13,k*.38,.14,.02,.14,0x363e4c);
      }
      for(let j=0;j<2;j++)box(0,1.9+j*.8,.35,4.02,.55,.18,.08,0x060911);

      for(let i=0;i<(pro?3:2);i++)box(0,-3.8,.38+i*.38,0,.32,.3,7.75,xbox?dark:steel);
      if(item.name.includes('PlayStation'))box(2,-.35,.78,2.39,3.44,.5,1.43,steel);
      if(xbox&&item.name!=='Xbox Series S')for(let i=0;i<10;i++)box(4,-3+i*.65,2.01,0,.21,.06,5.8,0x236756);
    }
    box(1,0,.36,0,7.35,.24,7.35,0x126455);
    for(let i=0;i<14;i++)box(1,-3+i*.45,.59,2.94,.32,.2,.6,dark);
    box(1,-1,.6,-.5,2,.3,2,steel);
    box(2,2.48,.72,-.35,1.48,.35,4.4,0x244562);
    for(let i=0;i<4;i++)box(2,2.48,.96,-1.9+i,.92,.21,.78,dark);
    for(let i=0;i<21;i++){
      const a=i*2*Math.PI/21;
      box(3,-1+1.35*Math.sin(a),1.21,-.5+1.35*Math.cos(a),.2,.48,1.8,dark).rotation.y=a+.34;
    }
    box(3,-1,1.21,-.5,1,.5,1,steel);
    for(let i=0;i<15;i++)box(3,-3.22+i*.3,1.15,-3.15,.12,.76,.62,gold);
    box(4,0,1.85,0,w,.28,d,mini?steel:item.name==='Xbox Series S'?0xeeeeee:dark);
  }else if(handheld){
    box(1,-1.5,.4,0,4.55,.24,4.32,0x146755);
    box(2,2,.49,0,3,.4,4.21,dark);
    for(const side of [-1,1])box(0,side*4.94,.14,0,.94,.72,5,side>0?0xe64642:0x20aadd);
    for(let i=0;i<15;i++){
      const a=i*2*Math.PI/15;
      box(3,-2+.61*Math.sin(a),.72,.61*Math.cos(a),.13,.3,1.05,dark).rotation.y=a+.28;
    }
    box(4,0,1,0,w,.2,d,dark);
  }else{
  box(1,0,.32,phone?-2.75:-1.4,w-.45,.18,phone?2.94:3.22,0x116352);
  for(let i=0;i<10;i++)box(1,(i%5-2)*.54,.49,(phone?-2.96:-2.2)+Math.floor(i/5)*.62,.42,.15,.47,dark);
  box(1,0,.62,phone?-3:-1.86,1.15,.14,1.1,steel);
  box(2,0,.42,phone?1.08:1.71,phone?3.62:7.55,.39,phone?4.55:2.4,dark);
  if(phone){
    const layout=profile?.[3];
    if(profile){
      for(const side of [-1,1]){
        box(0,side*2.19,.48,0,.08,.74,8.68,steel);
        box(0,side*2.245,.47,-1.05,.065,.26,side===1?1.05:.66,dark);
      }
      for(let j=-5;j<=5;j++)if(Math.abs(j)>1)box(0,j*.29,.43,4.51,.12,.11,.06,dark);
      if(item.name.startsWith('iPhone')){
        const coil=new T.Mesh(new T.TorusGeometry(1.26,.062,8,48),new T.MeshStandardMaterial({color:0xbf7644}));
        coil.rotation.x=Math.PI/2;coil.position.set(0,.84,.49);groups[4].add(coil);
      }
    }
    const cameras=tablet?1:item.name.startsWith('iPhone')&&!item.name.includes('Pro')?2:3;
    for(let i=0;i<cameras;i++){
      const lens=new T.Mesh(new T.CylinderGeometry(.4,.4,.57,32),new T.MeshStandardMaterial({color:dark,metalness:.65}));
      const side=layout==='diagonal'&&i===1||layout==='triple'&&i===2;
      const x=side?-.46:-1.38,z=layout==='triple'&&side?-3.26:-3.73+i*.93;
      lens.position.set(x,.77,z);groups[3].add(lens);
      box(3,x,1.06,z,.32,.07,.32,0x35518a);
      if(profile){
        const ring=new T.Mesh(new T.CylinderGeometry(.421,.421,.18,32),new T.MeshStandardMaterial({color:steel,metalness:.8}));
        ring.position.set(x,1.14,z);groups[4].add(ring);
        const glass=lens.clone();glass.scale.set(.91,.18,.91);glass.position.y=1.23;groups[4].add(glass);
      }
    }
    box(1,0,.34,3.86,3.8,.24,.75,0x146755);
    box(1,0,.48,4.28,.84,.27,.4,steel);
    box(2,.85,.73,1.05,.35,.06,5.6,gold);
  }else{
    if(item.shell==='air'){
      box(3,0,.68,-1.58,7.6,.13,1.72,dark);
      for(const x of [-4.42,4.42])box(3,x,.6,.56,.55,.25,4.4,0x34383d);
    }else for(const x of game?[-3.45,3.45]:[-3.45]){
      for(let i=0;i<21;i++){
        const a=i*Math.PI*2/21;
        box(3,x+.65*Math.sin(a),.61,-1.5+.65*Math.cos(a),.12,.35,.92,dark).rotation.y=a+.36;
      }
      box(3,x,.61,-1.5,.55,.42,.55,steel);
      box(3,x*.53,.78,-2.44,3.8,.14,.28,gold);
    }
    if(item.shell!=='air'){
    box(1,1.86,.49,-1.38,.68,.16,2.22,0x134f88);
    for(let i=0;i<3;i++)box(1,1.86,.62,-2+i*.63,.54,.12,.5,dark);
    }
    for(let i=-1;i<=1;i++)box(2,i*2.47,.65,1.71,2.35,.07,2.23,0x304154);
  }
  if(item.name.includes('Ultra')){
    const extra=new T.Mesh(new T.CylinderGeometry(.28,.28,.44,32),new T.MeshStandardMaterial({color:dark}));
    extra.position.set(-.43,.76,-3.62);groups[3].add(extra);
  }
  for(let j=0;j<18;j++)box(1,(j-8.5)*.17,.44,phone?-1.52:-.35,.085,.06,.21,gold);
  if(item.shell?.startsWith('hp')){
    box(4,0,1.02,-.48,w,.17,d-1.1,dark);
    box(2,0,1.02,2.8,w-.3,.25,.93,0x343b46);
  }else box(4,0,1.02,0,w,.17,d,profile?.[2]??(game?0x253242:0x81919e));
  }
  const chip=groups[1].children[1]||groups[1].children[0];
  const ratio=tower||compact||tablet||handheld?1:Number(item.size)/(phone?6.2:15.6);
  groups.forEach(g=>g.scale.set(profile?profile[0]/71:ratio,1,profile?profile[1]/146:ratio));
  const draw=()=>renderer.render(scene,camera);
  const resize=()=>{
    const a=canvas.clientWidth,b=canvas.clientHeight;if(!a||!b)return;
    renderer.setSize(a,b,false);camera.aspect=a/b;
    camera.position.set(.28,1,.56).normalize().multiplyScalar(Math.max(tower?29:surface?27:21,22/camera.aspect));
    orbit.target.set(0,tower?2.6:surface?2.7:1,0);camera.updateProjectionMatrix();orbit.update();draw();
  };
  orbit.addEventListener('change',draw);
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  if(pick){
    let start;
    canvas.onpointerdown=e=>{start=[e.clientX,e.clientY];};
    canvas.onpointerup=e=>{
      if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;
      const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
      ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera);
      const hit=ray.intersectObjects(groups.filter(g=>g.visible),true).find(h=>h.object.visible);
      if(hit)pick(groups.indexOf(hit.object.parent));
    };
  }
  let frame,lastTarget,manual=false;
  orbit.addEventListener("start",()=>{manual=true;});
  return {
    snapshot(){draw();return canvas;},
    fit:()=>{manual=true;resize();},
    guide(spread,removed,target,reverse,follow=true,levels={}){
      cancelAnimationFrame(frame);
      const start=performance.now();
      const moves=groups.map((g,i)=>{
        const out=removed.includes(i),ghost=out&&target===i&&reverse;
        const height=layer(i)*spread*(levels[i]??100)/100;
        const initial=g.visible?g.position.y:height+4*direction(i);
        const end=ghost?height+direction(i):out?height+5*direction(i):height;
        const show=!out||ghost;
        const visible=g.visible;
        g.children.forEach(mesh=>{
          const material=mesh.material;
          material.emissive.set(i===target?0x00766a:0);
          material.transparent=ghost;material.opacity=ghost?.55:1;material.depthWrite=!ghost;
        });
        return k=>{
          g.visible=show||(visible&&k<1);
          g.position.y=initial+(end-initial)*k;
        };
      });
      if(target!==lastTarget)manual=false;
      const focus=follow&&target!==lastTarget&&groups[target];
      lastTarget=target;
      if(focus){
        const bounds=new T.Box3().setFromObject(focus);
        if(!bounds.isEmpty()){
          const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
          const level=layer(target)*spread*(levels[target]??100)/100;
          center.y+=level-focus.position.y+(reverse?direction(target):0);
          const from=orbit.target.clone(),offset=camera.position.clone().sub(from);
          const distance=Math.max(10,2.1*Math.max(size.x/camera.aspect,size.z,size.y));
          const end=surface?new T.Vector3(.25,target===1?.35:direction(target),target===1?1:.72).setLength(distance):offset.clone().setLength(distance);
          moves.push(k=>{
            if(manual)return;
            orbit.target.lerpVectors(from,center,k);
            camera.position.lerpVectors(offset,end,k).add(orbit.target);
            orbit.update();
          });
        }
      }
      arrow(null);
      if(groups[target]){
        const center=new T.Box3().setFromObject(groups[target]).getCenter(new T.Vector3());
        center.y+=layer(target)*spread*(levels[target]??100)/100-groups[target].position.y;
        moves.push(k=>arrow(center,new T.Vector3(0,direction(target),0),1.6,reverse,k));
      }
      function tick(now){
        const k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/400);
        moves.forEach(move=>move(k*k*(3-2*k)));draw();
        if(k<1)frame=requestAnimationFrame(tick);
      }
      tick(start);
    },
    assemble(state,spread,animate){
      arrow(null);
      cancelAnimationFrame(frame);
      const names=['chassis','board','disk','cooler','panel','ram','psu','gpu','posts','cpu','paste','atx','eps','fan','front','sata','power','pci','pci2','monitor','ac'];
      const p=state.parts;
      groups[3].children.slice(-7).forEach(m=>m.visible=!!state.water);
      groups[5].children.forEach((m,i)=>{if(i%2)m.material.color.set(state.rgb||'#49d1cf');});
      for(const g of groups.slice(11,19))g.children[0].material.transparent=true,g.children[0].material.opacity=state.tidy?.25:1;
      groups[7].scale.x=[.68,.86,1][p.gpu];
      groups[3].scale.y=p.cooler?1.15:1;
      groups[9].children[0].material.color.set(p.cpu===2?0x5aa7cc:0xb9bfc8);
      groups[1].children[0].material.color.set([0x126455,0x20354b,0x25598c][p.board]);
      groups[5].children.forEach((m,i)=>m.visible=p.ram===3||[2,3,6,7].includes(i));
      groups[2].scale.set(p.disk ? .5:1,1,p.disk ? .75:1);
      groups[2].position.set(p.disk?-3.03:0,0,p.disk?-2.29:0);
      const start=performance.now();
      const tick=now=>{
        const t=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(1,(now-start)/480):1;
        groups.forEach((group,i)=>{
          group.visible=state.installed.includes(names[i]);
          group.position.y=([0,1,2,3,5,2,2,3,0,1.6,2][i]||0)*spread;
          if(names[i]===animate)group.position.y+=3*(1-t)**2;
        });
        draw();
        if(t<1)frame=requestAnimationFrame(tick);
      };
      tick(start);
    },
    update(spread,hidden,damage,heat){
      groups.forEach((g,i)=>{g.visible=!hidden.has(i);g.position.y=layer(i)*spread;});
      groups[1].children[0].material.color.set(damage===2?0xad5924:damage===1?0x148ac4:0x116352);
      groups[4].rotation.z=damage===3 ? .09:0;
      chip.material.emissive.setRGB(Math.max(0,heat-40)/60,.02,0);
      draw();
    },
    close(){
      canvas.onpointerdown=canvas.onpointerup=null;cancelAnimationFrame(frame);observer.disconnect();orbit.dispose();scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
      scene.environment.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
