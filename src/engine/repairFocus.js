// Isolated reference modules for photo steps. These are shape cues, not a
// device layout: no part locations, measurements or fastener counts are inferred.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {box, rbox, cyl, flat, rrShape, rrHole} from './builders.js';
import {createRenderer} from './scene.js';

const tau=Math.PI*2;
const position=(obj,x,y,z)=>{obj.position.set(x,y,z);return obj;};
function makeModule(kind,model){
  const group=new T.Group();
  const phone=['phone','tablet'].includes(model.type);
  const portable=model.type==='handheld';
  const laptop=['laptop','gaming'].includes(model.type)||!!model.parts;
  const xbox=model.name?.startsWith('Xbox');
  const material=(color,metalness=.12,roughness=.43)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const charcoal=material(0x253248),black=material(0x101923),rubber=material(0x495769,.08,.73);
  const steel=material(0xafc2d2,.56,.27),edge=material(0xe7f1ff,.45,.2),pad=material(0x17b6a5);
  const pcb=material(0x146458),ink=material(0x032945),glass=material(0x16467d,.34,.15);
  const gold=material(0xf9b64c,.42,.33),amber=material(0xca652d,.27,.44),ivory=material(0xdce6ed);
  const add=mesh=>{group.add(mesh);return mesh;};
  const slab=(w,h,d,m,x=0,y=0,z=0,r=.07)=>add(rbox(w,h,d,r,m,x,y,z));
  const strip=(w,h,d,m,x,y,z)=>add(box(w,h,d,m,x,y,z));
  const disc=(radius,h,m,x=0,y=0,z=0)=>add(cyl(radius,h,m,x,y,z,48));
  function rim(radius,tube,m,x,y,z){
    const mesh=position(new T.Mesh(new T.TorusGeometry(radius,tube,8,52),m),x,y,z);
    mesh.rotation.x=Math.PI/2;
    return add(mesh);
  }
  function panel(w,h,d,r,m,y=0,wall=0){
    const shape=rrShape(w,d,r);
    if(wall)shape.holes.push(rrHole(w-wall*2,d-wall*2,Math.max(.02,r-wall)));
    return add(flat(shape,h,m,y));
  }
  function wire(points,radius,m){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return add(new T.Mesh(new T.TubeGeometry(path,36,radius,8,false),m));
  }
  function contacts(n,pitch,x,y,z,length=.3){
    for(let i=0;i<n;i++)strip(pitch*.56,.025,length,gold,x+pitch*(i-(n-1)/2),y,z);
  }
  function mount(x,y,z){
    disc(.145,.045,gold,x,y,z);
    disc(.087,.05,black,x,y+.004,z);
  }
  function flex(x,y,z,length=1.2,width=.87){
    slab(width,.05,length,amber,x,y,z);
    strip(width+.02,.03,.46,ink,x,y+.04,z+length/2-.22);
    contacts(8,width/9,x,y+.066,z+length/2-.2);
  }
  function chip(x,y,z,w=1,d=.9){
    strip(w+.08,.04,d+.08,steel,x,y,z);
    slab(w,.14,d,black,x,y+.08,z,.03);
    disc(.04,.02,ivory,x-w*.34,y+.154,z+d*.32);
  }
  function cells(){
    const n=laptop?4:1,w=laptop?7:phone?3.45:4.6,d=phone?5:2.6;
    slab(w+.12,.31,d+.16,black,0,0,0,.16);
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*w/n;
      slab(w/n-.06,.38,d,charcoal,x,.075,0,.12);
      strip(w/n-.16,.026,.15,black,x,.27,-d/2+.17);
    }
    const x=laptop?-.85:0;
    // Raised polarity marks and label bars.
    for(const a of [-1,1]){
      strip(.24,.02,.048,ivory,x+a*.42,.28,-.55);
      if(a>0)strip(.048,.02,.24,ivory,x+a*.42,.28,-.55);
    }
    for(let i=0;i<6;i++)strip(i===5?.73:1.13,.013,i===0?.17:.046,i===0?pad:steel,x,.28,-.14+i*.148);
    flex(w*.35,.08,d/2+.33,1);
    if(phone)for(const side of [-1,1])slab(.52,.06,.46,ivory,.63*side,-.09,d/2+.1);
  }
  function lens(x,z,r=.61){
    disc(r,.45,charcoal,x,.42,z);rim(r*.89,.05,edge,x,.65,z);
    disc(r*.82,.1,black,x,.67,z);rim(r*.6,.029,rubber,x,.73,z);
    disc(r*.48,.08,glass,x,.72,z);
    disc(r*.23,.05,ink,x,.75,z);
    disc(r*.08,.024,edge,x-r*.26,.767,z-r*.22);
  }
  function housing(display=false){
    const w=phone?3.35:laptop?7:6,d=phone?6.85:laptop?4.5:portable?2.9:5;
    const r=phone?.37:.16;
    panel(w,.19,d,r,steel);
    panel(w-.075,.08,d-.075,r-.03,display?black:xbox?charcoal:ivory,.185);
    if(display){
      panel(w-.3,.02,d-.31,r*.63,ink,.265);
      const island=slab(phone?.72:.38,.035,.16,black,0,.29,-d/2+.26);
      island.scale.z=phone?1:.72;
      disc(.032,.032,glass,0,.294,-d/2+.26);
      flex(.5,.01,d/2+.4,1.15);
    }else if(phone){
      const iphone=model.name.startsWith('iPhone'),pro=model.name.includes('Pro');
      for(let i=0;i<(iphone&&!pro?2:3);i++){
        const offset=iphone&&(pro?i===2:i===1&&!/12|16/.test(model.name));
        const x=offset?-.44:-1.12,z=-2.73+(offset&&pro?.34:i*.72);
        disc(.33,.14,black,x,.325,z);rim(.314,.036,steel,x,.402,z);disc(.2,.04,ink,x,.396,z);
      }
      for(const a of [-1,1])slab(.07,.09,.65,steel,a*w/2,.1,-.95);
    }else if(!laptop){
      for(let i=0;i<16;i++)slab(.075,.022,d*.41,xbox?black:charcoal,-w*.37+i*.144,.275,0);
    }
  }
  function circuit(){
    const w=phone?4.7:6.4,d=phone?2.25:4.4;
    slab(w,.16,d,pcb);
    for(const x of [-1,1])for(const z of [-1,1])mount(x*(w/2-.24),.09,z*(d/2-.24));
    for(let i=0;i<7;i++){
      strip(1.65,.022,.019,pad,-.12,.09,-.51+i*.094);
      strip(.016,.021,.68,pad,.7+i*.1,.09,-.18+i*.09);
    }
    chip(-1,.12,0,1.29,1.2);chip(1.44,.12,.19,.82,.63);
    for(let i=0;i<9;i++)strip(.093,.085,.18,i%3?gold:ivory,-1.52+i*.18,.136,.81);
    if(!phone){
      for(let j=0;j<4;j++)chip(-1.9+j*1.27,.11,-1.48,1.07,.5);
      slab(3.2,.19,.35,black,0,.2,1.57);
      contacts(26,.11,0,.31,1.57,.24);
    }
    for(let i=0;i<3;i++)slab(.45,.34,.67,steel,w/2-.18,.23,(i-1)*.68);
  }
  function fan(){
    const shroud=rrShape(5,5,.52);
    shroud.holes.push(new T.Path().absarc(0,0,2.3,0,tau,true));
    add(flat(shroud,.48,charcoal,-.24));
    for(const a of [-2.08,2.08])for(const b of [-2.08,2.08])mount(a,.25,b);
    disc(2.29,.08,black,0,-.22,0);
    const count=laptop?29:xbox?7:13;
    for(let i=0;i<count;i++){
      const blade=new T.Shape();
      blade.moveTo(.55,-.06);
      blade.bezierCurveTo(.9,-.13,1.62,.15,2.12,.41);
      blade.lineTo(1.98,.41+4.65/count);
      blade.quadraticCurveTo(1.68,.23+1.95/count,.52,.14);
      add(flat(blade,laptop?.28:.18,rubber,-.045,5)).rotation.y=tau*i/count;
    }
    disc(.77,.56,charcoal,0,.058);rim(.65,.02,steel,0,.34,0);
    disc(.51,.02,pad,0,.35);disc(.18,.035,steel,0,.37);
    for(let i=0;i<3;i++)wire([[2,-.18,.8],[2.85,-.16,.8+i*.08],[2.94,.02,1.86],[3.42,.11,2+i*.08]],.037,[amber,black,pad][i]);
    slab(.44,.33,.47,ivory,3.55,.11,2.08);
  }
  switch(kind){
    case 'battery':cells();break;
    case 'cover':housing();break;
    case 'screen':housing(true);break;
    case 'rearCamera':
    case 'frontCamera':{
      const rear=kind==='rearCamera';
      slab(rear?3.5:2.1,.38,1.7,charcoal);
      if(rear){lens(-.81,0,.72);lens(.81,0);}
      else lens(0,0);
      flex(0,.05,1.46,1.63);
      break;
    }
    case 'fan':fan();break;
    case 'power':
      slab(5.2,1.54,3.4,charcoal);
      for(let j=0;j<17;j++)strip(.093,.035,2.3,black,-2+j*.247,.774,0);
      slab(1.73,.97,.22,rubber,-1,0,1.71);
      slab(1.48,.71,.09,black,-1,0,1.82);
      for(const i of [-1,1])strip(.09,.33,.12,steel,-1+i*.34,0,1.9);
      break;
    case 'storage':
    case 'ram':{
      const ram=kind==='ram',w=ram?7:6;
      slab(w,.16,2.2,pcb);
      for(let i=0;i<(ram?6:4);i++)chip((i-(ram?2.5:1.5))*(ram?1:1.18),.09,0,ram?.84:1,1.19);
      if(ram){contacts(22,.14,-1.73,.08,.94);contacts(21,.14,1.65,.08,.94);}
      else{
        mount(-2.66,.11,0);
        for(let i=0;i<15;i++)if(i!==4)strip(.43,.02,.084,gold,2.78,.09,(i-7)*.13);
      }
      break;
    }
    case 'board':circuit();break;
    case 'speaker':
      slab(4.7,.68,1.83,charcoal);
      for(const a of [-1,1]){
        mount(a*2.07,.35,-.62);
        disc(.72,.11,black,a*1.05,.35);rim(.61,.066,rubber,a*1.05,.4,0);
        disc(.23,.14,steel,a*1.05,.4);
      }
      break;
    case 'charging':
    case 'connector':{
      const socket=kind==='charging';
      slab(4.7,.17,2,pcb);
      mount(-2,.1,-.66);mount(2,.1,-.66);
      if(socket){
        slab(2,.72,1.61,steel,0,.44,.5,.29);
        slab(1.78,.54,.19,black,0,.44,1.27,.09);
        slab(1.35,.11,.14,rubber,0,.44,1.35);
        contacts(12,.1,0,.5,1.34,.09);
      }else{
        slab(3.44,.56,.88,ivory,0,.35,0);
        strip(3.2,.22,.16,black,0,.36,.43);
        contacts(17,.17,0,.65,.13,.4);
        slab(3.28,.22,.49,black,0,.83,-.24).rotation.x=-.56;
        flex(0,.34,1.65,1.59,2.88);
      }
      break;
    }
    case 'keyboard':
      slab(7.3,.21,3.12,charcoal);
      for(let j=0;j<5;j++)for(let i=0;i<12;i++){
        if(j===4&&i>=3&&i<=8)continue;
        slab(.512,.15,.48,rubber,(i-5.5)*.58,.16,(j-2)*.57);
      }
      slab(3.4,.15,.48,rubber,0,.16,1.14);flex(.55,0,1.84);
      break;
    case 'touchpad':
      slab(5,.2,3.3,steel);slab(4.82,.1,3.12,rubber,0,.13);flex(1,0,2);break;
    case 'cooling':
      slab(2.1,.35,2,amber,-1.9);
      slab(1.78,.11,1.56,steel,-1.9,.22);
      for(let i=0;i<17;i++)strip(.09,.87,2.67,steel,.91+i*.146,.3,-.35);
      for(let i=0;i<2;i++)wire([[-1.85,.06,.48-i*.33],[-.18,.18,.48-i*.33],[.78,.84,.39-i*.33],[3.22,.84,.39-i*.33]],.137,amber);
      break;
    case 'screw':{
      disc(.95,.56,steel,0,1.21);
      disc(.403,2.8,rubber,0,-.45);
      const path=Array.from({length:97},(_,i)=>new T.Vector3(.407*Math.cos(i*tau/12),.88-i*.027,.407*Math.sin(i*tau/12)));
      add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),160,.07,6,false),steel));
      for(const r of [0,Math.PI/2])strip(1.11,.021,.21,black,0,1.495,0).rotation.y=r;
      break;
    }
    case 'adhesive':
      panel(3.72,.092,5.57,.41,pad,0,.21);
      for(const a of [-1,1])slab(.56,.09,.69,ivory,a*1.16,0,2.94);
      break;
    case 'cable':
      flex(0,0,0,4,1.72);
      contacts(8,.19,0,.046,-1.8);
      for(let i=0;i<8;i++)strip(.04,.01,3.2,gold,(i-3.5)*.19,.027,0);
      break;
    case 'antenna':
      wire([[-2.2,0,.33],[-1.45,0,-.81],[-.38,0,-.85],[1,0,.5],[2.38,.03,.42]],.078,black);
      for(const [x,z] of [[-2.2,.33],[2.38,.42]]){
        disc(.27,.19,gold,x,.03,z);disc(.19,.077,black,x,.14,z);disc(.09,.094,steel,x,.16,z);
      }
      break;
    case 'joystick':
      slab(2.39,.8,2.39,steel);slab(.29,.78,1.74,pad,-1.2,.05,0);
      disc(.89,.3,black,0,.53);disc(.37,.84,rubber,0,1.06);
      disc(1.17,.39,charcoal,0,1.58);rim(1.02,.13,rubber,0,1.81,0);disc(.83,.1,black,0,1.78);
      flex(0,0,1.68);break;
    case 'button':
      slab(3.36,.21,1.36,pcb);slab(1.82,.38,.75,steel,0,.26);
      slab(1.32,.49,.46,charcoal,0,.73);mount(-1.39,.13,0);mount(1.39,.13,0);break;
    case 'coil':
      disc(2.23,.13,charcoal);
      for(let i=0;i<12;i++)rim(1.07+i*.081,.038,amber,0,.081,0);
      flex(0,.01,2.61);break;
    case 'stand':
      disc(2.46,.4,charcoal);disc(1.8,.13,black,0,.19);
      slab(3.14,.65,.51,rubber,0,.56,-.62);
      for(let i=-1;i<=1;i++)mount(i*1.03,.24,.55);
      break;
    case 'optical':
      slab(5.8,.74,4.93,steel);
      disc(2.13,.09,charcoal,0,.397);rim(1.9,.049,rubber,0,.452,0);
      disc(.55,.22,steel,0,.535);disc(.24,.08,black,0,.66);
      slab(4.78,.22,.15,black,0,0,2.47);break;
    default:
      if(phone||portable||laptop)housing();
      else if(model.type==='console'&&!xbox){
        slab(5.91,.79,4.9,black);
        for(const side of [-1,1])slab(6.24,.19,5.1,ivory,0,side*.71);
      }else housing();
  }
  const bounds=new T.Box3().setFromObject(group);
  group.position.sub(bounds.getCenter(new T.Vector3()));
  return group;
}

export function repairFocus(canvas,model){
 const renderer=createRenderer(canvas),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.01,500);
 const orbit=new OrbitControls(camera,canvas);
 orbit.enablePan=false;
 const light=new T.DirectionalLight(0xffffff,3);
 light.position.set(4,9,6);
 scene.add(light,new T.HemisphereLight(0xffffff,0xaabbee,2));
 let object,kind,radius;
 function draw(){renderer.render(scene,camera);}
 function fit(){
   if(!object||!canvas.clientWidth||!canvas.clientHeight)return;
   const w=canvas.clientWidth,h=canvas.clientHeight;
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
   camera.position.set(.25,1,.54).setLength(radius*3.6/Math.min(1,w/h));
   orbit.minDistance=radius*1.15;orbit.maxDistance=radius*12;orbit.update();draw();
 }
 function dispose(){
   if(!object)return;
   scene.remove(object);
   object.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});
 }
 orbit.addEventListener('change',draw);
 const observer=new ResizeObserver(fit);observer.observe(canvas);
 return {show(next){
   if(kind===next)return;
   dispose();kind=next;object=makeModule(kind,model);scene.add(object);
   radius=new T.Box3().setFromObject(object).getBoundingSphere(new T.Sphere()).radius;
   fit();
 },fit,close(){observer.disconnect();orbit.dispose();dispose();renderer.dispose();}};
}
