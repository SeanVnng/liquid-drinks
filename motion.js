// Chorégraphie de la page unique. La rotation des briques reste pilotée par l'utilisateur.
(() => {
  const scenes=[
    ['#intro','#ffb772','#bca0ff','#ff83b7','#ffed75','✳'],
    ['#home',null,null,null,null,null],
    ['#flavors',null,null,null,null,null],
    ['#nutrition','#f8f8e9','#d8f98b','#ffb4d4','#adc7ff','↗'],
    ['#stations .station-hero','#a0e9ed','#32e1d5','#c9ff58','#a985ff','✳'],
    ['#station-map','#f8f6df','#fff480','#9de5dc','#f8b4cd','↗'],
    ['#stations .process-section','#ead8ff','#ffa4ca','#b8c7ff','#e5f982','✳'],
    ['#mobile-app .app-hero','#c9a4ff','#ff66c3','#83b9ff','#e4ff58','↗'],
    ['#move-lab','#f8e8fd','#b9e9d4','#f5b3dd','#f5ed86','✳'],
    ['#fitness','#ffca9b','#ffca9b','#f5b1d7','#d0c4fa','↗'],
    ['#rewards','#d9ed99','#94e0c2','#effa78','#bbbcff','↗'],
    ['#impact .impact-hero','#c7ed7a','#68d9a7','#fbf47b','#abdeec','✳'],
    ['#impact-loop','#f2f3cc','#c5ec80','#ffddb0','#a5dfd4','↗'],
    ['#impact .recycling-section','#bce4ce','#9bddb9','#e3ef8b','#9edfe8','✳'],
    ['#flow-stories','#ffabbd','#ffd76c','#b1e8db','#ffabbd',null],
    ['#lifestyle','#f7bfd9','#ffd17a','#d8b7ff','#a7e2d1','↗'],
    ['#benefits','#a555b1','#ec6e83','#f3a550','#8063c9','✳'],
    ['#faq','#a34c9e','#d7648b','#8b64c1','#da9552','↗'],
    ['#vote','#a34c9e','#d7648b','#8b64c1','#da9552',null],
    ['#contact','#b466ae','#eb8e7b','#f8be64','#8b70c9','✳'],
  ];
  const layers=[];
  // Déplacer les teintes voisines évite un mélange gris lors des transitions de couleurs.
  function shiftedColor(hex,angle){
    const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
    const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
    let hue=0;if(d){if(max===r)hue=((g-b)/d)%6;else if(max===g)hue=(b-r)/d+2;else hue=(r-g)/d+4;hue*=60;}
    return `hsl(${(hue+angle+360)%360},95%,${Math.min(68,Math.max(52,l*100-3))}%)`;
  }
  scenes.forEach(([selector,base,a,b,c,symbol],index)=>{
    const section=document.querySelector(selector);if(!section)return;
    section.classList.add('motion-surface');
    const atmosphere=document.createElement('div');atmosphere.className='motion-atmosphere';atmosphere.setAttribute('aria-hidden','true');
    const wash=document.createElement('div');wash.className='motion-wash';atmosphere.append(wash);
    if(base){atmosphere.style.setProperty('--scene-base',base);atmosphere.style.setProperty('--scene-a',a);atmosphere.style.setProperty('--scene-b',b);atmosphere.style.setProperty('--scene-c',c);}
    section.prepend(atmosphere);
    let shape=null;
    if(symbol){shape=document.createElement('span');shape.className='motion-shape';shape.textContent=symbol;shape.setAttribute('aria-hidden','true');if(selector==='#benefits'||selector==='#faq'||selector==='#contact')shape.style.color='#fff';section.append(shape);}
    layers.push({section,atmosphere,shape,colors:[a,b,c],index});
  });

  const ribbons=[['#stations','FIND YOUR STATION','24/7. YOUR WAY.','#18372e','#dafa72'],['#mobile-app','MOVE. EARN. REPEAT.','1,000 STEPS → 100 POINTS','#f08bbf','#18372e'],['#fitness','YOUR MOVEMENT. YOUR REWARDS.','KEEP YOUR FLOW.','#18372e','#ffcf89'],['#impact','CARTON FIRST. ALWAYS SORT.','THINK ABOUT WHAT’S NEXT.','#dfef75','#18372e']];
  ribbons.forEach(([selector,text,second,bg,ink],index)=>{
    const group=document.querySelector(selector);if(!group)return;
    const band=document.createElement('div');band.className='motion-ribbon'+(index%2?' is-reversed':'');band.setAttribute('aria-hidden','true');band.style.setProperty('--ribbon-bg',bg);band.style.setProperty('--ribbon-ink',ink);
    const track=document.createElement('div');track.className='motion-ribbon-track';const part=document.createElement('span');
    // Deux moitiés de largeur identique permettent un défilement continu sans saut.
    for(let i=0;i<2;i++){const t=document.createElement('span');t.textContent=text;const star=document.createElement('i');star.textContent='✳';const t2=document.createElement('span');t2.textContent=second;const star2=document.createElement('i');star2.textContent='↗';part.append(t,star,t2,star2);}
    track.append(part,part.cloneNode(true));band.append(track);
    // La section compacte a son propre padding : placer son bandeau à la jonction,
    // hors du contenu, pour conserver toute la largeur sur desktop comme sur mobile.
    if(group.matches('.fitness-compact'))group.before(band);else group.prepend(band);
  });

  const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-in-view',e.isIntersecting)),{rootMargin:'100px'});
  document.querySelectorAll('.motion-surface,.motion-ribbon').forEach(s=>observer.observe(s));
  const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);

  function init(){
    if(!window.gsap||!window.ScrollTrigger)return;
    const gsap=window.gsap,ST=window.ScrollTrigger;gsap.registerPlugin(ST);
    const mm=gsap.matchMedia();
    mm.add({motion:'(prefers-reduced-motion: no-preference)',desktop:'(min-width: 801px)'},context=>{
      if(!context.conditions.motion)return;
      const wide=context.conditions.desktop;
      // All title/card entrances are handled by section-animations.js. Native
      // visibility keeps them replayable and independent of GSAP layout refreshes.
      [
        ['.machine-scene',-10,12,9,-4],['.fitness-pass',-10,10,-9,6],['.impact-orbit img',8,-5,-22,-5],
      ].forEach(([selector,fromX,toX,fromRot,toRot])=>{
        const visual=document.querySelector(selector);if(!visual)return;
        gsap.fromTo(visual,{xPercent:wide?fromX:0,y:wide?45:20,rotation:fromRot},{xPercent:wide?toX:0,y:wide?-45:-15,rotation:toRot,ease:'none',scrollTrigger:{trigger:visual.closest('.network-hero'),start:'top bottom',end:'bottom top',scrub:1.2}});
      });
      const orbit=document.querySelector('.orbit-word');if(orbit)gsap.to(orbit,{rotation:190,ease:'none',scrollTrigger:{trigger:'#impact',start:'top bottom',end:'bottom top',scrub:1.4}});
      document.querySelectorAll('.round-stamp,.impact-tag').forEach(stamp=>gsap.fromTo(stamp,{rotation:-18,scale:.82},{rotation:18,scale:1.04,ease:'none',scrollTrigger:{trigger:stamp.closest('.network-hero'),start:'top bottom',end:'bottom top',scrub:1.2}}));
      gsap.to(progress,{scaleX:1,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.15}});
      // Animation de réaction à un gain/débit de points, sans modifier les chiffres eux-mêmes.
      const numberObserver=new MutationObserver(changes=>{const targets=[...new Set(changes.map(c=>c.target.nodeType===3?c.target.parentElement:c.target))];gsap.fromTo(targets,{scale:1.09},{scale:1,duration:.35,ease:'back.out(1.4)',overwrite:true});});
      document.querySelectorAll('[data-wallet-points]').forEach(node=>numberObserver.observe(node,{childList:true,characterData:true,subtree:true}));
      return()=>{numberObserver.disconnect();};
    });
    document.querySelectorAll('.faq-grid details').forEach(details=>details.addEventListener('toggle',()=>{if(details.open&&!matchMedia('(prefers-reduced-motion: reduce)').matches){gsap.fromTo(details.querySelector('p'),{y:12,opacity:.2},{y:0,opacity:1,duration:.3,clearProps:'transform,opacity'});}requestAnimationFrame(()=>ST.refresh());}));
    document.fonts.ready.then(()=>ST.refresh());
    let refreshFrame;
    const refreshLayout=()=>{cancelAnimationFrame(refreshFrame);refreshFrame=requestAnimationFrame(()=>ST.refresh());};
    document.addEventListener('liquid:layoutchange',refreshLayout);
    addEventListener('pagehide',()=>{mm.revert();observer.disconnect();cancelAnimationFrame(refreshFrame);document.removeEventListener('liquid:layoutchange',refreshLayout);},{once:true});
    document.documentElement.dataset.motionReady='true';
  }
  if(document.readyState==='complete')init();else addEventListener('load',init,{once:true});
})();
