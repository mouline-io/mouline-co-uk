// Shared studio lighting, materials and fabrication primitives for the product models.
import * as T from './three.js?v=b3144df';

export function studio(canvas) {
  const pi = Math.PI, v = (...a)=>new T.Vector3(...a);
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(23,1,.25,130);
  const V = new T.Vector3();
  // Linear HDR studio panorama. The narrow vertical windows define the metal edges.
  const map = new Float32Array(512*256*4);
  for (let j=0;j<256;j++) for(let i=0;i<512;i++){
    const u=i/512,y=j/256;
    let power=.07+.16*y;
    for (const [x,h,w,d,f] of [[.62,.55,.055,.205,3.8],[.09,.66,.1,.275,3.8],[.42,.55,.019,.38,5],[.51,.49,.028,.31,2],[.69,.71,.123,.15,2.8],[.87,.54,.016,.28,7],[.65,.93,.57,.068,2.5],[.225,.21,.21,.045,1.6]]){
      if (Math.abs(u-x)<w && Math.abs(y-h)<d) power+=f;
    }
    const bounce = (u>.62&&u<.77&&y>.29&&y<.44) ? .48:0;
    map.set([power+bounce,power*.976,power*.945,1],4*(i+j*512));
  }
  const env = new T.DataTexture(map,512,256,T.RGBAFormat,T.FloatType);
  env.mapping=T.EquirectangularReflectionMapping; env.needsUpdate=true;
  scene.environment=env;
  scene.environmentIntensity=.405;
  const key = new T.DirectionalLight(0xfff1df,2.95);
  key.position.set(-5,10,4);key.target.position.set(0,2,0);
  key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:32});
  key.shadow.normalBias=.012; key.shadow.bias=-.00012;
  const side=new T.DirectionalLight(0xd7e9ff,1.15);
  side.position.set(2,6,-5);
  scene.add(key,key.target,side,new T.HemisphereLight(0xfffdfa,0xb99c80,.175));

  const mat=(color,roughness=.47,metalness=.06,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const ivory=mat(0xe7dfcc),white=mat(0xfaf5e7),putty=mat(0xc3bfae),shadow=mat(0x22201d),
    black=mat(0x15191a,.47,.24),steel=mat(0xa9acac,.32,.9),chrome=mat(0xe6e5de,.21,.97),
    brass=mat(0xd19954,.36,.88),rubber=mat(0x202122,.66),red=mat(0xe53211,.255,.18),
    heat=mat(0xd73211,.31,.18),pine=mat(0x23504a,.42,.26),pcb=mat(0x18433c,.65,.11),
    inside=mat(0x414447,.48,.72),tape=mat(0x602b1b,.37,.32);
  const material=(color,intensity=1)=>mat(color,.25,.2,{emissive:color,emissiveIntensity:intensity});
  const glowing=[0x19c194,0xf87b07,0xe11700].map(c=>material(c,.71));
  const transparentPlane=new T.PlaneGeometry(1,1);
  function object(parent,geometry,material,x=0,y=0,z=0){
    const item=new T.Mesh(geometry,material);
    item.position.set(x,y,z);item.castShadow=!material.transparent;item.receiveShadow=true;
    parent.add(item);return item;
  }
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  const unit=new T.BoxGeometry();
  const shapes=new Map();
  function box(g,m,x,y,z,w,h,d,r=0){
    if(!r){
      const part=object(g,unit,m,x,y,z);part.scale.set(w,h,d);return part;
    }
    const id=[w,h,d,r].join('/');
    if(!shapes.has(id)) shapes.set(id,new T.RoundedBoxGeometry(w,h,d,r>.06?2:1,r));
    return object(g,shapes.get(id),m,x,y,z);
  }
  function cylinder(g,m,x,y,z,r,h,axis='y',n=24){
    if(!shapes.has(n)) shapes.set(n,new T.CylinderGeometry(1,1,1,n));
    const part=object(g,shapes.get(n),m,x,y,z);
    part.scale.set(r,h,r);
    if(axis==='x')part.rotation.z=pi/2;
    if(axis==='z')part.rotation.x=pi/2;
    return part;
  }
  function cable(g,m,r,path){
    const pts=path.map(t=>v(...t));
    return object(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,9,false),m);
  }
  function paint(w,h,draw){
    const img=document.createElement('canvas');
    img.width=w;img.height=h;draw(img.getContext('2d'),w,h);
    const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function decal(g,x,y,z,w,h,text,color='#272727',font='bold 76px Arial',side='front'){
    const map=paint(Math.ceil(112*w/h),112,(ctx,W,H)=>{
      ctx.fillStyle=color;ctx.font=font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,W/2,H*.545,W-2);
    });
    const sheet=object(g,transparentPlane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}),x,y,z);
    sheet.scale.set(w,h,1);
    if(side==='top')sheet.rotation.x=-pi/2;
    if(side==='side')sheet.rotation.y=pi/2;
    return sheet;
  }
  const fade=paint(128,128,c=>{
    const a=c.createRadialGradient(64,64,2,64,64,64);
    a.addColorStop(0,'#fff');a.addColorStop(.56,'#ffffff96');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,128,128);
  });
  const bufferSize=new T.Vector2();
  function anchoring(g,x,y,z,w,d,opacity){
    const p=object(g,transparentPlane,new T.MeshBasicMaterial({map:fade,color:0x221a11,transparent:true,opacity,depthWrite:false}),x,y,z);
    p.rotation.x=-pi/2;p.scale.set(w,d,1);
    p.material.onBeforeCompile = shader=>{
      shader.uniforms.bufferSize={value:bufferSize};
      shader.fragmentShader='uniform vec2 bufferSize;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 coord=gl_FragCoord.xy/bufferSize;
        vec2 edge=min(coord,1.-coord);
        diffuseColor.a *= smoothstep(0.,.105,min(edge.x,edge.y));
        #include <opaque_fragment>
      `);
    };
    return p;
  }
  function bolt(g,x,y,z,axis='z'){
    cylinder(g,inside,x,y,z,.067,.023,axis,12);
    if(axis==='z'){
      cylinder(g,steel,x,y,z+.014,.052,.022,axis,12);
      box(g,black,x,y,z+.026,.076,.015,.004).rotation.z=.52;
    }
  }
  function vents(g,x,y,z,n,step,w,h,axis='z'){
    for(let i=0;i<n;i++){
      if(axis==='z') box(g,shadow,x+(i-(n-1)/2)*step,y,z,w,h,.018);
      if(axis==='x') box(g,shadow,x,y,z+(i-(n-1)/2)*step,.018,h,w);
      if(axis==='y') box(g,shadow,x+(i-(n-1)/2)*step,y,z,w,.015,h);
    }
  }
  function batch(parent){
    const buckets=new Map();
    for(const child of [...parent.children]){
      if(!child.isMesh||child.material.transparent)continue;
      const m=child.material;
      if(!buckets.has(m))buckets.set(m,[]);
      buckets.get(m).push(child);
    }
    for(const [m,list] of buckets){
      if(list.length<2)continue;
      const parts=list.map(el=>{
        el.updateMatrix();
        const geo=el.geometry.index?el.geometry.toNonIndexed():el.geometry.clone();
        geo.applyMatrix4(el.matrix);parent.remove(el);return geo;
      });
      object(parent,T.mergeGeometries(parts),m);
      parts.forEach(p=>p.dispose());
    }
  }
  return {pi,v,renderer,scene,camera,V,mat,ivory,white,putty,shadow,black,steel,chrome,brass,rubber,red,heat,pine,pcb,inside,tape,material,glowing,object,group,unit,box,cylinder,cable,paint,decal,bufferSize,anchoring,bolt,vents,batch};
}

// The still remains visible until the first complete frame, including on devices without WebGL.
export async function exhibit(canvas,poses,build) {
  const kit=studio(canvas);
  const {renderer,scene,camera,V,pi,bufferSize}=kit;
  const update=await build(kit,T);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,raf=0,start=0,pose=poses[0].slice(),from=pose,to=pose;
  const ease=t=>t*t*(3-2*t);
  function draw(now){
    raf=0;
    const t=reduced.matches||from===to?1:Math.min(1,Math.max(0,(now-start)/1050));
    pose=from.map((n,i)=>T.MathUtils.lerp(n,to[i],ease(t)));
    const [yaw,tilt,cy,size,ox,oz,phase]=pose;
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    const distance=size/(2*Math.tan(camera.fov*pi/360)*camera.aspect);
    V.set(ox,cy,oz);
    camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(distance).add(V);
    camera.lookAt(V);camera.updateProjectionMatrix();
    update(phase);
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
    canvas.classList.add('ready');
    if(t<1)request();
  }
  function request(){if(visible&&!raf)raf=requestAnimationFrame(draw)}
  function resize(){
    if(!canvas.clientWidth)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,1550/canvas.clientWidth));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    bufferSize.set(canvas.width,canvas.height);
    request();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()}).observe(canvas);
  canvas.addEventListener('webglcontextlost',()=>canvas.classList.remove('ready'));
  canvas.addEventListener('webglcontextrestored',resize);
  resize();
  return index=>{from=pose;to=poses[index];start=performance.now();request()};
}
