// Interactions indépendantes du module 3D : FAQ et animations restent utilisables
// même si le CDN Three.js ou WebGL est indisponible.
(() => {
  const dialog = document.querySelector('#product-dialog');
  document.querySelector('#learn-more').addEventListener('click', () => {
    document.querySelector('#dialog-title').textContent = document.querySelector('#product-title').innerText.replace(/\s+/g,' ');
    document.querySelector('#dialog-description').textContent = document.querySelector('#product-description').textContent;
    dialog.showModal();
  });
  ['close-dialog','dialog-done'].forEach(id => document.getElementById(id).addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close(); } });
  window.addEventListener('load', () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.product-visual',{y:35,scale:.96},{y:0,scale:1,duration:1,ease:'power3.out',scrollTrigger:{trigger:'#flavors',start:'top 85%',once:true}});
      gsap.fromTo('.product-copy .description,.product-actions,.thumbnail-row',{y:22,opacity:.3},{y:0,opacity:1,duration:.8,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:'#flavors',start:'top 75%',once:true}});
      gsap.from('.footer-word',{yPercent:20,scrollTrigger:{trigger:'.footer',start:'top bottom',end:'bottom bottom',scrub:1}});
    });
    // Keep the mobile collage stable when browser bars or orientation change.
    // Its finite entrance remains in site-animations.js; parallax is desktop only.
    mm.add('(min-width: 1101px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({scrollTrigger:{trigger:'#intro',start:'top top',end:'bottom top',scrub:.4}})
        .to('.intro-word',{scale:1.15,opacity:0,ease:'none'},0)
        .to('.intro-can-left',{xPercent:-70,yPercent:-40,rotation:50,ease:'none'},0)
        .to('.intro-can-center',{yPercent:-75,rotation:240,ease:'none'},0)
        .to('.intro-can-right',{xPercent:70,yPercent:-40,rotation:-50,ease:'none'},0)
        .to('.intro-bottom',{opacity:0,y:40,ease:'none'},0);
    });
    mm.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      // La galerie lifestyle reste dans le flux : pas de pin-spacer entre les photos
      // « Le flow » et son titre. Le défilement horizontal reste natif et tactile.
      document.querySelectorAll('.horizontal:not(#lifestyle)').forEach(section => {
        section.classList.add('is-pinned');
        const track = section.querySelector('.horizontal-track');
        const distance = () => Math.max(0, track.scrollWidth - section.clientWidth + parseFloat(getComputedStyle(section).paddingLeft) * 2);
        gsap.to(track, { x: () => -distance(), ease:'none', scrollTrigger:{ trigger:section, start:'top top', end:() => '+=' + Math.max(500,distance()), pin:true, scrub:1, invalidateOnRefresh:true, anticipatePin:1 } });
      });
      return () => document.querySelectorAll('.horizontal').forEach(section => section.classList.remove('is-pinned'));
    });
    // La galerie lifestyle est pilotée par lifestyle-gallery.js, indépendamment
    // des recalculs de ScrollTrigger des autres animations de la page.
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    document.querySelectorAll('.photo-card img').forEach(img => img.addEventListener('load', () => ScrollTrigger.refresh(), {once:true}));
    window.addEventListener('pagehide', () => mm.revert(), {once:true});
  });
})();

