/* Fig. III.5, tensile test of a magnesium alloy with and without SiC particles.
   Numbers: Tian et al. 2026, J. Phys.: Conf. Ser. 3182, 012009, Table 3 (thixomoulded, room temperature).
   Means of four tests: AZ91D            E 41.3 GPa, yield 153.5 MPa, strength 249.5 MPa, elongation 5.75 %
                        AZ91D + 10 wt% SiC E 44.3 GPa, yield 169 MPa,   strength 256 MPa,   elongation 4.5 %
   Between those points the curve is a Ramberg-Osgood interpolation, not a recorded trace.
   Mechanism drawn under the lens:
   - grain colour stands for crystal orientation, so it does not change with load
   - thin twins appear in some grains after yield and stay thin (twins in tension nucleate but grow little)
   - separate microcracks open at the brittle Mg17Al12 at grain boundaries, and at the SiC, across the load axis
   - no neck: cast AZ91 fractures while the work hardening rate is still far above the stress (Considere point not reached;
     Unal, UNF thesis 632). The gauge thins evenly at constant volume, d = d0 / sqrt(1 + strain)
   - they join only at the moment of fracture: partly along boundaries, partly by cleavage through grains */
(function(){
  var cv=document.getElementById('tcv'); if(!cv) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, IT=document.documentElement.lang==='it';
  var T=IT?{strain:'Deformazione (%)',stress:'Sforzo (MPa)',off:'retta a 0,2 %',frac:'frattura = sforzo massimo',lens:'nel tratto utile (schema)',key:['colore = orientazione','chiaro = Mg₁₇Al₁₂','nero = cricche'],key2:'grigio = SiC, nero = cricche',run:'Avvia la prova',running:'In corso',again:'Ripeti',
      s0:['A riposo','Il provino è serrato negli afferraggi. Nessun carico.'],
      s1:['Elastico','Lo sforzo cresce quasi lungo una retta. Se scarichi, il provino torna com’era.'],
      s2:['Snervamento','Nessun gradino netto: la curva si piega. Lo snervamento si legge con la retta parallela a 0,2 %.'],
      s3:['Incrudimento','Scorrimento e geminazione dentro i grani. Lo sforzo continua a salire, il provino si allunga in modo uniforme.'],
      s4:['Frattura','Le microcricche nate nel Mg₁₇Al₁₂ fragile ai bordi di grano si uniscono di colpo. Nessuna strizione: si rompe mentre incrudisce ancora e il tratto utile si è solo assottigliato in modo uniforme, di circa il 2,8%.'],
      s5:['Frattura','Le particelle di SiC concentrano lo sforzo e le cricche si uniscono a una deformazione minore. Un po’ più rigido e resistente, meno duttile. Nessuna strizione nemmeno qui: assottigliamento uniforme di circa il 2,2%.'],
      s6:['Microcricche','Si aprono piccole cricche isolate, di traverso al carico. Il provino regge ancora.']}
    :{strain:'Strain (%)',stress:'Stress (MPa)',off:'0.2% offset',frac:'fracture = maximum stress',lens:'inside the gauge (schematic)',key:['colour = orientation','pale = Mg₁₇Al₁₂','black = cracks'],key2:'grey = SiC, black = cracks',run:'Run test',running:'Running',again:'Run again',
      s0:['At rest','The specimen is clamped in the grips. No load yet.'],
      s1:['Elastic','Stress climbs almost in a straight line. Unload it and the specimen springs back.'],
      s2:['Yield','No sharp step: the curve bends away. Yield is read where the 0.2% offset line crosses it.'],
      s3:['Hardening','Slip and twinning inside the grains. Stress keeps rising while the gauge stretches evenly.'],
      s4:['Fracture','Microcracks born at the brittle Mg₁₇Al₁₂ on the grain boundaries join up at once. No neck: it breaks while still hardening, and the gauge has only thinned evenly, by about 2.8%.'],
      s5:['Fracture','The SiC particles concentrate stress, so the cracks join at a lower strain. Slightly stiffer and stronger, less ductile. No neck here either: the gauge thins evenly by about 2.2%.'],
      s6:['Microcracks','Small separate cracks open across the load direction. The specimen still carries it.']};
  var mats=[{E:41290,y:153.5,su:249.5,ef:.0575},{E:44335,y:169,su:256,ef:.045}];
  mats.forEach(function(M){
    M.n=Math.log((M.ef-M.su/M.E)/.002)/Math.log(M.su/M.y);
    M.pts=[]; for(var i=0;i<=240;i++){ var s=M.su*i/240; M.pts.push([s/M.E+.002*Math.pow(s/M.y,M.n),s]); }
    M.ey=M.y/M.E+.002;
  });
  function sig(M,e){ var p=M.pts; for(var i=1;i<p.length;i++) if(p[i][0]>=e){ var a=p[i-1],b=p[i]; return a[1]+(b[1]-a[1])*(e-a[0])/((b[0]-a[0])||1); } return M.su; }

  var ctx=cv.getContext('2d'), slider=document.getElementById('tstrain'), runB=document.getElementById('trun'), stage=document.getElementById('tstage');
  var rS=document.getElementById('tr-s'), rE=document.getElementById('tr-e'), rM=document.getElementById('tr-m');
  var m=0,u=0,anim=0,started=false,snap=0,small=false,W=980,H=470,lastStage='';
  var INK='#0d0f12',MUT='#4b5059',GRID='#dfe1e4',OR='#ff4f1a',BL='#2d58c4';
  function rng(s){ return function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }
  function fit(){
    var cw=cv.clientWidth||980, d=Math.min(2.5,devicePixelRatio||1); small=cw<640; W=small?400:980; H=small?690:470;
    cv.style.aspectRatio=W+'/'+H; var bw=Math.round(cw*d), bh=Math.round(cw*H/W*d);
    if(cv.width!==bw||cv.height!==bh){ cv.width=bw; cv.height=bh; } ctx.setTransform(bw/W,0,0,bw/W,0,0);
  }
  function txt(t,x,y,c,al,sz){ ctx.font=(sz||12)+'px "IBM Plex Mono",ui-monospace,monospace'; ctx.fillStyle=c; ctx.textAlign=al||'left'; ctx.fillText(t,x,y); }

  /* ---- the micrograph under the lens: grains, brittle boundary phase, twins, particles, cracks ---- */
  var R0=112, micro=(function(){
    var r=rng(9127), seeds=[], g=[], tries=0;
    while(seeds.length<64&&tries++<4000){ var p=[(r()*2-1)*150,(r()*2-1)*150], ok=true; seeds.forEach(function(q){ if(Math.hypot(q[0]-p[0],q[1]-p[1])<31) ok=false; }); if(ok) seeds.push(p); }
    function cut(poly,a,b,c){ var o=[]; for(var i=0;i<poly.length;i++){ var P=poly[i],Q=poly[(i+1)%poly.length],fp=a*P[0]+b*P[1]-c,fq=a*Q[0]+b*Q[1]-c; if(fp<=0)o.push(P); if(fp*fq<0){ var t=fp/(fp-fq); o.push([P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t]); } } return o; }
    var tint=['#e9cf86','#d39a3c','#a35f2a','#7b3d97','#3a4fae','#5c95d8','#2f7f8a','#b4486e','#c46a2b'];
    seeds.forEach(function(s,i){ var poly=[[-170,-170],[170,-170],[170,170],[-170,170]]; seeds.forEach(function(q,j){ if(i!==j&&poly.length>2) poly=cut(poly,q[0]-s[0],q[1]-s[1],(q[0]*q[0]+q[1]*q[1]-s[0]*s[0]-s[1]*s[1])/2); });
      var tw=[], a0=r()*3.14; var nt=r()<.5?1+Math.floor(r()*2.4):0; for(var k=0;k<nt;k++) tw.push({o:(k-(nt-1)/2)*13+(r()-.5)*4,l:40,w:1.1+r()*1.1,t:.12+r()*.55,a:a0,c:tint[Math.floor(r()*tint.length)]});
      g.push({c:s,p:poly,col:tint[Math.floor(r()*tint.length)],tw:tw}); });
    var parts=[]; g.forEach(function(q){ q.p.forEach(function(v){ if(Math.hypot(v[0],v[1])<118&&r()<.42){ var n=5,sh=[],sz=4+r()*5,o=r()*6; for(var k=0;k<n;k++) sh.push([Math.cos(o+k*6.283/n)*sz*(.7+r()*.5),Math.sin(o+k*6.283/n)*sz*(.7+r()*.5)]); parts.push({x:v[0],y:v[1],s:sh}); } }); });
    /* crack: walk grain boundary corners from left to right, roughly normal to the load */
    var V=[]; g.forEach(function(q){ q.p.forEach(function(v,i){ var w=q.p[(i+1)%q.p.length]; V.push([v,w]); }); });
    var at=null,best=1e9; V.forEach(function(e){ if(e[0][0]<-112&&e[0][0]>-150&&Math.abs(e[0][1]-6)<best){ best=Math.abs(e[0][1]-6); at=e[0]; } });
    var path=[at||[-130,6]]; for(var k=0;k<40&&path[path.length-1][0]<118;k++){ var c=path[path.length-1],nx=null,bs=-1e9; V.forEach(function(e){ [[e[0],e[1]],[e[1],e[0]]].forEach(function(z){ if(Math.hypot(z[0][0]-c[0],z[0][1]-c[1])<.6){ var dx=z[1][0]-c[0],sc=dx-Math.abs(z[1][1]-4)*.55; if(dx>-3&&sc>bs&&Math.hypot(z[1][0]-c[0],z[1][1]-c[1])>.7&&!path.some(function(p){return Math.hypot(p[0]-z[1][0],p[1]-z[1][1])<.7;})){ bs=sc; nx=z[1]; } } }); }); if(!nx){ nx=[c[0]+16,c[1]+(r()-.5)*12]; } path.push(nx); }
    /* cleavage: skip some boundary corners, so the crack also cuts straight through grains */
    path=path.filter(function(v,i){ return i===0||i===path.length-1||i%4!==2; });
    /* cleavage steps */
    path=path.reduce(function(o,v,i){ if(i){ var q=path[i-1],dx=v[0]-q[0],dy=v[1]-q[1]; if(Math.hypot(dx,dy)>14){ o.push([q[0]+dx*.48,q[1]+dy*.48-2.6]); o.push([q[0]+dx*.54,q[1]+dy*.54+2.6]); } } o.push(v); return o; },[]);
    /* Mg₁₇Al₁₂ islands on the boundaries, not a closed film */
    var beta=[], seen={}; V.forEach(function(e){ var x=(e[0][0]+e[1][0])/2,y=(e[0][1]+e[1][1])/2,key=Math.round(x)+','+Math.round(y); if(seen[key]) return; seen[key]=1; var L=Math.hypot(e[1][0]-e[0][0],e[1][1]-e[0][1]); if(L<9||Math.hypot(x,y)>125||r()>.5) return;
      var a=Math.atan2(e[1][1]-e[0][1],e[1][0]-e[0][0]); if(a>1.571) a-=3.1416; if(a<-1.571) a+=3.1416; var l=L*(.26+r()*.16), w=2.2+r()*1.8, sh=[]; for(var k=0;k<10;k++){ var q=k*.6283; sh.push([Math.cos(q)*l*(.85+r()*.25),Math.sin(q)*w*(.7+r()*.6)]); }
      beta.push({x:x,y:y,a:a,l:l,w:w,s:sh,crack:Math.abs(a)<.75&&r()<.7?.5+r()*.45:0}); });
    parts.forEach(function(p){ p.t=.42+r()*.7; p.d=r()<.5?-1:1; });
    return {g:g,parts:parts,path:path,beta:beta};
  })();
  function drawMicro(cx,cy,R,k,broken,e){
    var s=R/R0, sep=broken?Math.max(0,(snap-.35)/.65):0, open=sep*14, run=broken?Math.min(1,snap/.35):0;
    /* the gauge gets longer and slightly thinner at constant volume; same strain as the read-out */
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,6.2832); ctx.fillStyle=INK; ctx.fill(); ctx.clip(); ctx.translate(cx,cy); ctx.scale(s*(1-e*.5),s*(1+e));
    function shape(a){ ctx.beginPath(); a.forEach(function(v,i){ i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]); }); ctx.closePath(); }
    function slit(x,y,l,w){ ctx.fillStyle='#050608'; ctx.beginPath(); ctx.moveTo(x-l,y); ctx.quadraticCurveTo(x,y-w*2,x+l,y); ctx.quadraticCurveTo(x,y+w*2,x-l,y); ctx.fill(); }
    function field(){
      micro.g.forEach(function(q){ if(!q.d){ q.d=new Path2D(); q.p.forEach(function(v,i){ i?q.d.lineTo(v[0],v[1]):q.d.moveTo(v[0],v[1]); }); q.d.closePath(); } ctx.fillStyle=q.col; ctx.fill(q.d);
        ctx.save(); ctx.clip(q.d); q.tw.forEach(function(t){ var a=Math.max(0,Math.min(1,(k-t.t)/.08)); if(!a) return; ctx.save(); ctx.translate(q.c[0],q.c[1]); ctx.rotate(t.a); ctx.beginPath(); ctx.ellipse(0,t.o,t.l*a,t.w*(.6+.4*a),0,0,6.283); ctx.fillStyle=t.c===q.col?'#f0dfae':t.c; ctx.fill(); ctx.strokeStyle='rgba(13,15,18,.7)'; ctx.lineWidth=.6; ctx.stroke(); ctx.restore(); }); ctx.restore();
        ctx.lineWidth=1.5; ctx.strokeStyle='#15171a'; ctx.lineJoin='round'; ctx.stroke(q.d); });
      micro.beta.forEach(function(b){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.a); shape(b.s); ctx.fillStyle='#f4efe0'; ctx.fill(); ctx.strokeStyle='#15171a'; ctx.lineWidth=.9; ctx.stroke();
        var a=b.crack?Math.max(0,Math.min(1,(k-b.crack)/.1)):0; if(a) slit(0,b.w*.7,b.l*1.15*a,2.5*a); ctx.restore(); });
      if(m) micro.parts.forEach(function(p){ ctx.save(); ctx.translate(p.x,p.y); shape(p.s); ctx.fillStyle='#9aa1a9'; ctx.fill(); ctx.strokeStyle='#15171a'; ctx.lineWidth=1.2; ctx.stroke();
        /* load is vertical, so the interface opens at the top or bottom of a particle */
        var a=Math.max(0,Math.min(1,(k-p.t)/.12)); if(a) slit(0,p.d*7,9*a,2.2*a); ctx.restore(); });
    }
    if(!broken||!sep){ field(); if(run){ var P=micro.path, n=Math.max(2,Math.ceil(P.length*run)); ctx.strokeStyle='#050608'; ctx.lineWidth=2.4; ctx.beginPath(); P.slice(0,n).forEach(function(v,i){ i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]); }); ctx.stroke(); } }
    else [-1,1].forEach(function(d){ ctx.save(); ctx.translate(0,d*open); ctx.beginPath(); ctx.moveTo(-190,d*190); micro.path.forEach(function(v,i){ if(!i) ctx.lineTo(-190,v[1]); ctx.lineTo(v[0],v[1]); }); ctx.lineTo(190,micro.path[micro.path.length-1][1]); ctx.lineTo(190,d*190); ctx.closePath(); ctx.clip(); field(); ctx.restore(); });
    ctx.restore();
    ctx.lineWidth=7; ctx.strokeStyle='rgba(13,15,18,.9)'; ctx.beginPath(); ctx.arc(cx,cy,R+3,0,6.2832); ctx.stroke(); ctx.lineWidth=1; ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(cx,cy,R+1,0,6.2832); ctx.stroke();
  }

  /* ---- the round specimen, as in the photographs ---- */
  var jag=(function(){ var r=rng(77),a=[]; for(var i=0;i<=12;i++) a.push((r()-.5)*(i===0||i===12?6:20)+(i-6)*-1.1); return a; })();
  function specimen(cx,top,len,k,e,broken){
    var stretch=e*4*len*.75, g0=top+66, G=len*.52+stretch, fil=22, wG=15.5/Math.sqrt(1+e), wH=29, yF=g0+fil+G*.36, gap=broken?Math.max(0,(snap-.35)/.65)*20:0;
    var bot=g0+2*fil+G+66;
    function half(y){ if(y<g0) return wH; if(y<g0+fil){ var t=(y-g0)/fil; return wG+(wH-wG)*Math.pow(1-t,2.4); } if(y<=g0+fil+G) return wG; if(y<g0+2*fil+G){ var q=(y-g0-fil-G)/fil; return wG+(wH-wG)*Math.pow(q,2.4); } return wH; }
    function jaw(y,d){ /* wedge jaws and pins, like the machine in Fig. III.1 */
      ctx.save(); ctx.translate(0,y); ctx.scale(1,d);
      [-1,1].forEach(function(s){ ctx.fillStyle='#1b1e22'; ctx.beginPath(); ctx.moveTo(cx+s*34,58); ctx.lineTo(cx+s*62,50); ctx.quadraticCurveTo(cx+s*104,34,cx+s*104,-16); ctx.lineTo(cx+s*34,-16); ctx.closePath(); ctx.fill();
        ctx.fillStyle='#b9bec5'; ctx.strokeStyle=INK; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(cx+s*30,56); ctx.lineTo(cx+s*50,56); ctx.lineTo(cx+s*60,-10); ctx.lineTo(cx+s*30,-10); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#d8dbdf'; ctx.beginPath(); ctx.arc(cx+s*78,12,13,0,6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle='#2b2f35'; ctx.beginPath(); ctx.arc(cx+s*78,12,6,0,6.283); ctx.fill(); });
      ctx.fillStyle='#1b1e22'; ctx.fillRect(cx-104,-30,208,16); ctx.restore(); }
    function piece(a,b,brk,shift){
      var ys=[],y; for(y=a;y<b;y+=2) ys.push(y); ys.push(b); var gr=ctx.createLinearGradient(cx-wH,0,cx+wH,0); gr.addColorStop(0,'#6f757d'); gr.addColorStop(.28,'#c9ced4'); gr.addColorStop(.42,'#ffffff'); gr.addColorStop(.62,'#bcc2c9'); gr.addColorStop(1,'#5d636b');
      ctx.save(); ctx.translate(0,shift); ctx.beginPath();
      if(brk==='top') { ys.forEach(function(v,i){ i?ctx.lineTo(cx-half(v),v):ctx.moveTo(cx-half(v),v); }); for(var i=0;i<=12;i++) ctx.lineTo(cx-wG+i*wG/6,b+jag[i]); for(i=ys.length-1;i>=0;i--) ctx.lineTo(cx+half(ys[i]),ys[i]); }
      else if(brk==='bot'){ for(var j=0;j<=12;j++){ j?ctx.lineTo(cx-wG+j*wG/6,a+jag[j]):ctx.moveTo(cx-wG,a+jag[0]); } ys.forEach(function(v){ ctx.lineTo(cx+half(v),v); }); for(j=ys.length-1;j>=0;j--) ctx.lineTo(cx-half(ys[j]),ys[j]); }
      else { ys.forEach(function(v,i){ i?ctx.lineTo(cx-half(v),v):ctx.moveTo(cx-half(v),v); }); for(var q=ys.length-1;q>=0;q--) ctx.lineTo(cx+half(ys[q]),ys[q]); }
      ctx.closePath(); ctx.fillStyle=gr; ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=1.4; ctx.lineJoin='round'; ctx.stroke();
      if(brk){ /* bright cleavage facets */ var yb=brk==='top'?b:a; for(var f=0;f<12;f++){ ctx.fillStyle=f%3?'rgba(255,255,255,.85)':'rgba(70,76,84,.55)'; ctx.beginPath(); ctx.moveTo(cx-wG+f*wG/6,yb+jag[f]); ctx.lineTo(cx-wG+(f+1)*wG/6,yb+jag[f+1]); ctx.lineTo(cx-wG+(f+.4)*wG/6,yb+(jag[f]+jag[f+1])/2+(brk==='top'?-8:8)); ctx.fill(); } }
      ctx.restore(); }
    var yOff=-stretch/2; ctx.save(); ctx.translate(0,yOff);
    jaw(top,1); jaw(bot+(broken?gap:0),-1);
    if(broken){ piece(top-6,yF,'top',0); piece(yF,bot+6,'bot',gap); } else piece(top-6,bot+6,null,0);
    /* gauge marks */
    ctx.strokeStyle=OR; ctx.lineWidth=1.4; [g0+fil+6,g0+fil+G-6].forEach(function(y,i){ var yy=y+(broken&&i?gap:0); ctx.beginPath(); ctx.moveTo(cx-wG-9,yy); ctx.lineTo(cx-wG-2,yy); ctx.moveTo(cx+wG+2,yy); ctx.lineTo(cx+wG+9,yy); ctx.stroke(); });
    ctx.restore(); return yF+yOff;
  }

  function draw(){
    fit(); var M=mats[m], e=u*M.ef, s=u>=1?M.su:sig(M,e), broken=u>=1, k=Math.min(1,u), col=m?OR:BL;
    ctx.clearRect(0,0,W,H); ctx.fillStyle='#f2f2ef'; ctx.fillRect(0,0,W,H);
    var scx=small?108:132, stop=small?44:62, slen=small?186:246, yF=specimen(scx,stop,slen,k,e,broken);
    var L=small?{x:296,y:158,r:78}:{x:392,y:214,r:R0};
    ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.setLineDash([3,3]); [[-1],[1]].forEach(function(d){ ctx.beginPath(); ctx.moveTo(scx+17,yF+d[0]*9); ctx.lineTo(L.x-L.r*.72,L.y+d[0]*L.r*.72); ctx.stroke(); }); ctx.setLineDash([]); ctx.strokeRect(scx-17,yF-9,34,18);
    drawMicro(L.x,L.y,L.r,k,broken,e); txt(T.lens,L.x,L.y+L.r+28,INK,'center',small?10.5:12); [T.key[0],T.key[1],m?T.key2:T.key[2]].forEach(function(q,i){ txt(q,L.x,L.y+L.r+(small?46:50)+i*(small?15:17),MUT,'center',11); });
    /* chart */
    var X0=small?52:600,X1=small?384:952,Y0=small?400:40,Y1=small?640:404, EM=.066, SM=290;
    function px(v){return X0+v/EM*(X1-X0);} function py(v){return Y1-v/SM*(Y1-Y0);}
    ctx.lineWidth=1; for(var g=1;g<=6;g++){ ctx.strokeStyle=GRID; ctx.beginPath(); ctx.moveTo(px(g/100),Y0); ctx.lineTo(px(g/100),Y1); ctx.stroke(); txt(String(g),px(g/100),Y1+18,MUT,'center',11); }
    for(g=50;g<=250;g+=50){ ctx.strokeStyle=GRID; ctx.beginPath(); ctx.moveTo(X0,py(g)); ctx.lineTo(X1,py(g)); ctx.stroke(); txt(String(g),X0-8,py(g)+4,MUT,'right',11); }
    ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(X0,Y0-10); ctx.lineTo(X0,Y1); ctx.lineTo(X1,Y1); ctx.stroke();
    txt(T.stress,X0+8,Y0-2,INK,'left',12); txt(T.strain,X1,Y1+38,INK,'right',12);
    function line(N,upto,c,w,a,dash){ ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineJoin=ctx.lineCap='round'; if(dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(px(0),py(0)); for(var i=1;i<N.pts.length&&N.pts[i][0]<=upto;i++) ctx.lineTo(px(N.pts[i][0]),py(N.pts[i][1])); if(upto<N.ef) ctx.lineTo(px(upto),py(sig(N,upto))); ctx.stroke(); ctx.restore(); }
    var O=mats[1-m]; line(O,O.ef,m?BL:OR,1.8,.4,[5,5]); line(M,M.ef,col,2,.2); if(u>0) line(M,e,col,3.6,1);
    if(e>=.002){ var top=Math.min(M.y*1.12,(e-.002)*M.E); ctx.strokeStyle=INK; ctx.lineWidth=1.2; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(px(.002),py(0)); ctx.lineTo(px(.002+top/M.E),py(top)); ctx.stroke(); ctx.setLineDash([]); }
    if(e>=M.ey){ ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(px(M.ey),py(M.y),4.5,0,6.283); ctx.fill(); txt('Rp0.2'.replace('.',IT?',':'.'),px(M.ey)+12,py(M.y)+16,INK,'left',12); txt(T.off,px(M.ey)+12,py(M.y)+32,MUT,'left',11); }
    var fx=px(e), fy=py(s);
    if(broken){ ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(fx-7,fy-7); ctx.lineTo(fx+7,fy+7); ctx.moveTo(fx+7,fy-7); ctx.lineTo(fx-7,fy+7); ctx.stroke(); txt(T.frac,m?fx+20:fx+8,m?fy-14:fy+(small?46:66),INK,'right',small?11:12);
      if(snap<1&&snap>0){ ctx.strokeStyle=col; ctx.globalAlpha=1-snap; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(fx,fy,8+snap*34,0,6.283); ctx.stroke(); ctx.globalAlpha=1; } }
    else if(u>0){ ctx.fillStyle='#f2f2ef'; ctx.strokeStyle=col; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(fx,fy,6.5,0,6.283); ctx.fill(); ctx.stroke(); }
    var f=function(v,d){ var t=v.toFixed(d); return IT?t.replace('.',','):t; };
    rS.textContent=f(broken?0:s,0); rE.textContent=f(e*100,2); rM.textContent=f(u>0?(broken?M.su:s):0,0);
    var st=broken?(m?T.s5:T.s4):u<=0?T.s0:e<.6*M.y/M.E?T.s1:e<M.ey*1.5?T.s2:k<.62?T.s3:T.s6; if(st[1]!==lastStage){ lastStage=st[1]; stage.innerHTML='<b>'+st[0]+'</b>'+st[1]; }
  }
  /* the slider moves with the square root of strain, so the elastic part is not over in a blink */
  function setU(v,slid){ v=Math.max(0,Math.min(1,v)); var was=u; u=v>=.999?1:v*v; if(!slid) slider.value=Math.round(v*1000); if(u>=1&&was<1) breakIt(); else if(u<1) snap=0; draw(); }
  function breakIt(){ if(reduce){ snap=1; return; } var t0=performance.now(); (function go(){ if(u<1) return; snap=Math.min(1,(performance.now()-t0)/700); draw(); if(snap<1) requestAnimationFrame(go); })(); }
  function run(){ started=true; cancelAnimationFrame(anim); if(reduce){ setU(1); snap=1; draw(); return; } var t0=performance.now(), from=u>=1?0:Math.sqrt(u), D=5200*(1-from); runB.textContent=T.running;
    (function step(now){ var q=Math.min(1,Math.max(0,now-t0)/D); setU(from+(1-from)*q); if(q<1) anim=requestAnimationFrame(step); else runB.textContent=T.again; })(t0); }
  slider.addEventListener('input',function(){ cancelAnimationFrame(anim); started=true; runB.textContent=T.run; setU(slider.value/1000,true); });
  runB.addEventListener('click',run);
  document.querySelectorAll('.tensile .mode').forEach(function(b){ b.addEventListener('click',function(){ m=+b.dataset.m; document.querySelectorAll('.tensile .mode').forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); }); slider.style.accentColor=m?OR:BL; cancelAnimationFrame(anim); u=0; run(); }); });
  new IntersectionObserver(function(es){ if(es[0].isIntersecting&&!started) run(); },{threshold:.5}).observe(cv);
  var rt=0; addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(draw,120); });
  draw(); if(document.fonts) document.fonts.ready.then(draw);
})();
