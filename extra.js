// Update 2 extras: roles, Lua console (Jerron only), shop, friends/gifts, daily gift, account
const RL=()=>JSON.parse(localStorage.getItem('jv_roles')||'{}'),roleOf=n=>RL()[String(n).toLowerCase()],isJ=()=>P&&!P.guest&&P.name.toLowerCase()=='jerron',isAdm=()=>P&&(isJ()||(roleOf(P.name)||{}).r=='Admin');
function rl2(){const r=roleOf(P.name),b=$('rb');b.textContent=r?'['+r.r+']':'';b.style.background=r?`linear-gradient(90deg,${r.c},${r.c2||r.c})`:'';b.style.webkitBackgroundClip=b.style.backgroundClip='text';b.style.color=r?'transparent':'';$('badm').style.display=isAdm()?'':'none'}
function hook(g){if(g=='shop')shop();if(g=='fr')frUI();if(g=='adm')admUI()}
const HN=['None','Cap','Top hat','Crown','Horns','Halo'],HC=[0,0,80,200,120,150];
function shop(){const el=$('shl');el.innerHTML='<p style="width:100%">Coins: '+P.coins+'</p>';const add=(t,c,fn)=>{const b=document.createElement('button');b.className='btn g';b.textContent=t+' — '+c+'c';b.onclick=()=>{if(P.coins<c)return toast('Not enough coins');P.coins-=c;fn();save();info();shop()};el.appendChild(b)};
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
// Admin panel + Lua console (Jerron only)
const SR=(f)=>{const x=RL();f(x);localStorage.setItem('jv_roles',JSON.stringify(x));return 'ok'};
const API={role:(n,r,c,c2)=>SR(x=>x[String(n).toLowerCase()]={r:String(r),c:String(c||'#fff'),c2:c2?String(c2):''}),unrole:n=>SR(x=>delete x[String(n).toLowerCase()]),
 coins(n,a){const u=U(),k=Object.keys(u).find(z=>z.toLowerCase()==String(n).toLowerCase());if(!k)return 'no user';if(P.name==k){P.coins+=+a;save();info()}else{u[k].d.coins+=+a;localStorage.setItem('jv_users',JSON.stringify(u))}return 'ok'}};
async function admUI(){const u=U(),r=RL();$('aul').textContent=Object.keys(u).map(n=>n+(r[n.toLowerCase()]?' ['+r[n.toLowerCase()].r+']':'')).join(', ')||'(no accounts)';$('lw').style.display=isJ()?'':'none';
 if(isJ()&&!window.fengari)try{await ld(['https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js','https://unpkg.com/fengari-web@0.1.4/dist/fengari-web.js'])}catch(e){$('lo').textContent='Could not load Lua engine'}}
$('lr').onclick=()=>{if(!isJ())return $('lo').textContent='Only the username Jerron/jerron can run this (you are '+P.name+')';const code=$('lc').value,F=window.fengari;let out='',err='';
 if(F){try{const{lua:l,lauxlib:a,lualib:b,interop:i,to_luastring:s}=F,L=a.luaL_newstate();b.luaL_openlibs(L);i.push(L,API);l.lua_setglobal(L,s('jv'));if(a.luaL_dostring(L,s(code)))err=l.lua_tojsstring(L,-1);else out='Done (Lua)'}catch(e){err=String(e)}}else err='Lua engine not loaded';
 if(err){out='';for(const ln of code.split('\n')){const m=ln.match(/^\s*jv\.(\w+)\((.*)\)\s*;?\s*$/);if(!m||!API[m[1]])continue;try{out+=m[1]+': '+API[m[1]](...JSON.parse('['+m[2].replace(/'/g,'"')+']'))+'\n'}catch(e){out+='bad args\n'}}out=out?out+'(fallback mode)':'Error: '+err}
 $('lo').textContent=out;admUI();rl2();setPrev();info()};
                 
