// Online layer: PeerJS (free public broker, no Firebase/Supabase). Host relays messages to all peers.
const Net={p:null,cs:[],hc:null,host:false,id:null,ro:[],me:null,lock:false,max:6,onro(){},onmsg(){},
 rs(){try{this.p&&this.p.destroy()}catch(e){}this.p=null;this.cs=[];this.hc=null;this.host=false;this.ro=[];this.lock=false},
 ok(){return typeof Peer!=='undefined'},
 mk(pid,max){return new Promise((res,rej)=>{this.rs();this.max=max;const p=this.p=new Peer(pid);let o=0;
  p.on('open',id=>{o=1;this.host=true;this.id=id;this.ro=[{...this.me,id}];this.onro(this.ro);res()});
  p.on('error',e=>o?this.onclose&&this.onclose():rej(e));
  p.on('connection',c=>{c.on('open',()=>{if(this.lock||this.ro.length>=this.max){c.send({t:'full'});setTimeout(()=>c.close(),300);return}this.cs.push(c)});
   c.on('data',m=>{if(m.t==='hi'){this.ro.push({...m.p,id:c.peer});this.bc({t:'ro',l:this.ro});this.onro(this.ro)}else{this.cs.forEach(o=>o!==c&&o.open&&o.send(m));this.onmsg(m)}});
   c.on('close',()=>{this.cs=this.cs.filter(x=>x!==c);this.ro=this.ro.filter(r=>r.id!==c.peer);this.bc({t:'ro',l:this.ro});this.onro(this.ro);this.onleft&&this.onleft(c.peer)})})})},
 jn(pid){return new Promise((res,rej)=>{this.rs();const p=this.p=new Peer();let d=0;const f=e=>{if(!d){d=1;rej(e)}};
  setTimeout(()=>f({type:'timeout'}),7000);p.on('error',f);
  p.on('open',id=>{this.id=id;const c=this.hc=p.connect(pid,{reliable:true});
   c.on('open',()=>c.send({t:'hi',p:{...this.me,id}}));
   c.on('data',m=>{if(m.t==='full')f({type:'full'});else if(m.t==='ro'){this.ro=m.l;if(!d){d=1;res()}this.onro(m.l)}else this.onmsg(m)});
   c.on('close',()=>{d?this.onclose&&this.onclose():f({type:'closed'})})})})},
 bc(m){this.cs.forEach(c=>c.open&&c.send(m))},
 send(m){this.host?this.bc(m):this.hc&&this.hc.open&&this.hc.send(m)},
 // Matchmaking without a server: try joining an open slot, else claim it as host.
 async quick(k,max){for(let n=0;n<6;n++){const pid='jv26q-'+k+'-'+n;
  try{await this.jn(pid);return}catch(e){if(e.type==='full'||e.type==='closed')continue;if(e.type!=='peer-unavailable'&&e.type!=='timeout')throw e}
  try{await this.mk(pid,max);return}catch(e){if(e.type!=='unavailable-id')throw e}}throw{type:'none'}}};
