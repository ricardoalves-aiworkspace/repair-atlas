import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {h} from '../ui/dom.js';
import {modal} from '../ui/workshop.js';
import {say as s} from '../core/training.js';
import {addStudio,createRenderer} from './scene.js';

// Take a static snapshot so inspecting or rotating cannot mutate the live simulation.
function snapshot(bench){
  const group=new T.Group();
  bench.withLayers(()=>{
    bench.device.updateWorldMatrix(true,true);
    bench.device.traverseVisible(o=>{
      if(!o.isMesh||o.userData.proxy)return;
      const copy=o.isInstancedMesh?new T.InstancedMesh(o.geometry,o.material,o.count):new T.Mesh(o.geometry,o.material);
      if(o.isInstancedMesh){
        copy.instanceMatrix.copy(o.instanceMatrix);
        copy.instanceColor=o.instanceColor?.clone()||null;
      }
      copy.matrix.copy(o.matrixWorld);copy.matrixAutoUpdate=false;
      group.add(copy);
    });
  });
  group.scale.setScalar(.001);
  const box=new T.Box3().setFromObject(group);
  const center=box.getCenter(new T.Vector3());
  group.position.set(-center.x,-box.min.y,-center.z);
  return group;
}

export async function immersive(bench){
  const root=modal('360° · WebXR');
  const canvas=h('canvas',{class:'preview-canvas'});
  const status=h('p',{class:'hint',role:'status'});
  const row=h('div',{class:'rowline'});
  root.append(canvas,row,status,h('small',null,s('Escala 1:1 em XR. Em AR, aponte para uma superfície e toque para posicionar. Em VR, use o gatilho para girar.','1:1 scale in XR. In AR aim at a surface and tap to place. In VR press the trigger to rotate.','Échelle 1:1 en XR. En RA visez une surface et touchez pour placer. En RV utilisez la gâchette pour tourner.')));
  const renderer=createRenderer(canvas), scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.005,100);
  renderer.shadowMap.enabled=false;
  renderer.xr.enabled=true;
  addStudio(scene,renderer,1);
  const pivot=new T.Group();pivot.add(snapshot(bench));scene.add(pivot);
  const orbit=new OrbitControls(camera,canvas);
  camera.position.set(.24,.42,.58);orbit.update();
  let session,source,placed=false,ar=false,closed=false;
  function resize(){
    if(session||!canvas.clientWidth)return;
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix();
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);
  function draw(_,frame){
    if(frame&&source&&!placed){
      const result=frame.getHitTestResults(source)[0];
      const pose=result?.getPose(renderer.xr.getReferenceSpace());
      if(pose){pivot.position.copy(pose.transform.position);pivot.visible=true;}
    }
    renderer.render(scene,camera);
  }
  const reset=()=>{
    source?.cancel();source=null;session=null;placed=false;
    pivot.position.set(0,0,0);pivot.visible=true;orbit.enabled=true;
    if(!closed)resize();
  };
  renderer.setAnimationLoop(draw);
  const stop=()=>{
    renderer.setAnimationLoop(null);orbit.dispose();observer.disconnect();
    scene.environment?.dispose();renderer.dispose();renderer.forceContextLoss();
  };
  root.closest('dialog').addEventListener('close',()=>{
    closed=true;
    if(session)session.end().finally(stop);else stop();
  });
  const unavailable=s('XR indisponível neste aparelho. Arraste para girar em 360°.','XR unavailable here. Drag for a 360° view.','XR indisponible ici. Glissez pour tourner à 360°.');
  async function enter(mode){
    if(session)return;
    ar=mode==='immersive-ar';
    try{
      const xr=await navigator.xr.requestSession(mode,{requiredFeatures:ar?['hit-test']:[],optionalFeatures:['local-floor']});
      if(closed){await xr.end();return;}
      session=xr;
      session.addEventListener('end',reset,{once:true});
      orbit.enabled=false;
      renderer.xr.setReferenceSpaceType('local');
      pivot.visible=!ar;
      if(!ar)pivot.position.set(0,-.22,-.55);
      await renderer.xr.setSession(session);
      if(ar)source=await session.requestHitTestSource({space:await session.requestReferenceSpace('viewer')});
      session.addEventListener('select',()=>{
        if(ar&&!placed){placed=pivot.visible;return;}
        pivot.rotation.y+=Math.PI/6;
      });
      session.addEventListener('squeeze',()=>{placed=false;});
    }catch{await session?.end().catch(()=>{});status.textContent=unavailable;}
  }
  for(const mode of ['immersive-ar','immersive-vr']){
    const supported=await navigator.xr?.isSessionSupported(mode).catch(()=>false);
    if(supported)row.append(h('button',{class:'btn primary',onclick:()=>enter(mode)},mode.slice(-2).toUpperCase()));
  }
  if(!row.childElementCount)status.textContent=unavailable;
}
