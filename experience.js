(()=>{
 const $=s=>document.querySelector(s);
 const machine=$('.machine-scene');
 if(machine){const link=document.createElement('a');link.href='#station-map';link.className='action-button visual-action';link.textContent='Find your station ↗';machine.append(link);}
 const pass=$('.fitness-pass');
 if(pass){const controls=document.createElement('div');controls.className='pass-controls';controls.setAttribute('aria-label','Aperçu des réductions');[10,20,25].forEach((discount,index)=>{const button=document.createElement('button');button.textContent=`−${discount} %`;button.setAttribute('aria-pressed',String(discount===25));button.addEventListener('click',()=>{controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));pass.querySelector('strong').textContent=`−${discount}%`;const p=pass.querySelector('p');p.textContent=`Aperçu : ${[1000,2500,4000][index].toLocaleString('fr-FR')} points · ${[100000,250000,400000][index].toLocaleString('fr-FR')} pas cumulés. Programme de démonstration.`;});controls.append(button);});pass.append(controls);}
 const impact=$('.impact-tag');
 if(impact){const link=document.createElement('a');link.href='#impact-loop';link.innerHTML='CARTON.<br>WHAT NEXT? ↗';link.setAttribute('aria-label','Discover the carton cycle');impact.replaceChildren(link);}
 const tabs=[...document.querySelectorAll('[data-phone-tab]')];
 tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));document.querySelectorAll('[data-phone-panel]').forEach(p=>p.hidden=p.dataset.phonePanel!==tab.dataset.phoneTab);}));
 $('#phone-walk')?.addEventListener('click',()=>{document.dispatchEvent(new Event('liquid:phonewalk'));$('#phone-feedback').textContent='Marche de démo ajoutée : +1 000 pas · +10 points.';});
 $('#phone-goal')?.addEventListener('change',()=>{document.dispatchEvent(new Event('liquid:goalchange'));$('#phone-feedback').textContent=`Objectif : ${Number($('#phone-goal').value).toLocaleString('fr-FR')} pas. À votre rythme !`;});
 document.querySelectorAll('[data-phone-city]').forEach(button=>button.addEventListener('click',()=>{document.querySelector(`#city-list [data-city="${button.dataset.phoneCity}"]`)?.click();history.replaceState(null,'','#station-map');$('#station-map').scrollIntoView({behavior:'instant',block:'start'});}));
 // Photo assembly and title entrances are registered in section-animations.js.

})();




