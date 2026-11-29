// Update 2 extras: roles, Lua console (Jerron only), shop, friends/gifts, daily gift, account
const RL=()=>JSON.parse(localStorage.getItem('jv_roles')||'{}'),roleOf=n=>RL()[String(n).toLowerCase()],isJ=()=>P&&!P.guest&&P.name.toLowerCase()=='jerron',isAdm=()=>P&&(isJ()||(roleOf(P.name)||{}).r=='Admin'),isCmd=()=>isAdm()||(P&&!!P.prem);
function rl2(){const r=roleOf(P.name),b=$('rb');b.textContent=r?'['+r.r+']':'';b.style.background=r?`linear-gradient(90deg,${r.c},${r.c2||r.c})`:'';b.style.webkitBackgroundClip=b.style.backgroundClip='text';b.style.color=r?'transparent':'';$('badm').style.display=isAdm()?'':'none'}
function hook(g){if(g=='shop')shop();if(g=='fr')frUI();if(g=='adm')admUI();window.h3&&h3(g)}
const HN=['None','Cap','Top hat','Crown','Horns','Halo'],HC=[0,0,80,200,120,150];
function shop(){const el=$('shl');el.innerHTML='<p style="width:100%">Coins: '+P.coins+'</p>';const add=(t,c,fn)=>{c=P.prem?Math.ceil(c/2):c;const b=document.createElement('button');b.className='btn g';b.textContent=t+' — '+c+'c';b.onclick=()=>{if(P.coins<c)return toast('Not enough coins');P.coins-=c;fn();save();info();shop()};el.appendChild(b)};
 [['s','Speed'],['d','Dash cooldown']].forEach(([k,n])=>{const l=P.up[k];if(l<5)add(n+' Lv'+l+'→'+(l+1),60*(l+1),()=>P.up[k]++);else el.insertAdjacentHTML('beforeend','<p>'+n+' MAX</p>')});
 HN.forEach((n,i)=>{if(!P.own.includes(i))add('Hat: '+n,HC[i],()=>P.own.push(i))})}
$('gift').onclick=()=>{const t=new Date().toDateString(),y=new Date(Date.now()-864e5).toDateString();if(P.gd==t)return toast('Come back tomorrow!');P.st=P.gd==y?(P.st||0)+1:1;P.gd=t;const c=25+10*Math.min(P.st,7);P.coins+=c;save();info();toast('Daily gift: +'+c+' coins (day '+P.st+')')};
// Friends + gifts: direct peer-to-peer (both players must be online)
let ib;function inbox(){if(ib||P.guest||!Net.ok())return;try{ib=new Peer('jv26u-'+P.name.toLowerCase()+'-'+P.tag);ib.on('connection',c=>c.on('data',m=>{if(m.t=='gift'&&m.n>0&&m.n<=100){P.coins+=m.n;save();info();toast(m.f+' sent you '+m.n+' coins!')}}));ib.on('error',()=>{})}catch(e){}}
const fcon=(f,cb)=>new Promise(r=>{if(!ib||ib.destroyed)return r(0);const c=ib.connect('jv26u-'+f.replace('#','-').toLowerCase()),t=setTimeout(()=>{r(0);try{c.close()}catch(e){}},3500);c.on('open',()=>{clearTimeout(t);cb&&cb(c);r(c)});c.on('error',()=>r(0))});
function frUI(){$('mt').textContent=P.name+'#'+P.tag;const el=$('frl');el.innerHTML='';P.friends.forEach(f=>{const d=document.createElement('div');d.className='row';d.innerHTML='<span>⚪ '+f+'</span>';const g=document.createElement('button');g.className='btn g';g.textContent='Gift 10';
 g.onclick=async()=>{if(P.coins<10)return toast('Not enough coins');const c=await fcon(f,c=>c.send({t:'gift',n:10,f:P.name}));if(c){P.coins-=10;save();info();toast('Gift sent!');setTimeout(()=>c.close(),500)}else toast(f+' is offline')};
 const x=document.createElement('button');x.className='btn g';x.textContent='✕';x.onclick=()=>{P.friends=P.friends.filter(y=>y!=f);save();frUI()};d.append(g,x);el.appendChild(d);fcon(f).then(c=>{if(c){d.firstChild.textContent='🟢 '+f;c.close()}})})}
$('fadd').onclick=()=>{const v=$('fin').value.trim();if(!/^\w{3,12}#\d{4}$/.test(v))return toast('Format: Name#1234');if(!P.friends.includes(v))P.friends.push(v);save();$('fin').value='';frUI()};
// Account
$('cp').onclick=async()=>{const u=U(),a=u[P.name],o=$('ao').value,n=$('an').value;if(P.guest||!a)return toast('Guests have no password');if(!(a.s?await kd(o,a.s)==a.h:await hs(o)==a.h))return toast('Old password wrong');if(n.length<6)return toast('New password: 6+');a.s=salt();a.h=await kd(n,a.s);localStorage.setItem('jv_users',JSON.stringify(u));$('ao').value=$('an').value='';toast('Password changed')};
$('del').onclick=()=>{if(!confirm('Delete this account?'))return;const u=U();delete u[P.name];localStorage.setItem('jv_users',JSON.stringify(u));localStorage.removeItem('jv_s');P=0;show('login')};
// Admin console: every command acts on real game state (live match, saves, chat), not just labels.
// NOTE: with no server, "admin" = this device's account (Jerron or Admin role). Effects reach other players only through the match/chat connection.
const SR=f=>{const x=RL();f(x);localStorage.setItem('jv_roles',JSON.stringify(x));return 'ok'};
const uk=n=>Object.keys(U()).find(z=>z.toLowerCase()==String(n).toLowerCase());
const ent=n=>G.on&&G.ents.find(e=>e.name.toLowerCase()==String(n).toLowerCase()||(n=='me'&&e==G.me));
const CM={
 help:()=>'Commands: '+Object.keys(CM).join(', '),
 players:()=>G.on?G.ents.map(e=>e.name+'('+e.role+(e.out?',out':'')+')').join(', '):Object.keys(U()).join(', '),
 role:(n,r,c,c2)=>n&&r?SR(x=>x[n.toLowerCase()]={r,c:c||'#fff',c2:c2||''}):'role <name> <Title> [#c1] [#c2]',
 unrole:n=>SR(x=>delete x[String(n).toLowerCase()]),
 coins(n,a){a=+a;if(!n||isNaN(a))return 'coins <name> <amount>';if(P.name.toLowerCase()==n.toLowerCase()){P.coins+=a;save();info();return 'ok'}const u=U(),k=uk(n);if(!k)return 'no such account on this device';u[k].d.coins+=a;localStorage.setItem('jv_users',JSON.stringify(u));return 'ok'},
 premium(n,v='1'){const u=U(),k=uk(n||P.name);if(P.name.toLowerCase()==String(n||P.name).toLowerCase()){P.prem=+v;save();info();return 'ok'}if(!k)return 'no such account';u[k].d.prem=+v;localStorage.setItem('jv_users',JSON.stringify(u));return 'ok'},
 speed(x){if(!G.on)return 'not in a match';G.sm=Math.max(.2,Math.min(4,+x||1));return 'speed x'+G.sm},
 god(){if(!G.on)return 'not in a match';G.god=!G.god;return 'god '+(G.god?'ON':'OFF')},
 tp(a,b){if(!G.on)return 'not in a match';const m=G.me;if(b!=null&&!isNaN(+a)){m.x=+a;m.z=+b}else{const e=ent(a);if(!e)return 'no such player';m.x=e.x+1;m.z=e.z}collide(m);return 'ok'},
 tag(n){if(!G.on)return 'not in a match';const e=ent(n);if(!e)return 'no such player';if(G.ffa){if(e.role=='tagger')return 'already IT';ev('it',e.id,'')}else{if(e.role!='runner')return 'not a runner';ev('tag',e.id,'Admin')}return 'ok'},
 revive(n){if(!G.on||G.ffa)return 'needs a classic match';const l=n=='all'?G.ents:[ent(n)];let c=0;l.forEach(e=>{if(e&&e.out&&e.dn>0){ev('rv',e.id,'Admin');c++}});return c+' revived'},
 end(){if(!G.on)return 'not in a match';if(G.on_&&!G.host)return 'only the room host can end an online match';end(G.ffa?ffaWin():'runner');return 'ended'},
 time(s){if(!G.on||G.on_)return 'offline matches only';G.t=3+G.dur-Math.max(1,+s||10);return 'ok'},
 kick(n){if(!Net.host)return 'only the room host can kick';const r=Net.ro.find(x=>x.name.toLowerCase()==String(n).toLowerCase());if(!r||r.id==Net.id)return 'no such player';Net.bc({t:'kick',id:r.id});const c=Net.cs.find(x=>x.peer==r.id);setTimeout(()=>c&&c.close(),300);return 'kicked '+r.name},
 announce(...t){const m=t.join(' ');if(!m)return 'announce <text>';window.Chat&&Chat.say(m,1);toast('Announcement: '+m);return 'sent'}};
function runCmd(l){const a=l.trim().replace(/^\//,'').split(/\s+/),c=(a.shift()||'').toLowerCase();if(!CM[c])return 'Unknown command. Try help';try{return String(CM[c](...a))}catch(e){return 'Error: '+e.message}}
const API={role:(n,r,c,c2)=>CM.role(n,r,c,c2),unrole:CM.unrole,coins:CM.coins,cmd:runCmd};
function admOut(t){const o=$('lo');o.textContent+='\n'+t;o.scrollTop=1e9}
async function admUI(){const u=U(),r=RL();$('aul').textContent=Object.keys(u).map(n=>n+(r[n.toLowerCase()]?' ['+r[n.toLowerCase()].r+']':'')).join(', ')||'(no accounts)';$('lw').style.display=isJ()?'':'none';
 if(isJ()&&!window.fengari)try{await ld(['https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js','https://unpkg.com/fengari-web@0.1.4/dist/fengari-web.js'])}catch(e){admOut('Lua engine unavailable (console commands still work)')}}
$('ar').onclick=()=>{const v=$('ac').value;if(!isCmd()||!v)return;admOut('> '+v);admOut(runCmd(v));$('ac').value='';admUI();rl2();setPrev()};$('ac').onkeydown=e=>{if(e.key=='Enter')$('ar').onclick()};
$('abk').onclick=()=>show(sf=='pause'?'pause':'menu');
$('lr').onclick=()=>{if(!isJ())return;const F=window.fengari;if(!F)return admOut('Lua engine not loaded');const{lua:l,lauxlib:a,lualib:b,interop:i,to_luastring:s}=F,L=a.luaL_newstate();b.luaL_openlibs(L);i.push(L,API);l.lua_setglobal(L,s('jv'));i.push(L,API);l.lua_setglobal(L,s('js'));
 const r=a.luaL_dostring(L,s($('lc').value));admOut(r?'Lua error: '+l.lua_tojsstring(L,-1):'Lua done');admUI();rl2();setPrev()};
