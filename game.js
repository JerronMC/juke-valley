'use strict';
const $=i=>document.getElementById(i),T=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
document.body.classList.toggle('t',T);
let sprT=0,P,G={on:0},scene,cam,ren,sun,hemi,fogO,world,eg,prev,cols=[],keys={},joy={x:0,y:0},act={},hold={},yaw=0,pit=.5,last=0,sf='menu',cur={},sel={map:'meadow',diff:'normal',role:'random',mode:'classic'},shake=0,fpsA=60,AC_;
const H=30,TN=[0xffdbac,0xe0ac69,0xc68642,0x8d5524],PN=[0x2d3748,0x6b46c1,0x2f855a,0xdd6b20],AC=[0xffffff,0xffd700,0x00e5ff,0x39ff14],HT=[0,1,2,3,4,5],HNm=['None','Cap','Top hat','Crown','Horns','Halo'];
// premium-only settings: defaults apply unless the account is Premium
const PD={fov:65,fps:0,cs:10,iy:0,sr:1024,rs:1,fog:1,tags:1,rings:1,hint:1,shk:0,sv:.6,cb:0,xh:0,ho:1,mm:0,ch:0,as:0,br:1,fc:0};
const PS=k=>P&&P.set[k]!=null?P.set[k]:PD[k];
const tc=r=>PS('cb')?(r=='tagger'?0xff9f1c:0x9b5de5):(r=='tagger'?0xe53e3e:0x3b82f6);
const MAPS={
 meadow:{n:'Sunny Meadow',sky:0x8fd3ff,gr:0x58b368,dec:'tree',ob:'crate',cnt:18,sd:3},
 maze:{n:'Hedge Maze',sky:0xbfe6c8,gr:0x4f9a52,dec:'tree',ob:'maze',sd:7},
 neon:{n:'Neon Yard',sky:0x070718,gr:0x15153a,dec:'',ob:'neon',cnt:18,sd:21,grid:1},
 snow:{n:'Frost Village',sky:0xcfe8ff,gr:0xf1f7ff,dec:'pine',ob:'ice',cnt:16,sd:11,wc:0x9fb6cc},
 desert:{n:'Dusty Ruins',sky:0xffd9a0,gr:0xe0b66a,dec:'cactus',ob:'ruin',cnt:20,sd:5,wc:0xa8844f},
 factory:{n:'Factory Floor',sky:0x30343c,gr:0x4a4f58,dec:'',ob:'crate',cnt:22,sd:9,grid:1,oc:0xd69e2e,wc:0x555a66},
 lava:{n:'Lava Arena',sky:0x2a0a05,gr:0x2b1410,dec:'rock',ob:'pillar',cnt:14,sd:13,glow:1,wc:0x3a2a2a}};
const mapOf=k=>typeof k=='object'?k:/^c\d$/.test(k)?(P&&P.maps&&P.maps[+k[1]])||MAPS.meadow:MAPS[k]||MAPS.meadow;
const DF={easy:{s:.82,r:.55,l:0,j:.3},normal:{s:.95,r:.28,l:.2,j:.6},hard:{s:1.05,r:.12,l:.4,j:1}};
const show=id=>{document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('show',s.id==id));document.body.classList.toggle('ing',id=='hud');document.body.classList.toggle('ed',id=='cust')};
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1900)};
const ld=u=>new Promise((ok,no)=>{let i=0;const n=()=>{if(i>=u.length)return no();const s=document.createElement('script');s.src=u[i++];s.onload=ok;s.onerror=()=>{s.remove();n()};document.head.appendChild(s)};n()});
const sfx=(f,d=.12,ty='square')=>{const v=PS('sv');if(!v)return;try{AC_=AC_||new(window.AudioContext||window.webkitAudioContext)();const o=AC_.createOscillator(),g=AC_.createGain();o.type=ty;o.frequency.value=f;g.gain.value=.08*v;o.connect(g);g.connect(AC_.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,AC_.currentTime+d);o.stop(AC_.currentTime+d)}catch(e){}};
const shk=a=>{if(PS('shk'))shake=Math.max(shake,a)};
/* ---------- boot / loading ---------- */
(async function(){let tg=0,sh=0;const st=(p,t)=>{tg=p;$('ltxt').textContent=t};(function tk(){sh+=(tg-sh)*.08;$('lbar').style.width=sh+'%';requestAnimationFrame(tk)})();
 $('lnet').textContent='Network: '+((navigator.connection&&navigator.connection.effectiveType)||'checking…');
 st(15,'Loading 3D engine…');
 try{await ld(['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js'])}catch(e){return st(0,'Could not load 3D engine. Check your connection & reload.')}
 st(55,'Connecting online services…');await ld(['https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js']).catch(()=>{});
 st(80,'Building the valley…');await new Promise(r=>setTimeout(r,60));init();
 st(95,'Syncing saves (DATARONN)…');await new Promise(r=>setTimeout(r,300));st(100,'Ready!');
 while(sh<97)await new Promise(r=>setTimeout(r,50));$('tap').style.display='';
})();
$('tap').onclick=()=>{fs();const s=localStorage.getItem('jv_s'),u=U();if(s&&u[s]){P=u[s].d;enter()}else show('login')};
async function fs(){if(!T)return;try{const d=document.documentElement;if(!document.fullscreenElement)await(d.requestFullscreen||d.webkitRequestFullscreen).call(d);await screen.orientation.lock('landscape')}catch(e){}}
/* ---------- accounts & saves (localStorage only) ---------- */
const U=()=>JSON.parse(localStorage.getItem('jv_users')||'{}');
async function hs(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dataronn:'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of s)h=(h*33+c.charCodeAt(0))|0;return'x'+h}}
const def=(n,t)=>({name:n,tag:t,coins:0,wins:0,games:0,rp:0,skin:{tone:0,pants:0,acc:0,hat:0},up:{s:0,d:0},own:[0,1],friends:[],prem:0,ui:{},maps:[],set:{s:1,d:7,q:T?0:2,h:0,v:0,u:1}});
const kd=async(p,s)=>{try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',0,['deriveBits']);return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(s),iterations:120000,hash:'SHA-256'},k,256))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return hs(p+s)}},salt=()=>crypto.getRandomValues(new Uint32Array(4)).join('-');
async function auth(c){const n=$('lu').value.trim(),p=$('lp').value,u=U(),m=$('lm'),f=JSON.parse(localStorage.getItem('jv_f')||'{"n":0,"t":0}');if(Date.now()<f.t)return m.textContent='Too many attempts. Wait '+Math.ceil((f.t-Date.now())/1e3)+'s';
 if(!/^\w{3,12}$/.test(n)||(c&&p.length<6))return m.textContent='Name: 3-12 letters/numbers · password 6+';
 if(c){if(Object.keys(u).some(k=>k.toLowerCase()==n.toLowerCase()))return m.textContent='Name already taken';const s=salt();u[n]={s,h:await kd(p,s),d:def(n,String(1000+Math.random()*9000|0))};localStorage.setItem('jv_users',JSON.stringify(u))}
 else{const a=u[n];let ok=0;if(a)ok=a.s?await kd(p,a.s)==a.h:await hs(p)==a.h;if(!ok){f.n++;if(f.n>=5){f.t=Date.now()+30000;f.n=0}localStorage.setItem('jv_f',JSON.stringify(f));return m.textContent='Wrong name or password'}
  if(!a.s){a.s=salt();a.h=await kd(p,a.s);localStorage.setItem('jv_users',JSON.stringify(u))}}
 localStorage.removeItem('jv_f');P=u[n].d;localStorage.setItem('jv_s',n);enter()}
$('si').onclick=()=>auth(0);$('su').onclick=()=>auth(1);
$('gu').onclick=()=>{const g=localStorage.getItem('jv_g');P=g?JSON.parse(g):def('Guest'+(100+Math.random()*900|0),String(1000+Math.random()*9000|0));P.guest=1;enter()};
$('out').onclick=()=>{localStorage.removeItem('jv_s');P=0;show('login')};
function save(){if(!P)return;if(P.guest)return localStorage.setItem('jv_g',JSON.stringify(P));const u=U();if(u[P.name]){u[P.name].d=P;localStorage.setItem('jv_users',JSON.stringify(u))}}
function enter(){P.up=P.up||{s:0,d:0};P.own=P.own||[0,1];P.friends=P.friends||[];P.ui=P.ui||{};P.maps=P.maps||[];P.set={h:0,v:0,u:1,...P.set};save();inbox();ui();quality();setPrev();info();show('menu');window.u3in&&u3in()}
const ui=()=>{const b=document.body.classList,s=P.set;document.body.style.setProperty('--u',s.u);document.body.style.setProperty('--ho',PS('ho'));b.toggle('cv',!!s.pcb);b.toggle('nh',!PS('hint'));b.toggle('xh',!!PS('xh'));b.toggle('fp',!!PS('fps'));window.ctlBuild&&ctlBuild()};
const info=()=>{$('mi').textContent=`${P.name}#${P.tag} · ${P.coins} coins · ${['Bronze','Silver','Gold','Diamond'][Math.min(3,P.rp/150|0)]} ${P.rp}RP · ${P.wins}W/${P.games}G`+(P.prem?' · ★ Premium':'');if(window.rl2)rl2()};
/* ---------- three.js ---------- */
function init(){ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:!T});scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(65,1,.1,200);
 hemi=new THREE.HemisphereLight(0xffffff,0x667788,.85);scene.add(hemi);sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(20,40,15);const c=sun.shadow.camera;c.left=c.bottom=-40;c.right=c.top=40;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 world=new THREE.Group();eg=new THREE.Group();scene.add(world,eg);buildMap(sel.map);addEventListener('resize',rz);rz();quality();requestAnimationFrame(loop)}
const rz=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
function quality(){const q=P?P.set.q:1,sr=PS('sr');ren.setPixelRatio(Math.min(devicePixelRatio,[1,1.5,2][q])*PS('rs'));ren.shadowMap.enabled=q>0;sun.castShadow=q>0;
 if(sun.shadow.mapSize.x!=sr){sun.shadow.mapSize.set(sr,sr);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 cam.fov=PS('fov');cam.updateProjectionMatrix();hemi.intensity=.85*PS('br');sun.intensity=.8*PS('br');scene.fog=PS('fog')?fogO:null}
function dec(t,x,z,R){const g=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c}),m=(geo,c,y,px,pz)=>{const o=new THREE.Mesh(geo,L(c));o.position.set(px||0,y,pz||0);o.castShadow=true;g.add(o)};
 if(t=='tree'){m(new THREE.CylinderGeometry(.3,.4,2.4,6),0x6b4423,1.2);m(new THREE.ConeGeometry(1.8+R()*.6,4.5,7),0x2e8b57,4.2)}
 else if(t=='pine'){m(new THREE.CylinderGeometry(.25,.35,1.4,6),0x5a3d22,.7);m(new THREE.ConeGeometry(1.8,3.6,7),0x2f6f5a,3);m(new THREE.ConeGeometry(1.2,2.8,7),0xeaf4ff,5.2)}
 else if(t=='cactus'){m(new THREE.CylinderGeometry(.45,.5,3.5,8),0x3c8d40,1.75);m(new THREE.CylinderGeometry(.25,.25,1.3,6),0x3c8d40,2.4,.75)}
 else if(t=='rock'){m(new THREE.DodecahedronGeometry(1.4+R()*1.2),0x4a3b3b,.8)}
 g.position.set(x,0,z);world.add(g)}
function buildMap(k){world.clear();cols=[];const M=mapOf(k);let s=M.sd||3;const R=()=>(s=s*16807%2147483647)/2147483647,L=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
 scene.background=new THREE.Color(M.sky);fogO=new THREE.Fog(M.sky,30,95);scene.fog=PS('fog')?fogO:null;
 const g=new THREE.Mesh(new THREE.PlaneGeometry(H*2+60,H*2+60),L(M.gr,M.glow?0x2a0e00:0));g.rotation.x=-Math.PI/2;g.receiveShadow=true;world.add(g);
 for(let i=0;i<12;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(3+R()*5,20),L(new THREE.Color(M.gr).offsetHSL(0,0,(i%2?.04:-.04)),M.glow?(i%2?0x551a00:0):0));p.rotation.x=-Math.PI/2;p.position.set((R()-.5)*H*2,.01+i*.001,(R()-.5)*H*2);p.receiveShadow=true;world.add(p)}
 if(M.grid){const gh=new THREE.GridHelper(H*2,30,M.sky<0x100000?0x00ffff:0x888888,M.sky<0x100000?0x2222aa:0x666a74);gh.position.y=.03;world.add(gh)}
 if(M.dec)for(let i=0;i<36;i++){const a=i*.6+R(),r=H+5+R()*15;dec(M.dec,Math.cos(a)*r,Math.sin(a)*r,R)}
 const B=(x,z,w,d,h,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c,e));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;world.add(m);cols.push({x,z,w:w/2,d:d/2})},wc=M.wc||0x888888;
 B(0,-H-.5,H*2+2,1,2.5,wc);B(0,H+.5,H*2+2,1,2.5,wc);B(-H-.5,0,1,H*2,2.5,wc);B(H+.5,0,1,H*2,2.5,wc);
 if(M.obs)M.obs.forEach(o=>B(o[0],o[1],o[2],o[3],o[4],o[5]));
 else if(M.ob=='maze')for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=-25+i*10,z=-25+j*10;if(i<5&&R()<.5)B(x+5,z,1,7,2.6,0x2f7d32);if(j<5&&R()<.5)B(x,z+5,7,1,2.6,0x2f7d32)}
 else for(let i=0;i<M.cnt;i++){const x=(R()-.5)*54,z=(R()-.5)*54;if(Math.hypot(x,z)<6)continue;const o=M.ob,w=1.5+R()*2.5;
  if(o=='neon')B(x,z,2,2,5,0x222244,[0x00ffff,0xff00ff,0xffff00][i%3]);else if(o=='ice')B(x,z,w,w,w*1.1,0xcfeaff,0x0a1a2a);else if(o=='ruin')B(x,z,w*.7,w*.7,2+R()*3,0xc9a063);
  else if(o=='pillar')B(x,z,1.6,1.6,4+R()*3,0x3a2a2a,i%2?0x661a00:0x220a00);else B(x,z,w,w,w,M.oc||0x9b6b3d)}}
function collide(e){const r=.5;for(const b of cols){const cx=Math.max(b.x-b.w,Math.min(e.x,b.x+b.w)),cz=Math.max(b.z-b.d,Math.min(e.z,b.z+b.d));let dx=e.x-cx,dz=e.z-cz,d=dx*dx+dz*dz;
 if(d<r*r){if(d>1e-6){d=Math.sqrt(d);e.x=cx+dx/d*r;e.z=cz+dz/d*r}else{const px=b.w-Math.abs(e.x-b.x),pz=b.d-Math.abs(e.z-b.z);if(px<pz)e.x+=(e.x>b.x?1:-1)*(px+r);else e.z+=(e.z>b.z?1:-1)*(pz+r)}}}
 e.x=Math.max(-H+r,Math.min(H-r,e.x));e.z=Math.max(-H+r,Math.min(H-r,e.z))}
const hit=(x,z)=>cols.some(b=>Math.abs(x-b.x)<b.w+.6&&Math.abs(z-b.z)<b.d+.6);
function steer(e,dx,dz){const l=Math.hypot(dx,dz);if(l<.01)return[0,0];dx/=l;dz/=l;for(const a of[0,.6,-.6,1.2,-1.2,1.9,-1.9]){const c=Math.cos(a),s=Math.sin(a),x=dx*c-dz*s,z=dx*s+dz*c;if(!hit(e.x+x*2.2,e.z+z*2.2)&&!hit(e.x+x,e.z+z))return[x,z]}return[dx,dz]}
/* ---------- 3D figure: jointed skeleton (spine/neck, shoulders+elbows, hips+knees+ankles) ---------- */
function fig(sk,role,name,rl,pm){const g=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c}),cs=sk.cs||{},C=(v,d)=>v!=null?v:d,
 sh=L(tc(role)),tn=L(C(cs.t,TN[sk.tone])),pn=L(C(cs.p,PN[sk.pants])),ac=L(C(cs.a,AC[sk.acc])),hr=L(C(cs.h,0x2b1b0e)),shoe=L(C(cs.f,0x1a1a1a)),blk=L(0x111111);
 const pv=(par,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);par.add(o);return o},bx=(par,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o};
 const Q={sp:pv(g,0,.92,0),arm:[],elb:[],hip:[],knee:[],ank:[]};bx(Q.sp,.84,.38,.42,sh,0,.55,0);bx(Q.sp,.58,.4,.34,sh,0,.2,0);[-1,1].forEach(s=>{bx(Q.sp,.34,.22,.1,sh,s*.19,.56,.22);bx(Q.sp,.14,.5,.12,sh,s*.2,.3,-.2)});bx(Q.sp,.72,.1,.4,ac,0,.04,0);
 Q.h=pv(Q.sp,0,.74,0);Q.hc=pv(Q.h,0,.24,0);bx(Q.h,.2,.16,.2,tn,0,.06,0);bx(Q.hc,.46,.46,.46,tn,0,0,0);bx(Q.hc,.12,.1,.1,tn,0,-.04,.26);bx(Q.hc,.4,.05,.06,hr,0,.12,.24);bx(Q.hc,.34,.1,.1,tn,0,-.2,.2);bx(Q.hc,.1,.1,.05,L(0),-.1,.05,.24);bx(Q.hc,.1,.1,.05,L(0),.1,.05,.24);
 [-1,1].forEach((s,i)=>{const a=pv(Q.sp,s*.5,.7,0);bx(a,.34,.3,.32,sh,0,-.02,0);bx(a,.24,.36,.24,sh,0,-.2,0);const e=pv(a,0,-.36,0);bx(e,.22,.34,.22,tn,0,-.17,0);bx(e,.25,.14,.25,ac,0,-.38,0);bx(e,.2,.2,.2,tn,0,-.5,0);Q.arm[i]=a;Q.elb[i]=e;
  const h=pv(g,s*.18,.92,0);bx(h,.3,.46,.3,pn,0,-.23,0);const k=pv(h,0,-.46,0);bx(k,.28,.44,.28,pn,0,-.22,0);const n=pv(k,0,-.44,0);bx(n,.32,.14,.4,shoe,0,.06,.05);Q.hip[i]=h;Q.knee[i]=k;Q.ank[i]=n});
 if(sk.hat==1)bx(Q.hc,.5,.12,.5,ac,0,.3,0);if(sk.hat==2){bx(Q.hc,.34,.4,.34,blk,0,.4,0);bx(Q.hc,.6,.05,.6,blk,0,.22,0)}if(sk.hat==3)bx(Q.hc,.4,.22,.4,L(0xffd700),0,.33,0);if(sk.hat==4){bx(Q.hc,.1,.2,.1,L(0xaa0000),-.18,.35,0);bx(Q.hc,.1,.2,.1,L(0xaa0000),.18,.35,0)}
 if(sk.hat==5){const h=new THREE.Mesh(new THREE.TorusGeometry(.25,.04,6,16),new THREE.MeshBasicMaterial({color:0xffe066}));h.rotation.x=Math.PI/2;h.position.y=.5;Q.hc.add(h)}if(!sk.hat||sk.hat==4)bx(Q.hc,.5,.12,.5,hr,0,.26,-.02);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.6,.78,24),new THREE.MeshBasicMaterial({color:tc(role),side:2}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;g.add(ring);
 const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.textAlign='center';x.lineWidth=6;const nm=(pm?'★ ':'')+(rl?'['+rl.r+'] ':'')+name;x.font='bold 28px sans-serif';x.strokeText(nm,128,44);if(rl){const gr=x.createLinearGradient(0,0,256,0);gr.addColorStop(0,rl.c);gr.addColorStop(1,rl.c2||rl.c);x.fillStyle=gr}else x.fillStyle=pm?'#ffd76a':'#fff';x.fillText(nm,128,44);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));sp.scale.set(2.4,.6,1);g.add(sp);
 const hb=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.9,12,1,true),new THREE.MeshBasicMaterial({color:0x00ff66,wireframe:true}));hb.position.y=.95;hb.visible=false;g.add(hb);g.rotation.order='YXZ';
 // joint table: [object, axis, rest angle, min, max, velocity] — elbows/knees only bend one way, so limbs can't scatter or snap
 const J=[[Q.sp,'x',0,-.7,.7,0],[Q.h,'x',0,-.9,.9,0],[Q.arm[0],'x',0,-3,3,0],[Q.arm[1],'x',0,-3,3,0],[Q.arm[0],'z',.25,0,1.6,0],[Q.arm[1],'z',-.25,-1.6,0,0],[Q.elb[0],'x',-.4,-2.4,0,0],[Q.elb[1],'x',-.4,-2.4,0,0],
  [Q.hip[0],'x',0,-1.3,1.3,0],[Q.hip[1],'x',0,-1.3,1.3,0],[Q.hip[0],'z',.08,0,.6,0],[Q.hip[1],'z',-.08,-.6,0,0],[Q.knee[0],'x',.3,0,2.3,0],[Q.knee[1],'x',.3,0,2.3,0],[Q.ank[0],'x',0,-.5,.5,0],[Q.ank[1],'x',0,-.5,.5,0]];
 g.userData={Q,sh,ring,sp,hb,J,ph:0,rag:0,pp:0,pv:0,dir:1,rt:0};return g}
function anim(e,dt){const f=e.fig,u=f.userData,Q=u.Q,dn=e.stun>0||(e.out&&e.dn>0);
 if(dn&&!u.rag){u.rag=1;u.dir=Math.random()<.5?1:-1;u.pv=u.dir*3;const sp=Math.hypot(e.vx,e.vz);u.J.forEach(j=>j[5]=(Math.random()-.5)*12+(j[1]=='x'?sp*.4:0))}
 if(!dn&&u.rag==1){u.rag=2;u.rt=0}
 if(u.rag==1){u.pv+=((u.dir*1.45-u.pp)*45-u.pv*7)*dt;u.pp+=u.pv*dt;for(const j of u.J){const o=j[0],a=o.rotation[j[1]];j[5]+=(-(a-j[2])*26-j[5]*3.5)*dt;let n=a+j[5]*dt;if(n<j[3]){n=j[3];j[5]*=-.3}if(n>j[4]){n=j[4];j[5]*=-.3}o.rotation[j[1]]=n}}
 else if(u.rag==2){u.rt+=dt;const a=Math.min(1,dt*12);u.pp-=u.pp*a;for(const j of u.J)j[0].rotation[j[1]]-=j[0].rotation[j[1]]*a;if(u.rt>.4){u.rag=0;u.pp=0;for(const j of u.J)j[0].rotation[j[1]]=0}}
 else{const sp=Math.hypot(e.vx,e.vz);u.ph+=sp*dt*1.3;const k=Math.min(1,sp/4),s=Math.sin(u.ph)*k*.9,c=Math.cos(u.ph);
  Q.hip[0].rotation.x=s;Q.hip[1].rotation.x=-s;Q.arm[0].rotation.x=-s;Q.arm[1].rotation.x=s;Q.knee[0].rotation.x=Math.max(0,-c)*k*1.1;Q.knee[1].rotation.x=Math.max(0,c)*k*1.1;
  Q.elb[0].rotation.x=Q.elb[1].rotation.x=-.3-k*.6;Q.arm[0].rotation.z=.1;Q.arm[1].rotation.z=-.1;Q.sp.rotation.x=k*.08;u.pp+=((e.ds>.35?.5:0)-u.pp)*Math.min(1,dt*14);if(e.sl>0){const cr=e.sl>e.sm-.15;Q.hip[0].rotation.x=cr?-.9:-1.25;Q.hip[1].rotation.x=cr?-.7:-1.45;Q.knee[0].rotation.x=cr?1.5:.15;Q.knee[1].rotation.x=cr?1.7:.25;Q.arm[0].rotation.x=Q.arm[1].rotation.x=cr?-.7:.8;Q.sp.rotation.x=cr?.5:-.2}if(e.dd){Q.arm[0].rotation.x=Q.arm[1].rotation.x=-2.8;Q.hip[0].rotation.x=.5;Q.hip[1].rotation.x=.4;Q.knee[0].rotation.x=Q.knee[1].rotation.x=.9;Q.elb[0].rotation.x=Q.elb[1].rotation.x=-.1}}
 if(e.out&&e.dn<=0&&!e.g){e.g=1;f.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.3}})}
 u.hb.visible=!!P.set.h;u.sp.visible=PS('tags')!=0;u.ring.visible=PS('rings')!=0&&!dn;
 f.position.set(e.x,e.rl>0&&!dn?.5:e.sl>0&&!dn?.3:e.dd&&!dn?.5:Math.abs(Math.sin(u.pp))*.22,e.z);f.rotation.y=e.face;f.rotation.x=e.rl>0&&!dn?(1-e.rl/.45)*6.28:e.dd&&!dn?1.15:e.sl>0&&!dn?(e.sl>e.sm-.15?.3:-1.05):u.pp;
 const px=f.rotation.x;u.sp.position.set(0,2.7*Math.cos(px),-2.7*Math.sin(px))}
function setPrev(){if(!eg||!P)return;if(prev)eg.remove(prev);prev=fig(P.skin,'runner',P.name,roleOf(P.name),P.prem);eg.add(prev)}
function setRole(e,r){e.role=r;const u=e.fig.userData;u.sh.color.setHex(tc(r));u.ring.material.color.setHex(tc(r))}
/* ---------- game ---------- */
function start(cfg,on,host){buildMap(cfg.map);eg.clear();prev=0;const ffa=!!cfg.ffa,n=cfg.roster.length;G={on:1,t:0,over:0,dur:ffa?120:90,hd:ffa?3:6,snd:0,on_:on,host,kind:cfg.kind,cfg,ffa,ents:[],rm:{},sm:1,rvt:0};let ti=0,ri=0;
 cfg.roster.forEach((r,i)=>{const e={id:r.id,name:r.name,role:r.role,bot:r.bot,diff:r.diff,x:0,z:0,vx:0,vz:0,face:0,stun:0,gh:0,out:0,dn:0,rev:0,rv:0,sc:0,jk:0,jc:0,ds:0,dc:0,gr:0,jb:0,rl:0,rc:0,st:1,ai:{t:0}};e.fig=fig(r.sk,r.role,r.name,r.rl,r.pm);eg.add(e.fig);G.ents.push(e);
  if(!ffa&&r.role=='tagger'){e.x=ti++*2}else{const a=(ffa?i/n:ri++/Math.max(1,n-1))*6.283,rad=ffa?18:20;e.x=Math.cos(a)*rad;e.z=Math.sin(a)*rad;e.face=a+Math.PI}collide(e)});
 G.me=G.ents.find(e=>e.id==cfg.me);G.pts=0;G.orbs=[];for(let i=0;i<14;i++){let x,z,n=0;do{x=(Math.random()-.5)*52;z=(Math.random()-.5)*52}while(hit(x,z)&&n++<20);const o=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),new THREE.MeshBasicMaterial({color:0xffd700}));o.position.set(x,.8,z);eg.add(o);G.orbs.push(o)}yaw=Math.atan2(G.me.x,G.me.z);fs();show('hud');sfx(520,.15)}
function offline(keep){const n=['Zippy','Nova','Dash','Pixel','Echo','Blitz','Turbo','Ghosty','Rex'],ffa=sel.mode=='ffa',role=keep||(sel.role=='random'?(Math.random()<.5?'tagger':'runner'):sel.role),opp=role=='tagger'?'runner':'tagger',ro=[{id:'me',name:P.name,sk:P.skin,role:ffa?'runner':role,rl:roleOf(P.name),pm:P.prem}];
 for(let i=0;i<(ffa?7:9);i++)ro.push({id:'b'+i,name:n[i],sk:{tone:i%4,pants:(i+1)%4,acc:i%4,hat:i%6},role:ffa?'runner':i<4?role:opp,bot:1,diff:sel.diff});
 if(ffa)ro[Math.random()*ro.length|0].role='tagger';
 start({map:sel.map,kind:ffa?'ffa':'bots',ffa,roster:ro,me:'me'},0,1)}
function mv(e,dt,dx,dz,jk,ds){const lk=G.t<3||(e.role=='tagger'&&G.t<G.hd)||e.stun>0||(e.out&&e.dn>0);
 if(lk){e.vx*=.9;e.vz*=.9}else if(e.sl>0){const k=Math.max(0,1-(e.sl>e.sm-.15?.3:1.6)*dt);e.vx*=k;e.vz*=k}else{let l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l;l=1}
  
  if(ds&&e.dc<=0&&!(e.sl>0)){const ux=l>.1?dx/l:Math.sin(e.face),uz=l>.1?dz/l:Math.cos(e.face);e.ds=.45;e.dd=1;e.dc=4.5-(e==G.me?P.up.d*.4:0);e.jb=.3;e.vx=ux*13;e.vz=uz*13;if(e==G.me){sfx(300,.15,'sawtooth');shk(.25)}}
  if(e.jb<=0){const sp=(e.role=='tagger'?7.2:6.8)*(e.bot?DF[e.diff].s:e==G.me?(1+P.up.s*.04)*G.sm:1)*(e.ds>0?1.5:1)*(e.sp&&e.st>0?1.25:1),k=Math.min(1,(e.role=='tagger'?6:10)*dt);e.vx+=(dx*sp-e.vx)*k;e.vz+=(dz*sp-e.vz)*k}}
 e.x+=e.vx*dt;e.z+=e.vz*dt;collide(e);if(Math.hypot(e.vx,e.vz)>.5){let d=Math.atan2(e.vx,e.vz)-e.face;d=Math.atan2(Math.sin(d),Math.cos(d));e.face+=d*Math.min(1,14*dt)}}
function bot(e,dt){const D=DF[e.diff],a=e.ai,E=G.ents;let dx=0,dz=0,jk=0,ds=0;a.t-=dt;
 if(e.role=='tagger'){if(a.t<=0){a.t=D.r;let b=null,bd=1e9;for(const o of E)if(o.role=='runner'&&!o.out&&o.gr<=0){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;b=o}}if(b){a.x=b.x+b.vx*D.l;a.z=b.z+b.vz*D.l;a.d=bd}}
  if(a.x!=null){dx=a.x-e.x;dz=a.z-e.z;if(Math.hypot(dx,dz)<.4)dx=dz=0}ds=a.d<7&&D.l>0}
 else if(!e.out||e.dn<=0){let t=null,bd=1e9;for(const o of E)if(o.role=='tagger'){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;t=o}}
  const flee=()=>{dx=e.x-t.x;dz=e.z-t.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ax=Math.abs(e.x)/H,az=Math.abs(e.z)/H;if(ax>.7)dx-=Math.sign(e.x)*(ax-.7)*5;if(az>.7)dz-=Math.sign(e.z)*(az-.7)*5;
   if(bd<3.5&&e.jc<=0&&Math.random()<D.j*dt*6){const s=Math.random()<.5?1:-1;[dx,dz]=[-dz*s,dx*s];jk=1}ds=bd<6&&e.dc<=0&&Math.random()<dt*2};
  let dd=null,db=1e9;if(!G.ffa&&!e.out&&(!t||bd>12))for(const o of E)if(o.role=='runner'&&o.out&&o.dn>0&&o.rev<2){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<db){db=d;dd=o}}
  if(dd){if(db>1.2){dx=dd.x-e.x;dz=dd.z-e.z}}else if(t&&bd<20)flee()}
 [dx,dz]=steer(e,dx,dz);mv(e,dt,dx,dz,jk,ds)}
const byId=id=>G.ents.find(x=>x.id==id);
function ev(k,id,by,vx=0,vz=0,s=1){const e=byId(id);if(!e)return;
 if(k=='tag'){if(e.out)return;e.out=1;e.dn=12;toast(e.name+' was tagged!');sfx(180,.25,'sawtooth');if(e==G.me)shk(.8)}
 else if(k=='pass'){const t=byId(by);if(e.role!='runner')return;setRole(e,'tagger');e.gr=1.6;if(t){setRole(t,'runner');t.gr=1.6}toast(e.name+' is IT!');sfx(200,.2,'sawtooth');if(e==G.me)shk(.6)}
 else if(k=='rv'){if(!e.out)return;e.out=0;e.dn=0;e.gr=2;e.rev++;e.g=0;e.fig.traverse(o=>{if(o.material)o.material.opacity=1});toast(by+' revived '+e.name+'!');sfx(880,.2,'sine')}
 else if(k=='it'){G.ents.forEach(x=>x.role=='tagger'&&setRole(x,'runner'));setRole(e,'tagger');e.gr=1.6;toast(e.name+' is IT!')}
 else{e.stun=3;e.vx=vx;e.vz=vz;toast(by+' ANKLED '+e.name+'!');sfx(120,.3,'square');if(e==G.me)shk(.5)}
 if(s&&G.on_)Net.send({t:'ev',k,id,by,vx,vz});if(G.host)chk()}
function chk(){if(G.ffa)return;const E=G.ents;if(!E.some(e=>e.role=='runner'&&!e.out))end('tagger');else if(!E.some(e=>e.role=='tagger'))end('runner')}
function ffaWin(){return[...G.ents].sort((a,b)=>b.sc-a.sc)[0].id}
function end(w,s=1){if(G.over)return;G.over=1;G.w=w;if(s&&G.on_&&G.host)Net.send({t:'end',w});if(document.pointerLockElement)document.exitPointerLock();setTimeout(res,1400)}
function res(){if(!G.on)return;const ffa=G.ffa,won=ffa?G.w==G.me.id:G.me.role==G.w,c=((won?35:12)+G.pts*2)*(P.prem?2:1);let x='';P.games++;if(won)P.wins++;P.coins+=c;if(G.kind=='rank'){const d=won?25:-15;P.rp=Math.max(0,P.rp+d);x=' · Rank '+(d>0?'+':'')+d}save();info();
 $('rt').textContent=won?'YOU WIN!':'YOU LOSE';
 $('rs').textContent=(ffa?[...G.ents].sort((a,b)=>b.sc-a.sc).slice(0,4).map((e,i)=>(i+1)+'. '+e.name+' '+e.sc.toFixed(0)+'s').join('  ·  '):G.w=='runner'?'Runners survived':'Tagger caught everyone')+' · +'+c+' coins ('+G.pts+' orbs)'+x;
 G.rm={};rmUI();show('result');sfx(won?880:150,.4,'triangle')}
function rmUI(){$('again').textContent=G.on_?'Rematch ('+Object.keys(G.rm).length+'/'+Net.ro.length+')':'Rematch'}
function rmVote(){if(!G.on_)return offline(G.ffa?0:G.me.role);if(G.rm[Net.id])return;G.rm[Net.id]=1;Net.send({t:'rmv',id:Net.id});rmUI();if(G.host)rmChk()}
const rmChk=()=>{if(Object.keys(G.rm).length>=Net.ro.length)hostStart(1)};
function leave(){G.on=0;eg.clear();Net.rs();buildMap(sel.map);setPrev();show('menu')}
function upd(dt){G.t+=dt;const E=G.ents,me=G.me,go=!G.over;for(const k in hold)if(hold[k])act[k]=1;
 for(const e of E){if(e.sl==null){e.sl=0;e.sm=0;e.dd=0}if(e.dd&&e.ds<=0){e.dd=0;e.rl=.45;e.jb=.25}if(e.stun>0)e.sl=0;if(e.stun>0&&(e.stun-=dt)<=0){e.stun=0;e.gr=.8}e.gr-=dt;if(e.out&&e.dn>0&&(e.dn-=dt)<=0){e.dn=0;if(e==me)toast('You are out — spectate as a ghost')}e.jk-=dt;e.jc-=dt;e.sl-=dt;e.ds-=dt;e.dc-=dt;e.jb-=dt;e.rl-=dt;e.rc-=dt;if(G.ffa&&e.role=='runner'&&go&&G.t>3)e.sc+=dt;
  if(e.sp&&Math.hypot(e.vx,e.vz)>1)e.st=Math.max(0,e.st-dt*.4);else e.st=Math.min(1,e.st+dt*.2);
  if(G.on_&&e!=me){const t=e.tg;if(t){t.x+=t.vx*dt;t.z+=t.vz*dt;const k=Math.min(1,12*dt);e.x+=(t.x-e.x)*k;e.z+=(t.z-e.z)*k;e.vx=t.vx;e.vz=t.vz;if(Math.hypot(e.vx,e.vz)>.5)e.face=Math.atan2(e.vx,e.vz)}}
  else if(e==me&&go){const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,iy=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+joy.y,s=Math.sin(yaw),c=Math.cos(yaw);let dx=-s*iy+c*ix,dz=-c*iy-s*ix;e.sp=sprT||PS('as');if(act.sl&&e.sl<=0&&e.rl<=0&&e.stun<=0&&!(e.out&&e.dn>0)&&G.t>3){const s0=Math.hypot(e.vx,e.vz);if(s0>1.5){e.sm=e.sl=.35+Math.min(.8,s0*.08);e.vx*=1.2;e.vz*=1.2;sfx(220,.2,'sawtooth')}}mv(e,dt,dx,dz,0,act.d);act.j=act.d=act.r=act.sl=0}
  else if(e.bot&&go)bot(e,dt);else mv(e,dt,0,0);
  anim(e,dt)}
 if(go&&G.t>3){
  for(const r of E){if(r.role!='runner'||r.out||r.stun>0||r.rl>0||(G.on_&&r!=me)||(G.god&&r==me))continue;
   for(const t of E){if(t.role!='tagger'||t.stun>0||Math.hypot(r.x-t.x,r.z-t.z)>1.05)continue;
    if(r.jk>0&&Math.hypot(t.vx,t.vz)>2.5){r.jk=0;ev('st',t.id,r.name,t.vx,t.vz)}else if(t.gr<=0&&r.gr<=0){G.ffa?ev('pass',r.id,t.id):ev('tag',r.id,t.name);break}}}
  // team revive: a free runner standing next to a downed teammate for 2s brings them back (max 2 revives each)
  G.rvt=0;if(!G.ffa)for(const d of E){if(d.role!='runner'||!d.out||d.dn<=0||d.rev>=2){d.rv=0;continue}
   const rv=E.find(r=>r.role=='runner'&&!r.out&&r.stun<=0&&r!=d&&(!G.on_||r==me)&&Math.hypot(r.x-d.x,r.z-d.z)<1.8);
   if(rv){d.rv+=dt;if(rv==me)G.rvt=d.rv/2;if(d.rv>=2){d.rv=0;ev('rv',d.id,rv.name)}}else d.rv=Math.max(0,d.rv-dt*2)}}
 for(const o of G.orbs){if(!o.visible)continue;o.rotation.y+=dt*3;o.position.y=.8+Math.sin(G.t*3+o.position.x)*.15;if(Math.hypot(o.position.x-me.x,o.position.z-me.z)<1.3){o.visible=false;G.pts++;sfx(1000,.06,'sine')}}
 if(G.host&&go&&G.t>3+G.dur)end(G.ffa?ffaWin():'runner');
 if(G.on_&&go&&(G.snd-=dt)<=0){G.snd=.066;Net.send({t:'s',i:me.id,x:me.x,z:me.z,vx:me.vx,vz:me.vz})}
 me.fig.visible=!P.set.v||!!me.out;const sh=shake>0?(shake-=dt*2,(Math.random()-.5)*shake*.4):0;
 if(P.set.v){cam.position.set(me.x+sh,1.75+sh,me.z);cam.lookAt(me.x-Math.sin(yaw)*10,1.75-(pit-.5)*10,me.z-Math.cos(yaw)*10)}else{const d=P.set.d,cp=Math.cos(pit),ch=PS('ch');cam.position.lerp(new THREE.Vector3(me.x+Math.sin(yaw)*cp*d+sh,1.4+ch+Math.sin(pit)*d+sh,me.z+Math.cos(yaw)*cp*d),Math.min(1,dt*PS('cs')));cam.lookAt(me.x,1.4+ch*.5,me.z)}}
function hud(){const m=G.me,E=G.ents,t=Math.max(0,G.dur-Math.max(0,G.t-3));$('tm').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 $('rl').textContent=G.ffa?(m.role=='tagger'?'YOU ARE IT!':'RUN!')+' · '+m.sc.toFixed(0)+'s':m.role.toUpperCase()+(m.out?(m.dn>0?' (DOWNED)':' (OUT - ghost)'):'');$('rl').className=m.role;
 $('cn').textContent=G.t<3?Math.ceil(3-G.t):G.t<3.6?'GO!':m.out&&m.dn>0?'DOWNED · revive window '+Math.ceil(m.dn)+'s':G.rvt>0?'Reviving '+Math.round(G.rvt*100)+'%':!G.ffa&&m.role=='tagger'&&G.t<G.hd?'Released in '+Math.ceil(G.hd-G.t):'';
 $('al').textContent=G.ffa?'Free for all · '+E.length+' players':'Runners left: '+E.filter(e=>e.role=='runner'&&!e.out).length+' · Downed: '+E.filter(e=>e.role=='runner'&&e.out&&e.dn>0).length;$('stb').style.width=m.st*100+'%';
 window.ctlCd&&ctlCd(m);window.mmDraw&&mmDraw();if(PS('fps'))$('fps').textContent=Math.round(fpsA)+' FPS'}
function loop(n){requestAnimationFrame(loop);if(P&&PS('fc')&&n-last<1000/PS('fc')-2)return;const dt=Math.min(.05,(n-last)/1e3);last=n;fpsA+=(1/Math.max(dt,.001)-fpsA)*.05;
 if(G.on){upd(dt);hud()}else{const t=n/4000;cam.position.set(Math.sin(t)*5,2,Math.cos(t)*5);cam.lookAt(0,1.2,0);if(prev)prev.rotation.y+=dt}ren.render(scene,cam)}
/* ---------- input ---------- */
addEventListener('keydown',e=>{if(window.keyCap&&keyCap(e))return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;const k=e.key.toLowerCase();keys[k]=1;if(window.kx&&G.on&&!e.repeat&&kx(k,1))e.preventDefault();if(k=='q')yaw+=.1;if(k=='e')yaw-=.1});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=0;window.kx&&kx(k,0)});
addEventListener('mousemove',e=>{if(G.on&&(document.pointerLockElement||e.buttons)){yaw-=e.movementX*.004*P.set.s;pit=Math.max(.15,Math.min(1.1,pit+e.movementY*.003*P.set.s*(PS('iy')?-1:1)))}});
$('hud').onclick=()=>{if(G.on&&!G.over&&!T&&!document.pointerLockElement)$('c').requestPointerLock()};
document.addEventListener('pointerlockchange',()=>{if(G.on&&!G.over&&!T&&!document.pointerLockElement&&document.body.classList.contains('ing'))pause()});
let jt=null,ct=null,jo={},co={};
$('hud').addEventListener('touchstart',e=>{for(const t of e.changedTouches){const L=window.UIg?UIg().jz.x<.5:true;if((t.clientX<innerWidth/2)==L&&jt==null){jt=t.identifier;jo={x:t.clientX,y:t.clientY};const r=$('jz').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;if(Math.hypot(t.clientX-cx,t.clientY-cy)<r.width)jo={x:cx,y:cy}}else if(ct==null){ct=t.identifier;co={x:t.clientX,y:t.clientY}}}},{passive:true});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier==jt){let x=(t.clientX-jo.x)/45,y=(jo.y-t.clientY)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('kn').style.transform=`translate(${x*35}px,${-y*35}px)`}
 else if(t.identifier==ct&&G.on){yaw-=(t.clientX-co.x)*.006*P.set.s;pit=Math.max(.15,Math.min(1.1,pit+(t.clientY-co.y)*.004*P.set.s*(PS('iy')?-1:1)));co={x:t.clientX,y:t.clientY}}}},{passive:true});
addEventListener('touchend',e=>{for(const t of e.changedTouches){if(t.identifier==jt){jt=null;joy.x=joy.y=0;$('kn').style.transform=''}if(t.identifier==ct)ct=null}});
function pause(){if(G.on&&!G.over){show('pause');$('padm').style.display=typeof isCmd=='function'&&isCmd()?'':'none'}}
$('res').onclick=()=>{show('hud');if(!T)$('c').requestPointerLock()};$('pset').onclick=()=>{sf='pause';setUI();show('set')};$('quit').onclick=leave;$('padm').onclick=()=>{sf='pause';admUI();show('adm')};
/* ---------- menus ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const g=b.dataset.go;if(g=='skin')skinUI();hook(g);if(g=='set'){sf='menu';setUI()}show(g)}const o=e.target.closest('[data-o]');if(o)online(o.dataset.o)});
document.querySelectorAll('.chips').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x==b));sel[g.dataset.k]=b.dataset.v});
function mapCards(){const el=$('mp');el.innerHTML='';const add=(k,n)=>{const b=document.createElement('button');b.className='card'+(k==sel.map?' sel':'');b.textContent=n;b.onclick=()=>{sel.map=k;buildMap(k);el.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x==b))};el.appendChild(b)};
 for(const k in MAPS)add(k,MAPS[k].n);(P.maps||[]).forEach((m,i)=>{if(m&&P.prem)add('c'+i,'★ '+(m.n||'Custom '+(i+1)))})}
$('bot').onclick=()=>{fs();offline()};$('again').onclick=rmVote;$('rm').onclick=leave;
$('newm').onclick=()=>{const k=G.kind,on=G.on_;leave();if(on&&k!='friends')online(k);else{hook('play');show('play')}};
function skinUI(){const r=(id,arr,key,col)=>{const el=$(id);el.innerHTML='';arr.forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(P.skin[key]==i?' sel':'');if(col)b.style.background='#'+c.toString(16).padStart(6,'0');else b.textContent=HNm[i];b.onclick=()=>{if(key=='hat'&&!P.own.includes(i))return toast('Buy it in the Shop');P.skin[key]=i;if(key!='hat')delete P.skin.cs;save();setPrev();skinUI()};el.appendChild(b)})};
 r('s1',TN,'tone',1);r('s2',PN,'pants',1);r('s3',AC,'acc',1);r('s4',HT,'hat',0)}
/* ---------- online ---------- */
Net.onmsg=m=>{if(m.t=='go')start({...m.cfg,me:Net.id},1,0);else if(!G.on)return;else if(m.t=='s'){const e=G.ents.find(x=>x.id==m.i);if(e&&e!=G.me)e.tg=m}else if(m.t=='ev')ev(m.k,m.id,m.by,m.vx,m.vz,0);else if(m.t=='end')end(m.w,0);else if(m.t=='rmv'){G.rm[m.id]=1;rmUI();if(G.host)rmChk()}else if(m.t=='kick'&&m.id==Net.id){toast('You were removed by the host');leave()}};
Net.onclose=()=>{toast('Disconnected');if(G.on)leave();else{Net.rs();show('menu')}};
Net.onleft=id=>{if(!G.on)return;const e=byId(id);if(e){e.out=1;e.dn=0;e.fig.visible=false;const was=e.role;if(was=='tagger')e.role='x';if(G.ffa&&was=='tagger'&&G.host){const o=G.ents.filter(x=>x!=e&&x.role!='x'&&x.fig.visible);if(o.length)ev('it',o[Math.random()*o.length|0].id,'')}}if(G.host)chk();rmUI();if(G.host&&G.over)rmChk()};
Net.onro=l=>{$('lp2').innerHTML=l.map(r=>'<li>'+(r.pm?'★ ':'')+r.name+(r.id==Net.id?' (you)':'')+'</li>').join('');$('go').style.display=Net.host&&cur.k=='friends'?'':'none';if(!Net.host||cur.k=='friends'||Net.lock)return;
 clearTimeout(cur.t);const n=l.length,f=cur.k=='ffa',need=cur.k=='1v1'?2:f?4:5;$('ls').textContent=cur.k=='1v1'?'Waiting for an opponent…':(f?'Free-for-all queue: ':'Rank 5v5 queue: ')+n+'/'+need+' (starts when full, or after a short wait)';
 if(n>=need)hostStart();else if(cur.k!='1v1'&&n>=(f?2:4))cur.t=setTimeout(hostStart,8000)};
function hostStart(re){if(!re&&(Net.lock||Net.ro.length<2))return;Net.lock=true;const ro=Net.ro,ffa=re?G.ffa:(cur.k=='ffa'||(cur.k=='friends'&&sel.mode=='ffa')),pt=re?(G.cfg.roster.findIndex(r=>r.role=='tagger')+1):0,ti=re?pt%ro.length:Math.random()*ro.length|0,
 cfg={map:re?G.cfg.map:/^c\d$/.test(sel.map)?mapOf(sel.map):sel.map,kind:re?G.kind:cur.k,ffa,roster:ro.map((r,i)=>({id:r.id,rl:r.rl,pm:r.pm,name:r.name,sk:r.sk,role:i==ti?'tagger':'runner'}))};Net.bc({t:'go',cfg});start({...cfg,me:Net.id},1,1)}
async function online(k,code){if(!Net.ok())return toast('Online service unavailable');fs();cur={k};Net.me={name:P.name,sk:P.skin,rl:roleOf(P.name),pm:P.prem?1:0};show('lobby');$('lp2').innerHTML='';
 try{if(k=='friends'){$('lt').textContent='Friends room';$('ls').textContent='Connecting…';if(code.mk){await Net.mk('jv26f-'+code.c,6);$('ls').textContent='Code: '+code.c+' — share it!'}else{await Net.jn('jv26f-'+code.c);$('ls').textContent='Joined '+code.c+' — waiting for host to start'}}
  else{$('lt').textContent=k=='1v1'?'1v1 Match':k=='ffa'?'Free For All':'Rank Queue';$('ls').textContent='Searching…';await Net.quick(k,k=='1v1'?2:k=='ffa'?6:5)}}
 catch(e){toast(e.type=='peer-unavailable'?'Room not found':'Could not connect');Net.rs();show('play')}}
$('gen').onclick=()=>{const c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');online('friends',{mk:1,c})};
$('join').onclick=()=>{const c=$('jc').value.trim().toUpperCase();if(c.length==5)online('friends',{c});else toast('Enter the 5-letter code')};
$('go').onclick=()=>hostStart();$('lv').onclick=()=>{clearTimeout(cur.t);Net.rs();show('play')};
