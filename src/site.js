(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,RM=root.classList.contains('rm');
const hero=$('#hero'),intro=$('#intro');

/* zegel: twaalfpuntige ster */
(()=>{const p=[];for(let i=0;i<24;i++){const r=i%2?37:46,a=i*Math.PI/12-Math.PI/2;p.push((50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1))}$('#sealpts').setAttribute('points',p.join(' '))})();

/* rangstrepen: domein n krijgt n chevrons */
$$('.dom-n').forEach((el,i)=>{const NS='http://www.w3.org/2000/svg',r=document.createElement('span');r.className='rank';r.setAttribute('aria-hidden','true');for(let k=0;k<=i;k++){const s=document.createElementNS(NS,'svg'),u=document.createElementNS(NS,'use');s.setAttribute('viewBox','0 0 100 60');u.setAttribute('href','#s-chev');s.appendChild(u);r.appendChild(s)}el.appendChild(r)});

/* Kop in twee stemmen: de eerste regels klein en breed, de laatste regel groot en smal.
   De lettergrootte wordt zo gekozen dat de regels de volle breedte vullen.
   Meten gebeurt op een onzichtbare kopie, zodat de zichtbare kop nooit verspringt. */
function fit(){
  const box=$('.hero-h'),h1=box&&$('h1',box);if(!h1)return;const B=box.clientWidth,W=B-2;if(W<=0)return;
  const lines=$$('.line',hero);if(!lines.length)return;
  const width=(line,stretch)=>{
    const c=$('.line-in',line).cloneNode(true);
    c.removeAttribute('class');c.setAttribute('aria-hidden','true');
    c.style.cssText='position:absolute;left:-9999px;top:0;display:inline-block;white-space:nowrap;visibility:hidden;pointer-events:none;transition:none;transform:none;font-size:100px;font-stretch:'+stretch+'%';
    h1.appendChild(c);const w=c.getBoundingClientRect().width;c.remove();return w;
  };
  const set=(line,px)=>{const v=(px/B*100).toFixed(2);if(line.style.getPropertyValue('--fs')!==v)line.style.setProperty('--fs',v)};
  const punch=lines[lines.length-1],lead=lines.slice(0,-1);
  if(lead.length){const widest=Math.max(...lead.map(l=>width(l,150)));if(widest>0)lead.forEach(l=>set(l,Math.min(100*W/widest,B*.2)))}
  const pw=width(punch,50);if(pw>0)set(punch,Math.min(100*W/pw,B*.4));
}
if(document.fonts){document.fonts.ready.then(fit);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',fit);document.fonts.load&&document.fonts.load("850 80px Anybody").then(fit,()=>{})}
addEventListener('resize',fit);addEventListener('load',fit);fit();
if('ResizeObserver' in window)new ResizeObserver(fit).observe($('.hero-h'));

/* ---------- intro ---------- */
let tok=0,settleT;
const wait=(ms,t)=>new Promise((ok,no)=>setTimeout(()=>t===tok?ok():no(),ms));
function enter(){
  root.classList.remove('lock');fit();
  hero.classList.remove('settled');hero.classList.add('play');
  clearTimeout(settleT);settleT=setTimeout(()=>hero.classList.add('settled'),4200);
}
function resetIntro(){
  intro.classList.remove('out');$('#gen').className='gen';$('.gen-outwrap').classList.remove('struck','noted');
  $('#genPrompt').textContent='';$('#genOut').textContent='';$('#genMeta').classList.remove('in');
  $$('.card',intro).forEach(c=>c.classList.remove('on'));
}
async function play(){
  const t=++tok;resetIntro();hero.classList.remove('play','settled');root.classList.add('lock');scrollTo(0,0);
  try{
    await wait(450,t);
    const pr='noem een cijfer tussen 0 en 10';
    for(let i=1;i<=pr.length;i++){$('#genPrompt').textContent=pr.slice(0,i);await wait(17+Math.random()*16,t)}
    await wait(380,t);
    const out=$('#genOut');
    '7'.split(' ').forEach(w=>{const s=document.createElement('span');s.textContent=w+' ';out.appendChild(s)});
    for(const s of out.children){s.classList.add('in');await wait(62,t)}
    $('#genMeta').classList.add('in');
    await wait(1150,t);
    $('.gen-outwrap').classList.add('struck');await wait(760,t);
    $('.gen-outwrap').classList.add('noted');await wait(900,t);
    $('#gen').classList.add('drop');await wait(330,t);
    for(const c of $$('.card',intro)){c.classList.add('on');await wait(640,t)}
    await wait(160,t);
    intro.classList.add('out');await wait(260,t);
    enter();
  }catch(e){}
}
function skip(){tok++;intro.classList.add('out');enter()}
$('#skip').addEventListener('click',skip);
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('lock'))skip()});
$('#replay').addEventListener('click',()=>{if(RM)return;play()});
if(RM){root.classList.remove('lock');hero.classList.add('play','settled')}else play();

/* ---------- zwevende vormen + oog ---------- */
const fls=$$('.fl').map((el,i)=>({el,x:0,y:0,vx:0,vy:0,drag:null,ph:i*1.7,amp:+el.dataset.amp||6}));
let px=-9999,py=-9999,heroOn=true;
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY},{passive:true});
fls.forEach(f=>{
  f.el.addEventListener('pointerdown',e=>{f.drag={sx:e.clientX-f.x,sy:e.clientY-f.y};f.el.setPointerCapture(e.pointerId);e.preventDefault()});
  f.el.addEventListener('pointermove',e=>{if(f.drag){f.x=e.clientX-f.drag.sx;f.y=e.clientY-f.drag.sy;f.vx=f.vy=0}});
  const up=()=>{f.drag=null};f.el.addEventListener('pointerup',up);f.el.addEventListener('pointercancel',up);
});
const pupil=$('#pupil'),eye=$('#eye');
function loop(ts){
  if(heroOn&&!RM){
    const t=ts/1000;
    for(const f of fls){
      if(!f.drag){
        const r=f.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=cx-px,dy=cy-py,d=Math.hypot(dx,dy),R=Math.max(r.width,120);
        if(d<R&&d>1){const k=(1-d/R)*1.5;f.vx+=dx/d*k;f.vy+=dy/d*k}
        f.vx+=-f.x*.045;f.vy+=-f.y*.045;f.vx*=.9;f.vy*=.9;f.x+=f.vx;f.y+=f.vy;
      }
      const bx=Math.sin(t*.7+f.ph)*f.amp,by=Math.cos(t*.9+f.ph)*f.amp;
      f.el.style.transform=`translate3d(${(f.x+bx).toFixed(1)}px,${(f.y+by).toFixed(1)}px,0) rotate(${(f.x*.05+bx*.25).toFixed(2)}deg)`;
    }
    const er=eye.getBoundingClientRect(),ex=px-(er.left+er.width/2),ey=py-(er.top+er.height/2),ed=Math.hypot(ex,ey)||1,m=Math.min(1,ed/160);
    const tx=px<-999?Math.sin(t)*5:ex/ed*8*m,ty=px<-999?Math.cos(t*1.3)*3:ey/ed*7*m;
    pupil.setAttribute('transform',`translate(${tx.toFixed(1)} ${ty.toFixed(1)})`);
  }
  if(endOn&&!RM){es+=(et-es)*.08;if(!endHot)et=100+Math.sin(ts/900)*42;endBig.style.setProperty('--s',es.toFixed(1))}
  requestAnimationFrame(loop);
}

/* ---------- slot: letters rekken met de muis ---------- */
const endBig=$('#endBig'),end=$('.end');let es=100,et=100,endOn=false,endHot=false;
end.addEventListener('pointermove',e=>{endHot=true;et=50+100*Math.min(1,Math.max(0,e.clientX/innerWidth))});
end.addEventListener('pointerleave',()=>{endHot=false});
requestAnimationFrame(loop);

/* ---------- rode pen ---------- */
const cls=$$('.cl'),score=$('#score'),note=$('#sheetNote');
const notes=['goed bezig. er zit er nog meer in.','ja. die mocht weg.','dit wil niemand meer lezen.','bijna. nog even doorlezen.','nog één.'];
cls.forEach(b=>b.addEventListener('click',()=>{
  if(b.classList.contains('x'))return;b.classList.add('x');b.setAttribute('aria-pressed','true');
  const n=cls.filter(c=>c.classList.contains('x')).length;score.textContent=n+' / '+cls.length;
  if(n===cls.length){note.textContent='wat overblijft: niets. dit was domein vier, beoordelen. je doet het al.';$('#sheet').classList.add('done')}
  else note.textContent=notes[n-1];
}));

/* ---------- domeinen ---------- */
const doms=$$('.dom');
function openDom(d){doms.forEach(o=>{const on=o===d;o.classList.toggle('is-open',on);$('.dom-head',o).setAttribute('aria-expanded',on)})}
doms.forEach(d=>{
  $('.dom-head',d).addEventListener('click',()=>openDom(d));
  d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&innerWidth>900)openDom(d)});
});

/* ---------- scroll: onthullen, tellen, draad, dock ---------- */
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('rv0');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach((el,i)=>{if(RM)return;el.classList.add('rv0');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});
  const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);if(RM)return;
    const el=e.target,to=+el.dataset.to,dec=+el.dataset.dec||0,suf=el.dataset.suf||'',t0=performance.now();
    (function tick(n){const k=Math.min(1,(n-t0)/1400),v=to*(1-Math.pow(1-k,4));el.textContent=v.toFixed(dec).replace('.',',')+suf;if(k<1)requestAnimationFrame(tick)})(t0);
  }),{threshold:.5});
  $$('[data-to]').forEach(el=>cio.observe(el));
  new IntersectionObserver(es=>{heroOn=es[0].isIntersecting}).observe(hero);
  new IntersectionObserver(es=>{endOn=es[0].isIntersecting}).observe(end);
  const links=$$('.dock a'),blob=$('#dockB'),cols={hero:'--lemon',domeinen:'--pink',traject:'--green',aanbod:'--lemon',contact:'--tomato'};
  function mark(id){const a=links.find(l=>l.dataset.s===id);if(!a)return;links.forEach(l=>l.classList.toggle('on',l===a));blob.style.width=a.offsetWidth+'px';blob.style.transform=`translateX(${a.offsetLeft}px)`;blob.style.background=`var(${cols[id]})`}
  const sio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(e.target.id)}),{rootMargin:'-45% 0px -50% 0px'});
  ['hero','domeinen','traject','aanbod','contact'].forEach(id=>sio.observe(document.getElementById(id)));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>mark('hero'));else mark('hero');
  addEventListener('resize',()=>{const a=links.find(l=>l.classList.contains('on'));if(a)mark(a.dataset.s)});
}
const thread=$('.thread'),track=$('#track'),dayN=$('#dayN');
function onScroll(){const tr=track.getBoundingClientRect(),tp=RM?1:Math.min(1,Math.max(0,(innerHeight*.9-tr.top)/(innerHeight*.62)));track.style.setProperty('--p',Math.max(.04,tp).toFixed(3));dayN.textContent=Math.max(1,Math.round(tp*90));const r=thread.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.92-r.top)/(innerHeight*.55)));thread.style.setProperty('--p',RM?1:p.toFixed(3))}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- mail kopiëren ---------- */
$('#mailBtn').addEventListener('click',async e=>{
  const b=e.currentTarget,txt=$('#mailTxt');
  try{await navigator.clipboard.writeText(txt.textContent);b.textContent='gekopieerd'}
  catch(err){const s=getSelection(),r=document.createRange();r.selectNodeContents(txt);s.removeAllRanges();s.addRange(r);b.textContent='geselecteerd'}
  setTimeout(()=>{b.textContent='kopieer'},2200);
});
})();
