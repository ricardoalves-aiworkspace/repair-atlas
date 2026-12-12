import * as T from 'three';

// A depth-based contact pass. Opposing samples cancel the slope of a flat surface.
export function ambientPass(renderer,camera) {
  const size=new T.Vector2();
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType});
  const plane=new T.PlaneGeometry(2,2);
  const material=new T.ShaderMaterial({
    uniforms:{image:{value:target.texture},depthMap:{value:target.depthTexture},
      pixel:{value:new T.Vector2()},near:{value:camera.near},far:{value:camera.far}},
    vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 coord;
    uniform sampler2D image,depthMap;
    uniform float near,far;
    uniform vec2 pixel;
    float distanceAt(vec2 p){return near*far/(far-texture2D(depthMap,p).r*(far-near));}
    void main(){
      float center=distanceAt(coord),ao=0.;
      for(int i=0;i<8;i++){
        float a=float(i)*2.4;
        vec2 offset=vec2(cos(a),sin(a))*pixel*(2.+float(i)*1.4);
        float x=center-distanceAt(coord+offset),y=center-distanceAt(coord-offset);
        float falloff=1.-smoothstep(6.,32.,max(abs(x),abs(y)));
        ao+=smoothstep(.2,3.,x+y)*falloff;
      }
      gl_FragColor=texture2D(image,coord);
      gl_FragColor.rgb*=1.-ao*.052;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const quad=new T.Mesh(plane,material);quad.frustumCulled=false;
  const screen=new T.Scene();screen.add(quad);
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  return {
    render(scene){
      renderer.getDrawingBufferSize(size);
      target.setSize(size.x,size.y);
      material.uniforms.pixel.value.set(1/size.x,1/size.y);
      renderer.setRenderTarget(target);
      try {renderer.render(scene,camera);} finally {renderer.setRenderTarget(null);}
      renderer.render(screen,ortho);
    },
    dispose(){target.dispose();material.dispose();plane.dispose();}
  };
}
