// Update 5: real GAMEMODES (Volleyball, Basketball, Slide Race, Huss Hill) + custom timer + Goals hub (quests, achievements, level rewards, ranks, stats)
// + Gem shop (trails, boosts) + power-ups + 4 new hats + Insane bots + What's New + settings fix
(()=>{
const IC=n=>'<svg class="ic"><use href="#i-'+n+'"/></svg>',lv=p=>1+Math.floor(Math.sqrt((p.xp||0)/40)),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,GR=18,
 mk=(h,id,cls)=>{const d=document.createElement('div');if(id)d.id=id;if(cls)d.className=cls;d.innerHTML=h;document.body.appendChild(d);return d},
 mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),DE={easy:1.8,normal:1.2,hard:.8,insane:.5};
/* ---------- the 4 old "maps" are gamemodes now ---------- */
['huss','volley','basket','slide'].forEach(k=>delete MAPS[k]);
const GM={
 volley:{n:'Volleyball',d:150,tm:1,goal:7,info:'3v3. Touch the ball to hit it over the net, aim with your camera. DASH = power spike. First to 7.'},
 basket:{n:'Basketball',d:150,tm:1,goal:15,info:'3v3. Run into the ball to grab it. ACT = shoot, DASH = pass, slide into the ball carrier to steal. First to 15.'},
 race:{n:'Slide Race',d:120,info:'Race 2 laps through the glowing checkpoints. Slide across the blue pads for a huge boost.'},
 hill:{n:'Huss Hill',d:90,info:'King of the hill. Stand alone in the zone to score, dash into rivals to shove them out. The zone moves every 20 s. 45 s wins.'}};
const AR={
 volley:{n:'Volleyball',sky:0x9be7ff,gr:0xf0d58c,dec:'tree',obs:[[0,0,.5,60,2.5,0xffffff]],wc:0xffffff,sd:41},
 basket:{n:'Basketball',sky:0x20263a,gr:0xc98b4b,dec:'',obs:[],grid:1,wc:0xe8e8e8,sd:51},
 race:{n:'Slide Race',sky:0xe3f6ff,gr:0xdbeeff,dec:'pine',wc:0x9fd0ff,sd:61,obs:[[0,0,12,12,3,0x9fd0ff],...[0,1,2,3,4,5].flatMap(i=>{const a=i*Math.PI/3+Math.PI/6+.5,b=a+Math.PI/3;return[[Math.cos(a)*12,Math.sin(a)*12,2.4,2.4,2,0xcfeaff],[Math.cos(b)*27,Math.sin(b)*27,3,3,2.4,0xcfeaff]]})]},
 hill:{n:'Huss Hill',sky:0xffc48a,gr:0x6aa84f,dec:'tree',wc:0x8d6e63,sd:31,obs:[[0,-24,6,2,2,0x8d6e63],[0,24,6,2,2,0x8d6e63],[-24,0,2,6,2,0x8d6e63],[24,0,2,6,2,0x8d6e63]]}};
const mc=document.querySelector('.chips[data-k=mode]');
Object.entries(GM).forEach(([k,m])=>{const b=document.createElement('button');b.dataset.v=k;b.textContent=m.n;mc.appendChild(b)});
mc.after(Object.assign(document.createElement('p'),{id:'gmn',className:'dim'}));
mc.addEventListener('click',()=>{const m=GM[sel.mode];$('gmn').textContent=m?m.info+' (vs bots)':'';$('mp').style.opacity=m?.35:1});
DF.insane={s:1.2,r:.05,l:.6,j:1};const dc=document.querySelector('.chips[data-k=diff]'),ib=document.createElement('button');ib.dataset.v='insane';ib.textContent='Insane';dc.appendChild(ib);
/* ---------- settings: fix defaults display + new options ---------- */
DU.x={x:.76,y:.6,s:1,a:'x',k:'f',b:'tap'};AN.x='ACT';
SO.free.push(['pu','Power-ups (Classic / FFA)','c'],['tr','Show my trail','c']);Object.assign(PD,{pu:1,tr:1});
const _sUI=setUI;setUI=function(){if(P)for(const k in PD)if(P.set[k]==null)P.set[k]=PD[k];_sUI()};
/* ---------- custom timer ---------- */
const tEl=document.createElement('div');tEl.innerHTML='<p class="dim">Match timer</p><div class="row chips" id="tch"><button data-t="0" class="sel">Default</button><button data-t="60">1:00</button><button data-t="120">2:00</button><button data-t="180">3:00</button><button data-t="300">5:00</button></div>'+
 '<div class="row"><input id="tmn" type="number" min="0" max="15" placeholder="min" style="width:72px"><input id="tsc" type="number" min="0" max="59" placeholder="sec" style="width:72px"><button class="btn g" id="tset">Set custom</button></div><p id="tlb" class="dim"></p>';
$('bot').parentNode.before(tEl);
function setT(s){s=s?cl(Math.round(s),10,900):0;sel.time=s;if(P){P.set.mt=s;save()}document.querySelectorAll('#tch button').forEach(b=>b.classList.toggle('sel',+b.dataset.t==s));$('tlb').textContent=s?'Timer: '+mmss(s)+(s%60&&![60,120,180,300].includes(s)?' (custom)':'')+' · offline matches':'Timer: default for the mode'}
$('tch').onclick=e=>{const b=e.target.closest('button');if(b)setT(+b.dataset.t)};
$('tset').onclick=()=>{const s=(+$('tmn').value||0)*60+(+$('tsc').value||0);if(s<10||s>900)return toast('Pick between 0:10 and 15:00');setT(s)};
const _start=start;start=function(cfg,on,host){_st5();_start(cfg,on,host);G.fx={s:0,sh:0,mg:0};G.rec5=0;if(!on&&sel.time>0&&!cfg.gm)G.dur=sel.time;if(cfg.gm)G.orbs.forEach(o=>{o.visible=false;eg.remove(o)});else puStart()};
function _st5(){TP.length=0}
/* ---------- gamemode engine ---------- */
const _off=offline;offline=function(k){if(GM[sel.mode])return startMode(sel.mode);return _off(k)};
const _on=online;online=function(k,c){if(GM[sel.mode]){toast('New gamemodes are vs-bots only. Pick Classic or FFA for online.');return}return _on(k,c)};
function startMode(k){const M=GM[k],N=['Zippy','Nova','Dash','Pixel','Echo','Blitz','Turbo','Ghosty','Rex'],n=M.tm?6:8,ro=[{id:'me',name:P.name,sk:P.skin,role:'runner',rl:roleOf(P.name),pm:P.prem}];
 for(let i=0;i<n-1;i++)ro.push({id:'b'+i,name:N[i],sk:{tone:i%4,pants:(i+1)%4,acc:i%4,hat:i%6},role:'runner',bot:1,diff:sel.diff});
 start({map:AR[k],kind:'bots',ffa:true,roster:ro,me:'me',gm:k},0,1);
 const lim=sel.time>0?sel.time:M.d,g=G.gm={k,lim,s:[0,0],fz:0,mp:0,ch:[null,null],sc:0};G.dur=1e6;
 G.ents.forEach((e,i)=>{e.team=i%2;e.hc=0;e.pc=0;e.sh=0;e.hs=0;e.pr=0;e.sv=0;const sh=e.fig.userData.sh,rg=e.fig.userData.ring;
  if(M.tm){const c=e.team?0xe53e3e:0x3b82f6;sh.color.setHex(c);rg.material.color.setHex(c)}else{sh.color.setHSL(i/8,.7,.5);rg.material.color.setHex(e==G.me?0xffd700:0xffffff)}});
 const T=[[],[]];G.ents.forEach(e=>{e.slot=T[e.team].length;T[e.team].push(e)});
 if(k=='volley')vSet();else if(k=='basket')bSet();else if(k=='race')rSet();else hSet();
 toast(M.n+' — '+(M.tm?'you are BLUE':'good luck!'))}
const W=(g,m,x,y,z)=>{m.position.set(x,y,z);world.add(m);return m},BM=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:!!o,opacity:o||1,side:2}),flat=(geo,c,o)=>{const m=new THREE.Mesh(geo,BM(c,o));m.rotation.x=-Math.PI/2;return m};
function ball(r,c){const b={r,x:0,y:3,z:0,vx:0,vy:0,vz:0,last:null,hold:null,cd:0,fz:0};b.m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshLambertMaterial({color:c}));b.m.castShadow=true;eg.add(b.m);
 b.sh=flat(new THREE.CircleGeometry(r*1.1,12),0x000000,.35);b.sh.position.y=.04;eg.add(b.sh);return b}
const put=(e,x,z,f)=>{e.x=x;e.z=z;e.vx=e.vz=0;e.face=f;collide(e)},tmList=t=>G.ents.filter(e=>e.team==t),
 ptsTo=(t,n)=>{const g=G.gm;g.s[t]+=n;if(t==G.me.team){G.pts+=g.k=='volley'?1:n;g.mp+=n}toast((t?'RED':'BLUE')+' scores! '+g.s[0]+' – '+g.s[1]);sfx(t==G.me.team?900:200,.25,'triangle')};
function aim(b,tx,tz,tf,net){let vx,vy,vz;for(let i=0;i<9;i++){vx=(tx-b.x)/tf;vz=(tz-b.z)/tf;vy=(b.r-b.y+.5*GR*tf*tf)/tf;if(!net||b.x*vx>=0)break;const tn=-b.x/vx,yn=b.y+vy*tn-.5*GR*tn*tn;if(yn>=3)break;tf+=.14}b.vx=vx;b.vy=vy;b.vz=vz}
const ballSync=b=>{b.m.position.set(b.x,b.y,b.z);b.sh.position.set(b.x,.04,b.z);b.sh.scale.setScalar(Math.max(.4,1-b.y/9))};
const stepBot=(e,dt,tx,tz,ds)=>{let dx=tx-e.x,dz=tz-e.z;if(hyp(dx,dz)<.6)dx=dz=0;else[dx,dz]=steer(e,dx,dz);mv(e,dt,dx,dz,0,ds)};
/* ----- volleyball ----- */
function vSet(){const g=G.gm;[[-15,0x3b82f6],[15,0xe53e3e]].forEach(([x,c])=>W(0,flat(new THREE.PlaneGeometry(30,60),c,.13),x,.02,0));g.b=ball(.45,0xfff3b0);vReset(R()<.5?0:1)}
function vReset(t){const g=G.gm,b=g.b;G.ents.forEach(e=>{const s=e.team?1:-1;e.hx=s*10;e.hz=(e.slot-1)*10;put(e,e.hx,e.hz,e.team?-Math.PI/2:Math.PI/2)});b.x=(t?1:-1)*6;b.z=0;b.y=3.2;b.vx=b.vy=b.vz=0;g.fz=1.6;g.lx=g.lz=0}
function vHit(e,b){const s=e.team?-1:1,pw=e.ds>0;let tx,tz;if(e==G.me){tx=e.x-Math.sin(yaw)*14;tz=e.z-Math.cos(yaw)*14}else{tx=s*(6+R()*18);tz=(R()-.5)*(26+(DE[e.diff]||1)*8)}
 tx=s>0?cl(tx,3,27):cl(tx,-27,-3);tz=cl(tz,-26,26);aim(b,tx,tz,pw?.85:1.2,1);b.last=e;e.hc=.35;sfx(pw?300:520,.1,'triangle')}
function volley(dt){const g=G.gm,b=g.b;if(g.fz>0){g.fz-=dt;ballSync(b);return}
 b.vy-=GR*dt;const ox=b.x;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 if(Math.abs(b.x)<.7&&b.y<2.5){b.x=ox<0?-.7:.7;b.vx=-b.vx*.5}
 if(Math.abs(b.x)>29.5){b.x=Math.sign(b.x)*29.5;b.vx*=-.6}if(Math.abs(b.z)>29.5){b.z=Math.sign(b.z)*29.5;b.vz*=-.6}
 if(b.y<b.r){b.y=b.r;ptsTo(b.x<0?1:0,1);if(!G.over&&g.s[0]<GM.volley.goal&&g.s[1]<GM.volley.goal)vReset(b.x<0?1:0);ballSync(b);return}
 const t=(b.vy+Math.sqrt(b.vy*b.vy+2*GR*Math.max(0,b.y-b.r)))/GR;g.lx=b.x+b.vx*t;g.lz=b.z+b.vz*t;
 for(const t2 of[0,1]){let bb=null,bd=1e9;for(const e of tmList(t2))if(e.bot){const d=hyp(e.x-g.lx,e.z-g.lz);if(d<bd){bd=d;bb=e}}g.ch[t2]=bb}
 for(const e of G.ents){e.hc-=dt;if(e.hc<=0&&hyp(e.x-b.x,e.z-b.z)<1.3&&b.y<2.8)vHit(e,b)}ballSync(b)}
function vBot(e,dt){const g=G.gm,b=g.b,D=DF[e.diff];let tx=e.hx,tz=e.hz,ds=0;if(g.fz<=0){const mine=e.team?g.lx>.8:g.lx<-.8;if(mine&&g.ch[e.team]==e){tx=g.lx;tz=g.lz;ds=hyp(e.x-b.x,e.z-b.z)<2.4&&b.y>1&&e.dc<=0&&R()<D.j*dt*4}}stepBot(e,dt,tx,tz,ds)}
/* ----- basketball ----- */
function bSet(){const g=G.gm;[[-15,0x3b82f6],[15,0xe53e3e]].forEach(([x,c])=>W(0,flat(new THREE.PlaneGeometry(30,60),c,.1),x,.02,0));W(0,flat(new THREE.RingGeometry(4.6,5,32),0xffffff,.7),0,.03,0);
 [26,-26].forEach(rx=>{const s=Math.sign(rx);W(0,new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,3.6,8),new THREE.MeshLambertMaterial({color:0x888888})),rx+s*1.5,1.8,0);
  W(0,new THREE.Mesh(new THREE.BoxGeometry(.2,1.8,3),new THREE.MeshLambertMaterial({color:0xffffff})),rx+s*1.1,3.6,0);const r=new THREE.Mesh(new THREE.TorusGeometry(.55,.06,6,20),BM(0xff6a00));r.rotation.x=Math.PI/2;W(0,r,rx,3.2,0);cols.push({x:rx+s*1.5,z:0,w:.3,d:.3})});
 g.b=ball(.4,0xe5601f);bReset(R()<.5?0:1)}
function bReset(t){const g=G.gm,b=g.b;G.ents.forEach(e=>{const s=e.team?1:-1;e.hx=s*10;e.hz=(e.slot-1)*9;put(e,e.hx,e.hz,e.team?-Math.PI/2:Math.PI/2)});const h=G.ents.find(e=>e.team==t);put(h,(t?1:-1)*4,0,t?-Math.PI/2:Math.PI/2);b.hold=h;b.vx=b.vy=b.vz=0;b.cd=.5;g.fz=1.3;g.sc=1}
function shoot(e){const g=G.gm,b=g.b,rx=e.team?-26:26,d=hyp(rx-e.x,e.z),er=(.2+d*.03)*(e==G.me?1:(DE[e.diff]||1)),tf=.75+d*.045;b.hold=null;b.x=e.x+Math.sin(e.face)*.5;b.y=1.9;b.z=e.z+Math.cos(e.face)*.5;b.cd=.5;b.last=e;b.three=d>15;
 const tx=rx+(R()-.5)*2*er,tz=(R()-.5)*2*er;b.vx=(tx-b.x)/tf;b.vz=(tz-b.z)/tf;b.vy=(3.2-b.y+.5*GR*tf*tf)/tf;sfx(420,.15,'triangle')}
function pass(e){const g=G.gm,b=g.b,rx=e.team?-26:26,m=tmList(e.team).filter(x=>x!=e).sort((a,c)=>hyp(a.x-rx,a.z)-hyp(c.x-rx,c.z))[0];if(!m)return;const tf=.45;b.hold=null;b.x=e.x+Math.sin(e.face)*.5;b.y=1.2;b.z=e.z+Math.cos(e.face)*.5;b.cd=.3;b.vx=(m.x+m.vx*.3-b.x)/tf;b.vz=(m.z+m.vz*.3-b.z)/tf;b.vy=(1.2-b.y+.5*GR*tf*tf)/tf;sfx(600,.08,'sine')}
function basket(dt){const g=G.gm,b=g.b;g.sc-=dt;b.cd-=dt;for(const e of G.ents){e.hc-=dt;e.sh-=dt}
 if(g.fz>0){g.fz-=dt}
 if(b.hold){const h=b.hold;if(h.stun>0){b.hold=null}else{b.x=h.x+Math.sin(h.face)*.6;b.z=h.z+Math.cos(h.face)*.6;b.y=.6+Math.abs(Math.sin(G.t*9))*.6;b.vx=b.vy=b.vz=0;
  if(g.sc<=0)for(const o of G.ents)if(o.team!=h.team&&hyp(o.x-h.x,o.z-h.z)<1&&(o.sl>0||o.ds>0||R()<dt*.6)){b.hold=o;g.sc=1;toast(o.name+' stole the ball!');sfx(260,.15,'square');break}
  if(h==G.me&&act.x){act.x=0;shoot(h)}}ballSync(b);return}
 b.py=b.y;b.vy-=GR*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 if(b.y<b.r){b.y=b.r;if(b.vy<0)b.vy=-b.vy*.78;if(b.vy<1)b.vy=0;b.vx*=1-2*dt;b.vz*=1-2*dt}
 if(Math.abs(b.x)>29.5){b.x=Math.sign(b.x)*29.5;b.vx*=-.6}if(Math.abs(b.z)>29.5){b.z=Math.sign(b.z)*29.5;b.vz*=-.6}
 for(const t of[0,1]){const rx=t?-26:26,s=Math.sign(rx),d=hyp(b.x-rx,b.z);
  if(b.py>3.2&&b.y<=3.2&&b.vy<0&&d<.5){const p=b.three?3:2;ptsTo(t,p);if(G.over||g.s[t]>=GM.basket.goal)return;bReset(1-t);ballSync(b);return}
  if(Math.abs(b.y-3.2)<.3&&d>.45&&d<.75&&b.vy<0){b.vy=Math.abs(b.vy)*.45;b.vx+=(b.x-rx)/(d||1)*3;b.vz+=b.z/(d||1)*3}
  if(b.x*s>rx*s+.9&&b.vx*s>0&&b.y>2.5&&b.y<4.7&&Math.abs(b.z)<1.7){b.x=rx+s*.9;b.vx*=-.45}}
 if(b.cd<=0&&b.y<1.6){let bb=null,bd=1.05;for(const e of G.ents){const d=hyp(e.x-b.x,e.z-b.z);if(d<bd&&e.stun<=0){bd=d;bb=e}}if(bb){b.hold=bb;g.sc=.8;b.vx=b.vz=0}}
 for(const t2 of[0,1]){let bb=null,bd=1e9;for(const e of tmList(t2))if(e.bot){const d=hyp(e.x-b.x,e.z-b.z);if(d<bd){bd=d;bb=e}}g.ch[t2]=bb}ballSync(b)}
function bBot(e,dt){const g=G.gm,b=g.b,D=DF[e.diff],rx=e.team?-26:26;let tx=e.hx,tz=e.hz,ds=0;if(g.fz>0){stepBot(e,dt,tx,tz,0);return}
 if(b.hold==e){tx=rx;tz=0;const d=hyp(rx-e.x,e.z);if(d<10+D.l*8&&e.sh<=0){e.sh=.8;if(R()<.55||d<6){shoot(e);return}}}
 else if(b.hold&&b.hold.team!=e.team){const h=b.hold,d=hyp(h.x-e.x,h.z-e.z);tx=h.x;tz=h.z;ds=d<3.5&&e.dc<=0&&R()<D.j*dt*3;if(d<2.2&&e.sl<=0&&hyp(e.vx,e.vz)>3&&R()<dt*2){e.sm=e.sl=.4;e.vx*=1.2;e.vz*=1.2}}
 else if(b.hold){tx=rx*.55;tz=(e.slot-1)*9}
 else if(g.ch[e.team]==e){tx=b.x;tz=b.z}
 stepBot(e,dt,tx,tz,ds)}
/* ----- slide race ----- */
function rSet(){const g=G.gm;g.cp=[];g.pad=[];g.laps=2;g.fn=0;g.end=0;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*20,z=Math.sin(a)*20,m=W(0,flat(new THREE.CircleGeometry(3,24),0x00e5ff,.4),x,.04,z);W(0,new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,6,6),BM(0x00e5ff)),x,3,z);g.cp.push({x,z,m});
  const b=a+Math.PI/6;g.pad.push({x:Math.cos(b)*20,z:Math.sin(b)*20});W(0,new THREE.Mesh(new THREE.BoxGeometry(2.6,.06,2.6),BM(0x2f7bff)),g.pad[i].x,.05,g.pad[i].z)}
 G.ents.forEach((e,i)=>{const row=i>>1,col=i&1,a=-.1-row*.12,r=18+col*4;put(e,Math.cos(a)*r,Math.sin(a)*r,Math.atan2(-Math.sin(a),Math.cos(a)))})}
const rScore=e=>e.fin?1e4-e.fin:e.pr+1-Math.min(1,hyp(e.x-G.gm.cp[e.pr%6].x,e.z-G.gm.cp[e.pr%6].z)/40),rRank=()=>[...G.ents].sort((a,b)=>rScore(b)-rScore(a));
function race(dt){const g=G.gm;g.cp.forEach((c,i)=>c.m.material.color.setHex(i==G.me.pr%6?0xffd700:0x00e5ff));
 for(const e of G.ents){e.pc-=dt;if(e.fin||G.t<3)continue;const c=g.cp[e.pr%6];if(hyp(e.x-c.x,e.z-c.z)<3.4){e.pr++;if(e==G.me)sfx(800,.08,'sine');
   if(e.pr>=6*g.laps){e.fin=++g.fn;if(e==G.me){G.pts+=Math.max(0,9-e.fin);toast('You finished #'+e.fin+'!');g.end=Math.min(g.end||9,1.5)}else if(g.fn==1)toast(e.name+' finished first!');if(g.fn==1)g.end=g.end||8}}
  if(e.pc<=0)for(const p of g.pad)if(hyp(e.x-p.x,e.z-p.z)<1.9){e.pc=1;const sp=hyp(e.vx,e.vz),ux=sp>.5?e.vx/sp:Math.sin(e.face),uz=sp>.5?e.vz/sp:Math.cos(e.face),v=e.sl>0?15:9.5;e.vx=ux*v;e.vz=uz*v;e.jb=.45;if(e==G.me)sfx(700,.15,'sawtooth')}}
 if(g.end>0&&(g.end-=dt)<=0)fin()}
function rBot(e,dt){const g=G.gm,D=DF[e.diff];if(e.fin||G.t<3){mv(e,dt,0,0);return}const c=g.cp[e.pr%6];let ds=0;
 if(e.sl<=0&&hyp(e.vx,e.vz)>3&&g.pad.some(p=>hyp(e.x-p.x,e.z-p.z)<3.4)&&R()<D.j*dt*7){e.sm=e.sl=.4;e.vx*=1.2;e.vz*=1.2}else ds=e.dc<=0&&R()<dt*.25*D.j;stepBot(e,dt,c.x,c.z,ds)}
/* ----- Huss Hill ----- */
const HZ=[[0,0],[16,12],[-16,12],[16,-12],[-16,-12]];
function hSet(){const g=G.gm;g.zi=0;g.zt=20;g.zm=W(0,flat(new THREE.CircleGeometry(5,32),0xffd700,.35),0,.04,0);g.zr=W(0,flat(new THREE.RingGeometry(4.8,5.1,32),0xffffff,.9),0,.05,0);
 G.ents.forEach((e,i)=>{const a=i/G.ents.length*6.283;put(e,Math.cos(a)*18,Math.sin(a)*18,a+Math.PI)})}
function hill(dt){const g=G.gm,z=HZ[g.zi];if(G.t>3&&(g.zt-=dt)<=0){g.zt=20;g.zi=(g.zi+1)%HZ.length;toast('The hill moved!');sfx(500,.2,'triangle')}
 const zz=HZ[g.zi];g.zm.position.x=g.zr.position.x=zz[0];g.zm.position.z=g.zr.position.z=zz[1];
 const ins=G.ents.filter(e=>hyp(e.x-zz[0],e.z-zz[1])<5);g.zm.material.color.setHex(ins.length>1?0xff5533:ins.length?0x39ff14:0xffd700);
 if(G.t>3&&ins.length==1){ins[0].hs+=dt;if(ins[0].hs>=45&&!G.over)fin()}
 for(const a of G.ents){a.sv-=dt;if(a.ds>0)for(const b of G.ents)if(b!=a&&b.sv<=0&&hyp(a.x-b.x,a.z-b.z)<1.3){const d=hyp(b.x-a.x,b.z-a.z)||1;b.vx+=(b.x-a.x)/d*11;b.vz+=(b.z-a.z)/d*11;b.jb=.35;b.sv=.7;a.vx*=.5;a.vz*=.5;sfx(160,.15,'square');if(a==G.me||b==G.me)shk(.4)}}}
function hBot(e,dt){const g=G.gm,D=DF[e.diff],zz=HZ[g.zi];let tx=zz[0],tz=zz[1],ds=0;const dz=hyp(e.x-zz[0],e.z-zz[1]);
 if(dz<4.5){let t=null,bd=4;for(const o of G.ents)if(o!=e){const d=hyp(o.x-e.x,o.z-e.z);if(d<bd){bd=d;t=o}}if(t){tx=t.x;tz=t.z;ds=bd<3&&e.dc<=0&&R()<D.j*dt*5}else{tx=zz[0]+Math.sin(G.t+e.slot)*1.5;tz=zz[1]}}
 stepBot(e,dt,tx,tz,ds)}
/* ----- mode flow ----- */
const _bot=bot;bot=function(e,dt){const g=G.gm;if(!g)return _bot(e,dt);if(g.k=='volley')vBot(e,dt);else if(g.k=='basket')bBot(e,dt);else if(g.k=='race')rBot(e,dt);else hBot(e,dt)};
function fin(){const g=G.gm;if(G.over)return;let w;
 if(g.k=='volley'||g.k=='basket'){const a=g.s[0],b=g.s[1];w=a==b?'draw':(G.ents.find(e=>e.team==(a>b?0:1))||G.me).id}
 else if(g.k=='race')w=rRank()[0].id;else{w=[...G.ents].sort((a,b)=>b.hs-a.hs)[0].id;G.pts+=Math.floor(G.me.hs/5)}end(w)}
function gmText(){const g=G.gm;if(g.k=='volley'||g.k=='basket')return 'BLUE '+g.s[0]+' – '+g.s[1]+' RED';
 if(g.k=='race')return rRank().slice(0,4).map((e,i)=>(i+1)+'. '+e.name).join('  ·  ');return[...G.ents].sort((a,b)=>b.hs-a.hs).slice(0,4).map((e,i)=>(i+1)+'. '+e.name+' '+e.hs.toFixed(0)+'s').join('  ·  ')}
function gmStep(dt){const g=G.gm;if(G.over)return;G.ents.forEach(e=>{e.sc=g.k=='hill'?e.hs:e.pr||0});
 if(G.t>3){if(g.k=='volley')volley(dt);else if(g.k=='basket')basket(dt);else if(g.k=='race')race(dt);else hill(dt);
  if(!G.over&&(g.k=='volley'||g.k=='basket')&&(g.s[0]>=GM[g.k].goal||g.s[1]>=GM[g.k].goal))fin();
  if(!G.over&&G.t>3+g.lim)fin()}
 else if(g.b)ballSync(g.b);act.x=0}
/* ---------- power-ups (Classic / FFA) ---------- */
const PUT={s:['Speed boost',0x00e5ff],sh:['Shield',0xffd700],dc:['Dash recharged',0xff5fa8],mg:['Orb magnet',0x39ff14]};
function puPlace(p){let x,z,n=0;do{x=(R()-.5)*50;z=(R()-.5)*50}while(hit(x,z)&&n++<30);p.k=Object.keys(PUT)[R()*4|0];p.m.material.color.setHex(PUT[p.k][1]);p.m.position.set(x,.9,z);p.m.visible=true;p.t=0}
function puStart(){G.pu=[];if(!PS('pu')||!G.on)return;for(let i=0;i<4;i++){const p={m:new THREE.Mesh(new THREE.OctahedronGeometry(.5),new THREE.MeshBasicMaterial({color:0xffffff})),t:0};eg.add(p.m);puPlace(p);G.pu.push(p)}}
function puGrant(k){const S=stat();S.pu++;qAdd('p',1);if(k=='s'){G.sm=1.35;G.fx.s=6}else if(k=='sh'){G.god=true;G.fx.sh=6}else if(k=='dc')G.me.dc=0;else G.fx.mg=8;toast(PUT[k][0]+'!');sfx(900,.1,'sine')}
function puStep(dt){const m=G.me,f=G.fx;if(!f)return;if(f.s>0&&(f.s-=dt)<=0)G.sm=1;if(f.sh>0&&(f.sh-=dt)<=0)G.god=false;
 if(f.mg>0){f.mg-=dt;for(const o of G.orbs)if(o.visible&&hyp(o.position.x-m.x,o.position.z-m.z)<10){const k=Math.min(1,dt*4);o.position.x+=(m.x-o.position.x)*k;o.position.z+=(m.z-o.position.z)*k}}
 for(const p of G.pu||[]){if(p.t>0){if((p.t-=dt)<=0)puPlace(p);continue}p.m.rotation.y+=dt*2;p.m.position.y=.9+Math.sin(G.t*3+p.m.position.x)*.15;if(!G.over&&hyp(p.m.position.x-m.x,p.m.position.z-m.z)<1.3){puGrant(p.k);p.m.visible=false;p.t=10}}}
/* ---------- trails (gem shop cosmetic) ---------- */
const TP=[],TCOL=[[],[0xff7a1a,0xffc400,0xff3d00],[0xbfe9ff,0xffffff,0x7cc8ff],[0xff3b3b,0xffa63b,0xfff23b,0x3bff6b,0x3bb8ff,0xa23bff],[0xb06bff,0xff6bd6,0xffffff,0x6b8bff]],TN5=['None','Flame','Frost','Rainbow','Galaxy'],TG=[0,3,3,6,10];let TM_,SG;
function trail(dt){const me=G.me;if(me&&P.trail&&PS('tr')){G.tt=(G.tt||0)-dt;if(G.tt<=0&&hyp(me.vx,me.vz)>3){G.tt=.035;TM_=TM_||TCOL.map(a=>a.map(c=>new THREE.MeshBasicMaterial({color:c})));SG=SG||new THREE.SphereGeometry(.14,6,5);const a=TM_[P.trail],m=new THREE.Mesh(SG,a[(G.tn=(G.tn||0)+1)%a.length]);m.position.set(me.x+(R()-.5)*.3,.25+R()*.5,me.z+(R()-.5)*.3);m.userData.l=.55;eg.add(m);TP.push(m)}}
 for(let i=TP.length-1;i>=0;i--){const m=TP[i];if((m.userData.l-=dt)<=0){eg.remove(m);TP.splice(i,1)}else m.scale.setScalar(m.userData.l/.55)}}
/* ---------- 4 new hats ---------- */
HT.push(6,7,8,9);HNm.push('Wizard','Headband','Cowboy','Bunny');HN.push('Wizard','Headband','Cowboy','Bunny');HC.push(150,60,120,180);
const _fig=fig;fig=function(sk,role,name,rl,pm){const g=_fig(sk,role,name,rl,pm),h=sk.hat;if(h>5){const Q=g.userData.Q,L=c=>new THREE.MeshLambertMaterial({color:c}),bx=(w,hh,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);o.castShadow=true;Q.hc.add(o)};
 bx(.5,.12,.5,L(sk.cs&&sk.cs.h!=null?sk.cs.h:0x2b1b0e),0,.26,-.02);
 if(h==6){const c=new THREE.Mesh(new THREE.ConeGeometry(.28,.6,8),L(0x5b3ea8));c.position.y=.62;Q.hc.add(c);bx(.72,.05,.72,L(0x4a3191),0,.3,0)}
 if(h==7){bx(.52,.1,.52,L(0xe53e3e),0,.2,0);bx(.12,.2,.08,L(0xe53e3e),.3,.12,-.1)}
 if(h==8){bx(.85,.05,.7,L(0x8b5a2b),0,.3,0);bx(.4,.25,.4,L(0x8b5a2b),0,.43,0)}
 if(h==9){bx(.12,.5,.1,L(0xffffff),-.14,.55,0);bx(.12,.5,.1,L(0xffffff),.14,.55,0)}}return g};
/* ---------- upd / hud / res hooks ---------- */
const _upd=upd;upd=function(dt){const g=G.gm;if(g&&g.k=='basket'&&act.d&&g.b.hold==G.me&&!G.over&&G.t>3){act.d=0;pass(G.me)}
 _upd(dt);if(!G.on)return;if(g){gmStep(dt)}else{act.x=0;if(!G.over)puStep(dt)}trail(dt)};
const _hud=hud;hud=function(){_hud();const g=G.gm,u=$('u5h');document.body.classList.toggle('u5b',!!(g&&g.k=='basket'));
 if(g){const t=Math.max(0,g.lim-Math.max(0,G.t-3));$('tm').textContent=mmss(t);let rl='',al='';
  if(g.k=='volley'||g.k=='basket'){rl='BLUE '+g.s[0]+' – '+g.s[1]+' RED';al='First to '+GM[g.k].goal+(g.k=='basket'?(g.b.hold==G.me?' · you have the ball: ACT shoot, DASH pass':''):'')}
  else if(g.k=='race'){const r=rRank();rl='Position '+(r.indexOf(G.me)+1)+'/'+r.length;al=G.me.fin?'Finished!':'Lap '+Math.min(g.laps,Math.floor(G.me.pr/6)+1)+'/'+g.laps+' · checkpoint '+(G.me.pr%6+1)+'/6'}
  else{const top=[...G.ents].sort((a,b)=>b.hs-a.hs)[0];rl='You '+G.me.hs.toFixed(0)+'s / 45s';al='Leader: '+top.name+' '+top.hs.toFixed(0)+'s · zone moves in '+Math.ceil(g.zt)+'s'}
  $('rl').textContent=rl;$('al').textContent=al;u.textContent='';return}
 const f=G.fx||{},a=[];if(f.s>0)a.push('Speed '+Math.ceil(f.s)+'s');if(f.sh>0)a.push('Shield '+Math.ceil(f.sh)+'s');if(f.mg>0)a.push('Magnet '+Math.ceil(f.mg)+'s');u.textContent=a.join(' · ')};
const _res=res;res=function(){if(!G.on||G.rec5)return _res.apply(this,arguments);G.rec5=1;const g=G.gm,won=G.w==G.me.id||(!g&&!G.ffa&&G.me.role==G.w),c0=P.coins,x0=P.xp||0,k=g?g.k:(G.ffa?'ffa':'classic');_res.apply(this,arguments);
 const S=stat();S.g[k]=(S.g[k]||0)+1;if(won)S.w[k]=(S.w[k]||0)+1;if(!g)S.o+=G.pts;else if(g.mp)S.p[k]=(S.p[k]||0)+g.mp;
 qDay();qAdd('g',1);if(won)qAdd('w',1);if(!g)qAdd('o',G.pts);else qAdd('t',g.k=='volley'||g.k=='basket'?g.mp:0);if(!P.q.m.includes(k))P.q.m.push(k);if(QP.some((q,i)=>P.q.ids.includes(i)&&q[0]=='m'))P.q.p.m=P.q.m.length;
 let x='';if(P.boost>0&&P.coins>c0){P.coins+=P.coins-c0;P.boost--;x=' · 2x coin boost!'}
 if(g){$('rt').textContent=g.k=='race'&&!won?'PLACE #'+(rRank().indexOf(G.me)+1):G.w=='draw'?'DRAW':won?'YOU WIN!':'YOU LOSE';$('rs').textContent=gmText()+' · +'+(P.coins-c0)+' coins'}
 $('rs').textContent+=' · +'+((P.xp||0)-x0)+' XP'+x;
 const nw=AC5.filter(a=>a[3](P)&&!(P.an=P.an||{})[a[0]]);nw.forEach(a=>P.an[a[0]]=1);if(nw.length)toast('Achievement: '+nw.map(a=>a[1]).join(', '));save();info()};
/* ---------- stats / quests / achievements / rewards ---------- */
const stat=(p=P)=>p.s5=p.s5||{g:{},w:{},o:0,pu:0,p:{}},S5=p=>p.s5||{g:{},w:{},o:0,pu:0,p:{}},tot=o=>Object.values(o).reduce((a,b)=>a+b,0);
const QP=[['g','Play 3 matches',3,40],['w','Win 2 matches',2,80],['o','Collect 15 orbs',15,50],['p','Grab 4 power-ups',4,50],['t','Score 6 points in Volleyball or Basketball',6,70],['m','Play 2 different gamemodes',2,60]];
function qDay(){const d=new Date().toDateString();if(P.q&&P.q.d==d)return;let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const pool=QP.map((_,i)=>i),ids=[];while(ids.length<3){h=(Math.imul(h,1103515245)+12345)>>>0;ids.push(pool.splice(h%pool.length,1)[0])}P.q={d,ids,p:{},c:{},m:[]};save()}
const qAdd=(t,n)=>{qDay();if(n&&P.q.ids.some(i=>QP[i][0]==t))P.q.p[t]=(P.q.p[t]||0)+n};
const AC5=[['fw','First Win','Win a match',p=>tot(S5(p).w)>=1,{c:25}],['v25','Veteran','Play 25 matches',p=>tot(S5(p).g)>=25,{c:100}],['w25','Champion','Win 25 matches',p=>tot(S5(p).w)>=25,{g:3}],['l10','Rising Star','Reach level 10',p=>lv(p)>=10,{g:2}],
 ['bb','Baller','Score 20 basketball points',p=>(S5(p).p.basket||0)>=20,{c:80}],['vb','Spiker','Win 15 volleyball points',p=>(S5(p).p.volley||0)>=15,{c:80}],['rc','Speedster','Win 3 Slide Races',p=>(S5(p).w.race||0)>=3,{g:1}],
 ['hl','King of the Hill','Win 3 Huss Hill games',p=>(S5(p).w.hill||0)>=3,{g:1}],['or','Collector','Collect 100 orbs',p=>S5(p).o>=100,{c:80}],['pw','Power Player','Grab 25 power-ups',p=>S5(p).pu>=25,{g:1}]];
const LR=l=>({c:30*l,g:l%5?0:2}),rtxt=r=>(r.c?'+'+r.c+' coins':'')+(r.c&&r.g?' ':'')+(r.g?'+'+r.g+' gems':''),give=r=>{P.coins+=r.c||0;P.gems=(P.gems||0)+(r.g||0);save();info()};
const goals=mk('<div class="panel wide"><h2>'+IC('star')+' Goals</h2><div class="row chips" id="gtabs"><button data-t="q" class="sel">Quests</button><button data-t="a">Achievements</button><button data-t="r">Level rewards</button><button data-t="k">Ranks</button><button data-t="s">Stats</button></div><div id="gcont"></div><button class="btn g" data-go="menu">Back</button></div>','goals','screen');
let gt='q';$('gtabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;gt=b.dataset.t;goalsUI()};
const kv=(a,b,t,fn,dis)=>{const d=document.createElement('div');d.className='kv g5';const s=document.createElement('span');s.textContent=a;d.appendChild(s);if(b!=null){const x=document.createElement('b');x.textContent=b;d.appendChild(x)}if(t){const x=document.createElement('button');x.className='btn'+(dis?' g':'');x.textContent=t;x.disabled=!!dis;x.onclick=fn;d.appendChild(x)}return d};
function goalsUI(){qDay();document.querySelectorAll('#gtabs button').forEach(b=>b.classList.toggle('sel',b.dataset.t==gt));const el=$('gcont');el.innerHTML='';const add=x=>el.appendChild(x);
 if(gt=='q'){P.q.ids.forEach(i=>{const[t,n,goal,rw]=QP[i],p=Math.min(goal,P.q.p[t]||0),c=P.q.c[t];add(kv(n+' ('+p+'/'+goal+')',null,c?'Claimed':p>=goal?'Claim +'+rw+'c':'…',()=>{P.q.c[t]=1;give({c:rw});if(P.q.ids.every(j=>P.q.c[QP[j][0]])&&!P.q.b){P.q.b=1;give({g:1});toast('All quests done: +1 gem!')}else toast('+'+rw+' coins');goalsUI()},c||p<goal))});
  const p=document.createElement('p');p.className='dim';p.textContent='Finish all 3 for a bonus gem. New quests every day.';add(p)}
 else if(gt=='a'){P.ac=P.ac||{};AC5.forEach(a=>{const ok=a[3](P),c=P.ac[a[0]];add(kv(a[1]+' — '+a[2],rtxt(a[4]),c?'Claimed':ok?'Claim':'Locked',()=>{P.ac[a[0]]=1;give(a[4]);goalsUI()},c||!ok))})}
 else if(gt=='r'){P.lr=P.lr||[];const l=lv(P);let cl2=[];for(let i=1;i<=l;i++)if(!P.lr.includes(i))cl2.push(i);
  if(cl2.length)add(kv('Claim all ready rewards ('+cl2.length+')',null,'Claim all',()=>{cl2.forEach(i=>{give(LR(i));P.lr.push(i)});toast('Rewards claimed!');goalsUI()}));
  cl2.slice(0,6).forEach(i=>add(kv('Level '+i,rtxt(LR(i)),'Claim',()=>{give(LR(i));P.lr.push(i);goalsUI()})));for(let i=l+1;i<l+4;i++)add(kv('Level '+i,rtxt(LR(i)),'Locked',null,1))}
 else if(gt=='k'){const u=U(),L=Object.keys(u).map(n=>({n,d:u[n].d})).filter(x=>x.d);if(P.guest)L.push({n:P.name,d:P});L.sort((a,b)=>(b.d.rp||0)-(a.d.rp||0)||(b.d.wins||0)-(a.d.wins||0));L.slice(0,10).forEach((x,i)=>add(kv((i+1)+'. '+x.n+(x.n==P.name?' (you)':''),'Lv '+lv(x.d)+' · '+(x.d.wins||0)+'W · '+(x.d.rp||0)+' RP')));const p=document.createElement('p');p.className='dim';p.textContent='Accounts on this device.';add(p)}
 else{const s=S5(P),G2=tot(s.g),W2=tot(s.w);[['Level',lv(P)+' ('+(P.xp||0)+' XP)'],['Gems',P.gems||0],['Matches (Update 5+)',G2],['Wins',W2],['Win rate',G2?Math.round(W2/G2*100)+'%':'–'],['Orbs',s.o],['Power-ups',s.pu]].forEach(x=>add(kv(x[0],x[1])));
  [['classic','Classic'],['ffa','Free For All'],...Object.entries(GM).map(([k,m])=>[k,m.n])].forEach(([k,n])=>add(kv(n,(s.w[k]||0)+' W / '+(s.g[k]||0)+' G')))}}
/* ---------- gem shop ---------- */
const gems=mk('<div class="panel"><h2>'+IC('gem')+' Gem shop</h2><p id="gmc" class="dim"></p><div id="gml" class="row"></div><button class="btn g" data-go="menu">Back</button></div>','gems','screen');
function gemUI(){const el=$('gml');el.innerHTML='';$('gmc').textContent='Gems: '+(P.gems||0)+' · earn them from quests, achievements, level rewards and wins';P.tro=P.tro||[0];
 const add=(t,fn,dis)=>{const b=document.createElement('button');b.className='btn'+(dis?' g':'');b.textContent=t;b.disabled=!!dis;b.onclick=()=>{fn();gemUI()};el.appendChild(b)},buy=(c,fn)=>{if((P.gems||0)<c)return toast('Not enough gems');P.gems-=c;fn();save();info()};
 TN5.forEach((n,i)=>{if(!i)return;const own=P.tro.includes(i);add('Trail: '+n+(own?(P.trail==i?' ✓':''):' — '+TG[i]+' gems'),()=>own?(P.trail=P.trail==i?0:i,save()):buy(TG[i],()=>{P.tro.push(i);P.trail=i}),0)});
 add('2x coins for 3 matches — 4 gems'+(P.boost?' ('+P.boost+' left)':''),()=>buy(4,()=>P.boost=(P.boost||0)+3));add('Exchange 1 gem → 150 coins',()=>buy(1,()=>P.coins+=150),(P.gems||0)<1)}
/* ---------- What's new + menu buttons ---------- */
const NEW=['4 real GAMEMODES: Volleyball, Basketball, Slide Race, Huss Hill (pick them under Mode, vs bots)','Custom match timer: presets or any time from 0:10 to 15:00','Goals hub: daily Quests, Achievements, Level rewards, Ranks and Stats','Gem shop: Trails (Flame, Frost, Rainbow, Galaxy), 2x coin boost, gem exchange','Power-ups in Classic and FFA: Speed, Shield, Dash recharge, Orb magnet','4 new hats: Wizard, Headband, Cowboy, Bunny','Insane bot difficulty','Fixed: settings screen now shows your real values'];
const wn=mk('<div class="panel"><h2>'+IC('book')+' Update 5</h2>'+NEW.map(n=>'<p class="g5p">'+IC('check')+' '+n+'</p>').join('')+'<button class="btn" id="wnx">Let\'s go</button></div>','wn','screen');$('wnx').onclick=()=>show('menu');
const gr=document.querySelector('#menu .grid');[['goals','star','Goals'],['gems','gem','Gem shop'],['wn','book','What\'s new']].forEach(([g,i,t])=>{const b=document.createElement('button');b.className='btn g';b.dataset.go=g;b.innerHTML=IC(i)+' '+t;gr.appendChild(b)});
const _hook=hook;hook=function(g){_hook(g);if(g=='goals')goalsUI();if(g=='gems')gemUI();if(g=='play')setT(P.set.mt||0)};
mk('<div id="u5h"></div>','u5hud');
const _u3=window.u3in;window.u3in=function(){_u3&&_u3();qDay();setT(P.set.mt||0);if(!P.v5){P.v5=1;save();show('wn')}};
/* ---------- admin commands ---------- */
Object.assign(CM,{timer:s=>{s=+s;if(!(s>=10&&s<=900))return 'timer <10-900 seconds>';setT(s);if(G.on&&G.gm)G.gm.lim=s;else if(G.on&&!G.on_)G.dur=s;return 'timer '+mmss(s)},power:k=>{if(!G.on||G.gm)return 'classic/ffa match only';k=k||'s';if(!PUT[k])return 'power <s|sh|dc|mg>';puGrant(k);return 'ok'},ball:()=>{if(!G.gm||!G.gm.b)return 'volleyball/basketball only';G.gm.k=='volley'?vReset(0):bReset(0);return 'ball reset'},win:()=>{if(!G.on||!G.gm||G.over)return 'gamemode match only';G.gm.s=[1,0];if(G.gm.k=='race')G.me.fin=1;else if(G.gm.k=='hill')G.me.hs=999;end(G.me.id);return 'ok'}});
const _ct=CM.time;CM.time=s=>G.on&&G.gm?(G.t=3+G.gm.lim-Math.max(1,+s||10),'ok'):_ct(s);
})();
