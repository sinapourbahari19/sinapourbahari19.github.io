/* Fig. IV.5: a printer builds Atlas layer by layer. The figure is sliced ahead of time (js/atlas.js, loaded when the plate is close).
   Finished layers are painted once into a buffer, so a frame costs one copy, one open layer and the machine. */
(function(){
  var cv=document.getElementById('pr-cv'); if(!cv) return;
  var IT=document.documentElement.lang==='it', reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T=IT?{pause:'Pausa',play:'Riproduci',layer:'STRATO',noz:'UGELLO 210 °C  ·  PIANO 60 °C',done:'STAMPA COMPLETATA'}:{pause:'Pause',play:'Play',layer:'LAYER',noz:'NOZZLE 210 °C  ·  BED 60 °C',done:'PRINT COMPLETE'};
  var ctx=cv.getContext('2d',{alpha:false}), W=cv.width, H=cv.height, btn=document.getElementById('pr-play'), sl=document.getElementById('pr-layer');
  var S=2.2, CX=W/2, BY=H-66, KE, SE, N=232, LH, HP, LAY=null, INK=[], TOP=[];
  for(var i=0;i<64;i++){ var t=i/63, a=[[52,14,6],[150,44,12],[236,92,34],[255,160,104],[255,226,198]], q=t*4, k=Math.min(3,q|0), f=q-k; INK.push('rgb('+[0,1,2].map(function(c){ return Math.round(a[k][c]+(a[k+1][c]-a[k][c])*f); }).join(',')+')'); }
  function X(r){ return CX+r*S; } function Y(d,z){ return BY-z*KE*S+d*SE*S; }
  function open(){ var A=window.ATLAS, b=atob(A.d), p=0; N=A.n; LH=A.lh; KE=Math.cos(A.el*Math.PI/180); SE=Math.sin(A.el*Math.PI/180); HP=LH*KE*S; LAY=[];
    function u8(){ return b.charCodeAt(p++); }
    for(var L=0;L<N;L++){ var n=u8(), loops=[]; while(n--){ var c=u8()+u8()*256, xs=new Float32Array(c+1), ys=new Float32Array(c+1), s=new Uint8Array(c+1); for(var j=0;j<c;j++){ xs[j]=X(u8()/1.6-79); ys[j]=(u8()/2-64)*SE*S; s[j]=u8()>>2; } xs[c]=xs[0]; ys[c]=ys[0]; s[c]=s[0]; loops.push({x:xs,y:ys,s:s,n:c}); }
      LAY.push(loops); } sl.max=N; }
  /* one layer: the wall that faces us, then the top skin, then a rim that carries the wall's own light over the ledge */
  function layer(c,L,hot,part){
    var by=BY-L*HP, ls=LAY[L], tot=0, lim=1e9, i, l, j; if(part!=null){ ls.forEach(function(l){ tot+=l.n; }); lim=tot*part; }
    var head=null, cnt=0; c.lineCap='round'; c.lineJoin='round';
    if(part==null){ for(i=0;i<ls.length;i++){ l=ls[i]; j=0; while(j<l.n){ var g=l.s[j]; c.beginPath(); var any=false; while(j<l.n&&l.s[j]===g){ c.moveTo(l.x[j],by+l.y[j]); c.lineTo(l.x[j+1],by+l.y[j+1]); c.lineTo(l.x[j+1],by+l.y[j+1]-HP); c.lineTo(l.x[j],by+l.y[j]-HP); any=true; j++; } if(any){ c.fillStyle=INK[Math.max(0,g-(L%2?4:1))]; c.fill(); } } } }
    by-=HP;
    if(part==null){ c.beginPath(); for(i=0;i<ls.length;i++){ l=ls[i]; c.moveTo(l.x[0],by+l.y[0]); for(j=1;j<l.n;j++) c.lineTo(l.x[j],by+l.y[j]); c.closePath(); } c.fillStyle=INK[36]; c.save(); c.fill('evenodd'); c.clip('evenodd'); }
    c.lineWidth=part==null?13:3.2;
    for(i=0;i<ls.length&&cnt<lim;i++){ l=ls[i]; j=0; while(j<l.n&&cnt<lim){ var g2=l.s[j]; c.beginPath(); c.moveTo(l.x[j],by+l.y[j]); while(j<l.n&&l.s[j]===g2&&cnt<lim){ j++; cnt++; c.lineTo(l.x[j],by+l.y[j]); } c.strokeStyle=hot?'#ffc08a':INK[g2]; c.stroke(); head=[l.x[j],by+l.y[j]]; } }
    if(part==null) c.restore(); return head; }
  /* what a slicer puts inside: thin infill, seen only while the layer is open */
  function infill(c,L){ var by=BY-(L+1)*HP, ls=LAY[L], i, j, l; c.save(); c.beginPath(); for(i=0;i<ls.length;i++){ l=ls[i]; c.moveTo(l.x[0],by+l.y[0]); for(j=1;j<l.n;j++) c.lineTo(l.x[j],by+l.y[j]); c.closePath(); } c.clip('evenodd'); c.fillStyle='#3b1206'; c.fillRect(0,by-90,W,180);
    c.strokeStyle='#d9581f'; c.lineWidth=2; c.beginPath(); for(var u=-40;u<=40;u++){ var x0=CX+u*17+Math.sin(L*.12)*8; c.moveTo(x0-170,by-60); c.lineTo(x0+170,by+60); c.moveTo(x0+170,by-60); c.lineTo(x0-170,by+60); } c.stroke();
    c.strokeStyle='#ff8a4c'; c.lineWidth=8; for(i=0;i<ls.length;i++){ l=ls[i]; c.beginPath(); c.moveTo(l.x[0],by+l.y[0]); for(j=1;j<=l.n;j++) c.lineTo(l.x[j],by+l.y[j]); c.stroke(); } c.restore(); }
  function bed(c){ var R=104, D=78, y0=BY-D*.42*1, a=[CX-R*S*1.02,BY+D*SE*S], b=[CX+R*S*1.02,BY+D*SE*S], d=[CX+R*S*.94,BY-D*SE*S], e=[CX-R*S*.94,BY-D*SE*S];
    c.fillStyle='#24272b'; c.fillRect(a[0],a[1],b[0]-a[0],13); c.fillStyle='#3d4147'; c.beginPath(); [a,b,d,e].forEach(function(p,i){ c[i?'lineTo':'moveTo'](p[0],p[1]); }); c.closePath(); c.fill();
    c.strokeStyle='rgba(255,255,255,.07)'; c.lineWidth=1; c.beginPath(); for(var u=0;u<=10;u++){ var k=u/10; c.moveTo(a[0]+(b[0]-a[0])*k,a[1]); c.lineTo(e[0]+(d[0]-e[0])*k,e[1]); c.moveTo(a[0]+(e[0]-a[0])*k,a[1]+(e[1]-a[1])*k); c.lineTo(b[0]+(d[0]-b[0])*k,b[1]+(d[1]-b[1])*k); } c.stroke();
    var g=c.createRadialGradient(CX,BY,20,CX,BY,220); g.addColorStop(0,'rgba(0,0,0,.45)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.save(); c.translate(0,BY*(1-.34)); c.scale(1,.34); c.fillStyle=g; c.fillRect(CX-240,BY-240,480,480); c.restore(); }
  function buf(){ var o=document.createElement('canvas'); o.width=W; o.height=H; return o; }
  var off=buf(), oc=off.getContext('2d'), cached=-1, keep=[], STEP=32;
  function upto(L){ if(cached<0||cached>L){ var k=Math.min(keep.length-1,Math.floor(L/STEP)); if(k<0){ back(oc); cached=0; keep[0]=buf(); keep[0].getContext('2d').drawImage(off,0,0); } else { oc.drawImage(keep[k],0,0); cached=k*STEP; } }
    while(cached<L){ layer(oc,cached); cached++; if(cached%STEP===0&&!keep[cached/STEP]){ var s=buf(); s.getContext('2d').drawImage(off,0,0); keep[cached/STEP]=s; } } }
  function back(c){ var g=c.createRadialGradient(CX,H*.42,40,CX,H*.5,W*.62); g.addColorStop(0,'#262a30'); g.addColorStop(1,'#121417'); c.fillStyle=g; c.fillRect(0,0,W,H); c.strokeStyle='#33363b'; c.lineWidth=9; c.beginPath(); c.moveTo(96,H); c.lineTo(96,52); c.moveTo(W-96,H); c.lineTo(W-96,52); c.stroke(); bed(c); }
  var playing=!reduce, vis=false, raf=0, last=0, lastD=0, pos=0, hold=0, MS=84;
  function draw(){ if(!LAY) return; var L=Math.min(N,Math.floor(pos)), f=pos-L, done=L>=N; upto(L); ctx.drawImage(off,0,0);
    var nx=W-190, ny=150; if(!done){ if(L>0) infill(ctx,L-1); var h=layer(ctx,L,true,Math.max(.02,f)); if(h){ nx=h[0]; ny=h[1]; } }
    var gy=Math.max(20,ny-92); { ctx.fillStyle='#4a4e55'; ctx.fillRect(96,gy-4,W-192,13); ctx.fillStyle='#2b2e33'; ctx.fillRect(nx-36,gy-16,72,58); ctx.fillStyle='#ff4f1a'; ctx.fillRect(nx-36,gy+34,72,10);
      ctx.fillStyle='#17191c'; ctx.beginPath(); ctx.arc(nx+16,gy+10,13,0,6.283); ctx.fill(); ctx.strokeStyle='#5a5e66'; ctx.lineWidth=1.5; ctx.beginPath(); var tt=playing?performance.now()/90:0; for(var b=0;b<4;b++){ ctx.moveTo(nx+16,gy+10); ctx.lineTo(nx+16+Math.cos(b*1.57+tt)*11,gy+10+Math.sin(b*1.57+tt)*11); } ctx.stroke();
      ctx.fillStyle='#c9a14a'; ctx.beginPath(); ctx.moveTo(nx-11,gy+44); ctx.lineTo(nx+11,gy+44); ctx.lineTo(nx+2.5,Math.max(gy+58,ny-2)); ctx.lineTo(nx-2.5,Math.max(gy+58,ny-2)); ctx.closePath(); ctx.fill(); }
    if(!done&&playing){ ctx.fillStyle='rgba(255,150,70,.28)'; ctx.beginPath(); ctx.arc(nx,ny,15,0,6.283); ctx.fill(); ctx.fillStyle='#ffe2b8'; ctx.beginPath(); ctx.arc(nx,ny,4.5,0,6.283); ctx.fill(); }
    ctx.font='500 19px "IBM Plex Mono",ui-monospace,monospace'; ctx.textAlign='left'; ctx.fillStyle='#a7adb4'; ctx.fillText(T.layer+' '+String(Math.min(N,L+(done?0:1))).padStart(3,'0')+' / '+N,24,32); ctx.textAlign='right'; ctx.fillStyle=done?'#ece9e2':'#ff8f52'; ctx.fillText(done?T.done:T.noz,W-24,32);
    if(document.activeElement!==sl) sl.value=L; }
  function label(){ btn.textContent=playing?T.pause:T.play; }
  function loop(now){ raf=0; if(!vis||document.hidden||!LAY) return; var dt=Math.min(80,now-(last||now)); last=now;
    if(playing){ if(pos<N) pos=Math.min(N,pos+dt/MS); else { hold+=dt; if(hold>6500){ hold=0; pos=0; } } if(now-lastD>31){ lastD=now; if(pos<N||!hold||hold<100) draw(); } raf=requestAnimationFrame(loop); } }
  function kick(){ if(!raf&&vis&&playing&&!reduce&&!document.hidden){ last=0; raf=requestAnimationFrame(loop); } }
  function load(){ if(LAY||load.on) return; load.on=true; var s=document.createElement('script'); s.src='js/atlas.js'; s.onload=function(){ open(); if(reduce){ pos=N; playing=false; label(); } draw(); kick(); }; document.head.appendChild(s); }
  btn.addEventListener('click',function(){ if(reduce) return; playing=!playing; if(playing&&pos>=N){ pos=0; hold=0; } label(); kick(); });
  sl.addEventListener('input',function(){ playing=false; label(); pos=+sl.value; draw(); });
  document.addEventListener('visibilitychange',kick); if(reduce) btn.hidden=true;
  if('IntersectionObserver' in window){ new IntersectionObserver(function(e){ if(e[0].isIntersecting) load(); },{rootMargin:'900px 0px'}).observe(cv);
    new IntersectionObserver(function(e){ vis=e[0].isIntersecting; kick(); },{threshold:.15}).observe(cv); } else { vis=true; load(); }
})();
