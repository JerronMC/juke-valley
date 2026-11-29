// Update 4: new maps, level/XP/gems, online counter, in-game chat + admin button, friends 2.0, Lua "js" helper, tutorial, ankle breaker, soft-body physics
(()=>{
const IC=n=>'<svg class="ic"><use href="#i-'+n+'"/></svg>',lv=p=>1+Math.floor(Math.sqrt((p.xp||0)/40)),xpFor=l=>(l-1)*(l-1)*40;
const mk=(h,id,cls)=>{const d=document.createElement('div');if(id)d.id=id;if(cls)d.className=cls;d.innerHTML=h;document.body.appendChild(d);return d};
/* ---- 5 new maps ---- */
Object.assign(MAPS,{
 huss:{n:'Huss Valley',sky:0xffc48a,gr:0x6aa84f,dec:'tree',ob:'ruin',cnt:20,sd:31,wc:0x8d6e63},
 volley:{n:'Volleyball Valley',sky:0x9be7ff,gr:0xf0d58c,dec:'tree',ob:'crate',cnt:14,sd:41,wc:0xffffff,oc:0xff7a59},
 basket:{n:'Basketball Valley',sky:0x20263a,gr:0xc98b4b,dec:'',ob:'pillar',cnt:16,sd:51,grid:1,wc:0xe8e8e8,oc:0xe5601f},
 slide:{n:'Slide Slopes',sky:0xe3f6ff,gr:0xdbeeff,dec:'pine',ob:'ice',cnt:18,sd:61,wc:0x9fd0ff},
 candy:{n:'Candy Park',sky:0xffd1ec,gr:0xffa6d5,dec:'',ob:'crate',cnt:20,sd:71,wc:0xffffff,oc:0xff5fa8}});
/* ---- settings: everything free + new options ---- */
SO.free.push(...SO.prem.splice(0),['cf','Chat feed in match','c'],['abk','Ankle-breaker popups','c'],['lvb','Show level bar','c']);
Object.assign(PD,{cf:1,abk:1,lvb:1});
/* ---- status bar (level / coins / gems / online), refreshes every 5 s ---- */
const bar=mk('','u4bar');
function tick(){if(Chat.hub){Chat.on=Chat.cs.length+1;Chat.cs.forEach(c=>c.open&&c.send({t:'n',n:Chat.on}))}
 if(!P||!PS('lvb')){bar.innerHTML='';return}info();const l=lv(P),a=xpFor(l),b=xpFor(l+1),pc=Math.max(0,Math.min(100,((P.xp||0)-a)/(b-a)*100));
 bar.innerHTML='<b>Lv '+l+'</b><i class="xp"><u style="width:'+pc+'%"></u></i><span>'+IC('dot')+' '+P.coins+'</span><span>'+IC('gem')+' '+(P.gems||0)+'</span><span class="on">'+IC('dot')+' '+(Chat.on||(Chat.hc&&Chat.hc.open?1:0))+' online</span>'}
setInterval(tick,5000);setTimeout(tick,1500);
const _rx=Chat.rx;Chat.rx=function(m){if(m&&m.t=='n'){Chat.on=m.n;return}_rx.call(this,m)};
/* ---- XP, levels, rare gems ---- */
const _res=res;res=function(){if(!G.on)return _res.apply(this,arguments);const won=G.ffa?G.w==G.me.id:G.me.role==G.w,c0=P.coins,l0=lv(P);_res.apply(this,arguments);
 P.xp=(P.xp||0)+(won?60:25)+(Math.max(0,P.coins-c0)>>1);if(won&&Math.random()<.15){P.gems=(P.gems||0)+1;toast('Rare Gem found!')}else if(lv(P)>l0)toast('Level up! Lv '+lv(P));save();tick()};
/* ---- in-game chat + admin button ---- */
mk('<button id="gcb" class="gb">'+IC('chat')+'</button><button id="gab" class="gb" style="display:none">'+IC('shield')+'</button><div id="gfeed"></div><div id="gin" style="display:none"><input id="gci" maxlength="140" placeholder="Message…" autocomplete="off"><button id="gcs" class="btn">Send</button></div>','u4hud');
const feed=o=>{if(!PS('cf')||!G.on||Chat.mutes.has(String(o.n).toLowerCase()))return;const f=$('gfeed'),d=document.createElement('div');d.textContent=(o.a?'ANNOUNCE · ':'')+o.n+': '+o.m;f.appendChild(d);while(f.children.length>5)f.firstChild.remove();setTimeout(()=>d.remove(),12000)};
const _add=Chat.add;Chat.add=function(o,q){_add.call(this,o,q);if(!q)feed(o)};
const gin=$('gin'),gci=$('gci');
$('gcb').onclick=()=>{const o=gin.style.display=='none';gin.style.display=o?'flex':'none';if(o)gci.focus();else gci.blur()};
const gsend=()=>{const v=gci.value.trim();if(!v)return;gci.value='';if(v[0]=='/'&&isCmd()){feed({n:'Console',m:runCmd(v)});return}Chat.say(v)};
$('gcs').onclick=gsend;['keydown','keyup','keypress'].forEach(t=>gci.addEventListener(t,e=>{e.stopPropagation();if(t=='keydown'){if(e.key=='Enter')gsend();if(e.key=='Escape'){gin.style.display='none';gci.blur()}}}));
$('gab').onclick=()=>{pause();$('padm').click()};
setInterval(()=>{const a=$('gab');if(a)a.style.display=isCmd()?'':'none'},1000);
/* ---- tutorial ---- */
const TUT=[['Move','WASD or the left stick to run. Drag the screen (or the mouse) to look around.'],['Roles','Blue runners avoid the red tagger. Tagged runners go down.'],['Dash','Shift or DASH: a diving burst. Land it and you roll out of it. Short cooldown.'],['Slide','Tap C or SLIDE while running: crouch, then slide. The faster you run, the longer you slide.'],['Ankle breaker','Cut hard right next to a tagger at full speed and they stumble.'],['Revive','Stand next to a downed runner for 2 seconds to bring them back.'],['Progress','Win for coins, XP and a rare chance at a Gem. Level and rank refresh every 5 seconds.']];
const tut=mk('','tut','screen');let ti=0;
function tutUI(){const t=TUT[ti];tut.innerHTML='<div class="panel"><h2>'+t[0]+'</h2><p>'+t[1]+'</p><p class="dim">'+(ti+1)+' / '+TUT.length+'</p><div class="row"><button class="btn g" id="tx">Skip</button><button class="btn" id="tn">'+(ti==TUT.length-1?'Done':'Next')+'</button></div></div>';$('tx').onclick=()=>show('menu');$('tn').onclick=()=>{if(ti>=TUT.length-1)return show('menu');ti++;tutUI()}}
const tb=document.createElement('button');tb.className='btn g';tb.id='tutb';tb.innerHTML=IC('book')+' Tutorial';tb.onclick=()=>{ti=0;tutUI();show('tut')};document.querySelector('#menu .grid').appendChild(tb);
/* ---- profiles + friends 2.0 ---- */
const prof=mk('','prof','screen');
function profile(full){const nm=full.split('#')[0],u=U(),k=Object.keys(u).find(z=>z.toLowerCase()==nm.toLowerCase()),d=k?u[k].d:(P.name.toLowerCase()==nm.toLowerCase()?P:null),r=roleOf(nm);
 const rows=d?[['Level',lv(d)],['Coins',d.coins||0],['Gems',d.gems||0],['Games',d.games||0],['Wins',d.wins||0],['Rank points',d.rp||0],['Premium',d.prem?'Yes':'No']]:[['Profile','Not saved on this device']];
 prof.innerHTML='<div class="panel"><h2>'+nm.replace(/</g,'')+(r?' <small style="color:'+(/^#[0-9a-f]{3,8}$/i.test(r.c)?r.c:'#fff')+'">['+String(r.r).replace(/</g,'')+']</small>':'')+'</h2>'+rows.map(x=>'<div class="kv"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'<button class="btn g" id="pcl">Back</button></div>';$('pcl').onclick=()=>{show('fr');frUI()};show('prof')}
window.frUI=function(){$('mt').textContent=P.name+'#'+P.tag;const el=$('frl');el.innerHTML='';
 const btn=(t,fn,c)=>{const b=document.createElement('button');b.className='btn '+(c||'g');b.innerHTML=t;b.onclick=fn;return b};
 const gift=async(f,n)=>{if(P.coins<n)return toast('Not enough coins');const c=await fcon(f,c=>c.send({t:'gift',n,f:P.name}));if(c){P.coins-=n;save();info();toast('Sent '+n+' coins');setTimeout(()=>c.close(),500)}else toast(f+' is offline')};
 P.friends.forEach(f=>{const d=document.createElement('div'),s=document.createElement('span');d.className='row fr';s.className='st';s.innerHTML=IC('dot')+' '+f.replace(/</g,'');
  d.append(s,btn(IC('gift')+' 10',()=>gift(f,10)),btn('50',()=>gift(f,50)),btn('100',()=>gift(f,100)),btn(IC('user')+' View',()=>profile(f)),btn(IC('close'),()=>{P.friends=P.friends.filter(y=>y!=f);save();frUI()}));el.appendChild(d);fcon(f).then(c=>{if(c){s.classList.add('on');c.close()}})});
 const h=document.createElement('p');h.className='dim';h.textContent='Players you can add';el.appendChild(h);
 const u=U(),list=[];Object.keys(u).forEach(k=>{if(k.toLowerCase()!=P.name.toLowerCase()&&u[k].d)list.push([k,k+'#'+u[k].d.tag])});
 Chat.log.forEach(o=>{const n=String(o.n||'');if(n&&n!=P.name&&n!='System'&&n!='Admin'&&!list.some(x=>x[0].toLowerCase()==n.toLowerCase()))list.push([n,null])});
 list.filter(x=>!x[1]||!P.friends.includes(x[1])).slice(0,12).forEach(([n,full])=>{const d=document.createElement('div'),s=document.createElement('span');d.className='row fr';s.innerHTML=IC('user')+' '+n.replace(/</g,'');d.append(s,btn(IC('user')+' View',()=>profile(full||n)));if(full)d.append(btn('+ Add',()=>{P.friends.push(full);save();frUI()},''));el.appendChild(d)});
 if(!list.length){const e=document.createElement('p');e.className='dim';e.textContent='Nobody yet. Open Global chat to meet players.';el.appendChild(e)}};
/* ---- admin: new commands + Lua "js" helper ---- */
const setU=(n,f)=>{if(P.name.toLowerCase()==String(n).toLowerCase()){f(P);save();info();tick();return 'ok'}const u=U(),k=uk(n);if(!k)return 'no such account on this device';f(u[k].d);localStorage.setItem('jv_users',JSON.stringify(u));return 'ok'};
Object.assign(CM,{level:(n,a)=>setU(n,p=>p.xp=xpFor(Math.max(1,+a||1))),gems:(n,a)=>setU(n,p=>p.gems=(p.gems||0)+(+a||0)),admin:n=>CM.role(n,'Admin','#ff4d4d','#ff9f1c')});
Object.assign(API,{coin:(n,a)=>CM.coins(n,a),level:CM.level,gem:CM.gems,premium:CM.premium,admin:CM.admin});window.js=API;
const _run=runCmd,RESTRICT=['role','unrole','premium','admin','announce','kick'];
runCmd=function(l){const a=l.trim().replace(/^\//,'').split(/\s+/),c=(a[0]||'').toLowerCase();if(!isAdm()){if(RESTRICT.includes(c))return 'Admin role required for '+c;if(['coins','level','gems'].includes(c)&&a[1]&&a[1].toLowerCase()!=P.name.toLowerCase())return 'Premium commands only affect your own account'}return _run(l)};
function luaHelper(){const w=$('lw');if(!w||$('lhp'))return;const d=document.createElement('div');d.id='lhp';d.className='row';
 d.innerHTML='<b class="dim">Lua helper</b><select id="lhf"><option>coin</option><option>level</option><option>gem</option><option>premium</option><option>admin</option></select><input id="lhn" placeholder="user"><input id="lha" placeholder="amount" size="6"><button class="btn g" id="lhi">Insert</button>';w.prepend(d);
 $('lhi').onclick=()=>{const f=$('lhf').value,n=($('lhn').value||P.name).replace(/["\\]/g,''),a=+$('lha').value||(f=='premium'?1:100);$('lc').value+=(($('lc').value&&!$('lc').value.endsWith('\n'))?'\n':'')+'js.'+f+'("'+n+'"'+(f=='admin'?'':', '+a)+')'}}
const _hook=hook;hook=function(g){_hook(g);if(g=='adm')luaHelper();if(g=='play'||g=='menu')tick()};
/* ---- soft-body physics + ankle breaker ---- */
const _upd=upd;upd=function(dt){_upd(dt);if(G.on&&!G.over)phys(dt)};
function phys(dt){const E=G.ents;
 for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(a.out||b.out||a.sl>0||b.sl>0)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(d<.85&&d>.001){const p=(.85-d)/2,nx=dx/d,nz=dz/d,A=!G.on_||a==G.me,B=!G.on_||b==G.me;if(A){a.x-=nx*p;a.z-=nz*p;a.vx-=nx*p*3;a.vz-=nz*p*3}if(B){b.x+=nx*p;b.z+=nz*p;b.vx+=nx*p*3;b.vz+=nz*p*3}}}
 if(G.on_)return;
 for(const e of E){if(e.role!='runner'||e.out||e.stun>0)continue;e.ac=(e.ac||0)-dt;e.at=(e.at||0)-dt;if(e.at>0)continue;e.at=.2;const sp=Math.hypot(e.vx,e.vz);if(sp<4.5){e.a0=null;continue}const a=Math.atan2(e.vx,e.vz);
  if(e.a0!=null&&e.ac<=0&&Math.abs(Math.atan2(Math.sin(a-e.a0),Math.cos(a-e.a0)))>1.3){const t=E.find(x=>x.role=='tagger'&&!x.out&&x.stun<=0&&Math.hypot(x.x-e.x,x.z-e.z)<2.6);if(t){t.stun=.9;e.ac=5;if(PS('abk'))toast(e.name+' broke '+t.name+"'s ankles!");sfx(520,.12,'triangle')}}e.a0=a}}
})();
