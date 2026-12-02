(()=>{
  // Preserve native anchor scrolling, then give keyboard users a meaningful target.
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    if(a.id==='cookie-prefs-link')return;
    a.addEventListener('click',()=>{const id=a.getAttribute('href').slice(1),target=document.getElementById(id);if(!target)return;if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');requestAnimationFrame(()=>target.focus({preventScroll:true}))});
  });
  const root=document.getElementById('alna-complete-preview');if(!root)return;
  const tabs=[...root.querySelectorAll('.ap-tabs button')];
  function tabOrder(){tabs.forEach(t=>t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1)}
  tabOrder();tabs.forEach(t=>new MutationObserver(tabOrder).observe(t,{attributes:true,attributeFilter:['aria-selected']}));
  const mini=root.querySelector('.ap-mini-sources'),sources=[...mini.querySelectorAll('.ap-source-stack span')],result=mini.querySelector('.ap-result');
  const media=matchMedia('(prefers-reduced-motion: reduce)'),ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');svg.classList.add('ap-source-motion');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');mini.appendChild(svg);
  let raf=0,played=false,inView=false,startTime=null,paths=[],dots=[];
  function stop(){cancelAnimationFrame(raf);raf=0;startTime=null;mini.dataset.motionActive='false';svg.replaceChildren();paths=[];dots=[]}
  function start(){
    stop();if(media.matches||mini.hidden||!inView)return;
    played=false;mini.dataset.motionActive='true';mini.dataset.motionElapsed='0';
    const box=mini.getBoundingClientRect(),dest=result.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
    for(const source of sources){const s=source.getBoundingClientRect(),toLeft=dest.x<s.x,sx=(toLeft?s.left:s.right)-box.left,sy=s.top+s.height/2-box.top,ex=(toLeft?dest.right:dest.left)-box.left,ey=dest.top+dest.height/2-box.top,mx=(sx+ex)/2;const path=document.createElementNS(ns,'path');path.setAttribute('d',`M${sx} ${sy} C${mx} ${sy},${mx} ${ey},${ex} ${ey}`);path.setAttribute('fill','none');path.setAttribute('stroke','none');svg.appendChild(path);paths.push(path);const dot=document.createElementNS(ns,'circle');dot.setAttribute('r','2.5');dot.setAttribute('opacity','0');svg.appendChild(dot);dots.push(dot)}
    function tick(now){if(startTime===null)startTime=now;const elapsed=now-startTime;mini.dataset.motionElapsed=String(Math.round(elapsed));paths.forEach((path,i)=>{const t=(elapsed-i*220)/1900,v=Math.max(0,Math.min(1,t)),ease=v*v*(3-2*v),point=path.getPointAtLength(path.getTotalLength()*ease);dots[i].setAttribute('cx',point.x);dots[i].setAttribute('cy',point.y);dots[i].setAttribute('opacity',String(t<0||t>1?0:Math.min(1,t*7,(1-t)*7)))});if(elapsed<2600)raf=requestAnimationFrame(tick);else{played=true;stop()}}
    raf=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(es=>{inView=es.some(e=>e.isIntersecting&&e.intersectionRatio>=.6);if(!inView)stop();else if(!played)start()},{threshold:.6});observer.observe(mini);
  // Returning to the first stage is an explicit request to show its illustration again.
  const stageObserver=new MutationObserver(()=>{if(mini.hidden){played=false;stop()}else requestAnimationFrame(()=>{if(inView&&!played)start()})});stageObserver.observe(mini,{attributes:true,attributeFilter:['hidden']});
  tabs[0]?.addEventListener('click',()=>{if(inView)start()});
  media.addEventListener('change',()=>{if(media.matches)stop()});
  window.addEventListener('resize',stop);
})();
