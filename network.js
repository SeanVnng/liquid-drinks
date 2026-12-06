import {language} from './i18n.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const menu=$('.site-menu'),toggle=$('.menu-toggle');
toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('menu-open',open);};
all('#main-menu a').forEach(a=>a.onclick=()=>{menu.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');});
addEventListener('keydown',e=>{if(e.key==='Escape'){menu.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');}});
document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target)){menu.classList.remove('menu-open');toggle.setAttribute('aria-expanded','false');}});
addEventListener('scroll',()=>menu.classList.toggle('is-scrolled',scrollY>50),{passive:true});
const cities=[
 ['Madrid',40.4168,-3.7038,'Retiro','Urban walks','Paseos urbanos','Pure Water'],
 ['Barcelona',41.3874,2.1686,'Waterfront / Frente marítimo','Walks & skate','Paseos y skate','Watermelon / Kiwi'],
 ['Valencia',39.4699,-.3763,'Turia','Running & cycling','Correr y ciclismo','Apple / Cucumber'],
 ['Sevilla',37.3891,-5.9845,'María Luisa','Garden walks','Paseos por jardines','White Peach / Elderflower'],
 ['Málaga',36.7213,-4.4214,'Port / Puerto','Coastal walks','Paseos costeros','Watermelon / Kiwi'],
 ['Bilbao',43.263,-2.935,'Nervión','Riverside walks','Paseos junto al río','Pure Water'],
 ['Zaragoza',41.6488,-.8891,'Ebro','Walking & running','Caminar y correr','Strawberry / Rhubarb'],
 ['Alicante',38.3452,-.481,'Explanada','Seaside walks','Paseos junto al mar','Apple / Cucumber'],
 ['Palma',39.5696,2.6502,'Bay / Bahía','Walking & cycling','Caminar y ciclismo','White Peach / Elderflower']
];
let selected=cities[0],zoom=1;
function applyZoom(){const x=(selected[2]+10)*58/9,y=(45-selected[1])*76/6.5;$('#map-world').style.transform=`scale(${zoom}) translate(${zoom>1?50-x:0}%,${zoom>1?50-y:0}%)`;$('#map-plus').disabled=zoom>=1.8;$('#map-minus').disabled=zoom<=1;}
function select(city){selected=city;const es=language()==='es';$('#city-name').textContent=city[0];$('#city-description').textContent=es?`Zona propuesta en ${city[0]}. Ubicaciones y horarios pendientes de confirmación.`:`Proposed area in ${city[0]}. Locations and opening hours are yet to be confirmed.`;const box=$('#city-extras');box.replaceChildren();const grid=document.createElement('div');grid.className='city-facts';const landmark=city[3].includes(' / ')?city[3].split(' / ')[es?1:0]:city[3];[[es?'Tu punto de referencia':'Your landmark',landmark],[es?'Tu movimiento':'Your movement',city[es?5:4]],[es?'Sabor sugerido':'Suggested flavour',city[6]],[es?'Red propuesta':'Proposed network',es?'Deporte y movilidad urbana':'Sport and urban movement']].forEach(([label,value])=>{const div=document.createElement('div'),span=document.createElement('span'),strong=document.createElement('strong');span.textContent=label;strong.textContent=value;div.append(span,strong);grid.append(div);});box.append(grid);$('#city-map-link').href=`https://www.openstreetmap.org/#map=12/${city[1]}/${city[2]}`;all('[data-city]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.city===city[0])));applyZoom();}
cities.forEach(city=>{const b=document.createElement('button');b.className='map-pin';b.dataset.city=city[0];b.style.left=(city[2]+10)*58/9+'%';b.style.top=(45-city[1])*76/6.5+'%';b.setAttribute('aria-label',city[0]);const span=document.createElement('span');span.textContent=city[0];b.append(span);b.onclick=()=>select(city);$('#map-pins').append(b);});
function list(){const query=$('#city-search').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();$('#city-list').replaceChildren();cities.filter(c=>c[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(query)).forEach(city=>{const b=document.createElement('button');b.dataset.city=city[0];b.textContent=city[0];b.onclick=()=>select(city);$('#city-list').append(b);});select(selected);}
$('#city-search').oninput=list;$('#map-plus').onclick=()=>{zoom=Math.min(1.8,zoom+.2);applyZoom();};$('#map-minus').onclick=()=>{zoom=Math.max(1,zoom-.2);applyZoom();};$('#map-reset').onclick=()=>{zoom=1;applyZoom();};list();document.addEventListener('liquid:languagechange',()=>select(selected));
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('./app-sw.js').catch(()=>{});
const hash=location.hash;if(hash)addEventListener('load',()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(location.hash===hash)document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant'});}))),{once:true});
