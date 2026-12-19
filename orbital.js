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
   if(!intro)dot.style.opacity='0';
   const target=header.querySelector(narrow.matches?'#menu':'nav');
   const tx=target.offsetLeft+target.offsetWidth/2,ty=target.offsetTop+target.offsetHeight/2;
   const cx=logo.offsetLeft+logo.offsetWidth/2,cy=logo.offsetTop+logo.offsetHeight/2;
   const k=logo.offsetWidth/870, d=Math.PI/6;
   function orbit(t){
     const u=2*Math.PI*t-.57,x=Number(ring.getAttribute('rx'))*Math.cos(u),y=115*Math.sin(u);
     return [cx+k*(x*Math.cos(d)+y*Math.sin(d)),cy+k*(y*Math.cos(d)-x*Math.sin(d))];
   }
   
   const frames=[];
   function add(t,x,y,size,opacity=1){
     frames.push({offset:t/(intro?560:700),transform:'translate('+(x-3)+'px,'+(y-3)+'px) scale('+size+')',opacity});
   }
   if(intro){
     const bar=header.getBoundingClientRect(), star=document.querySelector('.rule').getBoundingClientRect();
     const sx=star.left+star.width/2-bar.left, sy=star.top-bar.top;
     const name=document.querySelector('h1 span:last-child').getBoundingClientRect();
     const edge=Math.min(doc.clientWidth-13,name.right+Math.max(18,doc.clientWidth*.04))-bar.left;
     for(let i=0;i<=56;i++){
       const t=i/56,u=t*t*(3-2*t),arc=Math.pow(Math.sin(Math.PI*u),.42);
       add(i*10,sx+(tx-sx)*u+(edge-sx)*arc,sy+(ty-sy)*(1-Math.cos(Math.PI*u))/2,1.22+.24*u);
     }
   }else{
     for(let i=0;i<=70;i++)add(i*10,...orbit(i/70),.62+.32*Math.sin(Math.PI*i/70));
   }
   for(let i=intro?10:0;i>=0;i--){
     const spark=document.createElement('span');
     spark.className='spark';spark.setAttribute('aria-hidden','true');header.append(spark);
     const path=i?frames.map(f=>({...f,opacity:Math.min(1,f.offset*10,(1-f.offset)*8)*(.65-i*.059)})):frames;
     const a=spark.animate(path,{duration:intro?560:700,delay:intro?1390+i*6:0,fill:'forwards'});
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