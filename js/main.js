(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var lerp=function(a,b,t){return a+(b-a)*t};
var easeOut=function(t){return 1-Math.pow(1-t,3)};
/* NOTA: sem desligamento por prefers-reduced-motion — o Bruno pediu movimento
   visível e o aparelho dele provavelmente dispara essa preferência. */

/* ---------- preloader curto ---------- */
var pre=$("#preloader"),preCount=$("#preCount"),preBar=$("#preBar"),t0=performance.now();
(function preTick(now){
  var p=clamp((now-t0)/900,0,1);
  if(preCount)preCount.textContent=Math.round(p*100)+"%";
  if(preBar)preBar.style.width=(p*100)+"%";
  if(p<1)requestAnimationFrame(preTick);
  else if(pre){pre.classList.add("done");setTimeout(function(){pre.remove()},800)}
})(t0);

/* ---------- scramble ---------- */
$$("[data-scramble]").forEach(function(el){
  var final=el.textContent,chars="!<>-_\\/[]{}=+*^?#",frame=0;
  var iv=setInterval(function(){
    frame++;var out="";
    for(var i=0;i<final.length;i++){out+= i<frame/2?final[i]:(final[i]===" "?" ":chars[Math.floor(Math.random()*chars.length)])}
    el.textContent=out;
    if(frame/2>=final.length){el.textContent=final;clearInterval(iv)}
  },40);
});

/* ---------- glitch periódico ---------- */
var glitch=$(".glitch");
if(glitch){setInterval(function(){glitch.classList.add("glitching");setTimeout(function(){glitch.classList.remove("glitching")},280)},2600);
  setTimeout(function(){glitch.classList.add("glitching");setTimeout(function(){glitch.classList.remove("glitching")},350)},1100);}

/* ---------- manifesto: palavras ---------- */
var manText=$("#manifestoText"),manWords=[];
if(manText){
  var keys=["vende","enfeite.","custo.","vitrine","engrenagem"];
  manText.innerHTML=manText.textContent.trim().split(/\s+/).map(function(w){
    var k=keys.indexOf(w.toLowerCase())>-1?" key":"";
    return '<span class="w'+k+'">'+w+"</span>";
  }).join(" ");
  manWords=$$(".w",manText);
}

/* ---------- estado scrub SUAVE: tudo derivado de um scroll com inércia ----------
   Causa das "puladas": antes títulos/cards/linhas liam a posição real do
   scroll (degraus da roda do mouse) enquanto manifesto/processo usavam
   lerp — velocidades diferentes = tranco. Agora TUDO usa o mesmo smoothY
   com lerp por tempo (independente de fps) e offsets em cache. */
var smooth={y:window.scrollY,man:0,proc:0};
var hero=$("#inicio"),heroGiant=$("#heroGiant"),heroInner=$("#heroInner"),heroWire=$("#heroWire"),
    manifesto=$("#manifesto"),manBar=$("#manifestoBar"),
    projSec=$("#projetos"),projGiant=$("#projectsGiant"),
    procSec=$("#processo"),procTrack=$("#processTrack"),procBar=$("#processBar"),
    footerGiant=$("#footerGiant"),progressBar=$("#scrollProgress"),
    serviceLines=$$(".sline"),scrubTitles=$$(".scrub-title"),cards=$$(".card"),
    mockPoly=$("#mockPoly"),mock=$("#mock");
var polyLen=0;
if(mockPoly&&mockPoly.getTotalLength){try{polyLen=mockPoly.getTotalLength();mockPoly.style.strokeDasharray=polyLen;mockPoly.style.strokeDashoffset=polyLen}catch(e){}}
/* cache de offsets (recalculado em resize/load/filtro/acordeão) */
var geo=new Map();
function cacheGeo(){
  geo.clear();
  var els=[manifesto,projSec,procSec,footerGiant,mock].concat(scrubTitles,serviceLines,cards);
  els.forEach(function(el){if(!el)return;var r=el.getBoundingClientRect();
    geo.set(el,{top:r.top+window.scrollY,h:el.offsetHeight})});
}
function g(el){return geo.get(el)||{top:0,h:1}}
function pinProgress(el,sy){var o=g(el),vh=window.innerHeight,total=o.h-vh;
  if(total<=0)return clamp((vh-(o.top-sy))/(vh+o.h),0,1);
  return clamp((sy-o.top)/total,0,1)}
function viewProgress(el,sy){var o=g(el),vh=window.innerHeight;
  return clamp((vh-(o.top-sy))/(vh+o.h),0,1)}
cacheGeo();
window.addEventListener("resize",cacheGeo);
window.addEventListener("load",function(){cacheGeo();setTimeout(cacheGeo,600)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(cacheGeo);
window.__recache=cacheGeo;

var lastT=performance.now();
function scrub(now){
  var dt=Math.min(now-lastT,50);lastT=now;
  /* inércia por tempo: ~110ms de constante = desliza e assenta sem pular */
  var alpha=1-Math.exp(-dt/110);
  smooth.y=lerp(smooth.y,window.scrollY,alpha);
  if(Math.abs(window.scrollY-smooth.y)<.05)smooth.y=window.scrollY;
  var sy=smooth.y,vh=window.innerHeight;
  var docH=document.documentElement.scrollHeight-vh;
  if(progressBar)progressBar.style.width=(docH>0?clamp(sy/docH,0,1)*100:0)+"%";
  var hp=clamp(sy/(vh*.95),0,1);
  if(heroGiant)heroGiant.style.transform="translate3d(calc(-50% + "+(sy*.16)+"px),"+(sy*.26)+"px,0)";
  if(heroInner)heroInner.style.transform="translate3d(0,"+(sy*-.045)+"px,0)";
  if(heroWire){
    var build=clamp(1-Math.abs(hp-.12)/.35,0,1);
    var intro=clamp((performance.now()-t0)/1600,0,1);
    heroWire.style.opacity=String(clamp((1-intro)*.9+build*.45,0,.9));
  }
  scrubTitles.forEach(function(el,i){
    var p=viewProgress(el,sy),dir=i%2?-1:1;
    el.style.transform="translate3d("+((p-.5)*dir*64)+"px,0,0)";
  });
  serviceLines.forEach(function(el,i){
    var p=viewProgress(el,sy),dir=i%2?1:-1;
    el.style.transform="translate3d("+((1-p)*dir*72)+"px,0,0)";
  });
  /* manifesto: segundo lerp leve sobre o já suave = acende sem degrau */
  smooth.man=lerp(smooth.man,pinProgress(manifesto,sy),1-Math.exp(-dt/90));
  var lit=smooth.man*(manWords.length+2);
  manWords.forEach(function(w,i){
    var a=clamp(lit-i,0,1);
    w.style.opacity=String(.16+a*.84);
    w.style.textShadow=a>.6?"0 0 26px rgba(255,90,31,.45)":"none";
  });
  if(manBar)manBar.style.width=(smooth.man*100)+"%";
  var pp=viewProgress(projSec,sy);
  if(projGiant)projGiant.style.transform="translate3d("+((.5-pp)*380)+"px,0,0)";
  cards.forEach(function(card,i){
    if(card.style.display==="none")return;
    var p=viewProgress(card,sy),center=p-.5;
    var rot=center*(i%2?-7:7),ty=Math.abs(center)*44,tx=center*(i%3-1)*22;
    if(!card.classList.contains("tilting"))
      card.style.transform="translate3d("+tx+"px,"+ty+"px,0) rotate("+rot+"deg)";
    var wire=clamp(1-Math.abs(p-.5)*3.2,0,1);
    card.style.setProperty("--wire",String(1-wire));
    var tag=$(".card-wire",card);if(tag)tag.style.opacity=String(1-wire);
  });
  if(mock&&mockPoly&&polyLen){
    var mp=clamp(viewProgress(mock,sy)*1.5-.15,0,1);
    mockPoly.style.strokeDashoffset=String(polyLen*(1-mp));
  }
  smooth.proc=lerp(smooth.proc,pinProgress(procSec,sy),1-Math.exp(-dt/90));
  if(procTrack){
    var maxX=Math.max(0,procTrack.scrollWidth-window.innerWidth+60);
    procTrack.style.transform="translate3d("+(-smooth.proc*maxX)+"px,0,0)";
  }
  if(procBar)procBar.style.width=(smooth.proc*100)+"%";
  if(footerGiant){
    var fp=viewProgress(footerGiant,sy);
    footerGiant.style.transform="translate3d(0,"+((1-fp)*62+8)+"%,0)";
  }
  requestAnimationFrame(scrub);
}
requestAnimationFrame(scrub);

/* ---------- contadores ease-out ---------- */
var counted=false;
function runCounters(){
  if(counted)return;counted=true;
  $$("[data-count]").forEach(function(el){
    var target=parseInt(el.getAttribute("data-count"),10),start=performance.now();
    (function tick(now){
      var p=clamp((now-start)/1500,0,1);
      el.textContent=String(Math.round(target*easeOut(p)));
      if(p<1)requestAnimationFrame(tick);
    })(start);
  });
}
setTimeout(runCounters,700);

/* ---------- marquee contínuo + velocidade do scroll ---------- */
var track=$("#marqueeTrack"),mqX=0,lastY=window.scrollY;
(function marquee(){
  var dy=Math.abs(window.scrollY-lastY);lastY=window.scrollY;
  mqX-=(1.6+Math.min(dy*.35,14));
  var half=track?track.scrollWidth/2:0;
  if(half&&-mqX>=half)mqX+=half;
  if(track)track.style.transform="translateX("+mqX+"px)";
  requestAnimationFrame(marquee);
})();

/* ---------- órbita elíptica com destaque trocando ---------- */
var orbit=$("#orbit"),orbitItems=$$(".orbit-item");
var orbitAngle=Math.random()*Math.PI*2;
function orbitTick(){
  orbitAngle+=.0038; /* ~27s por volta */
  if(orbit&&window.innerWidth>1020){
    var W=orbit.clientWidth,H=orbit.clientHeight,rx=W*.44,ry=H*.40;
    var front=null,frontSin=-2;
    orbitItems.forEach(function(item,i){
      var a=orbitAngle+i*(Math.PI*2/orbitItems.length);
      var x=Math.cos(a)*rx,y=Math.sin(a)*ry;
      var depth=(Math.sin(a)+1)/2; /* 1 = frente */
      var scale=.72+depth*.42;
      item.style.transform="translate("+x+"px,"+y+"px) scale("+scale+") rotate("+((1-depth)*-4)+"deg)";
      item.style.zIndex=String(2+Math.round(depth*10));
      item.style.opacity=String(.55+depth*.45);
      if(Math.sin(a)>frontSin){frontSin=Math.sin(a);front=item}
    });
    orbitItems.forEach(function(it){it.classList.toggle("front",it===front)});
  }
  requestAnimationFrame(orbitTick);
}
requestAnimationFrame(orbitTick);

/* ---------- fundo ambiente: partículas suaves (sem cursores) ---------- */
var amb=$("#ambient"),actx=amb?amb.getContext("2d"):null,dots=[],ambMouse={x:-999,y:-999};
function sizeAmb(){if(!amb)return;amb.width=window.innerWidth;amb.height=window.innerHeight;
  var n=window.innerWidth<640?36:70;dots=[];
  for(var i=0;i<n;i++)dots.push({x:Math.random()*amb.width,y:Math.random()*amb.height,
    r:.8+Math.random()*2.2,vx:(Math.random()-.5)*.22,vy:-.08-Math.random()*.3,
    c:i%4===0?"255,90,31":(i%4===1?"182,240,156":"244,239,230"),a:.12+Math.random()*.4,ph:Math.random()*6.28});}
sizeAmb();window.addEventListener("resize",sizeAmb);
window.addEventListener("pointermove",function(e){ambMouse.x=e.clientX;ambMouse.y=e.clientY});
(function ambTick(now){
  if(actx){
    actx.clearRect(0,0,amb.width,amb.height);
    for(var i=0;i<dots.length;i++){var d=dots[i];
      d.x+=d.vx+Math.sin(now/1600+d.ph)*.18;d.y+=d.vy;
      var dx=d.x-ambMouse.x,dy=d.y-ambMouse.y,d2=dx*dx+dy*dy;
      if(d2<130*130){var dist=Math.sqrt(d2)||1;d.x+=dx/dist*1.1;d.y+=dy/dist*1.1}
      if(d.y<-8){d.y=amb.height+8;d.x=Math.random()*amb.width}
      if(d.x<-8)d.x=amb.width+8;if(d.x>amb.width+8)d.x=-8;
      var tw=.65+.35*Math.sin(now/700+d.ph);
      actx.beginPath();actx.arc(d.x,d.y,d.r,0,6.283);
      actx.fillStyle="rgba("+d.c+","+(d.a*tw)+")";actx.fill();}
  }
  requestAnimationFrame(ambTick);
})(performance.now());

/* ---------- tilt forte + spotlight + magnético ---------- */
function addTilt(el,max){
  if(!el)return;
  function move(e){
    var r=el.getBoundingClientRect();
    var px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
    el.classList.add("tilting");
    el.style.transform="perspective(900px) rotateY("+((px-.5)*max*2)+"deg) rotateX("+((.5-py)*max*2)+"deg) scale(1.03)";
    el.style.setProperty("--mx",(px*100)+"%");el.style.setProperty("--my",(py*100)+"%");
  }
  function leave(){el.classList.remove("tilting");el.style.transform=""}
  el.addEventListener("pointermove",move);
  el.addEventListener("pointerleave",leave);
}
addTilt($("#heroPhoto"),9);
addTilt($("#mock"),4);
cards.forEach(function(c){addTilt(c,8)});
$$(".magnetic").forEach(function(el){
  el.addEventListener("pointermove",function(e){
    var r=el.getBoundingClientRect();
    var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    el.style.transform="translate("+(dx*.45)+"px,"+(dy*.55)+"px) scale(1.07)";
  });
  el.addEventListener("pointerleave",function(){el.style.transform=""});
});
/* parallax do mouse no hero */
if(hero)hero.addEventListener("pointermove",function(e){
  var px=e.clientX/window.innerWidth-.5,py=e.clientY/window.innerHeight-.5;
  $$(".orb").forEach(function(o,i){o.style.marginLeft=(px*(i+1)*-22)+"px";o.style.marginTop=(py*(i+1)*-16)+"px"});
});

/* ---------- filtros ---------- */
var filters=$$(".filter"),status=$("#filterStatus"),empty=$("#emptyState");
function applyFilter(name){
  var shown=0;
  cards.forEach(function(card){
    var show=name==="todos"||(card.getAttribute("data-category")||"").split(" ").indexOf(name)>-1;
    card.style.display=show?"":"none";if(show)shown++;
  });
  filters.forEach(function(f){
    var on=f.getAttribute("data-filter")===name;
    f.classList.toggle("on",on);f.setAttribute("aria-pressed",on?"true":"false");
  });
  if(status)status.textContent=shown+" PROJETO(S) — "+name.toUpperCase();
  if(empty)empty.hidden=shown>0;if(window.__recache)setTimeout(window.__recache,60);
}
filters.forEach(function(f){f.addEventListener("click",function(){applyFilter(f.getAttribute("data-filter"))})});
var reset=$("#resetFilter");if(reset)reset.addEventListener("click",function(){applyFilter("todos")});
applyFilter("todos");

/* ---------- compare antes/depois ---------- */
var compare=$("#compare"),range=$("#compareRange");
function setCompare(v){v=clamp(v,0,100);if(compare)compare.style.setProperty("--pos",v+"%");if(range)range.value=v}
if(range)range.addEventListener("input",function(){setCompare(parseFloat(range.value))});
if(compare){
  var dragging=false;
  function fromEvent(e){var r=compare.getBoundingClientRect();setCompare((e.clientX-r.left)/r.width*100)}
  compare.addEventListener("pointerdown",function(e){dragging=true;compare.setPointerCapture(e.pointerId);fromEvent(e)});
  compare.addEventListener("pointermove",function(e){if(dragging)fromEvent(e)});
  compare.addEventListener("pointerup",function(){dragging=false});
  compare.addEventListener("pointercancel",function(){dragging=false});
  /* dica animada ao entrar na tela */
  var hinted=false;
  var io=new IntersectionObserver(function(entries){
    if(entries[0].isIntersecting&&!hinted){hinted=true;var s=performance.now();
      (function hint(now){var p=(now-s)/1400;if(p>1){setCompare(50);return}
        setCompare(50+Math.sin(p*Math.PI*2)*26);requestAnimationFrame(hint)})(s);}
  },{threshold:.4});
  io.observe(compare);
}

/* ---------- acordeão ---------- */
$$(".acc-btn").forEach(function(btn){
  btn.addEventListener("click",function(){
    var panel=document.getElementById(btn.getAttribute("aria-controls"));
    var open=btn.getAttribute("aria-expanded")==="true";
    $$(".acc-btn").forEach(function(b){
      b.setAttribute("aria-expanded","false");
      var p=document.getElementById(b.getAttribute("aria-controls"));if(p)p.hidden=true;
      var ic=$(".acc-icon",b);if(ic)ic.textContent="+";
    });
    if(!open&&panel){btn.setAttribute("aria-expanded","true");panel.hidden=false;
      var ic2=$(".acc-icon",btn);if(ic2)ic2.textContent="−";}
  });
});

/* ---------- retrato de partículas da foto real ---------- */
var pCanvas=$("#particles");
if(pCanvas){
  var pctx=pCanvas.getContext("2d"),parts=[],mouse={x:-999,y:-999};
  var img=new Image();
  img.onload=function(){
    var W=pCanvas.width,H=pCanvas.height;
    var off=document.createElement("canvas");off.width=W;off.height=H;
    var octx=off.getContext("2d");
    /* crop cover focado no rosto (parte superior da foto) */
    var scale=Math.max(W/img.width,H/img.height)*1.15;
    var dw=img.width*scale,dh=img.height*scale;
    octx.drawImage(img,(W-dw)/2,-dh*.06,dw,dh);
    var data;
    try{data=octx.getImageData(0,0,W,H).data}catch(e){return}
    var gap=6;
    for(var y=0;y<H;y+=gap)for(var x=0;x<W;x+=gap){
      var i=(y*W+x)*4,r=data[i],g=data[i+1],b=data[i+2];
      var lum=(r+g+b)/3;
      if(lum<18)continue;
      parts.push({x:x,y:y,hx:x,hy:y,vx:0,vy:0,
        color:"rgb("+r+","+g+","+b+")",size:lum>170?2.6:2});
    }
  };
  img.src="assets/bruno-foto.jpg";
  function pMove(e){
    var r=pCanvas.getBoundingClientRect();
    mouse.x=(e.clientX-r.left)*(pCanvas.width/r.width);
    mouse.y=(e.clientY-r.top)*(pCanvas.height/r.height);
  }
  pCanvas.addEventListener("pointermove",pMove);
  pCanvas.addEventListener("pointerdown",pMove);
  pCanvas.addEventListener("pointerleave",function(){mouse.x=-999;mouse.y=-999});
  (function pTick(){
    pctx.clearRect(0,0,pCanvas.width,pCanvas.height);
    for(var i=0;i<parts.length;i++){
      var p=parts[i];
      var dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy;
      if(d2<110*110){var d=Math.sqrt(d2)||1,f=(110-d)/110*7;p.vx+=dx/d*f;p.vy+=dy/d*f}
      p.vx+=(p.hx-p.x)*.045;p.vy+=(p.hy-p.y)*.045;
      p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;
      pctx.fillStyle=p.color;
      pctx.fillRect(p.x,p.y,p.size,p.size);
    }
    requestAnimationFrame(pTick);
  })();
}
})();
