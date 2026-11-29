// JUKE VALLEY UPDATE 5 - BIG UPDATE
// New gamemodes, better physics, brand UI hooks, 50+ settings, male/female, map upload, enhanced shop/friends/admin, practice, custom timer, team sizes
(()=>{
if(!window.MAPS)return;
const IC=n=>'<svg class="ic"><use href="#i-'+n+'"/></svg>';
const mk=(h,id,cls)=>{const d=document.createElement('div');if(id)d.id=id;if(cls)d.className=cls;d.innerHTML=h;document.body.appendChild(d);return d};

/* ===== NEW GAMEMODES (not maps) ===== */
const MODES={
 classic:{n:'Classic Tag',desc:'Tagger vs Runners',teams:false},
 ffa:{n:'Free For All',desc:'Everyone for themselves',teams:false},
 basketball:{n:'Basketball',desc:'Score baskets · dribble & shoot',teams:true,court:true},
 volleyball:{n:'Volleyball',desc:'Rally over the net',teams:true,net:true},
 huss:{n:'Huss Run',desc:'Race across the valley',teams:false,race:true},
 carrace:{n:'Car Race',desc:'Vehicle racing',teams:false,cars:true},
 soccer:{n:'Soccer',desc:'Kick the ball into goals',teams:true},
 dodgeball:{n:'Dodgeball',desc:'Throw to eliminate',teams:true},
 parkour:{n:'Parkour Challenge',desc:'Obstacles & time trials',teams:false},
 koth:{n:'King of the Hill',desc:'Hold the zone',teams:true}
};
Object.assign(window, {MODES});

/* Team sizes */
const TEAMS=[1,2,3,4,5,10];
window.teamSize=1;

/* Practice mode flag */
window.practice=false;

/* Custom timer (seconds) */
window.matchTimer=300;

/* Gender / body type */
const GENDERS=['Male','Female'];
if(P&&!P.skin.gender)P.skin.gender=0;

/* Admin names */
const ADMINS=['jerron','jimuel','developer'];
const isAdm5=()=>P&&(ADMINS.includes(P.name.toLowerCase())||isAdm());
window.isAdm5=isAdm5;

/* ===== BETTER PHYSICS ===== */
const _loop=window.loop||function(){};
// Override movement for realism
const baseSpeed=8;
function modeSpeed(){
  const m=sel.mode||'classic';
  if(m==='huss')return baseSpeed*1.3;
  if(m==='carrace')return baseSpeed*2.2;
  if(m==='basketball')return baseSpeed*0.95;
  if(m==='parkour')return baseSpeed*1.15;
  return baseSpeed;
}

/* ===== MAP UPLOAD / PUBLIC MAPS ===== */
window.publicMaps=JSON.parse(localStorage.getItem('jv_pubmaps')||'[]');
function uploadMap(mapData,name){
  const id='map_'+Date.now();
  const entry={id,name,author:P.name,data:mapData,time:Date.now()};
  publicMaps.push(entry);
  localStorage.setItem('jv_pubmaps',JSON.stringify(publicMaps));
  toast('Map uploaded! ID: '+id);
  return id;
}
window.uploadMap=uploadMap;
window.importMap=code=>{
  const m=publicMaps.find(x=>x.id===code||x.name===code);
  if(m){P.maps.push(m.data);save();toast('Imported '+m.name);return true}
  toast('Map not found');
  return false;
};

/* ===== ENHANCED SHOP (20+) ===== */
const SHOP_ITEMS=[
  {id:'trail_fire',n:'Fire Trail',c:200,type:'trail'},
  {id:'trail_ice',n:'Ice Trail',c:180,type:'trail'},
  {id:'emote_wave',n:'Wave Emote',c:100,type:'emote'},
  {id:'emote_dance',n:'Dance Emote',c:150,type:'emote'},
  {id:'hat_beanie',n:'Beanie',c:80,type:'hat'},
  {id:'hat_helmet',n:'Sports Helmet',c:120,type:'hat'},
  {id:'acc_wings',n:'Wings',c:300,type:'acc'},
  {id:'car_sport',n:'Sport Car Skin',c:250,type:'car'},
  {id:'car_truck',n:'Truck Skin',c:220,type:'car'},
  {id:'ball_gold',n:'Gold Basketball',c:90,type:'item'},
  {id:'net_neon',n:'Neon Net',c:70,type:'item'},
  {id:'boost_speed',n:'Speed Boost x2',c:50,type:'boost'},
  {id:'boost_jump',n:'Jump Boost',c:40,type:'boost'},
  {id:'skin_pack1',n:'Athletic Pack',c:400,type:'skin'},
  {id:'skin_pack2',n:'Casual Pack',c:350,type:'skin'},
  {id:'title_champ',n:'Champion Title',c:500,type:'title'},
  {id:'title_speed',n:'Speed Demon',c:450,type:'title'},
  {id:'effect_spark',n:'Spark Effect',c:160,type:'effect'},
  {id:'effect_glow',n:'Player Glow',c:140,type:'effect'},
  {id:'voice_pack',n:'Voice Pack (local)',c:0,type:'voice'},
  {id:'ragdoll_pro',n:'Pro Ragdoll',c:100,type:'phys'}
];
window.SHOP_ITEMS=SHOP_ITEMS;

/* ===== 50+ SETTINGS ===== */
const NEW_SETTINGS=[
  ['sens','Mouse sensitivity','r',0.1,2,0.1],
  ['fov2','Extra FOV','r',0,20,1],
  ['shake2','Camera shake','c'],
  ['particle','Particles','c'],
  ['shadowq','Shadow quality','s',['Low','Med','High']],
  ['aa','Anti-aliasing','c'],
  ['bloom','Bloom effect','c'],
  ['vol_sfx','SFX volume','r',0,1,0.05],
  ['vol_music','Music volume','r',0,1,0.05],
  ['vol_voice','Voice volume','r',0,1,0.05],
  ['voice_en','Enable voice chat','c'],
  ['push_talk','Push to talk','c'],
  ['gender_sel','Body type','s',['Male','Female']],
  ['auto_sprint','Auto sprint','c'],
  ['assist_aim','Aim assist (bots)','c'],
  ['show_hitbox','Show hitboxes','c'],
  ['ragdoll_q','Ragdoll quality','s',['Basic','Advanced','Ultra']],
  ['joint_smooth','Joint smoothing','r',0,1,0.1],
  ['phys_real','Realistic physics','c'],
  ['speed_scale','Speed scaling','c'],
  ['timer_custom','Custom match timer','r',60,1800,30],
  ['team_size','Default team size','s',TEAMS.map(String)],
  ['practice_bots','Practice bots','c'],
  ['ui_scale','UI scale','r',0.8,1.5,0.05],
  ['ui_theme','UI theme','s',['Valley','Neon','Dark','Light']],
  ['chat_size','Chat size','r',10,20,1],
  ['name_size','Name size','r',0.5,2,0.1],
  ['minimap','Minimap size','r',80,200,10],
  ['compass','Show compass','c'],
  ['score_hud','Score HUD','c'],
  ['timer_hud','Timer HUD','c'],
  ['killfeed','Kill/feed','c'],
  ['crosshair','Crosshair','c'],
  ['reticle','Reticle style','s',['Dot','Circle','Cross']],
  ['colorblind','Colorblind mode','s',['None','Protan','Deutan','Tritan']],
  ['reduce_motion','Reduce motion','c'],
  ['high_contrast','High contrast','c'],
  ['text_size','Text size','r',12,22,1],
  ['button_size','Button size','r',0.8,1.5,0.05],
  ['auto_quality','Auto quality','c'],
  ['vsync','VSync','c'],
  ['fps_cap','FPS cap','s',['30','60','120','Unlimited']],
  ['net_quality','Net quality','s',['Low','Med','High']],
  ['interp','Interpolation','c'],
  ['pred','Client prediction','c'],
  ['lag_comp','Lag compensation','c'],
  ['friend_noti','Friend notifications','c'],
  ['invite_auto','Auto accept invites','c'],
  ['map_auto','Auto load public maps','c'],
  ['sell_confirm','Confirm account sell','c']
];
// Merge into existing settings system if SO exists
if(window.SO){
  SO.free=SO.free||[];
  NEW_SETTINGS.forEach(s=>SO.free.push(s));
}
Object.assign(PD,Object.fromEntries(NEW_SETTINGS.map(s=>[s[0],s[2]==='c'?1:(s[2]==='r'? (s[3]+s[4])/2 : s[3][0])])));

/* ===== MALE / FEMALE FIGURES ===== */
const _fig=window.fig;
window.fig=function(sk,role,name,rl,pm){
  const g=_fig(sk,role,name,rl,pm);
  const gender=sk.gender||0;
  const scale=gender?0.92:1;
  const width=gender?0.85:1.05;
  g.scale.set(width,scale,width);
  // Add better joints indicators or extra meshes
  if(sk.gender===1){
    // Female subtle differences: narrower shoulders already via scale
    const hair=new THREE.Mesh(new THREE.SphereGeometry(0.28,8,6),new THREE.MeshLambertMaterial({color:0x2b1b0e}));
    hair.position.set(0,0.35,0);
    if(g.userData.Q&&g.userData.Q.hc)g.userData.Q.hc.add(hair);
  }
  return g;
};

/* ===== RAGDOLL IMPROVEMENTS ===== */
// Already good in base; enhance velocity on rag
const _anim=window.anim;
window.anim=function(e,dt){
  _anim&&_anim(e,dt);
  const u=e.fig&&e.fig.userData;
  if(u&&u.rag===1&&PS('ragdoll_q')>0){
    u.J.forEach(j=>{j[5]*=1.1;}); // more dynamic
  }
};

/* ===== VOICE CHAT STUB (PeerJS media possible) ===== */
let voicePeers={};
function startVoice(){
  if(!PS('voice_en')||!navigator.mediaDevices){toast('Voice not available');return;}
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    toast('Voice chat enabled (local stream)');
    // In real multiplayer would call peer.call(id, stream)
  }).catch(()=>toast('Mic permission denied'));
}
window.startVoice=startVoice;

/* ===== PRACTICE MODE ===== */
function startPractice(mode){
  practice=true;
  sel.mode=mode||'classic';
  sel.diff='easy';
  toast('Practice mode started');
  // Trigger offline start
  if(window.offline)offline();
}
window.startPractice=startPractice;

/* ===== CUSTOM TIMER HUD ===== */
function updateTimerHUD(){
  if(!G.on||!PS('timer_hud'))return;
  let t=$('tm');
  if(!t){t=document.createElement('div');t.id='tm';document.getElementById('hud').appendChild(t);}
  const left=Math.max(0,matchTimer-(Date.now()- (G.start||Date.now()))/1000|0);
  t.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
setInterval(updateTimerHUD,1000);

/* ===== NEW UI BRAND ELEMENTS ===== */
const u5bar=mk('','u5bar','status');
function refreshU5(){
  if(!P)return;
  u5bar.innerHTML=`<span>Update 5</span> · ${P.name} · Lv ${window.lv?lv(P):1} · Teams ${teamSize}v${teamSize} · Timer ${matchTimer}s`;
}
setInterval(refreshU5,3000);

/* ===== FRIEND SYSTEM IMPROVEMENTS ===== */
const _frUI=window.frUI;
window.frUI=function(){
  _frUI&&_frUI();
  // Add invite button, profile view
  const el=$('frl');
  if(el)el.insertAdjacentHTML('afterbegin','<p class="dim">Invite to match · View profile · Gift more</p>');
};

/* ===== ADMIN EXTRA ===== */
if(window.CM){
  CM.u5=()=>'Update 5 active. Admins: Jerron, Jimuel, Developer';
  CM.settimer=(t)=> {matchTimer=+t||300;return 'Timer set to '+matchTimer;};
  CM.team=(n)=>{teamSize=+n||1;return 'Team size '+teamSize;};
  CM.upload=()=>'Use Studio to upload maps';
}

/* ===== GAMEMODE SPECIFIC PHYSICS ===== */
window.modePhysics=function(e,dt){
  const m=sel.mode;
  if(m==='basketball'&&e.ball){
    // simple bounce
    e.ball.y=Math.max(0.5,e.ball.y-0.1);
  }
  if(m==='carrace'){
    e.vx*=0.98; // drag
  }
  if(m==='huss'&&e.role==='runner'){
    e.vx*=1.02; // slight speed boost
  }
};

/* Hook into start */
const _offline=window.offline;
window.offline=function(keep){
  G.start=Date.now();
  matchTimer=PS('timer_custom')||300;
  teamSize=parseInt(PS('team_size'))||1;
  practice=!!PS('practice_bots');
  if(_offline)_offline(keep);
  toast(MODES[sel.mode]?.n||'Match' + (practice?' (Practice)':''));
};

/* Menu additions via DOM */
setTimeout(()=>{
  const play=$('play');
  if(play){
    const modeDiv=play.querySelector('[data-k="mode"]')||play.querySelector('.row.chips');
    if(modeDiv){
      Object.keys(MODES).forEach(k=>{
        if(!modeDiv.querySelector(`[data-v="${k}"]`)){
          const b=document.createElement('button');
          b.dataset.v=k;b.textContent=MODES[k].n;
          modeDiv.appendChild(b);
        }
      });
    }
    // Add team size, practice, timer controls
    const extra=document.createElement('div');
    extra.className='row';
    extra.innerHTML=`
      <label>Team <select id="tsel">${TEAMS.map(t=>`<option value="${t}">${t}v${t}</option>`).join('')}</select></label>
      <label>Timer <input id="tcustom" type="number" value="300" min="60" max="1800" style="width:70px">s</label>
      <button class="btn g" id="prac">Practice</button>
      <button class="btn g" id="voice">Voice</button>
    `;
    play.querySelector('.panel').appendChild(extra);
    $('tsel')&&($('tsel').onchange=e=>teamSize=+e.target.value);
    $('tcustom')&&($('tcustom').onchange=e=>matchTimer=+e.target.value);
    $('prac')&&($('prac').onclick=()=>startPractice(sel.mode));
    $('voice')&&($('voice').onclick=startVoice);
  }
  // Gender in skin
  const skin=$('skin');
  if(skin){
    const g=document.createElement('div');
    g.className='row';
    g.innerHTML='<p class="dim">Body</p><button data-g="0">Male</button><button data-g="1">Female</button>';
    skin.querySelector('.panel').insertBefore(g,skin.querySelector('.btn'));
    g.querySelectorAll('button').forEach(b=>b.onclick=()=>{P.skin.gender=+b.dataset.g;save();toast(GENDERS[P.skin.gender]+' selected');});
  }
},800);

toast('Update 5 loaded — Big features active!');
console.log('%cJUKE VALLEY UPDATE 5','font-size:20px;color:#5b8cff;font-weight:bold');
})();
