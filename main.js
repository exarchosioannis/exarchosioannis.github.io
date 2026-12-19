const $=s=>document.querySelector(s), root=document.documentElement;
$('#theme').onclick=()=>{root.classList.toggle('light');let start=performance.now();requestAnimationFrame(function tick(t){draw();if(t-start<480)requestAnimationFrame(tick)});try{localStorage.theme=root.className}catch{}};
const links=[...document.querySelectorAll('nav a')];
function track(){
 const active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.32+50).pop()||links[0];
 for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',track,{passive:true});track();
function draw(){
 const c=$('canvas'),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2),ctx=c.getContext('2d');
 c.width=w*d;c.height=h*d;ctx.scale(d,d);
 ctx.strokeStyle=ctx.fillStyle=getComputedStyle(root).getPropertyValue('--blue');
 let seed=217;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<w*h/4500;i++){
 const x=rnd()*w,y=rnd()*h,r=rnd()+.2;ctx.globalAlpha=.12+.62*rnd();
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 if(i%17===0){ctx.fillRect(x-4,y,8,.7);ctx.fillRect(x,y-4,.7,8)}
 }
 function point(u,v){
 const x=u+(u-.5)*v*.27;
 const mound=(a,b)=>Math.exp(-(((x-a)/b)**2));
 const z=(.22*mound(.09+.07*v,.134)+.19*mound(.94-.08*v,.16)+.045*Math.cos(13*x+v*5)+.026*Math.sin(22*x-v*5));
 return [w*x,h*(.956+.26*v-z*(1-.38*v))];
 }
 ctx.lineWidth=.72;
 for(let j=0;j<2;j++)for(let k=0;k<= (j?100:38);k++){
 ctx.beginPath();ctx.globalAlpha=j?.17:.35;
 for(let i=0;i<=200;i++)ctx.lineTo(...point(j?k/100:i/200,j?i/200:k/38));ctx.stroke()
 }
}
draw();addEventListener('resize',()=>{track();draw()});
const modal=$('dialog'),media=$('dialog img'),note=$('dialog p'),source=$('dialog a');
function show(url,caption,link){
 source.hidden=!link;source.href=link||'';note.textContent='Loading…';media.alt=caption;
 media.onload=()=>note.textContent=caption;media.onerror=()=>note.textContent='Preview unavailable. Open the original on GitHub.';
 media.src=url;modal.showModal()
}
modal.onclose=()=>media.removeAttribute('src');modal.onclick=e=>{if(e.target===modal)modal.close()};
document.querySelectorAll('figure img').forEach(img=>{
 img.tabIndex=0;img.setAttribute('role','button');img.onclick=()=>show(img.src,img.alt);
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}
});
const menu=$('#menu'),nav=$('nav');
function setOpen(value){menu.setAttribute('aria-expanded',value);nav.classList.toggle('expanded',value)}
menu.onclick=()=>setOpen(!nav.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false)});
const reader=$('#reader');
for(const selector of ['#experience','#education','#research']){
 const block=$(selector).cloneNode(true);block.removeAttribute('id');
 block.querySelectorAll('figure,.jump,small,.soon').forEach(el=>el.remove());
 $('#copy').append(block);
}
$('#cv').onclick=e=>{
 if(!matchMedia('(max-width:760px)').matches||!reader.showModal)return;
 e.preventDefault();reader.showModal();reader.scrollTop=0
};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
for(const v of document.querySelectorAll('video')){
 let visible=false, requested=!motion.matches;
 const update=()=>{
   if(!visible||document.hidden||!requested){v.pause();return}
   v.muted=true;
   v.play().catch(()=>{});
 };
 v.onplay=()=>v.setAttribute('aria-pressed','true');
 v.onpause=()=>v.setAttribute('aria-pressed','false');
 v.onclick=()=>{requested=v.paused;update()};
 v.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();v.click()}};
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(v);
 document.addEventListener('visibilitychange',update);
 motion.addEventListener('change',()=>{requested=!motion.matches;update()});
}
