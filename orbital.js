(()=>{
 const doc=document.documentElement, header=document.querySelector('header');
 const logo=header.querySelector('a'), ring=logo.querySelector('ellipse'), dot=logo.querySelector('.satellite');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width:760px)');
 header.querySelectorAll('nav a').forEach((a,i)=>a.style.setProperty('--i',i));
 let active=false, jobs=[];
 function finish(){
   active=false;
   for(const a of jobs)a.cancel();
   jobs=[];
   header.querySelectorAll('.spark').forEach(s=>s.remove());
   dot.style.opacity='1';
 }
 function play(intro){
   if(active||reduce.matches||!header.animate)return;
   active=true;
   dot.style.opacity='0';
   const target=header.querySelector(narrow.matches?'#menu':'nav');
   const tx=target.offsetLeft+target.offsetWidth/2,ty=target.offsetTop+target.offsetHeight/2;
   const cx=logo.offsetLeft+logo.offsetWidth/2,cy=logo.offsetTop+logo.offsetHeight/2;
   const k=logo.offsetWidth/870, d=Math.PI/6;
   function orbit(t){
     const u=2*Math.PI*t-.57,x=Number(ring.getAttribute('rx'))*Math.cos(u),y=115*Math.sin(u);
     return [cx+k*(x*Math.cos(d)+y*Math.sin(d)),cy+k*(y*Math.cos(d)-x*Math.sin(d))];
   }
   const [sx,sy]=orbit(1);
   const frames=[];
   function add(t,x,y,size,opacity=1){
     frames.push({offset:t/(intro?1100:700),transform:'translate('+(x-3)+'px,'+(y-3)+'px) scale('+size+')',opacity});
   }
   for(let i=0;i<=70;i++)add(i*10,...orbit(i/70),.62+.32*Math.sin(Math.PI*i/70));
   if(intro)for(let i=1;i<=40;i++){
     const t=i/40,u=t*t*(3-2*t);
     add(700+i*10,sx+(tx-sx)*u,sy+(ty-sy)*u-10*Math.sin(Math.PI*t),.62+.74*t);
   }
   for(let i=intro?6:0;i>=0;i--){
     const spark=document.createElement('span');
     spark.className='spark';spark.setAttribute('aria-hidden','true');header.append(spark);
     const path=i?frames.map(f=>({...f,opacity:f.offset>.636&&f.offset<.98 ? .47-i*.06 : 0})):frames;
     const a=spark.animate(path,{duration:intro?1100:700,delay:intro?500+i*10:0,fill:'forwards'});
     jobs.push(a);
     if(!i)a.onfinish=finish;
   }
 }
 logo.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&doc.dataset.launch!=='waiting')play(false)});
 narrow.addEventListener('change',finish);reduce.addEventListener('change',finish);
 if(!doc.dataset.launch)return;
 function start(){
   if(document.hidden||doc.dataset.launch!=='waiting')return;
   document.removeEventListener('visibilitychange',start);
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(document.hidden){document.addEventListener('visibilitychange',start);return}
     doc.dataset.launch='running';
     try{play(true)}catch{finish()}
   }));
 }
 Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,450))]).then(()=>{
   document.addEventListener('visibilitychange',start);start()
 });
})();