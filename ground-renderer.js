/* Persistent terrain surface beneath the transparent battle canvas.
   Only camera changes and map swaps invalidate it. No GPU readback. */
(function(){
'use strict';
function createGroundRenderer(front){
 const mode=new URLSearchParams(location.search).get('terrainRenderer');
 let layer,gl,pen,texture,origin,extent,source,previous,disabled=false;
 function release(){
  layer?.remove();
  if(gl&&!gl.isContextLost()){
   gl.deleteTexture(texture);
   gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  layer=gl=pen=source=texture=previous=null;
 }
 function init(){
  layer=document.createElement('canvas');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:absolute;left:0;top:0;height:100%;pointer-events:none';
  gl=layer.getContext('webgl2',{depth:false,stencil:false,antialias:false,failIfMajorPerformanceCaveat:true});
  if(!gl)throw Error('WebGL2 unavailable');
  const program=gl.createProgram();
  function stage(type,code){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  stage(gl.VERTEX_SHADER,`#version 300 es
   uniform vec2 origin, extent;
   out vec2 uv;
   void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    uv=origin+vec2(p.x,1.-p.y)*extent;
    gl_Position=vec4(p*2.-1.,0.,1.);
   }`);
  stage(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   uniform sampler2D terrain;
   in vec2 uv;
   out vec4 color;
   void main(){
    if(any(lessThan(uv,vec2(0)))||any(greaterThan(uv,vec2(1))))discard;
    color=texture(terrain,uv);
   }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('terrain shader');
  gl.useProgram(program);
  origin=gl.getUniformLocation(program,'origin');extent=gl.getUniformLocation(program,'extent');
  texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  layer.addEventListener('webglcontextlost',e=>{
   if(e.target===layer){disabled=true;release()}
  });
 }
 function draw(image,cam,w,h,ctx,quality){
  if(mode==='legacy')return false;
  const width=front.width,height=front.height;
  if(!width||!height)return false;
  const gpu=!disabled&&quality!=='low'&&mode!=='canvas'&&image.width*image.height<=10500000&&
   (mode==='gpu'||!navigator.deviceMemory||navigator.deviceMemory>2);
  try{
   if(layer&&gpu!==!!gl)release();
   if(!layer){
    if(gpu)init();
    else{
     layer=document.createElement('canvas');
     layer.setAttribute('aria-hidden','true');
     layer.style.cssText='position:absolute;left:0;top:0;height:100%;pointer-events:none';
     pen=layer.getContext('2d');
    }
    layer.dataset.terrain=gl?'webgl2':'canvas';
    front.before(layer);
   }
   const m=ctx.getTransform(),x=cam.x*m.a+m.e,y=cam.y*m.d+m.f;
   const sx=w*cam.zoom*m.a,sy=h*cam.zoom*m.d;
   if(previous&&previous.x===x&&previous.y===y&&previous.sx===sx&&previous.sy===sy&&
      layer.width===width&&layer.height===height&&source===image&&layer.style.width===front.style.width)return true;
   layer.style.width=front.style.width;
   if(layer.width!==width)layer.width=width;
   if(layer.height!==height)layer.height=height;
   if(gl){
    if(gl.isContextLost())throw Error('context lost');
    if(source!==image){
     if(Math.max(image.width,image.height)>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('texture size');
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
     if(gl.getError()!==gl.NO_ERROR)throw Error('upload');
    }
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(origin,-x/sx,-y/sy);
    gl.uniform2f(extent,width/sx,height/sy);
    gl.drawArrays(gl.TRIANGLES,0,3);
   }else{
    pen.clearRect(0,0,width,height);
    pen.drawImage(image,x,y,sx,sy);
   }
   previous={x,y,sx,sy};source=image;
   return true;
  }catch{
   disabled=true;release();return false;
  }
 }
 return {draw,release};
}
window.createGroundRenderer=createGroundRenderer;
})();
