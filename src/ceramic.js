import * as THREE from 'three';

import {glazes} from './glazes.js';

function glazeSurface(hex, recipe, handle) {
  const size=1024, canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d');ctx.fillStyle=hex;ctx.fillRect(0,0,size,size);
  let seed=21981;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  // Layer mottling at several scales so the glaze remains visible at normal viewing size.
  // The palettes and mark densities are chosen from the catalog's fired samples.
  const cloudCount=recipe.kind==='reactive'?110:recipe.kind==='speckled'?65:45;
  for(let i=0;i<cloudCount;i++){
    const x=random()*size,y=random()*size,rx=22+random()*105,ry=20+random()*90;
    const color=i%2?recipe.light:(recipe.shade||recipe.dark);
    const alpha=recipe.kind==='reactive'?(.12+random()*.22):(.035+random()*.075);
    for(const offset of [-size,0,size]){
      ctx.save();ctx.translate(x+offset,y);ctx.scale(rx,ry);
      const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
      gradient.addColorStop(0,color);gradient.addColorStop(1,`${color}00`);
      ctx.globalAlpha=alpha;ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
  }
  ctx.globalAlpha=1;
  if(recipe.kind==='reactive'){
    // Broad, softly blended variations evoke glaze flow without copying the sample's test strips.
    for(let i=0;i<36;i++){const x=random()*size,y=random()*size,r=65+random()*170;for(const offset of [-size,0,size]){const g=ctx.createRadialGradient(x+offset,y,0,x+offset,y,r);g.addColorStop(0,`${i%2?recipe.light:recipe.shade}45`);g.addColorStop(1,`${i%2?recipe.light:recipe.shade}00`);ctx.fillStyle=g;ctx.fillRect(x+offset-r,y-r,r*2,r*2)}}
  } else {
    for(let i=0;i<16;i++){const x=random()*size,y=random()*size,r=60+random()*110;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`${recipe.light}18`);g.addColorStop(1,`${recipe.light}00`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
  }
  // Use clusters, scattered fine grains and a few larger irregular marks.
  const count=handle?Math.round(recipe.specks*.45):recipe.specks;
  for(let i=0;i<count;i++){
    const x=random()*size,y=random()*size,large=random()<(recipe.kind==='reactive'?.10:.035);
    const r=(handle?1.8:.55)+random()*(handle?(large?9:4):(large?5:2.3));
    ctx.globalAlpha=recipe.opacity*(.4+random()*.6);ctx.fillStyle=recipe.dark;
    ctx.beginPath();ctx.ellipse(x,y,r,r*(.5+random()*1.4),random()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  if(recipe.kind==='reactive'){
    for(let i=0;i<(handle?90:340);i++){
      const x=random()*size,y=random()*size,rx=(handle?3:1.5)+random()*4,ry=rx*(2+random()*6);
      ctx.globalAlpha=.12+random()*.28;ctx.fillStyle=i%3?recipe.shade:recipe.light;ctx.beginPath();ctx.ellipse(x,y,rx,ry,(random()-.5)*.25,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.globalAlpha=1;const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.anisotropy=4;return texture;
}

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
  const glazed=(name,handle=false)=>{if(name==='Sem esmalte')return clay();const recipe=glazes[name];return new THREE.MeshPhysicalMaterial({map:recipe.kind==='bahamas'?surface(colors[name],false,handle):glazeSurface(colors[name],recipe,handle),roughness:recipe.roughness,clearcoat:recipe.roughness>.55?.08:.32,clearcoatRoughness:.24})};
  const outer=glazed(state.outside),inner=glazed(state.inside);
  const lathe=(points,material)=>{const curve=new THREE.SplineCurve(points.map(p=>new THREE.Vector2(...p)));group.add(new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(80),128),material))};
  // Profile derived from visual proportions, since real measurements were not supplied.
  lathe([[0,0],[.72,0],[.91,.02],[1,.08],[1.025,.18]],clay());
  const end=state.outside!=='Sem esmalte' && state.coverage==='Até a metade'?1.08:.18;
  if(end>0.18)lathe([[1.025,.18],[1.035,.32],[1.04,.65],[1.045,1.08]],clay());
  lathe([[1.045,end],[1.05,1.35],[1.045,1.75],[1.035,2.04],[1.025,2.1]],outer);
  lathe([[1.025,2.1],[1.015,2.12],[.985,2.125],[.955,2.115],[.94,2.09],[.94,1.9],[.94,1.1],[.91,.35],[.84,.24],[0,.23]],inner);
  if(state.handle!=='Sem alça'){
    // Match the body's horizontal glaze boundary, accounting for the mug's scale.
    const halfGlazed=state.outside!=='Sem esmalte' && state.coverage==='Até a metade';
    const boundary=1.08*[.68,.84,.92,1][state.product];
    const handleGlaze=glazed(state.outside,true),handleClay=halfGlazed?clay():null;
    if(halfGlazed){
      handleGlaze.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,1,0),-boundary)];
      handleClay.clippingPlanes=[new THREE.Plane(new THREE.Vector3(0,-1,0),boundary)];
    }
    const addHandle=(geometry,position,scale)=>{
      for(const material of halfGlazed?[handleGlaze,handleClay]:[handleGlaze]){
        const mesh=new THREE.Mesh(geometry,material);
        if(position)mesh.position.copy(position);
        if(scale)mesh.scale.copy(scale);
        group.add(mesh);
      }
    };
    const attachment=state.handle==='Bolas'?1.19:1.035;
    const wide=state.handle==='Fita' || state.handle==='Arco';
    const curve=wide
      ? new THREE.CatmullRomCurve3([[1.01,.34,0],[1.43,.34,0],[1.85,.42,0],[2.00,.78,0],[1.94,1.25,0],[1.64,1.65,0],[1.02,1.76,0]].map(p=>new THREE.Vector3(...p)))
      : new THREE.CatmullRomCurve3([new THREE.Vector3(attachment,.38,0),new THREE.Vector3(1.42,.38,0),new THREE.Vector3(1.70,.56,0),new THREE.Vector3(1.80,1.04,0),new THREE.Vector3(1.70,1.52,0),new THREE.Vector3(1.42,1.70,0),new THREE.Vector3(attachment,1.70,0)]);
    if(state.handle==='Bolas'){
      addHandle(new THREE.TubeGeometry(curve,80,.115,12,false));
      for(let i=0;i<12;i++)addHandle(new THREE.SphereGeometry(.176+(i%3)*.004,32,24),curve.getPointAt(i/11),new THREE.Vector3(1,.98,1));
    } else if(state.handle==='Orelha' || state.handle==='Arco')addHandle(new THREE.TubeGeometry(curve,100,state.handle==='Arco'?.14:.12,20,false));
    else if(state.handle==='Fita'){
      // A broad, gently rounded strap, swept along the loop in the photographed plane.
      const vertices=[],uvs=[],indices=[],segments=100,sides=24;
      for(let i=0;i<=segments;i++){
        const t=i/segments,p=curve.getPoint(t),tangent=curve.getTangent(t),normal=new THREE.Vector3(-tangent.y,tangent.x,0).normalize();
        for(let j=0;j<=sides;j++){
          const a=j/sides*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
          const n=Math.sign(c)*Math.pow(Math.abs(c),.55)*.095,z=Math.sign(s)*Math.pow(Math.abs(s),.55)*.23;
          vertices.push(p.x+normal.x*n,p.y+normal.y*n,z);uvs.push(t,j/sides);
          if(i<segments && j<sides){const k=i*(sides+1)+j;indices.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2)}
        }
      }
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();addHandle(geometry);
    } else {for(let i=0;i<3;i++){let pts=[];for(let j=0;j<=90;j++){let t=j/90,p=curve.getPoint(t),v=curve.getTangent(t),n=new THREE.Vector3(-v.y,v.x,0).normalize(),a=t*Math.PI*10+i*Math.PI*2/3,offset=.05*Math.min(1,t*10,(1-t)*10);p.addScaledVector(n,Math.cos(a)*offset);p.z+=Math.sin(a)*offset;pts.push(p)}addHandle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),100,.065,12,false))}}
  }
  if(state.text.trim()){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 175px Georgia';
    ctx.fillStyle='rgba(255,245,225,.32)';ctx.fillText(state.text.trim(),512,136,930);
    ctx.fillStyle='rgba(61,46,34,.76)';ctx.fillText(state.text.trim(),512,128,930);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const width={'Muito pequeno':.52,Pequeno:.72,'Médio':1.02,Grande:1.30,'Muito grande':1.55}[state.textSize];
    const height={'Muito pequeno':.15,Pequeno:.20,'Médio':.27,Grande:.34,'Muito grande':.40}[state.textSize];
    const angle=width/1.055;
    const geometry=new THREE.CylinderGeometry(1.058,1.058,height,72,1,true,-angle/2,angle);
    const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-1});
    const label=new THREE.Mesh(geometry,material);
    label.position.y={Superior:1.63,Centro:1.13,Inferior:.64}[state.textHeight];
    label.rotation.y={Esquerda:-.28,Centro:.10,Direita:.48}[state.textSide];
    group.add(label);
  }
  return group;
}
