import * as THREE from 'three';

// A deterministic interpretation of the photographed glaze, not a scan of the mug.
function surface(hex, clay = false, handle = false, style = 'reactive') {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const rgb = new THREE.Color(hex); const base = `#${rgb.getHexString()}`;
  ctx.fillStyle = base; ctx.fillRect(0, 0, 1024, 1024);
  let seed = clay ? 6017 : 3421; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i=0;i<(style==='solid'?1500:6000);i++) {
    const x=rand()*1024,y=rand()*1024,s=rand();
    ctx.fillStyle = clay ? `rgba(72,51,36,${.07+rand()*.24})` : (s<.55 ? `rgba(49,41,26,${.10+rand()*.33})` : `rgba(211,192,145,${.03+rand()*.14})`);
    ctx.beginPath();ctx.ellipse(x,y,.3+rand()*2.2,.4+rand()*3.5,rand()*3,0,Math.PI*2);ctx.fill();
  }
  if (!clay) for(let i=0;i<(style==='solid'?80:550);i++){const x=rand()*1024,y=rand()*1024;ctx.fillStyle=`rgba(43,38,27,${.25+rand()*.5})`;ctx.beginPath();ctx.ellipse(x,y,1+rand()*4,1+rand()*6,rand()*3,0,Math.PI*2);ctx.fill()}
  if (handle && style!=='solid') for(let i=0;i<450;i++){const x=rand()*1024,y=rand()*1024;ctx.fillStyle=`rgba(42,37,25,${.35+rand()*.45})`;ctx.beginPath();ctx.ellipse(x,y,3+rand()*7,4+rand()*9,rand()*3,0,Math.PI*2);ctx.fill()}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.anisotropy=4;return texture;
}

export function createCeramicMug(state, colors) {
  const group=new THREE.Group();
  const clay=()=>new THREE.MeshStandardMaterial({map:surface('#b39672',true),roughness:.92});
  const glazed=(name,handle=false)=>name==='Sem esmalte'?clay():new THREE.MeshPhysicalMaterial({map:surface(colors[name],false,handle,name==='Vermelho'?'solid':'reactive'),roughness:name==='Cetim'?.72:.28,clearcoat:name==='Cetim'?.08:.32,clearcoatRoughness:.24});
  const outer=glazed(state.outside),inner=glazed(state.inside);
  const lathe=(points,material)=>{const curve=new THREE.SplineCurve(points.map(p=>new THREE.Vector2(...p)));group.add(new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(80),128),material))};
  // Profile derived from visual proportions, since real measurements were not supplied.
  lathe([[0,0],[.72,0],[.91,.02],[1,.08],[1.025,.18]],clay());
  const end=state.outside!=='Sem esmalte' && state.coverage==='Até a metade'?1.08:.18;
  if(end>0.18)lathe([[1.025,.18],[1.035,.32],[1.04,.65],[1.045,1.08]],clay());
  lathe([[1.045,end],[1.05,1.35],[1.045,1.75],[1.035,2.04],[1.025,2.1]],outer);
  lathe([[1.025,2.1],[1.015,2.12],[.985,2.125],[.955,2.115],[.94,2.09],[.94,1.9],[.94,1.1],[.91,.35],[.84,.24],[0,.23]],inner);
  if(state.handle!=='Sem alça'){
    const attachment=state.handle==='Bolas'?1.19:1.035;
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(attachment,.38,0),new THREE.Vector3(1.42,.38,0),new THREE.Vector3(1.70,.56,0),new THREE.Vector3(1.80,1.04,0),new THREE.Vector3(1.70,1.52,0),new THREE.Vector3(1.42,1.70,0),new THREE.Vector3(attachment,1.70,0)]);
    if(state.handle==='Bolas'){
      const material=glazed(state.outside,true);
      const cord=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.115,12,false),material);group.add(cord);
      for(let i=0;i<12;i++){const p=curve.getPointAt(i/11);const bead=new THREE.Mesh(new THREE.SphereGeometry(.176+(i%3)*.004,32,24),material);bead.position.copy(p);bead.scale.set(1,.98,1);group.add(bead)}
    } else if(state.handle==='Orelha')group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,80,.12,16,false),glazed(state.outside,true))); 
    else {const material=glazed(state.outside,true);for(let i=0;i<3;i++){let pts=[];for(let j=0;j<=90;j++){let t=j/90,p=curve.getPoint(t),v=curve.getTangent(t),n=new THREE.Vector3(-v.y,v.x,0).normalize(),a=t*Math.PI*10+i*Math.PI*2/3,offset=.05*Math.min(1,t*10,(1-t)*10);p.addScaledVector(n,Math.cos(a)*offset);p.z+=Math.sin(a)*offset;pts.push(p)}group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),100,.065,12,false),material))}}
  }
  if(state.text.trim()){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 76px Georgia';ctx.fillStyle='rgba(52,44,31,.68)';ctx.fillText(state.text.trim(),512,128,850);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.3),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));label.position.set(0,1.25,1.055);group.add(label)}
  return group;
}
