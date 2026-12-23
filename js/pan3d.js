/* Fig. I.1 in three dimensions: water beads run, meet and merge as the pan tilts.
   The surface slider of Fig. I.2 also changes this pan. three.js, MIT License, see vendor/three-LICENSE.txt */
import * as THREE from './vendor/three.module.min.js';
const frame=document.querySelector('.pan-frame'), old=frame.querySelector(':scope > svg'), surf=document.getElementById('surf');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let ren; try{ ren=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'}); }catch(e){}
if(ren){
  const c=ren.domElement; c.className='pan3d'; c.setAttribute('role','img'); c.setAttribute('aria-label',old.getAttribute('aria-label'));
  ren.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.12; ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30,4/3,.1,50);
  /* studio light: a dark room with bright strips, so steel and water have something to reflect */
  const room=new THREE.Scene(), lamp=(w,h,x,y,z,v,col)=>{ const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col||'#fff').multiplyScalar(v),side:THREE.DoubleSide})); q.position.set(x,y,z); q.lookAt(0,0,0); room.add(q); };
  room.background=new THREE.Color('#5d6167'); lamp(7,2.4,-3,7,-3,9); lamp(2,7,7,4,2,5); lamp(6,1,-6,3,5,4); lamp(5,1.4,3,6,5,3,'#ffd9c6');
  const pm=new THREE.PMREMGenerator(ren); scene.environment=pm.fromScene(room,.025).texture;
  const key=new THREE.DirectionalLight('#fff',2.2); key.position.set(-3,6.5,2.5); key.castShadow=true; key.shadow.mapSize.set(1024,1024); Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4}); key.shadow.radius=9; key.shadow.bias=-.0006; scene.add(key);
  const pan=new THREE.Group(); scene.add(pan);
  const steel=new THREE.MeshStandardMaterial({color:'#c9cdd3',metalness:1,roughness:.24}), V=(x,y)=>new THREE.Vector2(x,y);
  const R=2, wall=[V(0,-.13),V(1.72,-.13),V(1.86,-.09),V(1.98,.03),V(2.16,.36),V(2.26,.52),V(2.29,.535),V(2.3,.52)];
  const outer=new THREE.Mesh(new THREE.LatheGeometry(wall,96),steel); outer.material.side=THREE.DoubleSide; outer.castShadow=true; pan.add(outer);
  /* coating with fine mineral speckle */
  const sp=document.createElement('canvas'); sp.width=sp.height=512; const x=sp.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,512,512); let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<2600;i++){ const v=rnd(); x.fillStyle=v>.9?'#ffb08c':v>.45?'#c4c4c4':'#8b8b8b'; x.fillRect(rnd()*512,rnd()*512,1+rnd()*1.6,1+rnd()*1.6); }
  const tex=new THREE.CanvasTexture(sp); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(2,2); tex.colorSpace=THREE.SRGBColorSpace;
  const coat=new THREE.MeshPhysicalMaterial({color:'#191a1e',map:tex,metalness:.1,roughness:.5,clearcoat:.3,clearcoatRoughness:.4,envMapIntensity:.55,side:THREE.DoubleSide});
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1.76,96),coat); floor.rotation.x=-Math.PI/2; floor.position.y=-.06; floor.receiveShadow=true; pan.add(floor);
  const inner=new THREE.Mesh(new THREE.LatheGeometry([V(1.74,-.06),V(1.86,-.03),V(1.96,.07),V(2.12,.36),V(2.23,.525)],96),coat); inner.receiveShadow=true; pan.add(inner);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(2.265,.032,14,128),new THREE.MeshStandardMaterial({color:'#ff4f1a',metalness:.2,roughness:.35})); rim.rotation.x=Math.PI/2; rim.position.y=.53; pan.add(rim);
  const path=new THREE.CatmullRomCurve3([[2.12,.3,0],[2.55,.46,0],[3.1,.6,0],[3.95,.66,0]].map(p=>new THREE.Vector3(...p)));
  const hg=new THREE.TubeGeometry(path,40,.17,18,false), handle=new THREE.Mesh(hg,new THREE.MeshPhysicalMaterial({color:'#15171a',roughness:.42,clearcoat:.5})); handle.scale.set(1,1,1.25); handle.castShadow=true;
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.17,20,16),handle.material); cap.position.set(3.95,.66,0); cap.scale.z=1.25;
  const arm=new THREE.Group(); arm.add(handle,cap); arm.rotation.y=-.5; pan.add(arm);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.ShadowMaterial({opacity:.16})); ground.rotation.x=-Math.PI/2; ground.position.y=-.62; ground.receiveShadow=true; scene.add(ground);

  /* water: caps of constant volume, contact angle from the slider */
  const N=64, water=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);w=normalize(mat3(modelMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n,v,w;void main(){vec3 N=normalize(n);float f=pow(1.-max(dot(N,normalize(v)),0.),2.);float glow=smoothstep(.35,1.,dot(normalize(w),normalize(vec3(.75,.25,-.35))));float top=smoothstep(.55,.95,dot(normalize(w),normalize(vec3(-.45,.8,.35))));vec3 c=mix(vec3(.62,.78,.92),vec3(1.),clamp(f*1.2+glow,0.,1.));gl_FragColor=vec4(c,clamp(.12+.72*f+.42*glow+.2*top,0.,.95));}'});
  const geo=new THREE.SphereGeometry(1,28,20), glint=new THREE.MeshBasicMaterial({color:'#fff'}), drops=[];
  const add=(first)=>{ let d=drops.find(q=>!q.on); if(!d) return; const a=Math.random()*6.283, r=Math.sqrt(Math.random())*1.5; Object.assign(d,{on:true,x:Math.cos(a)*r,z:Math.sin(a)*r,vx:0,vz:0,v:.0006+Math.random()*.0034,h:first?0:1.5+Math.random()*1.2,vh:0,sq:0}); d.m.visible=true; };
  for(let i=0;i<N;i++){ const m=new THREE.Mesh(geo,water); m.castShadow=true; const g=new THREE.Mesh(geo,glint); g.scale.setScalar(.11); g.position.set(-.42,.7,.36); m.add(g); m.visible=false; pan.add(m); drops.push({m,on:false}); }
  for(let i=0;i<52;i++) add(true);
  const bare=new THREE.Color('#a9adb3'), dark=new THREE.Color('#191a1e');
  let tx=0,tz=0,px=0,pz=0,live=false,t=0,rain=0;
  const step=dt=>{
    t+=dt; const u=surf?surf.value/100:1, th=(30+u*83)*Math.PI/180, cs=Math.cos(th);
    coat.color.copy(bare).lerp(dark,Math.min(1,u*1.5)); coat.metalness=.85-.75*u; coat.roughness=.3+.16*u;
    if(!live){ px=Math.sin(t*.62)*.6; pz=Math.cos(t*.47)*.55; }
    tx+=(px-tx)*Math.min(1,dt*3.2); tz+=(pz-tz)*Math.min(1,dt*3.2); pan.rotation.z=-tx*.17; pan.rotation.x=tz*.17+.02;
    const drag=.55+(1-u)*9, grip=(1-u)*1.1;
    for(const d of drops){ if(!d.on) continue;
      d.R=Math.cbrt(3*d.v/(Math.PI*(2+cs)*(1-cs)**2)); d.a=d.R*Math.min(1,Math.sin(Math.min(th,Math.PI/2))); if(th>Math.PI/2) d.a=d.R;
      if(d.h>0){ d.vh-=9*dt; d.h+=d.vh*dt; if(d.h<=0){ d.h=0; d.sq=.5; } }
      else { const ax=tx*2.9, az=tz*2.9, f=Math.hypot(ax,az)>grip?1:0; d.vx+=(ax*f-d.vx*drag)*dt; d.vz+=(az*f-d.vz*drag)*dt; d.x+=d.vx*dt; d.z+=d.vz*dt;
        const lim=1.74-d.a*.7, r=Math.hypot(d.x,d.z); if(r>lim){ const nx=d.x/r,nz=d.z/r,vn=d.vx*nx+d.vz*nz; d.x=nx*lim; d.z=nz*lim; if(vn>0){ d.vx-=1.35*vn*nx; d.vz-=1.35*vn*nz; } } }
      d.sq*=Math.exp(-dt*5); }
    for(let i=0;i<N;i++){ const a=drops[i]; if(!a.on||a.h>0) continue; for(let j=i+1;j<N;j++){ const b=drops[j]; if(!b.on||b.h>0) continue; const dx=b.x-a.x,dz=b.z-a.z,s=(a.a+b.a)*.88; if(dx*dx+dz*dz<s*s){ const v=a.v+b.v; a.x=(a.x*a.v+b.x*b.v)/v; a.z=(a.z*a.v+b.z*b.v)/v; a.vx=(a.vx*a.v+b.vx*b.v)/v; a.vz=(a.vz*a.v+b.vz*b.v)/v; a.v=v; a.sq=.6; b.on=false; b.m.visible=false; } } if(a.v>.012) a.v*=Math.exp(-dt*.7); }
    rain+=dt; if(rain>.09&&drops.filter(d=>d.on).length<40){ rain=0; add(false); }
    for(const d of drops){ if(!d.on) continue; const w=Math.cos(t*26)*d.sq*.35; d.m.scale.set(d.R*(1+w),d.R*(1-w),d.R*(1+w)); d.m.position.set(d.x,-.055-d.R*cs*(1-w)+d.h,d.z); }
  };
  const size=()=>{ const w=frame.clientWidth,h=frame.clientHeight; if(!w) return; ren.setSize(w,h,false); cam.aspect=w/h; cam.position.set(.62,6.1,7.3); cam.lookAt(.62,-.3,.12); cam.updateProjectionMatrix(); ren.render(scene,cam); };
  frame.insertBefore(c,old); old.style.display='none'; new ResizeObserver(size).observe(frame); for(let i=0;i<20;i++) step(.016); size();
  let raf=0,last=0,vis=false; const loop=now=>{ raf=0; if(!vis||document.hidden) return; step(Math.min(.03,(now-(last||now))/1000)); last=now; ren.render(scene,cam); raf=requestAnimationFrame(loop); };
  const wake=()=>{ if(!raf&&vis&&!reduce){ last=0; raf=requestAnimationFrame(loop); } };
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; wake(); }).observe(frame); document.addEventListener('visibilitychange',wake);
  frame.addEventListener('pointermove',e=>{ const b=frame.getBoundingClientRect(); live=true; px=((e.clientX-b.left)/b.width-.5)*2.4; pz=((e.clientY-b.top)/b.height-.5)*2.4; });
  frame.addEventListener('pointerleave',()=>{ live=false; });
  if(reduce&&surf) surf.addEventListener('input',()=>{ step(.016); ren.render(scene,cam); });
  c.addEventListener('webglcontextlost',()=>{ vis=false; c.remove(); old.style.display=''; });
}
