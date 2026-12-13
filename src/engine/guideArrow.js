import * as T from 'three';
// Virtual travel vector in world space. Keep the cue independent of the pickable meshes.
export function guideArrow(scene){
 const arrow=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),1,0xffae21);
 arrow.visible=false;
 for(const mesh of arrow.children){
   mesh.material.depthTest=false;mesh.material.depthWrite=false;mesh.material.toneMapped=false;mesh.renderOrder=1000;
 }
 scene.add(arrow);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 return (origin,offset,length,reverse=false,k=performance.now()/950)=>{
   arrow.visible=!!origin&&offset.lengthSq()>1e-8;
   if(!arrow.visible)return;
   const dir=offset.clone().normalize();
   const pulse=reduce.matches?0:.18*Math.sin(k*Math.PI*2);
   arrow.position.copy(origin).addScaledVector(dir,length*((reverse?1.25:.25)+pulse));
   arrow.setDirection(reverse?dir.negate():dir);
   arrow.setLength(length,length*.4,length*.24);
 };
}
