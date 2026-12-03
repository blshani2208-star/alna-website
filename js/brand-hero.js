(()=>{
 const root=document.getElementById('brand-hero');if(!root)return;
 const visual=root.querySelector('.visual'),button=root.querySelector('.bh-motion'),label=button.querySelector('.bh-motion-label'),he=document.documentElement.lang==='he',media=matchMedia('(prefers-reduced-motion: reduce)');
 function set(paused){visual.classList.toggle('paused',paused);button.setAttribute('aria-pressed',String(paused));label.textContent=he?(paused?'הפעלת התנועה':'עצירת התנועה'):(paused?'Play animation':'Pause animation')}
 button.addEventListener('click',()=>set(!visual.classList.contains('paused')));
 function preference(){if(media.matches){set(true);button.hidden=true}else button.hidden=false}
 preference();media.addEventListener('change',preference);
})();
