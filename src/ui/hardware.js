import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {category} from '../core/directory.js';
import {initialHardware,operate,validHardware} from '../core/hardware.js';
import {h} from './dom.js';

export function hardware(model,dialog,publish){
  const type=category(model),hand=model.type==='handheld',mobile=['phone','tablet'].includes(type),
    laptop=type==='laptop',battery=mobile||hand||laptop;
  const canvas=h('canvas',{'aria-label':'Modelo montado com controles virtuais'});
  const status=h('div',{class:'hwStatus',role:'status'});
  const row=h('div',{class:'hwKeys'});
  const panel=h('section',{class:'hwUnit'},canvas,row,status);
  let state=initialHardware(),paint,close,snapshot,zoom;
  function action(name){
    state=operate(state,name,battery);
    update(state);publish(state);
  }
  const key=(name,label)=>h('button',{class:'btn',onclick:()=>action(name)},label);
  const power=key('power','Ligar'),plug=key('plug','Desconectar');
  power.classList.add('primary');
  const locate=h('button',{class:'btn',onclick:()=>zoom?.()},'Localizar botão');
  row.append(power,plug,key('display','Testar tela'),key('restart','Reiniciar'),locate);
  function update(value){
    if(!validHardware(value))return false;
    state=value;
    power.textContent=state.on?'Desligar':'Ligar';
    plug.textContent=state.plug?'Desconectar cabo':'Conectar cabo';
    const message=state.on?state.action==='display'?'Teste de cor. Toque na tela para alternar entre vermelho, verde, azul, branco e a tela inicial.':
      state.action==='restart'?'Reinicialização simulada. Confira se a tela inicial aparece no seu aparelho.':
      state.action==='plug'&&battery?'Verifique se o indicador de carga muda no aparelho real.':'Toque na tela para testar as cores ou use Reiniciar.':
      !state.plug&&!battery?'Sem alimentação. Conecte o cabo antes de ligar.':'Toque no botão com o símbolo de energia no modelo ou em Ligar.';
    status.textContent=(state.on?'Ligado':'Desligado')+' · '+(state.plug?'Cabo conectado':battery?'Na bateria':'Cabo solto')+' — '+message;
    paint?.();
  }
  function init(){
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,100);
    const renderer=new T.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(2,devicePixelRatio));
    scene.background=new T.Color(0xdfeaf2);
    const orbit=new OrbitControls(camera,canvas);
    orbit.enablePan=false;orbit.minDistance=2;orbit.maxDistance=50;
    const light=new T.DirectionalLight(0xffffff,2.3);
    light.position.set(-4,8,6);scene.add(light,new T.HemisphereLight(0xffffff,0x8297ba,2.2));
    const dark=0x182431,silver=0x91a3b6,ink=0x080e15;
    function box(w,a,d,x,y,z,color=dark,op,parent=scene){
      const m=new T.Mesh(new RoundedBoxGeometry(w,a,d,3,.085),new T.MeshStandardMaterial({color,roughness:.43}));
      m.position.set(x,y,z);m.userData.op=op;parent.add(m);return m;
    }
    function surface(w,a,x,y,z,op){
      const c=h('canvas',{width:768,height:Math.round(768*a/w)});
      const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
      const m=new T.Mesh(new T.PlaneGeometry(w,a),new T.MeshBasicMaterial({map}));
      m.userData.op=op;m.position.set(x,y,z);scene.add(m);
      return {c,ctx:c.getContext('2d'),m,map};
    }
    let screen,button,plugPos,center=new T.Vector3(),radius=5.5;
    const symbol=surface(.36,.36,0,0,0,'power');
    function switchAt(x,y,z,side='front',size=.44){
      button=box(size,size,.16,x,y,z,0x15505d,'power');
      if(side==='top')button.rotation.x=-Math.PI/2;
      if(side==='side')button.rotation.y=Math.PI/2;
      symbol.m.position.copy(button.position);
      symbol.m.quaternion.copy(button.quaternion);
      symbol.m.translateZ(.085);
      symbol.m.scale.setScalar(size/.44);
    }
    if(laptop){
      box(8,.32,5.4,0,0,0,silver);
      box(7.35,.07,3.12,0,.17,-.73,ink);
      for(let r=0;r<6;r++)for(let i=0;i<14;i++){
        if(i===13&&r===0)continue;
        box(.465,.089,.416,(i-6.5)*.515,.24,-1.95+r*.49,dark);
      }
      box(2.84,.025,1.4,0,.17,1.7,0x74869b);
      switchAt(3.35,.24,-1.95,'top');
      box(8,4.85,.22,0,2.56,-2.59,dark,'display');
      screen=surface(7.62,4.33,0,2.61,-2.47,'display');
      box(.11,.1,.06,0,4.89,-2.46,ink);
      plugPos=[-4.33,0,-1.8];center.y=1.9;
    }else if(mobile||hand){
      const w=hand?7:type==='tablet'?5.7:3.55,a=hand?4.1:7.4;
      box(w,a,.42,0,0,0,silver);
      box(w-.06,a-.06,.41,0,0,.035,ink,'display');
      screen=surface(w-.31,a-.43,0,0,.25,'display');
      if(hand){
        for(const side of [-1,1]){
          box(1.17,a,.64,side*4.02,0,0,side===1?0xe94237:0x0ab2cc);
          box(.65,.65,.2,side*4,side*.75,.38,ink);
          for(let i=0;i<4;i++)box(.2,.2,.14,side*4+.29*Math.sin(i*Math.PI/2),-side*.79+.29*Math.cos(i*Math.PI/2),.4,dark);
        }
        switchAt(-2.7,a/2+.03,0,'top',.33);
      }else{
        switchAt(w/2+.04,.57,0,'side',.35);
        button.scale.y=2.45;
        box(.13,1.2,.24,-w/2,1.1,0,dark);
        box(.54,.095,.03,0,a/2-.13,.26,dark);
        for(let i=0;i<(type==='tablet'?1:2);i++)box(.51,.51,.17,w/2-.44,a/2-.52-i*.66,-.26,dark);
      }
      plugPos=[0,-a/2-.3,0];radius=hand?5:4.55;
    }else{
      const tower=type==='desktop',mini=type==='mini',ps=model.name.includes('PlayStation'),tall=tower||model.name.includes('Series X')||model.name.startsWith('PlayStation 5');
      const w=tall?2.6:mini?3:4.7,a=tall?5.7:mini?1.04:1.6,d=tower?4:3;
      const x=3.3,y=-2.7+a/2;
      box(w,a,d,x,y,0,ps?0xe6ebf2:dark);
      box(w-.22,a-.2,.09,x,y,d/2,ink);
      for(let n=0;n<12;n++)box((w-.6)/12*.5,a*.37,.06,x+(n-5.5)*(w-.6)/12,y-a*.19,d/2+.06,0x374658);
      switchAt(x+w/2-.48,y+a/2-.42,d/2+.1);
      box(6.4,4,.26,-2.48,.42,-1.5,dark,'display');
      screen=surface(6.1,3.62,-2.48,.44,-1.36,'display');
      box(.55,1.14,.45,-2.48,-2.08,-1.58,silver);
      box(2.7,.14,1.4,-2.48,-2.67,-1.58,silver);
      plugPos=[x+w/2+.28,y,0];radius=6.6;
    }
    const cable=box(.76,.22,.3,...plugPos,0x116966,'plug');
    const wire=box(1.35,.1,.11,0,0,0,ink,'plug',cable);wire.position.x=mobile||hand||laptop?-1:1;
    if(mobile||hand)cable.rotation.z=Math.PI/2;
    const port=cable.position.clone();
    const ring=new T.Mesh(new T.TorusGeometry(.4,.026,8,50),new T.MeshBasicMaterial({color:0xff922c,depthTest:false}));
    ring.renderOrder=4;scene.add(ring);ring.position.copy(button.position);
    function draw(){ring.quaternion.copy(camera.quaternion);renderer.render(scene,camera);}
    let closeUp=false;
    function fit(){
      const w=canvas.clientWidth,a=canvas.clientHeight;if(!w||!a)return;
      camera.aspect=w/a;camera.updateProjectionMatrix();renderer.setSize(w,a,false);
      const direction=mobile?[.55,.15,1]:laptop?[.3,.65,1]:[.29,.38,1];
      orbit.target.copy(closeUp?button.position:center);
      const distance=closeUp?3.5:Math.max(radius, (mobile&&type==='phone'?3:radius)/camera.aspect)*3.33;
      camera.position.set(...(closeUp?(mobile?[1,.12,.4]:laptop||hand?[0,1,.48]:[0,.1,1]):direction)).normalize().multiplyScalar(distance).add(orbit.target);
      orbit.update();draw();
    }
    zoom=()=>{closeUp=!closeUp;locate.textContent=closeUp?'Ver aparelho inteiro':'Localizar botão';fit();};
    const resize=new ResizeObserver(fit);resize.observe(canvas);
    orbit.addEventListener('change',draw);
    let down,frame;
    canvas.onpointerdown=e=>down=[e.clientX,e.clientY];
    canvas.onpointerup=e=>{
      if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
      const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
      ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera);
      const hit=ray.intersectObjects(scene.children,true).find(x=>x.object!==ring);
      const pos=button.position.clone().project(camera);
      const near=Math.hypot(e.clientX-r.left-(pos.x+1)*r.width/2,e.clientY-r.top-(1-pos.y)*r.height/2)<18;
      const op=near?'power':hit?.object.userData.op;
      if(op)action(op);
    };
    paint=()=>{
      const {ctx,c,map}=screen;
      const show=()=>{
        ctx.fillStyle=state.on?['#10435d','#da3a38','#17ac67','#346be6','#fff'][state.screen]:'#07101b';
        ctx.fillRect(0,0,c.width,c.height);
        if(state.on&&!state.screen){
          ctx.fillStyle='#42ddbe';ctx.fillRect(62,c.height*.39,86,9);
          ctx.fillStyle='#fff';ctx.font='bold 45px sans-serif';
          ctx.fillText(model.name,62,c.height*.54,650);
          ctx.font='32px sans-serif';ctx.fillText(state.plug?'Energia conectada':'Na bateria',62,c.height*.54+53);
        }
        map.needsUpdate=true;draw();
      };
      const icon=symbol.ctx;
      icon.fillStyle=state.on?'#077c67':'#193646';icon.fillRect(0,0,768,768);
      icon.strokeStyle='white';icon.lineWidth=48;icon.lineCap='round';icon.beginPath();
      icon.arc(384,395,220,-1,Math.PI+1);icon.moveTo(384,123);icon.lineTo(384,361);icon.stroke();
      symbol.map.needsUpdate=true;
      cable.position.copy(port);if(!state.plug)cable.translateX(mobile||hand||laptop?-.75:.75);
      cancelAnimationFrame(frame);show();
      const start=performance.now();let blank=false;
      function pulse(){
        const t=performance.now()-start;
        ring.visible=t<3000;ring.scale.setScalar(1+.18*Math.sin(t/165));
        if(state.action==='restart'&&state.on&&t<600&&!blank){blank=true;ctx.fillStyle='#06101d';ctx.fillRect(0,0,c.width,c.height);map.needsUpdate=true;}
        else if(blank&&t>=600){blank=false;show();}
        draw();if(ring.visible)frame=requestAnimationFrame(pulse);
      }
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pulse();
      else {ring.visible=true;draw();}
    };
    snapshot=()=>{draw();return canvas;};
    close=()=>{
      resize.disconnect();cancelAnimationFrame(frame);orbit.dispose();
      scene.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();});
      renderer.dispose();renderer.forceContextLoss();
    };
    fit();
  }
  dialog.addEventListener('close',()=>close?.(),{once:true});
  return {panel,status,update,snapshot:()=>snapshot?.(),start(){
    if(!paint)try{init();}catch{canvas.replaceWith(h('p',null,'Visualização 3D indisponível. Use os controles virtuais.'));}
    update(state);
  },state:()=>state};
}
