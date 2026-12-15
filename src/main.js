import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import './style.css';
import {createCeramicMug} from './ceramic.js';
const products=[['Xícara',90,40],['Caneca',200,60],['Caneca',240,70],['Caneca',350,80]];
const colors={'Sem esmalte':'#b39672',Cetim:'#e5d8c4',Azul:'#638ba4','Verde Bahamas':'#79866a',Vermelho:'#a44b3f'};
const state={product:3,handle:'Bolas',outside:'Verde Bahamas',inside:'Verde Bahamas',coverage:'Inteira',text:''};
document.querySelector('#app').innerHTML=`<header><div class="brand">bsp<span>.</span><small>CERÂMICA ARTESANAL</small></div><div class="headnote">FEITO À MÃO, PENSADO POR VOCÊ <span>✳</span></div></header><main><section class="intro"><div class="eyebrow">✳ &nbsp; O ATELIÊ É SEU</div><h1>Uma peça com<br><em>a sua história.</em></h1><p>Escolha cada detalhe e imagine sua próxima peça favorita.</p></section><div class="workspace"><section class="visual" aria-label="Prévia tridimensional da peça"><div class="visual-top"><span>01 / SUA CRIAÇÃO</span><span>FEITO PARA VOCÊ ✳</span></div><div id="scene"></div><div class="visual-bottom"><span>↻ &nbsp; Arraste para girar</span><span>PRÉVIA 3D</span></div></section><section class="config"><div class="eyebrow">CRIE DO SEU JEITO</div><h2>Vamos começar?</h2><p class="subtitle">Cada escolha deixa a peça um pouco mais sua.</p><div id="controls"></div><div class="price"><div><span>VALOR DA PEÇA</span><strong id="price"></strong></div><p>Feita especialmente para você.</p></div><p class="disclaimer">Prévia ilustrativa. Por serem artesanais, cores e detalhes podem variar na peça final.</p></section></div></main><footer><div class="brand">bsp<span>.</span></div><span>Peças feitas à mão, para fazer parte da sua história.</span><span>© BSP CERÂMICA</span></footer>`;
const controls=document.querySelector('#controls');
const buttons=(key,items)=>items.map(([v,label])=>`<button class="option ${String(state[key])===String(v)?'selected':''}" data-key="${key}" data-value="${v}" aria-pressed="${String(state[key])===String(v)}">${label}</button>`).join('');
const swatches=key=>Object.entries(colors).map(([name,color])=>`<button class="swatch ${state[key]===name?'selected':''}" data-key="${key}" data-value="${name}" aria-label="${name}" aria-pressed="${state[key]===name}"><span style="background:${color}"></span><small>${name}</small></button>`).join('');
const field=(n,title,content,detail='')=>`<div class="field"><div class="label"><span>${n}</span>${title}<b>${detail}</b></div>${content}</div>`;
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function price(){document.querySelector('#price').textContent=(products[state.product][2]+(state.text.trim()?10:0)).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function render(){controls.innerHTML=field('01','Modelo e tamanho',`<div class="options">${buttons('product',products.map(([n,s],i)=>[i,`${n}<small>${s} ml</small>`]))}</div>`)+field('02','Alça',`<div class="options">${buttons('handle',['Orelha','Trançada','Bolas','Sem alça'].map(x=>[x,x]))}</div>`)+field('03','Cor por fora',`<div class="swatches">${swatches('outside')}</div>`,state.outside)+field('04','Cor por dentro',`<div class="swatches">${swatches('inside')}</div>`,state.inside)+field('05','Aplicação da cor',state.outside==='Sem esmalte'?'<p class="helper">A parte externa ficará com argila aparente.</p>':`<div class="options">${buttons('coverage',['Inteira','Até a metade'].map(x=>[x,x]))}</div>`)+field('06','Inscrição com carimbo',`<label for="text" class="helper">Nome ou palavra · opcional</label><input id="text" maxlength="18" placeholder="Escreva aqui" value="${esc(state.text)}"><p class="helper">Até 18 caracteres · representação ilustrativa do carimbo</p>`,'+ R$ 10');price()}
controls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const key=b.dataset.key,value=key==='product'?Number(b.dataset.value):b.dataset.value;if(key==='outside' && state.inside===state.outside)state.inside=value;state[key]=value;render();update()});controls.addEventListener('input',e=>{if(e.target.id==='text'){state.text=e.target.value;price();update()}});
const container=document.querySelector('#scene');let group;
try{const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));container.appendChild(renderer.domElement);const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(4,3.1,7);const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.enablePan=false;orbit.minDistance=4.5;orbit.maxDistance=11;orbit.maxPolarAngle=Math.PI*.54;orbit.target.set(0,1,0);scene.add(new THREE.HemisphereLight(0xffffff,0x9c8268,2));const light=new THREE.DirectionalLight(0xffffff,2.8);light.position.set(-3,6,5);scene.add(light);group=new THREE.Group();scene.add(group);const resize=()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(container);resize();renderer.setAnimationLoop(()=>{orbit.update();renderer.render(scene,camera)})}catch{container.innerHTML='<p class="fallback">A prévia 3D não está disponível neste navegador.</p>'}
function update(){
  if(!group)return;
  while(group.children.length){const o=group.children[0];group.remove(o);o.traverse(x=>{x.geometry?.dispose();if(x.material){x.material.map?.dispose();x.material.dispose()}})}
  const mug=createCeramicMug(state,colors);
  const scales=[[.78,.68],[.87,.84],[.92,.92],[1,1]];
  mug.scale.set(scales[state.product][0],scales[state.product][1],scales[state.product][0]);
  group.add(mug);
}

const shareArea=document.createElement('div');
shareArea.className='share-area';
shareArea.innerHTML='<button type="button" class="share-button">Copiar minha configuração</button><p class="helper">Copie os detalhes para enviar à BSP pelo canal de sua preferência.</p><label for="summary" class="helper">Resumo da peça</label><textarea id="summary" readonly rows="8"></textarea><p class="helper" id="copy-status" role="status"></p>';
document.querySelector('.price').after(shareArea);
function summary(){const [name,size,base]=products[state.product];return [`Minha peça BSP Cerâmica`,`${name} — ${size} ml`,`Alça: ${state.handle}`,`Cor por fora: ${state.outside}`,`Cor por dentro: ${state.inside}`,`Aplicação: ${state.outside==='Sem esmalte'?'Sem esmalte':state.coverage}`,`Inscrição: ${state.text.trim() || 'sem inscrição'}`,`Valor: ${(base+(state.text.trim()?10:0)).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}`].join('\n')}
const summaryField=document.querySelector('#summary');
function refreshSummary(){summaryField.value=summary();document.querySelector('#copy-status').textContent=''}
controls.addEventListener('input',refreshSummary);
controls.addEventListener('click',e=>{if(e.target.closest('button'))refreshSummary()});
shareArea.querySelector('button').addEventListener('click',async()=>{refreshSummary();try{await navigator.clipboard.writeText(summaryField.value);document.querySelector('#copy-status').textContent='Configuração copiada!'}catch{summaryField.focus();summaryField.select();document.querySelector('#copy-status').textContent='Selecione e copie o resumo acima.'}});
render();update();refreshSummary();
