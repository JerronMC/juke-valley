'use strict';
// Update 3 features: settings (+20 premium), Customize controls, Premium, Global chat, Studio (skin + map)
const SO={free:[['s','Look sensitivity','r',.4,2,.1],['d','Camera distance','r',4,11,.5],['q','Graphics','s',[['Low',0],['Medium',1],['High',2]]],['v','View','s',[['Third person',0],['First person',1]]],['u','UI size','r',.7,1.5,.1],['h','Show hitbox','c'],['pcb','On-screen buttons on PC','c']],
 prem:[['fov','Field of view','r',50,100,1],['fps','FPS counter','c'],['cs','Camera smoothing','r',3,20,1],['iy','Invert Y look','c'],['sr','Shadow quality','s',[['Low',512],['Medium',1024],['High',2048]]],['rs','Render scale','r',.5,1.5,.1],['fog','Fog','c'],['tags','Name tags','c'],['rings','Team rings','c'],['hint','Hint text','c'],['shk','Screen shake','c'],['sv','SFX volume','r',0,1,.1],['cb','Colorblind team colors','c'],['xh','Crosshair','c'],['ho','HUD opacity','r',.3,1,.1],['mm','Minimap','c'],['ch','Camera height','r',-.5,2,.1],['as','Auto sprint','c'],['br','Brightness','r',.5,1.5,.1],['fc','Frame cap','s',[['Unlimited',0],['30 FPS',30],['60 FPS',60]]]]};
function setUI(){const el=$('sl');el.innerHTML='';const row=(o,pm)=>{const[k,n,t,a,b,c]=o,val=pm?(P.set[k]!=null?P.set[k]:PD[k]):P.set[k],l=document.createElement('label');l.innerHTML='<span>'+n+'</span>';let i;
  if(t=='r'){i=document.createElement('input');i.type='range';i.min=a;i.max=b;i.step=c;i.value=val}else if(t=='c'){i=document.createElement('input');i.type='checkbox';i.checked=!!val}
  else{i=document.createElement('select');a.forEach(([x,v])=>{const op=document.createElement('option');op.textContent=x;op.value=v;i.appendChild(op)});i.value=val}
  i.oninput=i.onchange=()=>{P.set[k]=t=='c'?+i.checked:+i.value;save();ui();quality()};l.appendChild(i);if(pm&&!P.prem)l.classList.add('lock');el.appendChild(l)};
 SO.free.forEach(o=>row(o));const h=document.createElement('h3');h.textContent=P.prem?'★ Premium settings (20)':'🔒 Premium settings (20) — unlock in ★ Premium';el.appendChild(h);SO.prem.forEach(o=>row(o,1))}
$('sb').onclick=()=>show(sf);
/* ---------- Customize controls: position, size, behavior, keybind, add buttons ---------- */
const AN={j:'JUKE',d:'DASH',r:'ROLL',s:'SPRINT',p:'II'},DU={jz:{x:.13,y:.74,s:1},j:{x:.9,y:.78,s:1,a:'j',k:' ',b:'tap'},d:{x:.78,y:.86,s:1,a:'d',k:'shift',b:'tap'},r:{x:.66,y:.88,s:.9,a:'r',k:'r',b:'tap'},s:{x:.92,y:.56,s:.9,a:'s',k:'control',b:'hold'},p:{x:.955,y:.08,s:.55,a:'p',k:'p',b:'tap'}};
window.UIg=()=>{const o=(P&&P.ui)||{},r={};for(const k in DU)r[k]={...DU[k],...o[k]};for(const k in o)if(!DU[k])r[k]={x:.5,y:.5,s:1,b:'tap',a:'j',...o[k]};return r};
const kn=k=>k==' '?'Space':k?k[0].toUpperCase()+k.slice(1):'–',isEd=()=>document.body.classList.contains('ed'),setUi=(id,p)=>{P.ui[id]={...(P.ui[id]||{}),...p};save()};
window.fire=(it,d)=>{if(!it)return;const a=it.a,b=it.b||'tap';if(a=='p'){if(d)pause();return}if(a=='s'){if(b=='hold')sprT=d?1:0;else if(d)sprT=!sprT;return}if(b=='hold'){hold[a]=d?1:0;if(d)act[a]=1}else if(d)act[a]=1};
window.kx=(k,d)=>{if(!document.body.classList.contains('ing'))return false;let h=false;const L=UIg();for(const id in L){const it=L[id];if(it.k&&it.k==k&&it.a){fire(it,d);h=true}}return h};
const ed_={id:null,drag:0};
function place(id,el){const it=UIg()[id];el.style.left=it.x*100+'%';el.style.top=it.y*100+'%';el.style.setProperty('--s',it.s)}
function edDown(id,el,e){e.preventDefault();ed_.id=id;ed_.drag=1;try{el.setPointerCapture(e.pointerId)}catch(x){}edSync()}
function edMove(id,el,e){if(!isEd()||!ed_.drag||ed_.id!=id)return;const x=Math.max(.03,Math.min(.97,e.clientX/innerWidth)),y=Math.max(.06,Math.min(.95,e.clientY/innerHeight));setUi(id,{x,y});place(id,el)}
window.ctlBuild=()=>{if(!P)return;const c=$('ctl'),L=UIg();c.querySelectorAll('.cb').forEach(b=>b.remove());const jz=$('jz');
 if(!jz._w){jz._w=1;jz.addEventListener('pointerdown',e=>{if(isEd())edDown('jz',jz,e)});jz.addEventListener('pointermove',e=>edMove('jz',jz,e));jz.addEventListener('pointerup',()=>ed_.drag=0)}
 for(const id in L){const it=L[id];let el=jz;if(id!='jz'){el=document.createElement('button');el.className='cb a-'+it.a;el.dataset.id=id;el.innerHTML=(it.l||AN[it.a]||'?')+(it.k?'<small>'+kn(it.k)+'</small>':'');c.appendChild(el);
   el.addEventListener('pointerdown',e=>{e.preventDefault();if(isEd())return edDown(id,el,e);try{el.setPointerCapture(e.pointerId)}catch(x){}el.classList.add('dn');fire(UIg()[id],1)});
   const up=()=>{if(isEd()){ed_.drag=0;return}el.classList.remove('dn');fire(UIg()[id],0)};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointermove',e=>edMove(id,el,e))}
  place(id,el);el.classList.toggle('hid',it.v===0)}edSync()};
function edSync(){const id=ed_.id,L=UIg(),it=id&&L[id];document.querySelectorAll('#ctl .cb,#jz').forEach(b=>b.classList.toggle('pick',(b.dataset.id||'jz')==id));
 $('cn1').textContent=it?'Editing: '+(id=='jz'?'Joystick':it.l||AN[it.a])+(DU[id]?'':' (custom)'):'Drag a control to move it · tap to select';
 if(it){$('cz').value=it.s;$('cbh').value=it.b||'tap';$('ck').textContent='Key: '+kn(it.k);$('cv2').checked=it.v!==0}
 [$('cbh'),$('ck')].forEach(x=>x.disabled=!it||id=='jz')}
$('scu').onclick=()=>{ed_.id=null;show('cust');ctlBuild()};
$('cz').oninput=()=>{const id=ed_.id;if(!id)return;setUi(id,{s:+$('cz').value});ctlBuild()};
$('cbh').onchange=()=>ed_.id&&setUi(ed_.id,{b:$('cbh').value});
$('cv2').onchange=()=>{if(ed_.id){setUi(ed_.id,{v:+$('cv2').checked});ctlBuild()}};
$('ck').onclick=()=>{const id=ed_.id;if(!id||id=='jz')return;$('ck').textContent='Press a key… (Esc clears)';window.keyCap=e=>{e.preventDefault();const k=e.key.toLowerCase();setUi(id,{k:k=='escape'?'':k});window.keyCap=null;ctlBuild();return true};};
$('cad').onclick=()=>{const a=$('cadd').value,id='c'+(Date.now()%1e7);P.ui[id]={x:.5,y:.5,s:1,a,k:'',b:a=='s'?'hold':'tap'};save();ed_.id=id;ctlBuild()};
$('cdel').onclick=()=>{const id=ed_.id;if(!id||id=='jz')return;if(DU[id])setUi(id,{v:0});else delete P.ui[id];save();ed_.id=null;ctlBuild()};
$('crs').onclick=()=>{P.ui={};save();ed_.id=null;ctlBuild()};$('cdn').onclick=()=>{ed_.id=null;show('set')};
window.ctlCd=m=>{for(const b of $('ctl').children){if(!b.dataset.id)continue;const a=b.className.match(/a-(\w)/)[1];b.style.setProperty('--c',a=='j'?Math.max(0,m.jc/3):a=='d'?Math.max(0,m.dc/5):a=='r'?Math.max(0,m.rc/4):0);b.style.visibility=a=='j'&&m.role!='runner'?'hidden':'';if(a=='s')b.classList.toggle('on',!!sprT)}};
/* ---------- minimap ---------- */
window.mmDraw=()=>{const c=$('mm');if(!PS('mm')){c.style.display='none';return}c.style.display='block';const x=c.getContext('2d'),w=c.width,k=w/(H*2+4),hx=r=>'#'+tc(r).toString(16).padStart(6,'0');x.clearRect(0,0,w,w);x.fillStyle='#0009';x.fillRect(0,0,w,w);x.fillStyle='#fff5';cols.forEach(b=>x.fillRect((b.x-b.w+H+2)*k,(b.z-b.d+H+2)*k,b.w*2*k,b.d*2*k));
 G.ents.forEach(e=>{x.fillStyle=e.out?'#888':hx(e.role);x.beginPath();x.arc((e.x+H+2)*k,(e.z+H+2)*k,e==G.me?4:3,0,7);x.fill();if(e==G.me){x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke()}})};
/* ---------- Premium ---------- */
const PRICE=2500,PERKS=['20 extra settings: FOV, minimap, FPS counter, brightness, shadows, crosshair, colorblind mode…','Studio: design your own maps and skins','2× coins from every match','★ Premium name tag in matches & chat badge','Your custom maps work in Friends rooms'];
function premUI(){$('pl').innerHTML=PERKS.map(p=>'<p>✔ '+p+'</p>').join('')+'<p class="dim">Your coins: '+P.coins+'</p>';const b=$('pb');b.textContent=P.prem?'★ You are Premium':'Unlock — '+PRICE+' coins';b.disabled=!!P.prem}
$('pb').onclick=()=>{if(P.prem)return;if(P.coins<PRICE)return toast('Need '+PRICE+' coins');P.coins-=PRICE;P.prem=1;save();info();premUI();ui();quality();setPrev();toast('Welcome to Premium ★')};
const needPrem=()=>{if(P.prem)return false;toast('Premium required');hook('prem');show('prem');return true};
/* ---------- Studio: skin ---------- */
$('tsk').onclick=()=>{if(needPrem())return;sksUI();show('sks')};$('tmp').onclick=()=>{if(needPrem())return;loadM();show('mps')};
const hx6=n=>'#'+n.toString(16).padStart(6,'0'),px6=s=>parseInt(s.slice(1),16);
function sksUI(){const el=$('skl'),cs=P.skin.cs||{};el.innerHTML='';[['t','Skin',TN[P.skin.tone]],['h','Hair',0x2b1b0e],['p','Pants',PN[P.skin.pants]],['f','Shoes',0x1a1a1a],['a','Accent / gloves',AC[P.skin.acc]]].forEach(([k,n,d])=>{const l=document.createElement('label'),i=document.createElement('input');l.innerHTML='<span>'+n+'</span>';i.type='color';i.value=hx6(cs[k]!=null?cs[k]:d);i.oninput=()=>{P.skin.cs=P.skin.cs||{};P.skin.cs[k]=px6(i.value);save();setPrev()};l.appendChild(i);el.appendChild(l)})}
$('skr').onclick=()=>{delete P.skin.cs;save();setPrev();sksUI()};
/* ---------- Studio: map ---------- */
let ms={n:'',sky:0x8fd3ff,gr:0x58b368,obs:[]};
function drawM(){const c=$('mpc'),x=c.getContext('2d'),k=c.width/60;x.fillStyle=hx6(ms.gr);x.fillRect(0,0,c.width,c.width);x.strokeStyle='#0002';for(let i=0;i<=60;i+=2){x.beginPath();x.moveTo(i*k,0);x.lineTo(i*k,c.width);x.moveTo(0,i*k);x.lineTo(c.width,i*k);x.stroke()}
 x.fillStyle='#fff3';x.beginPath();x.arc(c.width/2,c.width/2,5*k,0,7);x.fill();x.strokeStyle='#000b';ms.obs.forEach(o=>{x.fillStyle=hx6(o[5]);x.fillRect((o[0]+30-o[2]/2)*k,(o[1]+30-o[3]/2)*k,o[2]*k,o[3]*k);x.strokeRect((o[0]+30-o[2]/2)*k,(o[1]+30-o[3]/2)*k,o[2]*k,o[3]*k)})}
$('mpc').onpointerdown=e=>{e.preventDefault();const r=$('mpc').getBoundingClientRect(),wx=(e.clientX-r.left)/r.width*60-30,wz=(e.clientY-r.top)/r.height*60-30;
 if($('mt1').value=='1'){ms.obs=ms.obs.filter(o=>!(Math.abs(wx-o[0])<=o[2]/2&&Math.abs(wz-o[1])<=o[3]/2))}
 else{const w=+$('mw').value,d=+$('md').value,h=+$('mh').value,x=Math.max(-30+w/2,Math.min(30-w/2,Math.round(wx/2)*2)),z=Math.max(-30+d/2,Math.min(30-d/2,Math.round(wz/2)*2));
  if(Math.hypot(x,z)<5)return toast('Keep the spawn area clear');if(ms.obs.length>=80)return toast('Max 80 blocks');if(!ms.obs.some(o=>o[0]==x&&o[1]==z&&o[2]==w&&o[3]==d))ms.obs.push([x,z,w,d,h,px6($('mc').value)])}drawM()};
$('msk').oninput=()=>{ms.sky=px6($('msk').value)};$('mg').oninput=()=>{ms.gr=px6($('mg').value);drawM()};$('mcl').onclick=()=>{ms.obs=[];drawM()};
function loadM(){const m=P.maps[+$('msl').value];ms=m?JSON.parse(JSON.stringify(m)):{n:'',sky:0x8fd3ff,gr:0x58b368,obs:[]};$('mn1').value=ms.n||'';$('msk').value=hx6(ms.sky);$('mg').value=hx6(ms.gr);drawM()}
$('mld').onclick=loadM;$('msl').onchange=loadM;
const saveM=()=>{const s=+$('msl').value;ms.n=$('mn1').value.trim()||'Map '+(s+1);P.maps[s]=JSON.parse(JSON.stringify(ms));save();return s};
$('msv').onclick=()=>{saveM();toast('Saved to slot '+(+$('msl').value+1))};
$('mts').onclick=()=>{const s=saveM();sel.map='c'+s;sel.mode='classic';fs();offline()};
/* ---------- Global chat (serverless: the first online player hosts a relay, others auto-reconnect/take over) ---------- */
window.Chat={p:null,hub:0,cs:[],hc:null,log:[],un:0,self:{},mutes:new Set(JSON.parse(localStorage.getItem('jv_mute')||'[]')),
 st(t){$('cst').textContent=t},
 kill(){try{this.p&&this.p.destroy()}catch(e){}this.p=null;this.cs=[];this.hc=null;this.hub=0},
 re(){this.kill();this.st('Reconnecting…');setTimeout(()=>this.start(),2000+Math.random()*4000)},
 start(){if(this.p||!Net.ok())return;const HUB='jv26-gchat',p=this.p=new Peer();let ok=0;this.st('Connecting…');
  p.on('open',()=>{if(this.p!==p)return;const c=this.hc=p.connect(HUB,{reliable:true}),t=setTimeout(()=>{if(!ok&&this.p===p)this.claim()},6000);c.on('open',()=>{ok=1;clearTimeout(t);this.st('Online')});c.on('data',m=>this.rx(m));c.on('close',()=>{if(this.p===p)this.re()})});
  p.on('error',e=>{if(this.p!==p)return;if(e.type=='peer-unavailable')this.claim();else if(!ok)this.re()})},
 claim(){this.kill();const HUB='jv26-gchat',h=this.p=new Peer(HUB);h.on('open',()=>{if(this.p===h){this.hub=1;this.st('Online (you are relaying the chat)')}});
  h.on('connection',c=>{this.cs.push(c);c.on('open',()=>c.send({t:'h',l:this.log}));c.on('data',m=>this.hrx(m,c));c.on('close',()=>this.cs=this.cs.filter(x=>x!=c))});h.on('error',()=>{if(this.p===h)this.re()})},
 hrx(m,c){if(!m||m.t!='c')return;const n=Date.now();if(c.lt&&n-c.lt<700)return;c.lt=n;const col=v=>/^#[0-9a-f]{3,8}$/i.test(v)?v:'#fff',r=m.r&&typeof m.r.r=='string'?{r:m.r.r.slice(0,10),c:col(m.r.c),c2:col(m.r.c2)}:null,
  o={t:'c',n:String(m.n||'?').slice(0,14),m:String(m.m||'').slice(0,140),r,a:m.a?1:0};if(!o.m.trim())return;this.add(o);this.cs.forEach(x=>x.open&&x.send(o))},
 rx(m){if(m.t=='h')(m.l||[]).forEach(o=>this.add(o,1));else if(m.t=='c')this.add(m)},
 say(text,a){const m={t:'c',n:P.name,m:text,r:roleOf(P.name),a:a&&isAdm()?1:0};if(this.hub)this.hrx(m,this.self);else if(this.hc&&this.hc.open)this.hc.send(m);else toast('Chat is offline')},
 add(o,q){this.log.push(o);if(this.log.length>60)this.log.shift();if($('chat').classList.contains('show'))this.line(o);else if(!q){this.un++;pbadge()}},
 line(o,sys){if(!sys&&this.mutes.has(String(o.n).toLowerCase()))return;const l=$('chl'),d=document.createElement('div');if(o.a)d.className='a';if(o.r){const b=document.createElement('b');b.textContent='['+o.r.r+'] ';b.style.color=o.r.c;d.appendChild(b)}const n=document.createElement('b');n.textContent=(o.a?'📢 ':'')+o.n+': ';d.append(n,document.createTextNode(o.m));l.appendChild(d);l.scrollTop=1e9}};
const pbadge=()=>{const b=$('cb2');b.style.display=Chat.un?'inline':'none';b.textContent=Chat.un};
function chatUI(){Chat.un=0;pbadge();$('chl').innerHTML='';Chat.log.forEach(o=>Chat.line(o));if(!Chat.p)Chat.start()}
function sendChat(){const v=$('ci').value.trim();if(!v)return;$('ci').value='';
 if(v[0]=='/'){const[c,...a]=v.slice(1).split(/\s+/);if(c=='mute'||c=='unmute'){const n=(a[0]||'').toLowerCase();if(n){Chat.mutes[c=='mute'?'add':'delete'](n);localStorage.setItem('jv_mute',JSON.stringify([...Chat.mutes]));Chat.line({n:'System',m:(c=='mute'?'Muted ':'Unmuted ')+n},1)}return}
  if(isAdm()){Chat.line({n:'Admin',m:runCmd(v)},1);return}}
 Chat.say(v)}
$('cs2').onclick=sendChat;$('ci').onkeydown=e=>{if(e.key=='Enter')sendChat()};
window.h3=g=>{if(g=='play')mapCards();if(g=='chat')chatUI();if(g=='prem')premUI()};
window.u3in=()=>{ctlBuild();Chat.start();pbadge()};
