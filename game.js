'use strict';
const $=i=>document.getElementById(i),T=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
document.body.classList.toggle('t',T);
let P,G={on:0},scene,cam,ren,sun,world,eg,prev,cols=[],keys={},joy={x:0,y:0},act={},yaw=0,pit=.5,last=0,sf='menu',cur={},sel={map:'meadow',diff:'normal',role:'random'};
const H=30,TN=[0xffdbac,0xe0ac69,0xc68642,0x8d5524],PN=[0x2d3748,0x6b46c1,0x2f855a,0xdd6b20],AC=[0xffffff,0xffd700,0x00e5ff,0x39ff14],HT=[0,1,2,3],RED=0xe53e3e,BLUE=0x3b82f6;
const MAPS={meadow:['Sunny Meadow',0x8fd3ff,0x58b368],maze:['Hedge Maze',0xbfe6c8,0x4f9a52],neon:['Neon Yard',0x070718,0x15153a]};
const DF={easy:{s:.82,r:.55,l:0,j:.3},normal:{s:.95,r:.28,l:.2,j:.6},hard:{s:1.05,r:.12,l:.4,j:1}};
const show=id=>document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('show',s.id==id));
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),1800)};
const ld=u=>new Promise((ok,no)=>{let i=0;const n=()=>{if(i>=u.length)return no();const s=document.createElement('script');s.src=u[i++];s.onload=ok;s.onerror=()=>{s.remove();n()};document.head.appendChild(s)};n()});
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
const def=(n,t)=>({name:n,tag:t,coins:0,wins:0,games:0,rp:0,skin:{tone:0,pants:0,acc:0,hat:0},set:{s:1,d:7,q:T?0:2}});
async function auth(c){const n=$('lu').value.trim(),p=$('lp').value,u=U(),m=$('lm');if(!/^\w{3,12}$/.test(n)||p.length<4)return m.textContent='Name: 3-12 letters/numbers · password 4+';const h=await hs(p);
 if(c){if(u[n])return m.textContent='Name already taken';u[n]={h,d:def(n,String(1000+Math.random()*9000|0))};localStorage.setItem('jv_users',JSON.stringify(u))}else if(!u[n]||u[n].h!=h)return m.textContent='Wrong name or password';
 P=u[n].d;localStorage.setItem('jv_s',n);enter()}
$('si').onclick=()=>auth(0);$('su').onclick=()=>auth(1);
$('gu').onclick=()=>{const g=localStorage.getItem('jv_g');P=g?JSON.parse(g):def('Guest'+(100+Math.random()*900|0),String(1000+Math.random()*9000|0));P.guest=1;enter()};
$('out').onclick=()=>{localStorage.removeItem('jv_s');P=0;show('login')};
function save(){if(!P)return;if(P.guest)return localStorage.setItem('jv_g',JSON.stringify(P));const u=U();if(u[P.name]){u[P.name].d=P;localStorage.setItem('jv_users',JSON.stringify(u))}}
function enter(){save();quality();setPrev();info();show('menu')}
const info=()=>$('mi').textContent=`${P.name}#${P.tag} · ${P.coins} coins · ${['Bronze','Silver','Gold','Diamond'][Math.min(3,P.rp/150|0)]} ${P.rp}RP · ${P.wins}W/${P.games}G`;
/* ---------- three.js ---------- */
function init(){ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:!T});scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(65,1,.1,200);
 scene.add(new THREE.HemisphereLight(0xffffff,0x667788,.85));sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(20,40,15);const c=sun.shadow.camera;c.left=c.bottom=-40;c.right=c.top=40;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 world=new THREE.Group();eg=new THREE.Group();scene.add(world,eg);buildMap(sel.map);addEventListener('resize',rz);rz();quality();requestAnimationFrame(loop)}
const rz=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
const quality=()=>{const q=P?P.set.q:1;ren.setPixelRatio(Math.min(devicePixelRatio,[1,1.5,2][q]));ren.shadowMap.enabled=q>0;sun.castShadow=q>0};
function buildMap(k){world.clear();cols=[];const M=MAPS[k];let s=k=='maze'?7:k=='neon'?21:3;const R=()=>(s=s*16807%2147483647)/2147483647;
 scene.background=new THREE.Color(M[1]);scene.fog=new THREE.Fog(M[1],30,95);
 const g=new THREE.Mesh(new THREE.PlaneGeometry(H*2+60,H*2+60),new THREE.MeshLambertMaterial({color:M[2]}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;world.add(g);
 const B=(x,z,w,d,h,c,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c,emissive:e||0}));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;world.add(m);cols.push({x,z,w:w/2,d:d/2})};
 B(0,-H-.5,H*2+2,1,2.5,0x888888);B(0,H+.5,H*2+2,1,2.5,0x888888);B(-H-.5,0,1,H*2,2.5,0x888888);B(H+.5,0,1,H*2,2.5,0x888888);
 if(k=='maze')for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=-25+i*10,z=-25+j*10;if(i<5&&R()<.5)B(x+5,z,1,7,2.6,0x2f7d32);if(j<5&&R()<.5)B(x,z+5,7,1,2.6,0x2f7d32)}
 else for(let i=0;i<18;i++){const x=(R()-.5)*54,z=(R()-.5)*54;if(Math.hypot(x,z)<6)continue;const n=k=='neon',w=n?2:1.5+R()*2.5;B(x,z,w,w,n?5:w,n?0x222244:0x9b6b3d,n?[0x00ffff,0xff00ff,0xffff00][i%3]:0)}}
function collide(e){const r=.5;for(const b of cols){const cx=Math.max(b.x-b.w,Math.min(e.x,b.x+b.w)),cz=Math.max(b.z-b.d,Math.min(e.z,b.z+b.d));let dx=e.x-cx,dz=e.z-cz,d=dx*dx+dz*dz;
 if(d<r*r){if(d>1e-6){d=Math.sqrt(d);e.x=cx+dx/d*r;e.z=cz+dz/d*r}else{const px=b.w-Math.abs(e.x-b.x),pz=b.d-Math.abs(e.z-b.z);if(px<pz)e.x+=(e.x>b.x?1:-1)*(px+r);else e.z+=(e.z>b.z?1:-1)*(pz+r)}}}
 e.x=Math.max(-H+r,Math.min(H-r,e.x));e.z=Math.max(-H+r,Math.min(H-r,e.z))}
const hit=(x,z)=>cols.some(b=>Math.abs(x-b.x)<b.w+.6&&Math.abs(z-b.z)<b.d+.6);
function steer(e,dx,dz){const l=Math.hypot(dx,dz);if(l<.01)return[0,0];dx/=l;dz/=l;for(const a of[0,.6,-.6,1.2,-1.2,1.9,-1.9]){const c=Math.cos(a),s=Math.sin(a),x=dx*c-dz*s,z=dx*s+dz*c;if(!hit(e.x+x*2.2,e.z+z*2.2)&&!hit(e.x+x,e.z+z))return[x,z]}return[dx,dz]}
/* ---------- 3D figure (blue = runner, red = tagger) ---------- */
function fig(sk,role,name){const g=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c}),sh=L(role=='tagger'?RED:BLUE),tn=L(TN[sk.tone]),pn=L(PN[sk.pants]),ac=L(AC[sk.acc]);
 const bx=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);return o},pv=(x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);g.add(o);return o};
 const Q={t:bx(.7,.8,.38,sh,0,1.25,0),h:bx(.46,.46,.46,tn,0,1.9,0),a:pv(-.46,1.6,0),b:pv(.46,1.6,0),l:pv(-.18,.85,0),r:pv(.18,.85,0)};
 bx(.1,.1,.05,L(0),-.1,.05,.24,Q.h);bx(.1,.1,.05,L(0),.1,.05,.24,Q.h);
 [Q.a,Q.b].forEach(a=>{bx(.24,.7,.24,sh,0,-.35,0,a);bx(.26,.14,.26,ac,0,-.7,0,a)});[Q.l,Q.r].forEach(l=>{bx(.3,.85,.3,pn,0,-.42,0,l);bx(.32,.14,.36,ac,0,-.8,.03,l)});
 if(sk.hat==1)bx(.5,.12,.5,ac,0,.3,0,Q.h);if(sk.hat==2){bx(.34,.4,.34,L(0x111111),0,.4,0,Q.h);bx(.6,.05,.6,L(0x111111),0,.22,0,Q.h)}if(sk.hat==3)bx(.4,.22,.4,L(0xffd700),0,.33,0,Q.h);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.6,.78,24),new THREE.MeshBasicMaterial({color:role=='tagger'?RED:BLUE,side:2}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;g.add(ring);
 const cv=document.createElement('canvas');cv.width=256;cv.height=64;const x=cv.getContext('2d');x.font='bold 34px sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeText(name,128,44);x.fillStyle='#fff';x.fillText(name,128,44);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));sp.scale.set(2.4,.6,1);sp.position.y=2.7;g.add(sp);
 g.userData={Q,sh,ring,ph:0,rag:0};for(const k in Q)Q[k].userData.home=Q[k].position.clone();return g}
function anim(e,dt){const u=e.fig.userData,Q=u.Q,dn=e.stun>0||e.gh>0,R=()=>Math.random()*8-4;
 if(dn&&u.rag!=1){u.rag=1;for(const k in Q)Object.assign(Q[k].userData,{v:new THREE.Vector3(R()*.6+e.vx*.5,3+Math.random()*3,R()*.6+e.vz*.5),w:new THREE.Vector3(R(),R(),R())})}
 if(!dn&&u.rag==1){u.rag=2;u.rt=0}
 if(u.rag==1)for(const k in Q){const p=Q[k],d=p.userData;d.v.y-=22*dt;p.position.addScaledVector(d.v,dt);p.rotation.x+=d.w.x*dt;p.rotation.y+=d.w.y*dt;p.rotation.z+=d.w.z*dt;if(p.position.y<.2){p.position.y=.2;d.v.y*=-.3;d.v.x*=.6;d.v.z*=.6;d.w.multiplyScalar(.6)}}
 else if(u.rag==2){u.rt+=dt;const a=Math.min(1,dt*10);for(const k in Q){const p=Q[k];p.position.lerp(p.userData.home,a);p.rotation.x*=1-a;p.rotation.y*=1-a;p.rotation.z*=1-a}if(u.rt>.5){u.rag=0;for(const k in Q){Q[k].position.copy(Q[k].userData.home);Q[k].rotation.set(0,0,0)}}}
 else{const sp=Math.hypot(e.vx,e.vz);u.ph+=sp*dt*1.3;const s=Math.sin(u.ph)*Math.min(1,sp/4)*.9;Q.l.rotation.x=s;Q.r.rotation.x=-s;Q.a.rotation.x=-s;Q.b.rotation.x=s}
 if(e.out&&e.gh<=0&&!e.g){e.g=1;e.fig.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.3}})}
 e.fig.position.set(e.x,0,e.z);e.fig.rotation.y=e.face}
function setPrev(){if(!eg||!P)return;if(prev)eg.remove(prev);prev=fig(P.skin,'runner',P.name);eg.add(prev)}
/* ---------- game ---------- */
function start(cfg,on,host){buildMap(cfg.map);eg.clear();prev=0;G={on:1,t:0,over:0,dur:90,hd:6,snd:0,on_:on,host,kind:cfg.kind,cfg,ents:[]};let ti=0,ri=0;
 cfg.roster.forEach(r=>{const e={id:r.id,name:r.name,role:r.role,bot:r.bot,diff:r.diff,x:0,z:0,vx:0,vz:0,face:0,stun:0,gh:0,out:0,jk:0,jc:0,ds:0,dc:0,gr:0,jb:0,ai:{t:0}};e.fig=fig(r.sk,r.role,r.name);eg.add(e.fig);G.ents.push(e);
  if(r.role=='tagger'){e.x=ti++*2}else{const a=ri++/Math.max(1,cfg.roster.length-1)*6.283;e.x=Math.cos(a)*20;e.z=Math.sin(a)*20;e.face=a+Math.PI}collide(e)});
 G.me=G.ents.find(e=>e.id==cfg.me);yaw=Math.atan2(G.me.x,G.me.z);fs();show('hud')}
function offline(){const n=['Zippy','Nova','Dash','Pixel'],role=sel.role=='random'?(Math.random()<.5?'tagger':'runner'):sel.role,ro=[{id:'me',name:P.name,sk:P.skin,role}];
 for(let i=0;i<4;i++)ro.push({id:'b'+i,name:n[i],sk:{tone:i%4,pants:(i+1)%4,acc:i%4,hat:i%4},role:'runner',bot:1,diff:sel.diff});if(role=='runner')ro[1].role='tagger';
 start({map:sel.map,kind:'bots',roster:ro,me:'me'},0,1)}
function mv(e,dt,dx,dz,jk,ds){const lk=G.t<3||(e.role=='tagger'&&G.t<G.hd)||e.stun>0;
 if(lk){e.vx*=.9;e.vz*=.9}else{let l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l;l=1}
  if(jk&&e.role=='runner'&&e.jc<=0&&l>.1){e.jk=.9;e.jc=3;e.jb=.25;e.vx=dx/l*12;e.vz=dz/l*12} // JUKE: instant sharp reverse/burst
  if(ds&&e.dc<=0){e.ds=.7;e.dc=5}
  if(e.jb<=0){const sp=(e.role=='tagger'?7.2:6.8)*(e.bot?DF[e.diff].s:1)*(e.ds>0?1.5:1),k=Math.min(1,(e.role=='tagger'?6:10)*dt);e.vx+=(dx*sp-e.vx)*k;e.vz+=(dz*sp-e.vz)*k}}
 e.x+=e.vx*dt;e.z+=e.vz*dt;collide(e);if(Math.hypot(e.vx,e.vz)>.5){let d=Math.atan2(e.vx,e.vz)-e.face;d=Math.atan2(Math.sin(d),Math.cos(d));e.face+=d*Math.min(1,14*dt)}}
function bot(e,dt){const D=DF[e.diff],a=e.ai,E=G.ents;let dx=0,dz=0,jk=0,ds=0;a.t-=dt;
 if(e.role=='tagger'){if(a.t<=0){a.t=D.r;let b=null,bd=1e9;for(const o of E)if(o.role=='runner'&&!o.out){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;b=o}}if(b){a.x=b.x+b.vx*D.l;a.z=b.z+b.vz*D.l;a.d=bd}}
  if(a.x!=null){dx=a.x-e.x;dz=a.z-e.z;if(Math.hypot(dx,dz)<.4)dx=dz=0}ds=a.d<7&&D.l>0}
 else{let t=null,bd=1e9;for(const o of E)if(o.role=='tagger'){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;t=o}}
  if(t&&bd<20){dx=e.x-t.x;dz=e.z-t.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const ax=Math.abs(e.x)/H,az=Math.abs(e.z)/H;if(ax>.7)dx-=Math.sign(e.x)*(ax-.7)*5;if(az>.7)dz-=Math.sign(e.z)*(az-.7)*5;
   if(bd<3.5&&e.jc<=0&&Math.random()<D.j*dt*6){const s=Math.random()<.5?1:-1;[dx,dz]=[-dz*s,dx*s];jk=1}ds=bd<6&&e.dc<=0&&Math.random()<dt*2}}
 [dx,dz]=steer(e,dx,dz);mv(e,dt,dx,dz,jk,ds)}
function ev(k,id,by,vx=0,vz=0,s=1){const e=G.ents.find(x=>x.id==id);if(!e)return;
 if(k=='tag'){if(e.out)return;e.out=1;e.gh=2.5;toast(e.name+' was tagged!')}else{e.stun=3;e.vx=vx;e.vz=vz;toast(by+' ANKLED '+e.name+'!')}
 if(s&&G.on_)Net.send({t:'ev',k,id,by,vx,vz});if(G.host)chk()}
function chk(){const E=G.ents;if(!E.some(e=>e.role=='runner'&&!e.out))end('tagger');else if(!E.some(e=>e.role=='tagger'))end('runner')}
function end(w,s=1){if(G.over)return;G.over=1;G.w=w;if(s&&G.on_&&G.host)Net.send({t:'end',w});if(document.pointerLockElement)document.exitPointerLock();setTimeout(res,1400)}
function res(){if(!G.on)return;const won=G.me.role==G.w,c=won?35:12;let x='';P.games++;if(won)P.wins++;P.coins+=c;if(G.kind=='rank'){const d=won?25:-15;P.rp=Math.max(0,P.rp+d);x=' · Rank '+(d>0?'+':'')+d}save();info();
 $('rt').textContent=won?'YOU WIN!':'YOU LOSE';$('rs').textContent=(G.w=='runner'?'Runners survived':'Tagger caught everyone')+' · +'+c+' coins'+x;$('again').style.display=G.on_?'none':'';show('result')}
function leave(){G.on=0;eg.clear();Net.rs();buildMap(sel.map);setPrev();show('menu')}
function upd(dt){G.t+=dt;const E=G.ents,me=G.me,go=!G.over;
 for(const e of E){if(e.stun>0&&(e.stun-=dt)<=0){e.stun=0;e.gr=.8}e.gr-=dt;if(e.out&&e.gh>0)e.gh-=dt;e.jk-=dt;e.jc-=dt;e.ds-=dt;e.dc-=dt;e.jb-=dt;
  if(G.on_&&e!=me){const t=e.tg;if(t){t.x+=t.vx*dt;t.z+=t.vz*dt;const k=Math.min(1,12*dt);e.x+=(t.x-e.x)*k;e.z+=(t.z-e.z)*k;e.vx=t.vx;e.vz=t.vz;if(Math.hypot(e.vx,e.vz)>.5)e.face=Math.atan2(e.vx,e.vz)}}
  else if(e==me&&go){const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,iy=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+joy.y,s=Math.sin(yaw),c=Math.cos(yaw);mv(e,dt,-s*iy+c*ix,-c*iy-s*ix,act.j,act.d);act.j=act.d=0}
  else if(e.bot&&go)bot(e,dt);else mv(e,dt,0,0);
  anim(e,dt)}
 if(go&&G.t>3)for(const r of E){if(r.role!='runner'||r.out||r.stun>0||(G.on_&&r!=me))continue;
  for(const t of E){if(t.role!='tagger'||t.stun>0||Math.hypot(r.x-t.x,r.z-t.z)>1.05)continue;
   if(r.jk>0&&Math.hypot(t.vx,t.vz)>2.5){r.jk=0;ev('st',t.id,r.name,t.vx,t.vz)}else if(t.gr<=0&&r.gr<=0){ev('tag',r.id,t.name);break}}}
 if(G.host&&go&&G.t>3+G.dur)end('runner');
 if(G.on_&&go&&(G.snd-=dt)<=0){G.snd=.066;Net.send({t:'s',i:me.id,x:me.x,z:me.z,vx:me.vx,vz:me.vz})}
 const d=P.set.d,cp=Math.cos(pit);cam.position.lerp(new THREE.Vector3(me.x+Math.sin(yaw)*cp*d,1.4+Math.sin(pit)*d,me.z+Math.cos(yaw)*cp*d),Math.min(1,dt*10));cam.lookAt(me.x,1.4,me.z)}
function hud(){const m=G.me,t=Math.max(0,G.dur-Math.max(0,G.t-3));$('tm').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');$('rl').textContent=m.role.toUpperCase()+(m.out?' (OUT - ghost)':'');$('rl').className=m.role;
 $('cn').textContent=G.t<3?Math.ceil(3-G.t):G.t<3.6?'GO!':m.role=='tagger'&&G.t<G.hd?'Released in '+Math.ceil(G.hd-G.t):'';
 $('bJ').style.display=m.role=='runner'&&T?'block':'none';$('bJ').style.setProperty('--c',Math.max(0,m.jc/3));$('bD').style.setProperty('--c',Math.max(0,m.dc/5));
 $('al').textContent='Runners left: '+G.ents.filter(e=>e.role=='runner'&&!e.out).length}
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1e3);last=n;
 if(G.on){upd(dt);hud()}else{const t=n/4000;cam.position.set(Math.sin(t)*5,2,Math.cos(t)*5);cam.lookAt(0,1.2,0);if(prev)prev.rotation.y+=dt}ren.render(scene,cam)}
/* ---------- input ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k==' '){act.j=1;e.preventDefault()}if(k=='shift')act.d=1;if(k=='q')yaw+=.1;if(k=='e')yaw-=.1;if(k=='p')pause()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
addEventListener('mousemove',e=>{if(G.on&&(document.pointerLockElement||e.buttons)){yaw-=e.movementX*.004*P.set.s;pit=Math.max(.15,Math.min(1.1,pit+e.movementY*.003*P.set.s))}});
$('hud').onclick=()=>{if(G.on&&!G.over&&!T&&!document.pointerLockElement)$('c').requestPointerLock()};
document.addEventListener('pointerlockchange',()=>{if(G.on&&!G.over&&!T&&!document.pointerLockElement)pause()});
let jt=null,ct=null,jo={},co={};
$('hud').addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(t.target.closest('button'))continue;if(t.clientX<innerWidth/2&&jt==null){jt=t.identifier;jo={x:t.clientX,y:t.clientY}}else if(ct==null){ct=t.identifier;co={x:t.clientX,y:t.clientY}}}},{passive:true});
addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier==jt){let x=(t.clientX-jo.x)/45,y=(jo.y-t.clientY)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('kn').style.transform=`translate(${x*35}px,${-y*35}px)`}
 else if(t.identifier==ct&&G.on){yaw-=(t.clientX-co.x)*.006*P.set.s;pit=Math.max(.15,Math.min(1.1,pit+(t.clientY-co.y)*.004*P.set.s));co={x:t.clientX,y:t.clientY}}}},{passive:true});
addEventListener('touchend',e=>{for(const t of e.changedTouches){if(t.identifier==jt){jt=null;joy.x=joy.y=0;$('kn').style.transform=''}if(t.identifier==ct)ct=null}});
$('bJ').ontouchstart=e=>{e.preventDefault();act.j=1};$('bD').ontouchstart=e=>{e.preventDefault();act.d=1};$('bP').onclick=pause;
function pause(){if(G.on&&!G.over)show('pause')}
$('res').onclick=()=>{show('hud');if(!T)$('c').requestPointerLock()};$('pset').onclick=()=>{sf='pause';setUI();show('set')};$('quit').onclick=leave;
/* ---------- menus ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const g=b.dataset.go;if(g=='skin')skinUI();if(g=='set'){sf='menu';setUI()}show(g)}const o=e.target.closest('[data-o]');if(o)online(o.dataset.o)});
document.querySelectorAll('.chips').forEach(g=>g.onclick=e=>{const b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x==b));sel[g.dataset.k]=b.dataset.v});
for(const k in MAPS){const b=document.createElement('button');b.className='card'+(k==sel.map?' sel':'');b.textContent=MAPS[k][0];b.onclick=()=>{sel.map=k;buildMap(k);document.querySelectorAll('.card').forEach(x=>x.classList.toggle('sel',x==b))};$('mp').appendChild(b)}
$('bot').onclick=()=>{fs();offline()};$('again').onclick=offline;$('rm').onclick=leave;
function skinUI(){const r=(id,arr,key,col)=>{const el=$(id);el.innerHTML='';arr.forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(P.skin[key]==i?' sel':'');if(col)b.style.background='#'+c.toString(16).padStart(6,'0');else b.textContent=['None','Cap','Top hat','Crown'][i];b.onclick=()=>{P.skin[key]=i;save();setPrev();skinUI()};el.appendChild(b)})};
 r('s1',TN,'tone',1);r('s2',PN,'pants',1);r('s3',AC,'acc',1);r('s4',HT,'hat',0)}
function setUI(){$('ss').value=P.set.s;$('sd').value=P.set.d;$('sq').value=P.set.q}
$('ss').oninput=e=>{P.set.s=+e.target.value;save()};$('sd').oninput=e=>{P.set.d=+e.target.value;save()};$('sq').onchange=e=>{P.set.q=+e.target.value;save();quality()};$('sb').onclick=()=>show(sf);
/* ---------- online ---------- */
Net.onmsg=m=>{if(m.t=='go')start({...m.cfg,me:Net.id},1,0);else if(!G.on)return;else if(m.t=='s'){const e=G.ents.find(x=>x.id==m.i);if(e&&e!=G.me)e.tg=m}else if(m.t=='ev')ev(m.k,m.id,m.by,m.vx,m.vz,0);else if(m.t=='end')end(m.w,0)};
Net.onclose=()=>{toast('Disconnected');if(G.on)leave();else{Net.rs();show('menu')}};
Net.onleft=id=>{if(!G.on)return;const e=G.ents.find(x=>x.id==id);if(e){e.out=1;e.gh=0;e.fig.visible=false;if(e.role=='tagger')e.role='x'}if(G.host)chk()};
Net.onro=l=>{$('lp2').innerHTML=l.map(r=>'<li>'+r.name+(r.id==Net.id?' (you)':'')+'</li>').join('');$('go').style.display=Net.host&&cur.k=='friends'?'':'none';if(!Net.host||cur.k=='friends'||Net.lock)return;
 clearTimeout(cur.t);const n=l.length;$('ls').textContent=cur.k=='1v1'?'Waiting for an opponent…':'Ranked '+n+'/5 (starts with 5, or 4 after a short wait)';
 if(n>=(cur.k=='1v1'?2:5))hostStart();else if(cur.k=='rank'&&n>=4)cur.t=setTimeout(hostStart,8000)};
function hostStart(){if(Net.lock||Net.ro.length<2)return;Net.lock=true;const ro=Net.ro,ti=Math.random()*ro.length|0,cfg={map:sel.map,kind:cur.k,roster:ro.map((r,i)=>({id:r.id,name:r.name,sk:r.sk,role:i==ti?'tagger':'runner'}))};Net.bc({t:'go',cfg});start({...cfg,me:Net.id},1,1)}
async function online(k,code){if(!Net.ok())return toast('Online service unavailable');fs();cur={k};Net.me={name:P.name,sk:P.skin};show('lobby');$('lp2').innerHTML='';
 try{if(k=='friends'){$('lt').textContent='Friends room';$('ls').textContent='Connecting…';if(code.mk){await Net.mk('jv26f-'+code.c,6);$('ls').textContent='Code: '+code.c+' — share it!'}else{await Net.jn('jv26f-'+code.c);$('ls').textContent='Joined '+code.c+' — waiting for host to start'}}
  else{$('lt').textContent=k=='1v1'?'1v1 Match':'Rank Queue';$('ls').textContent='Searching…';await Net.quick(k,k=='1v1'?2:5)}}
 catch(e){toast(e.type=='peer-unavailable'?'Room not found':'Could not connect');Net.rs();show('play')}}
$('gen').onclick=()=>{const c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');online('friends',{mk:1,c})};
$('join').onclick=()=>{const c=$('jc').value.trim().toUpperCase();if(c.length==5)online('friends',{c});else toast('Enter the 5-letter code')};
$('go').onclick=hostStart;$('lv').onclick=()=>{clearTimeout(cur.t);Net.rs();show('play')};
