/* The grounds. Each section stands on one grain of the etched specimen in the opening: it takes that grain's colour,
   and the process behind the work moves inside it. One WebGL context draws them all and copies each frame into the
   section's own canvas. Only grounds on screen are drawn. They stop when the tab is hidden, and with reduced motion
   each is drawn once and left still.
     drops     oil on a dark non-stick pan: it wets the coating more than water does, so it lies in flat lenses
     dendrite  six-armed alpha-Mg dendrites growing in the basal plane: Kobayashi phase-field model, solved live.
               Six basal arms: Du et al., Scientific Reports 7 (2017), 12814
     gyroid    slices of a gyroid stacked by height, the way a slicer lays infill
     gas       a pale yellow gas, the colour of fluorine, rising by itself
     raft      a hexagonal raft, loose at the top and ordered into grains further down. Drawn once, it does not move
     map       contour lines of a moving terrain
     temper    heat tint on steel: a thinner or thicker oxide film removes a different wavelength by interference
     spectrum  emission lines of the chosen element, 380 to 700 nm, from the NIST Handbook of Basic Atomic Spectroscopic Data
     rings     Debye rings of an fcc crystal, radii as sqrt(h2+k2+l2). Drawn once */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, IT=document.documentElement.lang==='it';
  var boxes=[].slice.call(document.querySelectorAll('.ground')); if(!boxes.length) return;

  /* ---------- grain boundaries between sections ---------- */
  function rnd(s){ return function(){ s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; }; }
  function edges(){
    [].forEach.call(document.querySelectorAll('.edge'),function(b,i){
      var W=b.clientWidth, A=parseFloat(getComputedStyle(b).getPropertyValue('--cut'))||64, R=rnd(7411+i*97), pts=[], x=0, up=R()>.5; if(!W) return;
      pts.push([0,A*(.25+R()*.5)]);
      while(x<W){ x+=(W<700?46:92)*(.7+R()*1.5); if(x>W-40) x=W; up=!up; pts.push([x,up?A*(.04+R()*.26):A*(.62+R()*.36)]); }
      b.style.clipPath='polygon('+pts.map(function(p){ return p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px'; }).join(',')+',100% 100%,0 100%)';
      var sv=b.nextElementSibling; if(!sv||!sv.classList.contains('edge-line')) return;
      var d='M'+pts.map(function(p){ return p[0].toFixed(1)+' '+p[1].toFixed(1); }).join('L'), br='';
      /* where the edge points down a boundary runs on into the new grain, where it points up into the old one */
      pts.slice(1,-1).forEach(function(p){ if(R()<.2) return; var down=p[1]>A*.5, L=A*(.7+R()*1.5), dx=(R()-.5)*A*.9; if(!down) L=Math.min(L,A*.9);
        br+='<line x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+(p[0]+dx).toFixed(1)+'" y2="'+(p[1]+(down?L:-L)).toFixed(1)+'" stroke="url(#gb'+(down?'d':'u')+i+')"/>'; });
      sv.setAttribute('viewBox','0 '+(-A)+' '+W+' '+(A*4)); sv.style.height=A*4+'px';
      sv.innerHTML='<defs><linearGradient id="gbd'+i+'" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+A*.6+'" y2="'+A*2.6+'"><stop offset="0" stop-color="#0d0f12"/><stop offset="1" stop-color="#0d0f12" stop-opacity="0"/></linearGradient><linearGradient id="gbu'+i+'" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+A*.3+'" y2="'+(-A*.7)+'"><stop offset="0" stop-color="#0d0f12"/><stop offset="1" stop-color="#0d0f12" stop-opacity="0"/></linearGradient></defs>'+br+'<path d="'+d+'"/>';
    });
  }
  edges(); var et=0, ew=innerWidth; addEventListener('resize',function(){ if(innerWidth===ew) return; ew=innerWidth; clearTimeout(et); et=setTimeout(edges,150); });

  /* ---------- emission spectrum: plain 2D ---------- */
  var LINES={ /* wavelength nm, listed intensity */
    Li:[[413.26,2],[460.29,30],[467.81,80],[478.84,80],[497.17,10],[548.45,500],[610.36,400],[670.79,1000]],
    B:[[412.19,300],[419.48,110],[447.21,110],[494.04,110],[608.04,110]],
    C:[[391.9,300],[392.07,400],[426.73,500],[514.52,300],[515.11,200],[538.03,150],[588.98,300],[601.32,150],[657.81,400],[658.29,300]],
    F:[[390.19,200],[402.55,250],[410.35,200],[424.64,200],[429.92,200],[444.72,200],[685.6,500],[690.25,150]],
    Mg:[[382.94,25],[383.23,50],[383.83,80],[439.06,10],[448.11,14],[457.11,5],[516.73,12],[517.27,40],[518.36,70],[571.11,5],[634.67,10],[654.6,11]],
    Al:[[390.07,400],[394.4,500],[396.15,1000],[466.31,1000],[466.68,600],[559.33,400],[600.64,400],[607.32,400],[618.34,400],[620.15,400],[624.34,400],[633.57,400],[669.6,40]],
    Si:[[390.55,200],[412.81,50],[413.09,70],[504.1,130],[505.6,130],[520.24,70],[546.67,70],[566.96,130],[568.45,60],[570.84,80],[586.84,50],[594.85,50],[595.76,80],[597.89,80],[634.71,130],[637.14,100]],
    Mn:[[380.67,120],[382.35,80],[383.44,50],[401.81,60],[403.08,1000],[403.31,700],[403.45,400],[404.14,200],[405.55,70],[408.29,40],[445.16,30],[475.4,40],[476.24,30],[478.34,30],[482.35,40]],
    Co:[[384.55,300],[387.31,250],[389.41,400],[399.53,300],[411.88,130],[412.13,200]],
    Ni:[[380.71,90],[385.83,150],[499.2,80]],
    Cu:[[406.26,200],[465.11,200],[490.97,700],[493.17,600],[495.37,500],[505.18,600],[510.55,150],[515.32,200],[521.82,250],[529.25,150],[570.02,150],[578.21,150],[600.01,400],[615.42,500],[621.69,500],[627.33,700],[630.1,600],[637.78,500],[642.39,600],[647.02,600],[662.43,500],[664.14,500]],
    Zn:[[468.01,100],[472.22,250],[481.05,400],[491.16,80],[492.4,120],[589.44,100],[621.46,40],[636.23,30]],
    Y:[[404.76,250],[407.74,900],[410.24,1000],[412.83,900],[414.28,800],[417.75,600],[437.49,900],[485.49,300],[488.37,700],[490.01,600],[508.74,700],[520.04,300],[520.57,500]] };
  function hue(w){ var r=0,g=0,b=0;
    if(w<440){ r=.6*(440-w)/60; b=1; } else if(w<490){ g=(w-440)/50; b=1; } else if(w<510){ g=1; b=(510-w)/20; } else if(w<580){ r=(w-510)/70; g=1; } else if(w<645){ r=1; g=(645-w)/65; } else r=1;
    /* violet and deep red are lifted a little so they can be seen on a screen */
    var e=w<420?.65+.35*(w-380)/40:w>660?.7+.3*Math.max(0,(700-w)/40):1; return [r*e,g*e,b*e].map(function(v){ return Math.round(255*Math.pow(v,.8)); }).join(','); }
  function spectrum(box){
    var cv=box.querySelector('canvas'), c=cv.getContext('2d'), cur=null, old=null, t0=0, raf=0, W, H;
    function lines(sym,al){ var L=LINES[sym]; if(!L||al<=0) return; var mx=Math.max.apply(0,L.map(function(l){ return l[1]; })), used=[];
      L.forEach(function(l){ var x=(l[0]-380)/320*W, a=al*(.3+.7*Math.pow(l[1]/mx,.45)), k=hue(l[0]), hw=W<700?10:22, g=c.createLinearGradient(x-hw,0,x+hw,0);
        [[0,0],[.4,.1],[.5,.3],[.6,.1],[1,0]].forEach(function(s){ g.addColorStop(s[0],'rgba('+k+','+s[1]*a+')'); });
        c.fillStyle=g; c.fillRect(x-hw,0,hw*2,H); c.fillStyle='rgba('+k+','+a*.95+')'; c.fillRect(x-(W<700?.8:1.3),0,W<700?1.6:2.6,H); });
      c.globalCompositeOperation='source-over'; c.font='500 11px "IBM Plex Mono",monospace'; c.textBaseline='middle';
      L.slice().sort(function(p,q){ return q[1]-p[1]; }).slice(0,W<700?2:5).forEach(function(l){ var x=(l[0]-380)/320*W; if(used.some(function(u){ return Math.abs(u-x)<86; })) return; used.push(x);
        var s=(IT?String(l[0].toFixed(1)).replace('.',','):l[0].toFixed(1))+' nm', w=c.measureText(s).width+12, bx=Math.max(4,Math.min(W-w-4,x-w/2)); c.globalAlpha=al; c.fillStyle='#0b0c10'; c.fillRect(bx,W<700?50:96,w,20); c.fillStyle='rgb('+hue(l[0])+')'; c.fillText(s,bx+6,W<700?60.5:106.5); c.globalAlpha=1; });
      c.globalCompositeOperation='lighter'; }
    function draw(k){ var q=Math.min(devicePixelRatio||1,2); W=box.clientWidth; H=box.clientHeight; if(cv.width!==Math.round(W*q)||cv.height!==Math.round(H*q)){ cv.width=Math.round(W*q); cv.height=Math.round(H*q); }
      c.setTransform(q,0,0,q,0,0); c.globalCompositeOperation='source-over'; c.fillStyle='#0b0c10'; c.fillRect(0,0,W,H); c.globalCompositeOperation='lighter'; if(old) lines(old,1-k); lines(cur,k); }
    function step(n){ var k=reduce?1:Math.min(1,(n-t0)/420); draw(k); raf=k<1?requestAnimationFrame(step):0; if(k>=1) old=null; }
    function set(s){ if(s===cur||!LINES[s]) return; old=cur; cur=s; t0=performance.now(); if(!raf) raf=requestAnimationFrame(step); }
    var sym=document.getElementById('pt-sym'); set(sym.textContent); new MutationObserver(function(){ set(sym.textContent); }).observe(sym,{childList:true,characterData:true,subtree:true});
    new ResizeObserver(function(){ if(!raf) draw(1); }).observe(box);
  }
  boxes=boxes.filter(function(b){ if(b.dataset.g==='spectrum'){ spectrum(b); return false; } return true; });

  /* ---------- one WebGL context for the rest ---------- */
  var gc=document.createElement('canvas'), gl=gc.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  function plain(){ boxes.forEach(function(b){ var c=b.querySelector('canvas'); if(c) c.remove(); }); }
  if(!gl){ plain(); return; }
  var VS='#version 300 es\nin vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }';
  var HEAD='#version 300 es\nprecision highp float; precision highp int; out vec4 o; uniform vec2 r; uniform float px,t,s,off,mo; uniform vec2 m;'+
   'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
   'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
   'float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}'+
   /* u: css pixels from the top left of the window */
   'uniform vec4 Z[14]; float calm(vec2 u){ float c=1.; for(int i=0;i<14;i++){ vec4 z=Z[i]; if(z.z<1.) continue; vec2 q=abs(u-z.xy)-z.zw; float d=length(max(q,0.))+min(max(q.x,q.y),0.); c=min(c,smoothstep(2.,46.,d)); } return c; }'+
   'vec2 U(){return vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/px;}\n';
  var FS={
   /* a dark spun pan base with flecks, and oil on it: flat lenses (contact angle about 50 degrees), amber where they are thick */
   drops:'uniform vec3 D[28]; vec3 pan(vec2 u,float mag){ vec2 z=r/px; vec2 c=vec2(z.x*.80,330.-off); float d=length(u-c); vec3 b=mix(vec3(.128,.130,.138),vec3(.068,.070,.076),smoothstep(60.,1150.,d)); float gr=n(vec2(d*.42,3.))*.6+n(vec2(d*1.1,9.))*.4; float an=atan(u.y-c.y,u.x-c.x); float sheen=pow(abs(cos(an*1.-.75)),14.)*.8+pow(abs(cos(an-2.25)),30.)*.35; b*=.90+.20*gr; b+=vec3(.060,.060,.064)*sheen*(.55+.9*gr)*smoothstep(1000.,120.,d); vec2 p=(u+vec2(0.,off))/5.; vec2 id=floor(p); float k=h(id+7.); if(k>.965){ vec2 e=fract(p)-.5-(vec2(h(id+1.),h(id+2.))-.5)*.5; b+=vec3(.16,.16,.17)*smoothstep(.26*mag,.05,length(e))*(k-.955)*22.*.5; } return b; }'+
    'void main(){ vec2 u=U(); float wob=(n((u+vec2(0.,off))/26.)-.5)*5.; float sd=1e4,ss=1e4; vec2 c=vec2(0.); float R=0.,w=0.; for(int i=0;i<28;i++){ vec3 d=D[i]; if(d.z<1.) continue; vec2 q=u-d.xy; float l=length(q)-d.z+wob*min(1.,d.z/34.); ss=min(ss,length(q-vec2(.05,.08)*d.z)-d.z); if(l>60.){ sd=min(sd,l); continue; } float k=exp(-max(l,-90.)/7.); c+=d.xy*k; R+=d.z*k; w+=k; float a=clamp(.5+.5*(sd-l)/20.,0.,1.); sd=mix(sd,l,a)-20.*a*(1.-a); }'+
    'vec3 col=pan(u,1.); col*=1.-.55*(1.-smoothstep(-6.,9.,ss)); col+=vec3(.16,.085,.012)*exp(-max(sd,0.)/12.)*step(0.,sd)*.22;'+
    'if(w>0.&&sd<1.){ c/=w; R/=w; float e=clamp(1.+sd/R,0.,1.); vec2 q=(u-c)/R; vec2 dir=normalize(q+1e-4); q=dir*e; float sl=.77*e; vec3 N=vec3(q*.77,sqrt(1.-sl*sl)); float th=max(0.,(sqrt(max(0.,1.-.5934*e*e))-.6377)/.3623); vec2 g=normalize(vec2(.55,.83)); float gl=smoothstep(-.5,1.,dot(q,g));'+
    /* light absorbed along the path: pale at the rim, amber in the middle */
    'float path=(.35+1.5*th)*smoothstep(3.,40.,R+14.); vec3 am=exp(-path*vec3(.10,.50,2.3)); vec3 lit=am*(.40+.62*gl*e+.16*th); vec3 in1=pan(u-dir*th*7.,1.35)*am*1.5+lit*vec3(.86,.66,.36); in1*=1.-.42*smoothstep(.80,1.,e)*(1.-gl); in1+=vec3(1.,.72,.26)*pow(max(0.,dot(q,g)),3.)*smoothstep(1.,.72,e)*.30;'+
    'vec3 L=normalize(vec3(-.42,-.56,.92)); float sp=pow(max(0.,dot(reflect(vec3(0.,0.,-1.),N),L)),150.); in1+=vec3(1.,.96,.86)*sp*1.15; vec2 wq=q-vec2(-.40,-.50); wq=vec2(dot(wq,normalize(vec2(.77,-.63))),dot(wq,normalize(vec2(.63,.77)))); in1+=vec3(1.,.95,.82)*smoothstep(.30,.10,abs(wq.x))*smoothstep(.055,.02,abs(wq.y+wq.x*wq.x*.9))*.55*smoothstep(12.,26.,R); in1+=vec3(.9,.7,.4)*.20*smoothstep(.90,.97,e)*smoothstep(1.,.985,e)*(.4+gl);'+
    'col=mix(col,in1,smoothstep(.8,-.8,sd)); } o=vec4(col+(h(gl_FragCoord.xy)-.5)/200.,1.); }',
   /* traced as one continuous surface: stacked separate slices left gaps that broke into dots and squares at low resolution.
      The height only sways, because a quarter period further on the sheets turn from one direction to the other through a grid */
   gyroid:'float dg(vec3 p,out vec3 N){ vec3 S=sin(p),C=cos(p); float g=S.x*C.y+S.y*C.z+S.z*C.x; N=vec3(C.x*C.y-S.z*S.x,C.y*C.z-S.x*S.y,C.z*C.x-S.y*S.z); float l=max(length(N),.35); N*=sign(g)/l; return abs(g)/l; }'+
    'void main(){ vec2 u=U(); float k=6.2832/(r.x/px<700.?96.:142.); vec2 tilt=(m/(r/px)-.5)*vec2(2.,1.4)*mo+vec2(.35,.5); float z0=.45+.26*sin(off*.0021+t*.16); vec3 deep=vec3(.022,.175,.172), N; vec2 q0=(u+vec2(0.,off*.55))*k; float s=0.,d=1.,th=.30,rl=length(vec3(tilt*41.*k,1.)); for(int i=0;i<22;i++){ d=dg(vec3(q0+tilt*s*41.*k,z0-s),N)-th; if(d<.012||s>2.2) break; s+=clamp(d*.75/rl,.012,.3); }'+
    'float fade=exp(-s*1.55); float a=clamp((d+th)/th,0.,1.); float lit=s<.001?sqrt(max(0.,1.-a*a)):.0; vec2 dir=N.xy*(s<.001?a:1.); float df=clamp((s<.001?.60+.42*lit:.62+.25*N.z)+.42*dot(dir,normalize(vec2(-.6,-.8))),0.,1.4); vec3 f=mix(vec3(.03,.24,.235),vec3(.085,.475,.45),fade)*df; f+=vec3(.05,.09,.08)*pow(lit,14.); vec3 col=mix(deep,f,smoothstep(.0,.30,fade)*(1.-smoothstep(.05,.30,d)));'+
    'col=mix(deep,col,.16+.84*calm(u)); o=vec4(col+(h(gl_FragCoord.xy)-.5)/200.,1.); }',
   gas:'void main(){ vec2 u=U(); vec2 q=(u+vec2(0.,off*.35))/430.; q.y+=t*.085; q.x+=.10*sin(q.y*1.7+t*.11); vec2 w=vec2(n(q*vec2(1.3,.9)+vec2(2.,t*.05)),n(q*1.2+vec2(5.,t*.04))); float a=fb(vec2(q.x*1.5,q.y*.95)+w*1.7); float d=smoothstep(.40,.84,a+.16*(u.y/(r.y/px)-.4)); vec3 c=vec3(.070,.074,.080)+vec3(.62,.62,.20)*d*(.30+.75*a)*.74; o=vec4(c+(h(gl_FragCoord.xy)-.5)/160.,1.); }',
   raft:'uniform vec3 K[6]; int own(vec2 p){ int b=0; float e=1e9; for(int i=0;i<6;i++){ vec2 q=p-K[i].xy; float d=dot(q,q); if(d<e){e=d;b=i;} } return b; }'+
    'void main(){ vec2 u=U(); vec2 P=u+vec2(0.,off*.5); float A=r.x/px<700.?34.:46., rr=A*.47; vec3 col=mix(vec3(.965,.765,.285),vec3(.925,.675,.215),u.y/(r.y/px)); float best=1e9; vec2 bd=vec2(0.); float bo=0.;'+
    'for(int g=0;g<6;g++){ vec2 q=P-K[g].xy; if(length(q)>1500.) continue; float ca=cos(K[g].z),sa=sin(K[g].z); mat2 Ro=mat2(ca,-sa,sa,ca); vec2 l=Ro*q; float v=l.y/(A*.8660254), uu=l.x/A-v*.5; vec2 id0=floor(vec2(uu,v)+.5);'+
    'for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 id=id0+vec2(i,j); vec2 hm=vec2(id.x+id.y*.5,id.y*.8660254)*A; vec2 w=hm*Ro+K[g].xy; if(own(w)!=g||calm(w-vec2(0.,off*.5))<.32) continue; float od=clamp((w.y/(r.y/px)-.06)*3.1-length(w-K[g].xy)/2600.,0.,1.); od=od*od*(3.-2.*od); float a=h(id+float(g)*13.)*6.283; vec2 ds=vec2(cos(a+t*.7),sin(a*1.7+t*.9))*(1.-od)*A*.42; vec2 e=P-w-ds; float dd=dot(e,e); if(dd<best){best=dd;bd=e;bo=od;} } }'+
    'float d=sqrt(best); float in1=smoothstep(rr,rr-1.4,d); float ring=in1*smoothstep(rr-5.5,rr-1.5,d); vec2 e=bd/rr; col*=1.-.075*in1; col=mix(col,vec3(.63,.36,.04),ring*(.20+.30*bo)); col+=vec3(.13,.16,.20)*smoothstep(.34,.05,length(e+vec2(.34,.40)))*(.5+.6*bo); col+=vec3(.05,.055,.05)*in1*smoothstep(.2,1.,dot(e,vec2(.6,.8)));'+
    'o=vec4(col+(h(gl_FragCoord.xy)-.5)/220.,1.); }',
   map:'float H(vec2 p){ vec2 q=p/520.; vec2 w=vec2(n(q*1.1+vec2(0.,t*.028)),n(q*1.1+vec2(7.3,-t*.022))); return .62*n(q*1.25+w*1.5)+.27*n(q*2.7+w*2.+3.)+.05*n(q*6.); }'+
    'void main(){ vec2 u=U(); vec2 P=u+vec2(0.,off*.6); vec2 md=u-m; float v=H(P)+mo*.24*exp(-dot(md,md)/30000.); float L=v*24.; float f=max(fwidth(L),1e-4); float a=abs(fract(L-.5)-.5)/f; float line=1.-smoothstep(.45,1.35,a/(px)); float L5=L/5.; float a5=abs(fract(L5-.5)-.5)/max(fwidth(L5),1e-5); float idx=1.-smoothstep(.9,1.9,a5/px); float hy=floor(L)/24.; float cz=.14+.86*calm(u); line*=cz; idx*=cz; hy=mix(.45,hy,.35+.65*cz);'+
    'vec3 c=mix(vec3(.235,.055,.150),vec3(.445,.130,.265),smoothstep(.22,.86,hy)); c=mix(c,vec3(.70,.32,.45),line*.42); c=mix(c,vec3(.93,.60,.62),idx*.50); o=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.); }',
   temper:'vec3 film(float nd){ vec3 la=vec3(640.,545.,450.); vec3 c=.5+.5*cos(12.56637*nd/la+3.14159); return 1.-c; }'+
    'void main(){ vec2 u=U(); vec2 z=r/px; float X=z.x*(.5+.42*sin(t*.10+1.1)); vec2 q=(u-vec2(X,z.y*.40))/vec2(1.,.82); vec2 q2=(u-m)/vec2(1.,.82); float sc=min(z.x,1100.); float hot=exp(-length(q)/(sc*.36)); hot=max(hot,mo*.92*exp(-length(q2)/(sc*.25))); hot+=.035*(fb(u/150.+3.)-.5); float str=n(vec2(u.x*.006,(u.y+off)*.9))*.6+n(vec2(u.x*.02+9.,(u.y+off)*2.3))*.4; float nd=30.+142.*pow(clamp(hot,0.,1.),.8)+3.*str;'+
    'vec3 st=mix(vec3(.905,.915,.93),vec3(.80,.82,.85),u.y/z.y); st*=.955+.09*str; vec3 tint=film(nd); tint=mix(vec3(1.),tint/max(.66,max(tint.r,max(tint.g,tint.b))),.62*smoothstep(30.,95.,nd)); o=vec4(st*tint*1.04+(h(gl_FragCoord.xy)-.5)/200.,1.); }',
   rings:'void main(){ vec2 u=U(); vec2 z=r/px; vec2 c=vec2(z.x*.80,z.x<700.?330.:560.); vec2 q=u-c+(m-z*.5)*mo*.03; float d=length(q),a=atan(q.y,q.x); float S=(z.x<700.?64.:116.); float v=0.; float R[7]=float[7](1.7321,2.,2.8284,3.3166,3.4641,4.,4.3589); float I[7]=float[7](1.,.5,.4,.45,.18,.1,.2);'+
    'for(int i=0;i<7;i++){ float w=(d-R[i]*S); float sp=n(vec2(a*(26.+float(i)*9.)+t*.12*(mod(float(i),2.)*2.-1.),float(i)*7.)); sp=.35+1.3*pow(sp,3.); v+=I[i]*sp*(exp(-w*w/5.)+.22*exp(-w*w/90.)); } v+=.5*exp(-d*d/900.); vec3 p=vec3(.949,.949,.937); o=vec4(mix(p,vec3(.05,.06,.07),clamp(v*.20,0.,.34))+(h(gl_FragCoord.xy)-.5)/255.,1.); }',
   /* phase field: x solid fraction, y temperature, z lattice angle, w grain colour */
   grow:'uniform sampler2D a; uniform float seedn; uniform vec4 G[12]; vec4 f(ivec2 p){ return texelFetch(a,clamp(p,ivec2(0),textureSize(a,0)-1),0); }'+
    'float wn(vec2 g,float th){ return 1.+.025*cos(6.*(atan(g.y,g.x)-th)); } float wd(vec2 g,float th){ return -.15*sin(6.*(atan(g.y,g.x)-th)); }'+
    'vec2 FX(vec2 g,float th){ return .000144*wn(g,th)*(wn(g,th)*g+wd(g,th)*vec2(-g.y,g.x)); }'+
    'void main(){ ivec2 p=ivec2(gl_FragCoord.xy); if(seedn>0.){ vec4 q=vec4(0.,0.,0.,0.); for(int i=0;i<12;i++){ if(G[i].w<0.) continue; if(length(vec2(p)-G[i].xy)<4.) q=vec4(1.,0.,G[i].z,G[i].w); } o=q; return; }'+
    'const float dx=.03,ta=.0003,al=.9,ga=10.,K=1.6,dt=.0002; vec4 c=f(p),E=f(p+ivec2(1,0)),W=f(p-ivec2(1,0)),N=f(p+ivec2(0,1)),S=f(p-ivec2(0,1)),NE=f(p+ivec2(1,1)),NW=f(p+ivec2(-1,1)),SE=f(p+ivec2(1,-1)),SW=f(p-ivec2(1,1));'+
    /* the liquid next to a crystal takes that crystal's orientation */
    'vec4 b=c; if(c.x<.04){ if(E.x>b.x)b=E; if(W.x>b.x)b=W; if(N.x>b.x)b=N; if(S.x>b.x)b=S; if(NE.x>b.x)b=NE; if(NW.x>b.x)b=NW; if(SE.x>b.x)b=SE; if(SW.x>b.x)b=SW; } float th=b.z;'+
    'vec2 ge=vec2(E.x-c.x,.25*(NE.x+N.x-SE.x-S.x))/dx, gw=vec2(c.x-W.x,.25*(NW.x+N.x-SW.x-S.x))/dx, gn=vec2(.25*(NE.x+E.x-NW.x-W.x),N.x-c.x)/dx, gs=vec2(.25*(SE.x+E.x-SW.x-W.x),c.x-S.x)/dx;'+
        'float dv=(FX(ge,th).x-FX(gw,th).x+FX(gn,th).y-FX(gs,th).y)/dx; float mm=al/3.14159*atan(ga*(1.-c.y)); float ph=c.x; float react=ph*(1.-ph)*(ph-.5+mm); float nz=(h(gl_FragCoord.xy*.37+fract(t*7.31)*91.)-.5)*.05*ph*(1.-ph); float dp=dt/ta*(dv+react+nz); float np=clamp(ph+dp,0.,1.);'+
    'float lap=(2.*(E.y+W.y+N.y+S.y)+NE.y+NW.y+SE.y+SW.y-12.*c.y)/(3.*dx*dx); o=vec4(np,c.y+dt*lap+K*(np-ph),np>.004?b.zw:c.zw); }',
   dendrite:'uniform sampler2D a; vec4 bl(vec2 p){ p-=.5; ivec2 i=ivec2(floor(p)); vec2 f=fract(p); ivec2 M=textureSize(a,0)-1; vec4 A=texelFetch(a,clamp(i,ivec2(0),M),0),B=texelFetch(a,clamp(i+ivec2(1,0),ivec2(0),M),0),C=texelFetch(a,clamp(i+ivec2(0,1),ivec2(0),M),0),E=texelFetch(a,clamp(i+ivec2(1,1),ivec2(0),M),0); vec4 q=mix(mix(A,B,f.x),mix(C,E,f.x),f.y); vec4 mxx=A; if(B.x>mxx.x)mxx=B; if(C.x>mxx.x)mxx=C; if(E.x>mxx.x)mxx=E; q.zw=mxx.zw; return q; }'+
    'void main(){ vec2 z=vec2(textureSize(a,0)), p=gl_FragCoord.xy/r*z; vec4 c=bl(p); float e=1.1; vec2 g=vec2(bl(p+vec2(e,0.)).x-bl(p-vec2(e,0.)).x,bl(p+vec2(0.,e)).x-bl(p-vec2(0.,e)).x); vec2 gT=vec2(bl(p+vec2(2.,0.)).y-bl(p-vec2(2.,0.)).y,bl(p+vec2(0.,2.)).y-bl(p-vec2(0.,2.)).y);'+
    'vec2 u=U(); vec2 L=normalize(mix(vec2(-.6,.8),vec2(m.x-u.x,u.y-m.y)/200.,mo*.8)+1e-4); vec3 liq=mix(vec3(.066,.070,.170),vec3(.215,.085,.150),smoothstep(.0,.85,c.y)*.75); float k=c.w; vec3 s1=k<.25?vec3(.200,.260,.590):k<.5?vec3(.355,.185,.480):k<.75?vec3(.145,.350,.500):vec3(.275,.205,.560);'+
    'float core=smoothstep(.98,.55,c.y); s1*=.62+.55*core; s1*=1.+.9*dot(-gT,L)*3.; float so=smoothstep(.35,.65,c.x); vec3 col=mix(liq,s1,so); float ed=dot(-g,L); col+=vec3(.55,.60,.85)*max(0.,ed)*.62; col*=1.-.55*max(0.,-ed); col*=1.08; col=mix(vec3(.068,.066,.165),col,.30+.70*calm(u)); float top=smoothstep(0.,170.,u.y+off-20.); col=mix(vec3(.066,.070,.170),col,top); o=vec4(col+(h(gl_FragCoord.xy)-.5)/200.,1.); }'
  };
  function sh(k,src){ var x=gl.createShader(k); gl.shaderSource(x,src); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost()) console.warn('ground shader',gl.getShaderInfoLog(x)); return x; }
  var PR={}, vs=sh(gl.VERTEX_SHADER,VS);
  function prog(k){ if(PR[k]) return PR[k]; var p=gl.createProgram(); gl.attachShader(p,vs); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HEAD+FS[k])); gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); var u={}, c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0; for(var i=0;i<c;i++){ var nm=gl.getActiveUniform(p,i).name; u[nm.replace('[0]','')]=gl.getUniformLocation(p,nm); } return PR[k]={p:p,u:u,ok:gl.getProgramParameter(p,gl.LINK_STATUS)}; }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

  /* resolution each ground needs, in canvas pixels per css pixel: lines are drawn sharp, soft fields at half size */
  var RES={drops:.68,gyroid:.7,gas:.22,raft:1,map:.95,temper:.35,rings:.8,dendrite:.8}, STILL={raft:1,rings:1}, quality=1;
  var mx=innerWidth*.5, my=innerHeight*.4, sx=mx, sy=my, mo=0, mot=0, t0=performance.now(), scv=0, ly=scrollY;
  addEventListener('pointermove',function(e){ if(e.pointerType==='touch') return; mx=e.clientX; my=e.clientY; mot=1; },{passive:true});
  document.documentElement.addEventListener('pointerleave',function(){ mot=0; });

  /* oil: thick and slow. It slides a little with the scroll and the pointer, and pools join when they touch */
  function Drops(){ var R=rnd(4242), a=[], W=0, S=0, buf=new Float32Array(84);
    function free(x,y,r,zs){ return zs.every(function(z){ return Math.abs(x-z[0])>z[2]+r+6||Math.abs(y-z[1])>z[3]+r+6; }); }
    function add(g,x,y,zs,grown){ if(!free(x,y,g,zs)) return; for(var i=0;i<a.length;i++) if(Math.hypot(a[i].x-x,a[i].y-y)<a[i].g+g+10) return; a.push({x:x,y:y,hx:x,hy:y,g:g,r:grown?g:1,vx:0,vy:0}); }
    /* zs: text and figures, in section coordinates. Beads stay clear of them */
    var fn=function(w,H,off,sec,dt,zs,top){ var max=Math.round((w<700?17:30)*sec/900), i, gd=0;
      if(Math.abs(w-W)>40||Math.abs(sec-S)>200){ W=w; S=sec; a=[]; (w<700?[[.82,.30,34]]:[[.80,.42,84],[.655,.20,40],[.93,.72,46],[.62,.78,24],[.715,.80,33]]).forEach(function(k){ add(k[2],k[0]*w,top*(.32+k[1]*.62),zs,true); });
        while(a.length<max&&gd++<1500) add(R()<.3?18+R()*22:4+R()*11,R()*w,70+R()*(sec-70),zs,true); }
      if(a.length<max&&R()<dt*2.2) add(R()<.25?18+R()*18:4+R()*10,R()*w,70+R()*(sec-70),zs,false);
      var px=sx, py=sy+off-fn.cy;
      a.forEach(function(d){ if(d.r<d.g) d.r=Math.min(d.g,d.r+dt*5); var k=Math.min(1,d.r/40); d.vy-=Math.max(-14,Math.min(14,scv))*1.1*k*dt*6; if(d.g>30){ d.vx+=(d.hx-d.x)*.5*dt; d.vy+=(d.hy-d.y)*.5*dt; } var ex=d.x-px, ey=d.y-py, l=Math.hypot(ex,ey)+.1, reach=d.r+80; if(mo>.05&&l<reach){ var f=(1-l/reach)*520*mo*dt; d.vx+=ex/l*f; d.vy+=ey/l*f; }
        zs.forEach(function(z){ var qx=Math.abs(d.x-z[0])-z[2]-d.r, qy=Math.abs(d.y-z[1])-z[3]-d.r; if(qx<0&&qy<0){ if(qx>qy) d.vx+=Math.sign(d.x-z[0])*260*dt; else d.vy+=Math.sign(d.y-z[1])*260*dt; } });
        var fr=Math.exp(-dt*3.4); d.vx*=fr; d.vy*=fr; d.x+=d.vx*dt; d.y+=d.vy*dt; });
      for(i=0;i<a.length;i++) for(var n=a.length-1;n>i;n--){ var p=a[i],q=a[n], s=Math.hypot(p.x-q.x,p.y-q.y); if(s<(p.r+q.r)*.86){ var v1=p.r*p.r*p.r,v2=q.r*q.r*q.r,v=v1+v2; p.x=(p.x*v1+q.x*v2)/v; p.y=(p.y*v1+q.y*v2)/v; p.vx=(p.vx*v1+q.vx*v2)/v; p.vy=(p.vy*v1+q.vy*v2)/v; p.g=Math.max(p.g,p.r=Math.cbrt(v)); a.splice(n,1); } }
      a=a.filter(function(d){ return d.y<sec+d.r&&d.y>-d.r&&d.x>-d.r-30&&d.x<w+d.r+30&&d.r<120; });
      buf.fill(0); i=0; a.filter(function(d){ return d.y-off>-d.r-30&&d.y-off<H+d.r+30; }).sort(function(p,q){ return q.r-p.r; }).slice(0,28).forEach(function(d){ buf[i++]=d.x; buf[i++]=d.y-off; buf[i++]=d.r; }); return buf; }; return fn; }

  /* solidification */
  var FLOAT=gl.getExtension('EXT_color_buffer_float');
  function Cast(){ var A,B,w,h,n=0,end=0,seed=11;
    function tex(){ var x=gl.createTexture(), f=gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D,x); [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]); }); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,null); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0); return {x:x,f:f}; }
    function pass(sd){ var P=prog('grow'); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER,B.f); gl.viewport(0,0,w,h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,A.x); gl.uniform1i(P.u.a,0); gl.uniform1f(P.u.t,n*.013%50); gl.uniform1f(P.u.seedn,sd?1:0); if(sd) gl.uniform4fv(P.u.G,sd); gl.drawArrays(gl.TRIANGLES,0,3); var q=A; A=B; B=q; }
    function start(W,H){ var q=W<700?1.5:1.8; var nw=Math.round(W/q), nh=Math.round(H/q); if(!A||nw!==w||Math.abs(nh-h)>30){ [A,B].forEach(function(z){ if(z){ gl.deleteTexture(z.x); gl.deleteFramebuffer(z.f); } }); w=nw; h=nh; A=tex(); B=tex(); }
      var R=rnd(seed++), G=new Float32Array(48).fill(-1), P=[], N=W<700?4:8, gd=0; while(P.length<N&&gd++<900){ var p=[R()*w,R()*h]; if(P.every(function(o){ return Math.hypot(o[0]-p[0],o[1]-p[1])>Math.sqrt(w*h/N)*.72; })) P.push(p); }
      P.forEach(function(p,i){ G[i*4]=p[0]; G[i*4+1]=p[1]; G[i*4+2]=R()*Math.PI/3; G[i*4+3]=(i%4)*.25+.1; }); n=0; end=Math.round(Math.sqrt(w*h/N)*11); pass(G); }
    return {ok:function(){ return A&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; }, size:function(W,H){ if(!A||Math.abs(W-this.W)>40||Math.abs(H-this.H)>140){ this.W=W; this.H=H; start(W,H); } }, again:function(){ if(n>=end&&this.W) start(this.W,this.H); }, run:function(k){ while(k-->0&&n<end){ pass(); n++; } return n<end; }, tex:function(){ return A.x; }, left:function(){ return end-n; }}; }

  function once(it){ var wh=''; it.box.classList.add('still'); function go(){ var k=it.cv.clientWidth+'x'+it.cv.clientHeight; if(k===wh) return; wh=k; it.K=null; draw(it,0,.016); }
    new IntersectionObserver(function(e,o){ if(!e[0].isIntersecting) return; o.disconnect(); var go2=function(){ clearTimeout(it.rt); it.rt=setTimeout(go,wh?250:0); }; (document.fonts&&document.fonts.ready||Promise.resolve()).then(go2); new ResizeObserver(go2).observe(it.box); },{rootMargin:'1200px 0px'}).observe(it.box); }
  var items=boxes.filter(function(b){ return b.dataset.g; }).map(function(b){ var cv=b.querySelector('canvas'); return {box:b,cv:cv,c:cv.getContext('2d',{alpha:false}),k:b.dataset.g,on:false,drawn:false}; });
  items.forEach(function(it){ if(it.k==='drops'){ it.d=Drops(); var fr=document.getElementById('fire'); it.pan=fr?fr.clientHeight*.62:0; } if(it.k==='dendrite'){ if(FLOAT) it.f=Cast(); else { it.cv.remove(); it.dead=true; } } if(it.k==='raft') it.K=null; });

  function draw(it,now,dt){
    if(it.dead) return; var W=it.cv.clientWidth, H=it.cv.clientHeight; if(!W||!H) return;
    var P=prog(it.k); if(!P.ok) return;
    var still=STILL[it.k], q=RES[it.k]*(still?1:it.k==='gyroid'?Math.max(.8,quality):quality), cap=still?2600000:900000; if(W*H*q*q>cap) q=Math.sqrt(cap/(W*H)); var w=Math.round(W*q), h=Math.round(H*q);
    if(it.cv.width!==w||it.cv.height!==h){ it.cv.width=w; it.cv.height=h; }
    if(gc.width<w||gc.height<h){ gc.width=Math.max(gc.width,w); gc.height=Math.max(gc.height,h); }
    var cb=it.cv.getBoundingClientRect(), bb=it.box.getBoundingClientRect(), off=cb.top-bb.top, vh=innerHeight, prog01=Math.max(0,Math.min(1,(vh-bb.top)/(vh*.6+bb.height*.55)));
    if(reduce) prog01=.75;
    /* only the strip of this canvas that is on screen is drawn */
    var y0=still||reduce?0:Math.max(0,Math.floor(-cb.top*q)), y1=still||reduce?h:Math.min(h,Math.ceil((vh-cb.top)*q)); if(y1<=y0){ if(it.f){ it.f.size(W,H); it.f.run(4); } return; }
    var D=null, zs=null;
    if(it.k==='drops'||it.k==='gyroid'||it.k==='raft'||it.k==='map'||it.k==='dendrite'){ if(!it.els) it.els=[].slice.call(it.box.parentNode.querySelectorAll('.plate-head h2,.plate-head .mono,.datasheet,.fig figcaption,.method-wrap,.quote,.ai-bg,.stats,.g-note span,.pr-ctl,.thumb .tc'+(it.k==='drops'?',.frame,.drop,.numeral':'')));
      zs=it.els.map(function(e){ var b; if(/^H2$/.test(e.tagName)||e.classList.contains('mono')){ var rg=document.createRange(); rg.selectNodeContents(e); b=rg.getBoundingClientRect(); } else b=e.getBoundingClientRect(); if(STILL[it.k]&&e.classList.contains('datasheet')&&innerWidth>900){ var pb=e.parentNode.getBoundingClientRect(); b={left:b.left,width:b.width,top:pb.top,height:pb.height}; } return [b.left+b.width/2-cb.left,b.top+b.height/2-cb.top,b.width/2,b.height/2]; }); }
    if(it.d){ it.d.cy=cb.top; D=it.d(W,H,off,bb.height-it.pan,dt,zs.map(function(z){ return [z[0],z[1]+off,z[2],z[3]]; }),((it.box.parentNode.querySelector('.plate-body')||it.box).getBoundingClientRect().top-bb.top)||400); }
    if(it.f){ it.f.size(W,H); if(!it.f.ok()){ it.dead=true; it.cv.remove(); return; } it.busy=it.f.run(reduce?400:(quality<.8?4:7)); }
    if(it.k==='raft'&&(!it.K||it.KW!==W)){ var R=rnd(88), k=new Float32Array(18), sp=bb.height; it.KW=W; for(var i=0;i<6;i++){ k[i*3]=W*((i%2?.72:.16)+R()*.16); k[i*3+1]=sp*(i+.5)/6+R()*80; k[i*3+2]=R()*Math.PI/3; } it.K=k; }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,w,h); gl.useProgram(P.p); var u=P.u;
    if(u.r) gl.uniform2f(u.r,w,h); if(u.px) gl.uniform1f(u.px,q); if(u.t) gl.uniform1f(u.t,reduce||still?9:((now-t0)/1000)%3600); if(u.s) gl.uniform1f(u.s,prog01); if(u.off) gl.uniform1f(u.off,off); if(u.m) gl.uniform2f(u.m,sx-cb.left,sy-cb.top); if(u.mo) gl.uniform1f(u.mo,mo);
    if(D) gl.uniform3fv(u.D,D); if(u.Z&&zs){ var zb=new Float32Array(56), zi=0; zs.forEach(function(z,zn){ if(zi<56&&z[2]>0&&z[1]+z[3]>-60&&z[1]-z[3]<H+60&&!it.els[zn].matches('h2')){ zb[zi++]=z[0]; zb[zi++]=z[1]; zb[zi++]=z[2]; zb[zi++]=z[3]; } }); gl.uniform4fv(u.Z,zb); } if(it.K) gl.uniform3fv(u.K,it.K); if(it.f){ gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,it.f.tex()); gl.uniform1i(u.a,0); }
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0,h-y1,w,y1-y0); gl.drawArrays(gl.TRIANGLES,0,3); gl.disable(gl.SCISSOR_TEST); it.c.drawImage(gc,0,gc.height-h+y0,w,y1-y0,0,y0,w,y1-y0); it.drawn=true;
    if(still){ gc.width=gc.height=1; }
  }
  items.filter(function(it){ return STILL[it.k]; }).forEach(once); items=items.filter(function(it){ return !STILL[it.k]; });
  var raf=0, last=0, slow=0, tick=0, calmed=false;
  function loop(now){ raf=0; if(document.hidden||!items.some(function(i){ return i.on; })) return; raf=requestAnimationFrame(loop);
    /* watch the real frame rate: first draw fewer pixels, then, if that is not enough, hold the scenes still unless the page scrolls */
    var gap=now-tick; tick=now; if(gap<200){ slow=slow*.95+(gap>23?1:0)*.05; if(slow>.6){ slow=0; if(quality>.6) quality-=.18; else if(!calmed&&gap>40){ calmed=true; document.documentElement.classList.add('eco'); } } }
    var y=scrollY, moving=y!==ly, el=now-last; if(el<(moving?15:31)) return; var hold=calmed&&!moving;
    last=now; var dt=Math.min(.05,el/1000);
    var pm=Math.abs(mx-sx)+Math.abs(my-sy)>1||Math.abs(mot-mo)>.01;
    sx+=(mx-sx)*.16; sy+=(my-sy)*.16; mo+=(mot-mo)*.08; scv+=((y-ly)*.6-scv)*.2; ly=y;
    items.forEach(function(it){ if(!it.on||hold&&it.drawn&&!it.busy&&it.k!=='gas') return; if(it.f&&it.drawn&&!it.busy&&!moving&&!pm) return; draw(it,now,dt); }); }
  function wake(){ if(!raf&&!reduce&&!document.hidden){ last=performance.now(); tick=0; raf=requestAnimationFrame(loop); } }
  gc.addEventListener('webglcontextlost',function(e){ e.preventDefault(); items.forEach(function(i){ i.dead=true; i.cv.remove(); }); });
  function seen(es){ es.forEach(function(e){ items.forEach(function(it){ if(it.box!==e.target) return; var was=it.on; it.on=e.isIntersecting; if(it.on&&!was&&it.f&&it.drawn) it.f.again();
    if(reduce&&it.on&&!it.drawn){ if(it.f){ (function go(){ draw(it,0,.016); if(it.f.left()>0&&!it.dead) requestAnimationFrame(go); })(); } else draw(it,0,.016); } }); }); wake(); }
  var io=new IntersectionObserver(seen,{rootMargin:'20px'});
  /* the melt starts to freeze just before it comes on screen */
  var early=items.filter(function(it){ return it.f; })[0], io2=early&&new IntersectionObserver(seen,{rootMargin:'400px 0px'});
  items.forEach(function(it){ (it.f?io2:io).observe(it.box); });
  document.addEventListener('visibilitychange',wake);
  if(reduce) addEventListener('resize',function(){ items.forEach(function(it){ if(it.on) draw(it,0,.016); }); });
})();
