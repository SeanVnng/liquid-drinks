// Finite entrance and interaction animations; the page never waits on a loader.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion:reduce)'),running=new Set(),intro=[];
  function play(element,keyframes,options={}){
    if(!element||reduced.matches||!element.animate)return;
    const animation=element.animate(keyframes,{duration:750,easing:'cubic-bezier(.2,.8,.2,1)',...options});
    running.add(animation);animation.finished.catch(()=>{}).finally(()=>running.delete(animation));return animation;
  }
  function enter(){
    if(scrollY>innerHeight*.3||location.hash&&location.hash!=='#intro')return;
    intro.push(play(document.querySelector('.intro-word'),[{opacity:0,translate:'0 60px',scale:'.95'},{opacity:1,translate:'0 0',scale:'1'}],{duration:1100}));
    ['.intro-can-left','.intro-can-center','.intro-can-right'].forEach((selector,i)=>intro.push(play(document.querySelector(selector),[{opacity:0,translate:`${i===0?'-12vw':i===2?'12vw':'0'} ${i===1?'-18vh':'12vh'}`,rotate:`${i===0?-15:i===2?15:-10}deg`},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:1250,delay:100+i*100})));
    play(document.querySelector('.intro-bottom'),[{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:700,delay:500});
  }
  const stopIntro=()=>{if(scrollY>90)intro.forEach(animation=>animation?.cancel());};
  addEventListener('scroll',stopIntro,{passive:true});
  document.addEventListener('liquid:flavorchange',()=>{
    const section=document.querySelector('#flavors'),rect=section.getBoundingClientRect();
    if(rect.top>=innerHeight||rect.bottom<=0)return;
    section.querySelectorAll('#product-title,#product-description').forEach((element,i)=>play(element,[{opacity:.25,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:650,delay:i*60}));
    play(section.querySelector('.product-visual'),[{rotate:'3deg',scale:'.97'},{rotate:'0deg',scale:'1'}],{duration:850});
  });
  document.querySelectorAll('[data-vote]').forEach(button=>button.addEventListener('click',()=>play(button.closest('.vote-card'),[{translate:'0 0'},{translate:'0 -10px',offset:.4},{translate:'0 0'}],{duration:500})));
  const stopAll=()=>{if(reduced.matches)running.forEach(animation=>animation.cancel());};
  reduced.addEventListener('change',stopAll);
  if(document.readyState==='complete')enter();else addEventListener('load',enter,{once:true});
  addEventListener('pagehide',()=>{running.forEach(animation=>animation.cancel());removeEventListener('scroll',stopIntro);reduced.removeEventListener('change',stopAll);},{once:true});
  document.documentElement.dataset.siteAnimations='ready';
})();
