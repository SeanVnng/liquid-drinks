// The gallery's horizontal position always follows its actual position in the page.
// No cached ScrollTrigger start/end: font, language and layout changes cannot leave
// it parked on the last photo before the user reaches the section.
(() => {
  const section=document.querySelector('#lifestyle');
  if(!section)return;
  const track=section.querySelector('.lifestyle-track');
  const heading=section.querySelector('#lifestyle-title');
  const desktop=matchMedia('(min-width:901px) and (min-height:600px) and (prefers-reduced-motion:no-preference)');
  let cleanup=()=>{};

  function setup(){
    cleanup();cleanup=()=>{};
    if(!desktop.matches)return;
    const scene=document.createElement('div');scene.className='lifestyle-scroll-scene';
    heading.before(scene);scene.append(heading,track);section.classList.add('wheel-scroll');
    track.scrollLeft=0;
    const cards=[...track.querySelectorAll('.photo-card')];
    let travel=0,offset=84,frame=0,measureNeeded=true,width=0;

    function update(){
      frame=0;
      if(measureNeeded){
        measureNeeded=false;
        const style=getComputedStyle(scene);
        width=scene.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
        // Layout width remains stable while the individual cards tilt in perspective.
        const next=Math.max(0,track.offsetWidth-width);
        offset=parseFloat(style.top)||0;
        if(Math.abs(next-travel)>.1){travel=next;section.style.setProperty('--lifestyle-travel',`${travel}px`);}
      }
      const progress=Math.min(travel,Math.max(0,offset-section.getBoundingClientRect().top));
      track.style.transform=`translate3d(${-progress}px,0,0)`;
      cards.forEach(card=>{
        const relative=Math.max(-1,Math.min(1,(card.offsetLeft+card.offsetWidth/2-progress-width/2)/width));
        card.style.transform=`rotateY(${-relative*9}deg) scale(${1-Math.abs(relative)*.045})`;
      });
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update);}
    function measure(){measureNeeded=true;schedule();}
    function keyboard(event){
      if(event.target!==track||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      if(event.key==='Home'||event.key==='End'){
        const start=scrollY+section.getBoundingClientRect().top-offset;
        window.scrollTo({top:start+(event.key==='End'?travel:0),behavior:'smooth'});
      }else window.scrollBy({top:event.key==='ArrowRight'?240:-240,behavior:'smooth'});
    }
    const resize=new ResizeObserver(measure);
    // Also watch page reflow above the gallery (fonts, translations, images).
    [scene,track,document.body].forEach(element=>resize.observe(element));
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',measure,{passive:true});
    addEventListener('pageshow',measure);
    document.addEventListener('liquid:layoutchange',measure);
    track.addEventListener('keydown',keyboard);
    update();
    cleanup=()=>{
      cancelAnimationFrame(frame);resize.disconnect();
      removeEventListener('scroll',schedule);removeEventListener('resize',measure);removeEventListener('pageshow',measure);
      document.removeEventListener('liquid:layoutchange',measure);track.removeEventListener('keydown',keyboard);
      scene.before(heading,track);scene.remove();section.classList.remove('wheel-scroll');
      section.style.removeProperty('--lifestyle-travel');track.style.removeProperty('transform');cards.forEach(card=>card.style.removeProperty('transform'));
    };
  }
  desktop.addEventListener('change',setup);setup();
  addEventListener('pagehide',event=>{if(event.persisted)return;cleanup();desktop.removeEventListener('change',setup);},{once:true});
})();
