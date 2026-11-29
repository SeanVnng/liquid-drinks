import {t,locale,language} from './i18n.js';
import {stepPreview} from './move-core.mjs';
const $=s=>document.querySelector(s),fmt=n=>n.toLocaleString(locale());
const slider=$('#live-steps'),secondary=$('#step-simulation');
const phone=$('.phone-frame');
if(slider&&phone){
 // Distinguer les valeurs simulées du solde réellement enregistré dans ce navigateur.
 phone.querySelectorAll('[data-total-steps],[data-total-kcal],[data-wallet-points]').forEach(node=>{
  const key=node.hasAttribute('data-total-steps')?'steps':node.hasAttribute('data-total-kcal')?'kcal':'points';
  ['data-total-steps','data-total-kcal','data-wallet-points'].forEach(attr=>node.removeAttribute(attr));node.dataset.preview=key;
 });
 let pending=0,current=Number(slider.value);
 const ring=$('.step-ring');
 ring.innerHTML='<svg class="live-ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-track" cx="60" cy="60" r="52"/><circle class="ring-fill" cx="60" cy="60" r="52" pathLength="100"/></svg><div><strong data-preview="steps">0</strong><span>/ 40,000 STEPS</span></div>';
 const arc=ring.querySelector('.ring-fill');
 const status=$('#live-promo'),feedback=$('#phone-feedback');
 const nodes={steps:[...phone.querySelectorAll('[data-preview="steps"]')],kcal:[...phone.querySelectorAll('[data-preview="kcal"]')],points:[...phone.querySelectorAll('[data-preview="points"]')]};
 const labels=[...document.querySelectorAll('[data-live-steps]')];
 const tiers=[...document.querySelectorAll('[data-live-tier]')];
 function paint(){
  pending=0;const p=stepPreview(current);
  slider.value=p.steps;
  if(secondary)secondary.value=p.steps;
  for(const key of Object.keys(nodes))nodes[key].forEach(node=>node.textContent=fmt(p[key]));
  labels.forEach(node=>node.textContent=fmt(p.steps));
  slider.style.setProperty('--fill',Math.min(100,p.steps/40000*100)+'%');
  arc.style.strokeDashoffset=String(100-p.progress*100);
  ring.setAttribute('aria-label',`${fmt(p.steps)} / ${fmt(40000)}`);
  status.textContent=p.discount?`−${p.discount} % fitness`:t('Your next reward');
  $('#live-points').textContent=fmt(p.points)+' pts';
  $('#live-next').textContent=p.next?`${fmt(p.remaining)} ${language()==='es'?'pasos hasta':'steps to'} ${p.next===10000?'−10':p.next===25000?'−20':'−25'} %`:t('All fitness milestones unlocked.');
  $('#phone-discount').textContent=p.discount?`−${p.discount} %`:'0 %';
  feedback.textContent=p.next?`${fmt(p.remaining)} ${language()==='es'?'pasos para el siguiente nivel.':'steps to your next milestone.'}`:t('Goal reached. Keep your flow!');
  tiers.forEach(node=>{const unlocked=p.points>=Number(node.dataset.liveTier);node.classList.toggle('is-unlocked',unlocked);node.querySelector('small').textContent=unlocked?t('Unlocked in preview'):t('Locked');});
  if($('#sim-step-output')){$('#sim-step-output').textContent=fmt(p.steps);$('#sim-kcal').textContent=fmt(p.kcal);$('#sim-points').textContent=fmt(p.points);}
  document.documentElement.dataset.previewSteps=String(p.steps);
 }
 function schedule(value){current=Number(value);if(!pending)pending=requestAnimationFrame(paint);}
 slider.addEventListener('input',()=>schedule(slider.value));
 secondary?.addEventListener('input',()=>schedule(secondary.value));
 document.addEventListener('liquid:languagechange',paint);
 paint();
 addEventListener('pagehide',()=>cancelAnimationFrame(pending),{once:true});
}
