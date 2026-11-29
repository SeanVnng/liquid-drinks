// Section entrances follow real visibility, so page reflow cannot consume them
// before the reader arrives. They work even when the GSAP CDN is unavailable.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const groups=new Map(),targets=new Set();
  const add=(anchor,elements,kind='card')=>{
    const items=[...elements].filter(element=>element&&!targets.has(element));
    if(!anchor||!items.length)return;
    items.forEach(element=>targets.add(element));
    if(!groups.has(anchor))groups.set(anchor,{items:[],animations:[],visible:false});
    groups.get(anchor).items.push(...items.map((element,index)=>({element,index,kind})));
    anchor.dataset.motionReveal='ready';
  };
  document.querySelectorAll('#hero-title,.network-title,.network-subtitle,.nutrition-intro h2,#benefits-title,#faq-title,#vote-title,#lifestyle-title').forEach(heading=>{
    if(!heading.querySelector('.motion-line')){
      const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT),nodes=[];
      let node;while(node=walker.nextNode())if(node.textContent.trim())nodes.push(node);
      nodes.forEach(node=>{const line=document.createElement('span');line.className='motion-line';node.before(line);line.append(node);});
    }
    add(heading,heading.querySelectorAll('.motion-line'),'heading');
  });
  const productTitle=document.querySelector('#product-title');
  if(productTitle)add(productTitle.closest('.product-copy'),[productTitle],'heading');
  document.querySelectorAll('.three-grid,.compact-rewards,.benefits-track,.faq-grid,.vote-grid,.recycling-steps').forEach(group=>add(group,[...group.children].filter(element=>element.matches('article,details,p'))));
  document.querySelectorAll('.nutrition-card,.station-detail,.map-shell,.live-converter,.phone-frame').forEach(element=>add(element.closest('section'),[element],'visual'));
  document.querySelectorAll('.machine-scene,.impact-orbit img').forEach(element=>add(element.closest('section'),[element],'visual'));

  function enter(anchor,group){
    const run=group.run=(group.run||0)+1;
    group.animations.forEach(animation=>animation.cancel());group.animations=[];
    if(reduced.matches){anchor.dataset.motionReveal='reduced';return;}
    const small=matchMedia('(max-width:800px)').matches;
    anchor.dataset.motionReveal='entering';
    group.items.forEach(({element,index,kind})=>{
      let from,to={opacity:1,translate:'0px 0px',rotate:'0deg',scale:'1'};
      let duration=950,easing='cubic-bezier(.2,.9,.25,1.2)';
      if(kind==='heading'){
        from={opacity:.15,translate:`0px ${small?28:55}px`,rotate:`${index%2?-1:1}deg`,scale:'.9'};
        duration=900;easing='cubic-bezier(.16,1,.3,1)';
      }else if(kind==='stamp'){
        from={opacity:0,translate:'0px 0px',rotate:'-65deg',scale:'.25'};
      }else{
        const distance=small?18:kind==='photo'?65:45;
        from={opacity:.15,translate:`${index%2?distance:-distance}px ${small?35:70}px`,rotate:`${small?0:index%2?4:-4}deg`,scale:kind==='photo'?'.87':'.95'};
      }
      const animation=element.animate([from,to],{duration,delay:index*85,easing,fill:'none'});
      group.animations.push(animation);
      animation.finished.catch(()=>{});
    });
    Promise.allSettled(group.animations.map(animation=>animation.finished)).then(()=>{if(group.visible&&group.run===run)anchor.dataset.motionReveal='shown';});
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const group=groups.get(entry.target);
    if(entry.isIntersecting&&!group.visible){group.visible=true;enter(entry.target,group);}
    else if(!entry.isIntersecting){group.visible=false;entry.target.dataset.motionReveal='ready';}
  }),{threshold:.08,rootMargin:'0px 0px -35px 0px'});
  groups.forEach((group,anchor)=>observer.observe(anchor));
  const updatePreference=()=>groups.forEach((group,anchor)=>{
    group.animations.forEach(animation=>animation.cancel());
    if(group.visible)enter(anchor,group);
  });
  reduced.addEventListener('change',updatePreference);
  addEventListener('pagehide',()=>{observer.disconnect();groups.forEach(group=>group.animations.forEach(animation=>animation.cancel()));reduced.removeEventListener('change',updatePreference);},{once:true});
  document.documentElement.dataset.sectionAnimations='ready';
})();
