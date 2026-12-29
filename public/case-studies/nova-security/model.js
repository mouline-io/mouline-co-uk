export async function makeBroker(canvas) {
  const {studio} = await import('../../products/platform/scene/studio.js');
  const k = studio(canvas);
  const {pi, renderer, scene, camera, V, ivory, white, black, steel, chrome, brass, rubber, red, heat, pine, inside, glowing, group, box, cylinder, cable, decal, bufferSize, anchoring, bolt, vents, mat} = k;
  const g = group(scene);
  anchoring(g, .3, .012, .5, 11, 7, .5);
  const gold = mat(0xffb641,.29,.77);
  const enamel = mat(0x122f2c,.38,.2);
  // The cable, chassis and ceramic lid.
  cable(g,rubber,.098,[[-3,1,.15],[-3.91,1,-.12],[-4.32,.25,.46],[-4.02,.12,1.8],[-3.25,.12,2.1],[-2,.1,1]]);
  for (const x of [-2.76,2.76]) for (const z of [-1.24,1.24]) cylinder(g,rubber,x,.14,z,.33,.27);
  box(g,pine,0,.54,0,6.66,.68,3.55,.15);
  box(g,chrome,0,.9,0,6.48,.09,3.38,.04);
  box(g,ivory,0,2.62,0,6.66,3.34,3.55,.28);
  box(g,inside,0,3.89,1.776,6.1,.032,.008);
  box(g,inside,3.33,3.89,0,.008,.032,3);
  vents(g,3.33,2.3,-.1,10,.24,.1,1.68,'x');
  vents(g,-2.24,4.29,-.1,7,.15,.065,1.55,'y');
  // Escutcheon and recessed key cabinet.
  box(g,steel,-.98,2.43,1.79,4.16,2.54,.32,.16);
  box(g,chrome,-.98,2.43,1.86,4.07,2.46,.32,.16);
  box(g,enamel,-.98,2.43,1.99,3.9,2.3,.18,.09);
  for(const x of [-2.72,.76])for(const y of [1.5,3.36])bolt(g,x,y,2.092);
  for(const x of [-2.46,-1.9,-1.34,-.78,-.22,.34]){
    box(g,pine,x,2.43,2.082,.019,1.91,.014);
  }
  const key = group(g,-1,2.46,2.29);
  key.rotation.z=.18;
  cable(key,gold,.139,Array.from({length:33},(_,i)=>[-.94+.47*Math.cos(i*pi/16),.47*Math.sin(i*pi/16),0]));
  box(key,gold,.54,0,0,2.06,.253,.245,.052);
  for(const x of [.87,1.39])box(key,gold,x,-.21,0,.26,x>1?.57:.44,.24,.046);
  for(const x of [-.29,-.14])cylinder(key,gold,x,0,0,.198,.091,'x',36);
  cylinder(key,steel,-.94,.195,-.014,.12,.42,'z');
  cylinder(key,chrome,-.94,.195,.17,.17,.077,'z');
  box(g,mat(0x92e2d4,.1,.38,{transparent:true,opacity:.14,depthWrite:false}),-.98,2.43,2.57,3.94,2.34,.06,.026);
  for(const y of [1.28,3.58])box(g,steel,-.98,y,2.568,3.94,.044,.073,.018);
  for(const x of [-2.93,.97])box(g,steel,x,2.43,2.568,.044,2.31,.073,.018);
  for(const x of [-2.86,.9])for(const y of [1.47,3.39]){
    cylinder(g,steel,x,y,2.31,.096,.5,'z');
    bolt(g,x,y,2.62);
  }
  decal(g,-1,.56,1.785,3.56,.355,'SHADOW   BROKER','#fff6db','bold 86px Arial');
  for(let i=0;i<4;i++)box(g,heat,2.52-i*.2,.55,1.782,.123,.292,.009).rotation.z=-.32;
  // Mechanical indicator, status lamp and ticket reader.
  for(const [m,r,h] of [[rubber,.54,.12],[chrome,.478,.19],[black,.395,.22],[red,.34,.36]]){
    cylinder(g,m,2.31,4.28+h/2,-.35,r,h,'y',54);
  }
  box(g,pine,2.07,2.44,1.81,1.61,2.51,.17,.075);
  for (const [m,r,z] of [[black,.58,1.91],[chrome,.525,1.95],[ivory,.44,1.99]]){
    cylinder(g,m,2.07,2.1,z,r,.2,'z',64);
  }
  for(let i=0;i<=12;i++){
    const a=(i-6)*.37;
    box(g,i>9?heat:black,2.07+.35*Math.sin(a),2.1+.35*Math.cos(a),2.1,.026,i%3?.06:.122,.012).rotation.z=-a;
  }
  const hand=group(g,2.07,2.1,2.14);
  box(hand,heat,0,.102,0,.044,.413,.036);
  cylinder(g,brass,2.07,2.1,2.17,.083,.077,'z');
  const lamps=[1.66,2.07,2.48].map(x=>{
    cylinder(g,black,x,3.21,1.933,.166,.15,'z');
    return cylinder(g,glowing[0],x,3.21,2.003,.113,.109,'z');
  });
  decal(g,2.07,2.89,1.916,1.09,.194,'POLICY','#f9edcc');
  // The opaque lid hides each slip below the slot as it moves.
  const tickets=['REQUEST','RESULT'].map((label,i)=>{
    const x=i ? .88 : -.88;
    box(g,steel,x,4.317,.29,1.73,.12,.59,.058);
    box(g,black,x,4.38,.29,1.58,.046,.24,.021);
    const card=group(g,x,4.28,.29);
    box(card,white,0,.74,0,1.45,1.78,.037,.018);
    decal(card,0,1.32,.023,1.26,.32,label,'#202d27','bold 78px Arial');
    box(card,i?pine:heat,0,1.09,.024,1.19,.059,.019);
    if(i) {
      box(card,pine,-.18,.58,.024,.114,.374,.018).rotation.z=.74;
      box(card,pine,.103,.71,.024,.114,.73,.018).rotation.z=-.66;
    } else {
      for(let j=0;j<3;j++) box(card,inside,-j*.065,.86-.184*j,.024,1.12-j*.13,.061,.018);
    }
    return card;
  });
  const [yaw, tilt, cy, size, ox] = [.44, .307, 2.77, 9.88, .015];
  const width = Math.min(1600, Math.round(canvas.clientWidth * Math.max(1.5,devicePixelRatio)));
  renderer.setPixelRatio(1);
  renderer.setSize(width,Math.round(width*.8),false);
  bufferSize.set(canvas.width,canvas.height);
  camera.aspect=1.25;
  const d = size / (2 * Math.tan(camera.fov * pi / 360) * camera.aspect);
  V.set(ox, cy, 0);
  camera.position.set(Math.sin(yaw) * Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(d).add(V);
  camera.lookAt(V);
  camera.updateProjectionMatrix();
  function ramp(t,a,b) {
    const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return x*x*(3-2*x);
  }
  return function render(t) {
    const feed=ramp(t,.08,.32), print=ramp(t,.63,.94);
    tickets[0].position.y=4.3-feed*1.65;
    tickets[1].position.y=2.65+print*1.65;
    hand.rotation.z=1.87-3.35*ramp(t,.31,.65);
    lamps.forEach((l,i)=>l.material=t>.35+i*.13?glowing[0]:black);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene,camera);
  };
}
