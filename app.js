import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { flavors } from './flavors.js';
import {orthographicFrame, dragIntent} from './product-layout.mjs';

const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active=0, views=[], heroCans=[], detailCans=[], dirty=true, destroyed=false;
const disposables = new Set();
const keep = resource => { disposables.add(resource); return resource; };
const dots=$('#hero-dots'), thumbnails=$('#flavor-thumbnails');
const orientations=flavors.map(()=>({yaw:0,pitch:0}));

flavors.forEach((flavor,index) => {
  const dot=document.createElement('button'); dot.type='button'; dot.setAttribute('aria-label',flavor.name); dot.setAttribute('aria-pressed',String(index===0)); dot.addEventListener('click',()=>selectFlavor(index)); dots.append(dot);
  const thumbnail=document.createElement('button'); thumbnail.type='button'; thumbnail.className='thumbnail'; thumbnail.style.setProperty('--swatch',flavor.color); thumbnail.setAttribute('aria-label',flavor.name); thumbnail.setAttribute('aria-pressed',String(index===0));
  const mini=document.createElement('span'); mini.className='mini-can'; const image=document.createElement('img'); image.src=flavor.thumbnail; image.alt=''; mini.append(image); mini.setAttribute('aria-hidden','true'); thumbnail.append(mini); thumbnail.addEventListener('click',()=>selectFlavor(index)); thumbnails.append(thumbnail);
  const nutritionButton=document.createElement('button');nutritionButton.type='button';nutritionButton.className='nutrition-product';nutritionButton.setAttribute('aria-pressed',String(index===0));nutritionButton.style.setProperty('--swatch',flavor.color);
  const dotColor=document.createElement('span');dotColor.className='nutrition-color';dotColor.setAttribute('aria-hidden','true');nutritionButton.append(dotColor,document.createTextNode(flavor.title));nutritionButton.addEventListener('click',()=>selectFlavor(index));$('#nutrition-products').append(nutritionButton);
});

function selectFlavor(index) {
  active=(index+flavors.length)%flavors.length; const f=flavors[active];
  document.documentElement.style.setProperty('--hero',f.color); document.documentElement.style.setProperty('--accent',f.accent);
  $('.hero').style.color=f.ink;
  $('#hero-flavor').textContent=f.name; $('#flavor-index').textContent=`${String(active+1).padStart(2,"0")} / ${String(flavors.length).padStart(2,"0")}`;
  $('#product-title').replaceChildren(document.createTextNode(f.name));
  $('#product-description').textContent=f.description; $('#product-tag').textContent=f.tag;
  $('#detail-stage').setAttribute('aria-label',`${f.title}. Drag to rotate; arrow keys to rotate; Home to reset.`);
  $('#flavors').style.backgroundColor=f.color;
  document.querySelector('meta[name="theme-color"]').content=f.color;
  [...dots.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
  [...thumbnails.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
  document.querySelectorAll('.fallback-product').forEach(el=>{el.src=f.thumbnail;el.alt=f.title;});
  const heroPhoto=document.querySelector('.hero-gallery img:nth-child(3)');
  if(heroPhoto){heroPhoto.src=f.thumbnail;heroPhoto.alt=f.title;}
  detailCans.forEach((can,i)=>{ can.visible=i===active; });
  $('#nutrition-product-name').textContent=f.title;
  $('#nutrition').style.setProperty('--nutrition-accent',f.color);
  [...$('#nutrition-products').children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  const rows=f.nutrition.map(([label,value],i)=>{const row=document.createElement('tr');if(i>=7)row.className='mineral-row';const heading=document.createElement('th');heading.scope='row';heading.textContent=label;const cell=document.createElement('td');cell.textContent=value;row.append(heading,cell);return row;});
  $('#nutrition-rows').replaceChildren(...rows);
  document.dispatchEvent(new Event('liquid:layoutchange'));
  dirty=true;settleUntil=performance.now()+900;wakeRender();
  document.dispatchEvent(new CustomEvent('liquid:flavorchange',{detail:{name:f.name}}));
}
$('#previous').addEventListener('click',()=>selectFlavor(active-1));
$('#next').addEventListener('click',()=>selectFlavor(active+1));
const stage=$('#hero-stage');
// Manipulation directe uniquement : la molette reste réservée au défilement de la page.
function bindRotation(element) {
  let drag=null;
  const publish=()=>{element.dataset.rotation=orientations[active].yaw.toFixed(3);dirty=true;wakeRender();};
  element.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary || event.target.closest('button,a'))return;
    const angle=orientations[active];drag={id:event.pointerId,index:active,x:event.clientX,y:event.clientY,yaw:angle.yaw,pitch:angle.pitch,type:event.pointerType,intent:event.pointerType==='touch'?'pending':'rotate'};
    if(drag.intent==='rotate'){element.setPointerCapture(event.pointerId);element.classList.add('is-dragging');element.focus({preventScroll:true});}
  });
  element.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.id)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(drag.intent==='pending'){
      drag.intent=dragIntent(dx,dy,drag.type);
      if(drag.intent==='scroll'){drag=null;return;}
      if(drag.intent==='pending')return;
      element.setPointerCapture(event.pointerId);element.classList.add('is-dragging');
    }
    const angle=orientations[drag.index];angle.yaw=drag.yaw+dx*.012;
    if(drag.type!=='touch')angle.pitch=THREE.MathUtils.clamp(drag.pitch+dy*.006,-.55,.55);
    publish();
  });
  const finish=event=>{if(!drag||event.pointerId!==drag.id)return;drag=null;element.classList.remove('is-dragging');if(element.hasPointerCapture(event.pointerId))element.releasePointerCapture(event.pointerId);};
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>element.addEventListener(type,finish));
  element.addEventListener('keydown',event=>{
    const angle=orientations[active];
    if(event.key==='ArrowRight')angle.yaw+=.2;
    else if(event.key==='ArrowLeft')angle.yaw-=.2;
    else if(event.key==='ArrowUp')angle.pitch=Math.max(-.55,angle.pitch-.1);
    else if(event.key==='ArrowDown')angle.pitch=Math.min(.55,angle.pitch+.1);
    else if(event.key==='Home'){angle.yaw=0;angle.pitch=0;}
    else return;event.preventDefault();publish();
  });
}
bindRotation(stage);bindRotation($('#detail-stage'));
$('#reset-rotation').addEventListener('click',()=>{orientations[active].yaw=0;orientations[active].pitch=0;dirty=true;wakeRender();});
$('#show-back').addEventListener('click',()=>{orientations[active].yaw+=Math.PI;dirty=true;wakeRender();});

// Aperçu photo pendant le chargement du vrai GLB.
function makeCan(flavor) {
  const group=new THREE.Group();
  const texture=keep(new THREE.TextureLoader().load(flavor.thumbnail,()=>{dirty=true;wakeRender();}));
  texture.colorSpace=THREE.SRGBColorSpace;
  const material=keep(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
  const sprite=new THREE.Sprite(material);sprite.scale.set(1.25,3,1);group.add(sprite);
  return group;
}

function createView(element,detail=false) {
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(max-width:800px)").matches?1:1.25));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  renderer.setClearColor(0x000000,0);renderer.domElement.setAttribute('aria-hidden','true');element.append(renderer.domElement);
  const scene=new THREE.Scene();const camera=new THREE.OrthographicCamera(-5,5,3,-3,.1,40);camera.position.set(0,.5,12);camera.lookAt(0,0,0);
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const environment=keep(pmrem.fromScene(room,.04));scene.environment=environment.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x9d9da0,1));
  const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffffff,3);rim.position.set(5,2,-4);scene.add(rim);
  const view={element,renderer,scene,camera,detail,visible:true,aspect:1};
  const resize=new ResizeObserver(()=>{
    const w=element.clientWidth,h=element.clientHeight;if(!w||!h)return;
    view.aspect=w/h;view.mobile=matchMedia('(max-width:800px)').matches;
    const {halfWidth,halfHeight}=orthographicFrame(view.aspect,detail,view.mobile);
    camera.left=-halfWidth;camera.right=halfWidth;camera.top=halfHeight;camera.bottom=-halfHeight;camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,view.mobile?1:1.25));
    renderer.setSize(w,h,false);element.dataset.layout=view.mobile?'single':'gallery';dirty=true;wakeRender();
  });resize.observe(element);view.resize=resize;
  const observer=new IntersectionObserver(entries=>{view.visible=entries[0].isIntersecting;dirty=true;wakeRender();},{rootMargin:'100px'});observer.observe(element);view.observer=observer;
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();renderer.domElement.hidden=true;element.querySelector('.can-fallback')?.removeAttribute('hidden');$('#render-notice').hidden=false;});
  views.push(view);return view;
}

async function loadCustomModels() {
  await Promise.allSettled(flavors.map(async(flavor,index)=>{
    if(!flavor.model)return;
    try {
      const isOBJ=/\.obj(?:\?|$)/i.test(flavor.model);
      const loaded=await (isOBJ?new OBJLoader():new GLTFLoader()).loadAsync(flavor.model);
      const object=isOBJ?loaded:loaded.scene;
      if(destroyed)return;
      object.traverse(node=>{if(node.isMesh){keep(node.geometry);const materials=Array.isArray(node.material)?node.material:[node.material];materials.forEach(m=>{if(m){keep(m);Object.values(m).forEach(v=>{if(v?.isTexture)keep(v);});}});}});
      const box=new THREE.Box3().setFromObject(object), size=box.getSize(new THREE.Vector3()), center=box.getCenter(new THREE.Vector3());
      const normalized=new THREE.Group(); object.position.sub(center);normalized.add(object);normalized.scale.setScalar(3/Math.max(size.y,.001));
      // Remplacer seulement le contenu ; conserver les groupes animés.
      [heroCans[index],detailCans[index]].forEach(container=>{container.clear();container.add(normalized.clone(true));container.userData.modelLoaded=true;});dirty=true;stage.dataset.loadedModels=String(heroCans.filter(can=>can.userData.modelLoaded).length);
    } catch(error) {console.warn(`Model unavailable for ${flavor.name}; keeping photo preview.`,error);}
  }));
}

let frame=0,lastRender=0,settleUntil=0;
function wakeRender(){if(!frame&&!destroyed&&!document.hidden)frame=requestAnimationFrame(render);}
document.addEventListener("visibilitychange",wakeRender);
const renderWake=new MutationObserver(wakeRender);renderWake.observe(stage,{attributes:true,attributeFilter:["data-rotation","data-loaded-models"]});

function render(time=0) {
  if(destroyed)return;
  frame=0;
  if(document.hidden||!views.some(v=>v.visible))return;
  const continuous=!reduced.matches&&time<settleUntil&&views.some(view=>view.visible&&!view.detail);
  if(continuous)frame=requestAnimationFrame(render);
  if(time-lastRender<1000/(matchMedia('(max-width:800px)').matches?30:60)&&!dirty)return;
  lastRender=time;
  const animate=!reduced.matches;
  heroCans.forEach((can,index)=>{
    const mobile=views[0]?.mobile;
    can.visible=!mobile||index===active;
    if(!can.visible)return;
    let delta=(index-active+flavors.length)%flavors.length;if(delta>Math.floor(flavors.length/2))delta-=flavors.length;
    const compressed=Math.min(1,(views[0]?.aspect??2)/2.5);
    const targetX=mobile?0:delta*2.05*compressed, targetY=mobile?0:delta===0?.12:.03-Math.abs(delta)*.14;
    const targetScale=delta===0?1.12:Math.abs(delta)===1?.98:.84;
    const lerp=mobile?1:continuous?.14:1;
    can.position.x=THREE.MathUtils.lerp(can.position.x,targetX,lerp);
    can.position.y=THREE.MathUtils.lerp(can.position.y,targetY,lerp);
    can.position.z=THREE.MathUtils.lerp(can.position.z,delta===0?1:-Math.abs(delta)*.45,lerp);
    can.scale.setScalar(THREE.MathUtils.lerp(can.scale.x,targetScale,lerp));
    can.rotation.z=THREE.MathUtils.lerp(can.rotation.z,delta===0?0:-delta*.025,lerp);
    can.rotation.y=orientations[index].yaw+delta*-.06;can.rotation.x=orientations[index].pitch;
  });
  detailCans.forEach((can,index)=>{can.rotation.y=orientations[index].yaw;can.rotation.x=orientations[index].pitch;can.rotation.z=-.08;});
  if(continuous||dirty){views.forEach(view=>{if(view.visible&&(!view.detail||dirty))view.renderer.render(view.scene,view.camera);});dirty=false;}
}

try {
  // Attendre les fontes pour les textures sans bloquer indéfiniment la 3D.
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2200))]);
  const hero=createView(stage),detail=createView($('#detail-stage'),true);
  flavors.forEach((flavor,index)=>{
    const can=makeCan(flavor);can.position.x=(index>Math.floor(flavors.length/2)?index-flavors.length:index)*2.05;hero.scene.add(can);heroCans.push(can);
    const detailCan=can.clone(true);detailCan.position.set(0,0,0);detailCan.scale.setScalar(1.12);detailCan.visible=index===active;detail.scene.add(detailCan);detailCans.push(detailCan);
  });
  document.querySelectorAll('.can-fallback').forEach(el=>el.hidden=true);
  selectFlavor(active);wakeRender();loadCustomModels();
  reduced.addEventListener('change',()=>{dirty=true;wakeRender();});
} catch(error) {
  console.warn('WebGL unavailable; CSS product preview enabled.',error);
  $('#render-notice').hidden=false;
  views.forEach(view=>{view.renderer.domElement.remove();view.renderer.dispose();view.resize.disconnect();view.observer.disconnect();});
  views=[];document.querySelectorAll('.can-fallback').forEach(el=>el.hidden=false);
}

window.addEventListener('pagehide',()=>{
  destroyed=true;cancelAnimationFrame(frame);renderWake.disconnect();
  views.forEach(view=>{view.resize.disconnect();view.observer.disconnect();view.renderer.dispose();});
  disposables.forEach(resource=>resource.dispose());
},{once:true});




