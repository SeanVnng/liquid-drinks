// Diagnostic autonome : fonctionne même si les imports Three.js échouent.
(() => {
  function notice(title,message){
    if(document.getElementById('startup-notice'))return;
    const box=document.createElement('aside');box.id='startup-notice';box.setAttribute('role','alert');
    const heading=document.createElement('strong');heading.textContent=title;
    const text=document.createElement('p');text.textContent=message;
    const link=document.createElement('a');link.href='http://127.0.0.1:4173/';link.textContent='Open local site ↗';
    const close=document.createElement('button');close.type='button';close.textContent='Close';close.addEventListener('click',()=>box.remove());
    box.append(heading,text,link,close);document.body.append(box);
  }
  if(location.protocol==='file:'){
    notice('3D preview unavailable.','Extract the full ZIP, run lancer-site.cmd and open http://127.0.0.1:4173/.');
    return;
  }
  document.querySelector('script[type="module"][src^="app.js"]')?.addEventListener('error',()=>notice('The 3D module could not load.','Check your connection, run the complete folder with lancer-site.cmd and refresh the page.'));
})();
