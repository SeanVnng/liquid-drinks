import {language} from './i18n.js';

const key='liquid-next-flavour-v1';
const names={mango:'Mango Rush',coco:'Coco Chill',mint:'Mint Frost'};
let choice=null, saved=true;
function readChoice(){
  try{const value=JSON.parse(localStorage.getItem(key));return value?.version===1&&Object.hasOwn(names,value.flavor)?value.flavor:null;}
  catch{return null;}
}
function render(){
  const es=language()==='es';
  document.querySelectorAll('[data-vote]').forEach(button=>{
    const selected=button.dataset.vote===choice;
    button.setAttribute('aria-pressed',String(selected));
    button.closest('.vote-card').classList.toggle('is-selected',selected);
  });
  const status=document.querySelector('#vote-status');
  status.textContent=choice
    ?(es?`Tu elección: ${names[choice]}. ${saved?'¡Voto guardado!':'Seleccionado para esta sesión; el almacenamiento no está disponible.'}`:`Your pick: ${names[choice]}. ${saved?'Vote saved!':'Selected for this session; browser storage is unavailable.'}`)
    :(es?'Tu próximo favorito empieza con tu voto.':'Your next favourite starts with your vote.');
}
document.querySelectorAll('[data-vote]').forEach(button=>button.addEventListener('click',()=>{
  choice=button.dataset.vote;
  try{localStorage.setItem(key,JSON.stringify({version:1,flavor:choice}));saved=true;}catch{saved=false;}
  render();
}));
choice=readChoice();render();
document.addEventListener('liquid:languagechange',render);
addEventListener('storage',event=>{if(event.key===key||event.key===null){choice=readChoice();saved=true;render();}});
