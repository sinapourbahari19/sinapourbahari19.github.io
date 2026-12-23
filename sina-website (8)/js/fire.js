/* The end of Plate I: the dark oiled surface turns out to be a pan. Its front rim curves across the page and a fire burns under it.
   One fragment shader: scroll feeds the flames, they spread along the base and lick over the rim. */
(function(){
  var cv=document.getElementById('fire'); if(!cv) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'}); if(!gl){ cv.remove(); return; }
  var fs='precision highp float; uniform vec2 r; uniform float t,s,px;'+
  'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
  'float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}'+
  'void main(){ vec2 u=gl_FragCoord.xy/px; float H=r.y/px, W=r.x/px; float xc=u.x/W*2.-1.; float rim=H*(.42+.20*xc*xc); float d=u.y-rim;'+
  'float fl=.82+.18*n(vec2(t*3.1,u.x/260.)); vec3 glow=vec3(.62,.23,.045)*exp(-max(d,0.)/(H*.085))*(.25+.75*s)*fl*.55;'+
  /* sparks that get past the rim */
  'vec3 sp=vec3(0.); for(int k=0;k<2;k++){ float z=1.+float(k)*.7; vec2 g=vec2(u.x/36.*z+sin(u.y*.02+t+float(k))*.35,u.y/48.*z-t*(1.5+float(k)*.6)); vec2 id=floor(g), o=fract(g)-.5; float q=h(id+float(k)*17.); sp+=vec3(1.,.66,.22)*smoothstep(.09,.0,length((o-(vec2(h(id+3.),h(id+5.))-.5)*.6)*vec2(1.,.7)))*step(.90,q)*(1.-smoothstep(.0,H*.30,d))*(.3+.7*s); }'+
  'float top=1.-smoothstep(.86,1.,u.y/H); if(d>90.){ gl_FragColor=vec4((glow+sp)*top,0.); return; }'+
  /* flames: noise stretched upwards and carried up, pushed outwards where they meet the base */
  'float yb=u.y/rim; vec2 q=u/165.; q.x-=xc*.55*yb*yb*W/900.; float T=t*1.05; vec2 w=vec2(fb(vec2(q.x*1.4,q.y*1.1-T*.8)),fb(vec2(q.x*1.4+7.,q.y*1.1-T*.6)))-.5; float f=fb(vec2(q.x*2.1+w.x*1.7,q.y*.95-T*1.35+w.y*1.2));'+
  'float tall=(.85+1.05*fb(vec2(q.x*.75,t*.22)))*(.45+.75*s); float heat=clamp((f*1.8-.26)*(1.-smoothstep(.10,tall,yb*.92))*1.35+.16*exp(-yb*9.),0.,1.2);'+
  'heat*=1.-smoothstep(-30.,70.,d)*.9;'+
  'vec3 c=vec3(.040,.022,.018); c=mix(c,vec3(.45,.05,.0),smoothstep(.10,.3,heat)); c=mix(c,vec3(.95,.26,.02),smoothstep(.28,.5,heat)); c=mix(c,vec3(1.,.62,.08),smoothstep(.46,.72,heat)); c=mix(c,vec3(1.,.95,.66),smoothstep(.80,1.25,heat)); c+=vec3(.16,.045,.01)*exp(-abs(yb-.8)*3.)*s;'+
  /* the pan: a wall lit from below, a rolled steel lip above it */
  'float wall=smoothstep(-37.,-35.,d); vec3 pan=mix(vec3(.30,.105,.03)*(.35+.65*s)*fl,vec3(.055,.055,.06),smoothstep(-36.,-6.,d)); float e=clamp((d+9.)/18.,0.,1.); float lip=smoothstep(-10.,-8.5,d); vec3 st=mix(vec3(.62,.27,.09)*(.4+.6*s),vec3(.30,.31,.33),smoothstep(.0,.4,e)); st=mix(st,vec3(.80,.80,.82)*(.75+.25*cos(xc*5.+.8)),smoothstep(.42,.62,e)*(1.-smoothstep(.66,.95,e))); st*=1.-.55*smoothstep(.88,1.,e); pan=mix(pan,st,lip); c=mix(c,pan,wall);'+
  /* tongues in front of the rim */
  'float lick=smoothstep(.30,.58,heat)*wall; vec3 fc=mix(vec3(.90,.22,.02),vec3(1.,.70,.16),smoothstep(.45,.85,heat)); c=mix(c,fc,lick*.88);'+
  'float body=1.-smoothstep(8.2,9.8,d); float a=max(body,lick*.88*step(0.,d)); vec3 col=c*a+(glow+sp)*(1.-body*.6); gl_FragColor=vec4(clamp(col,0.,1.),a); }';
  function sh(k,src){ var o=gl.createShader(k); gl.shaderSource(o,src); gl.compileShader(o); return o; }
  var p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){ console.warn('fire shader',gl.getProgramInfoLog(p)); cv.remove(); return; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p,0,'p'); gl.vertexAttribPointer(gl.getAttribLocation(p,'p'),2,gl.FLOAT,false,0,0);
  var U={}; ['r','t','s','px'].forEach(function(k){ U[k]=gl.getUniformLocation(p,k); });
  var raf=0, on=false, last=0, soft=0, t0=performance.now();
  function size(){ var q=Math.max(.4,Math.min(.8,820/Math.max(1,cv.clientWidth))); var w=Math.round(cv.clientWidth*q), h=Math.round(cv.clientHeight*q); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; gl.viewport(0,0,w,h); } gl.uniform1f(U.px,q); gl.uniform2f(U.r,w,h); }
  function frame(now){ var b=cv.getBoundingClientRect(), s=Math.max(0,Math.min(1,(innerHeight-b.top)/(innerHeight*.75+b.height)*1.25-.25)); soft+=(s-soft)*(last?.12:1); size(); gl.uniform1f(U.t,reduce?4:(now-t0)/1000%600); gl.uniform1f(U.s,soft); gl.drawArrays(gl.TRIANGLES,0,3); last=now; }
  function loop(now){ raf=on&&!document.hidden?requestAnimationFrame(loop):0; if(now-last>=(document.documentElement.classList.contains('eco')?66:31)) frame(now); }
  function wake(){ if(!raf&&on&&!document.hidden&&!reduce) raf=requestAnimationFrame(loop); }
  frame(performance.now()); if(reduce){ addEventListener('resize',function(){ frame(0); }); return; }
  new IntersectionObserver(function(e){ on=e[0].isIntersecting; wake(); }).observe(cv); document.addEventListener('visibilitychange',wake);
  cv.addEventListener('webglcontextlost',function(){ on=false; cv.remove(); });
})();
