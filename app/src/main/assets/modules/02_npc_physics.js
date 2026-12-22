/* =====================================================================
 * ماژول ۲: شخصیت‌های مستقل با هوش مصنوعی + سیستم فیزیک و تعامل با اشیا
 * ===================================================================== */
(function(){
"use strict";

/* ---------- ۲. شخصیت‌های مستقل با هوش مصنوعی (امیر و نگهبان پیر) ---------- */
const NPC_DEFS = [
 {
  id:'amir_npc', name:'امیر (دوست و هکر)', m:'g', x:26.5, y:19.5, sp:1.55,
  style:{skin:'#d6a782',hair:'#1e1b18',shirt:'#2563eb',jacket:'#1e293b',pants:'#1e293b',glasses:true,scale:.95},
  route:[['g',26,19],['g',14,19],['g',12,8],['g',26,8],['g',26,13],['u',26,8],['u',26,3]],
  gifted:false, hintIdx:0
 },
 {
  id:'guard_npc', name:'آقای رضایی (نگهبان پیر)', m:'g', x:12.5, y:24.5, sp:1.05,
  style:{skin:'#c49370',hair:'#9ca3af',shirt:'#cbd5e1',jacket:'#334155',pants:'#1e293b',scale:1.0,age:true},
  route:[['g',12,24],['g',4,22],['g',4,8],['g',16,8],['g',21,8],['g',21,19],['g',30,22],['g',16,32]],
  lantern:true, gifted:false, hintIdx:0
 }
];

const NPC_HINTS = {
 amir_npc:[
  '«توی کتابخانه بال شرقی طبقه اول، سه کتاب ممنوعه هست. ترتیبشون راز قفسه مخفیه!»',
  '«اگر یه جسم (توپ یا سطل) پرت کنی، صدای برخوردش حواس مدیر رو پرت می‌کنه!»',
  '«رمز اتاق ۱۴ توی طبقه دوم از پنجره‌های غربی و عدد شوم طبقه اول میاد: ۰۴۱۳.»',
  '«در زیرزمین و حیاط، یک شبکه تونل قدیمی وجود داره که از پشت کتابخانه باز می‌شه.»'
 ],
 guard_npc:[
  '«پسرم، وقتی چراغ‌قوه باتریش کم شه یا تاریکی زیاد بشه، استرست بالا می‌ره. نزدیک من یا درمانگاه آروم می‌شی.»',
  '«اتاق بهداشت در جنوب بال شرقی طبقه اوله؛ آرام‌بخش و بسته کمک‌های اولیه اونجاست.»',
  '«نصفه‌شب‌ها (۰۰ تا ۰۴) مدیر و معاون خیلی هوشیارتر می‌شن و مه مدرسه غلیظ‌تر می‌شه.»',
  '«تابلوی فیوز سه‌گانه تو زیرزمین اگه درست فعال بشه، برق مدرسه پایدارتر می‌مونه.»'
 ]
};

const npcs = [];
let npcsBuilt = false;

function buildNPCs(){
 if(npcsBuilt || typeof scene==='undefined' || typeof person!=='function') return;
 npcsBuilt = true;
 NPC_DEFS.forEach(def=>{
  const mesh = person(def.style);
  let glow = null;
  if(def.lantern){
   const lg = new THREE.Group();lg.position.set(0,-.32,.14);
   const lb = new THREE.Mesh(new THREE.BoxGeometry(.11,.16,.11),new THREE.MeshBasicMaterial({color:'#fde047'}));
   lg.add(lb);
   glow = new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:'#fde68a',transparent:true,opacity:.65,blending:THREE.AdditiveBlending,depthWrite:false}));
   glow.scale.set(1.4,1.4,1);lg.add(glow);
   mesh.arms[1].children[2].add(lg);
  }
  mesh.g.position.set(def.x, LEVH[def.m]||0, def.y);
  scene.add(mesh.g);
  npcs.push({
   id:def.id, name:def.name, m:def.m, x:def.x, y:def.y, sp:def.sp,
   route:def.route, rIdx:0, path:[], wait:2, think:0, st:null,
   mesh, glow, gifted:false, hintIdx:0, warnCd:0, moving:false
  });
 });
}

function npcStep(n,dt){
 n.warnCd = Math.max(0, n.warnCd - dt);
 if(n.wait > 0){n.wait -= dt; n.moving = false; return}
 if(n.st){
  n.st.t += n.st.dir * n.sp * dt / Math.max(1, Math.abs(n.st.s.s1 - n.st.s.s0));
  if(n.st.t>=1||n.st.t<=0){
   const to = n.st.dir>0 ? n.st.s.b : n.st.s.a;
   const ep = n.st.dir>0 ? n.st.s.e1 : n.st.s.e0;
   n.m = to; n.x = ep[0]+.5; n.y = ep[1]+.5; n.st = null; n.path = [];
  }else{
   n.x = n.st.s.lat; n.y = n.st.s.s0 + (n.st.s.s1-n.st.s.s0)*n.st.t;
  }
  n.moving = true; return;
 }
 // گشت‌زنی مستقل بین مکان‌های تعریف‌شده
 const targetWp = n.route[n.rIdx % n.route.length];
 if(n.m !== targetWp[0]){
  const rt = route(n.m, targetWp[0]);
  if(!rt){n.rIdx = (n.rIdx+1)%n.route.length; n.wait = 3; return}
  const ex = rt.dir>0 ? rt.s.e0 : rt.s.e1;
  if(Math.hypot(n.x-ex[0]-.5, n.y-ex[1]-.5) < .7){
   n.st = {s:rt.s, dir:rt.dir, t:rt.dir>0?0:1}; return;
  }
  if(!n.path.length && (n.think-=dt)<=0){
   n.path = bfs(n.m, Math.floor(n.x), Math.floor(n.y), ex[0], ex[1]) || [];
   n.think = 1.5;
   if(!n.path.length){n.rIdx = (n.rIdx+1)%n.route.length; n.wait = 2; return}
  }
 }else{
  if(Math.hypot(n.x-targetWp[1]-.5, n.y-targetWp[2]-.5) < .95){
   n.rIdx = (n.rIdx+1)%n.route.length; n.wait = 4 + Math.random()*5; n.path = []; return;
  }
  if(!n.path.length && (n.think-=dt)<=0){
   n.path = bfs(n.m, Math.floor(n.x), Math.floor(n.y), targetWp[1], targetWp[2]) || [];
   n.think = 1.5;
   if(!n.path.length){n.rIdx = (n.rIdx+1)%n.route.length; n.wait = 2; return}
  }
 }
 if(n.path.length){
  const nx = n.path[0][0]+.5, ny = n.path[0][1]+.5;
  const dx = nx-n.x, dy = ny-n.y, dist = Math.hypot(dx,dy);
  if(dist < .2){n.path.shift(); return}
  // باز کردن نرم درهای قفل‌نشده
  const dc = doorAt(n.m, n.path[0][0], n.path[0][1]);
  if(dc && !dc.open && !dc.key) dc.hold = 2.0;
  const step = Math.min(dist, n.sp*dt);
  n.x += dx/dist*step; n.y += dy/dist*step; n.moving = true;
 }else n.moving = false;

 // هشدار هوشمند وقتی دشمن نزدیک بازیکنه
 if(n.warnCd<=0 && P && n.m===P.m && Math.hypot(n.x-P.x,n.y-P.y)<4.5){
  const threat = foes.find(f=>f.m===P.m && Math.hypot(f.x-P.x,f.y-P.y)<11);
  if(threat){
   n.warnCd = 28;
   say('💬 '+n.name+': مراقب باش! '+threat.name+' همین نزدیکیاست!',3.8);
  }
 }
}

function talkNPC(n){
 if(!n)return;
 const hints = NPC_HINTS[n.id] || ['«مراقب خودت باش!»'];
 const txt = hints[n.hintIdx % hints.length];
 n.hintIdx++;
 if(S){S.trust = (S.trust||0) + 6;}
 const btns = [['ممنون! (اعتماد +۶)',()=>{}]];
 if(!n.gifted){
  n.gifted = true;
  if(n.id==='amir_npc'){
   S.bat = Math.min(100,(S.bat||0)+35);
   btns.unshift(['🔋 گرفتن باتری اضطراری (+۳۵٪)',()=>{say('🔋 امیر یه باتری یدکی داد! شارژ چراغ‌قوه +۳۵٪',3.5)}]);
  }else{
   if(window.SJ_FEAR) window.SJ_FEAR.calm(35);
   btns.unshift(['🍵 نوشیدن چای گرم (آرامش)',()=>{say('😌 چای گرم آقای رضایی استرست رو خیلی کم کرد!',3.5)}]);
  }
 }
 if(window.SJ_ACH) window.SJ_ACH.check();
 show('🗣️ '+n.name, txt, btns);
}

const SJ_NPCS = {
 list: npcs,
 build(){buildNPCs()},
 reset(){
  npcs.forEach((n,i)=>{
   const d = NPC_DEFS[i];
   n.m = d.m; n.x = d.x; n.y = d.y; n.rIdx = 0; n.path = []; n.wait = 2; n.st = null; n.gifted = false;
  });
 },
 tick(dt){
  if(!npcsBuilt) buildNPCs();
  for(const n of npcs) npcStep(n, dt);
 },
 draw(vis){
  if(!npcsBuilt) return;
  npcs.forEach((n,i)=>{
   const g = n.mesh.g;
   g.visible = vis.has(n.m);
   if(!g.visible) return;
   const targetY = n.st ? stairZ(n.st.s, n.st.t) : (LEVH[n.m]||0);
   const dx = n.x - g.position.x, dz = n.y - g.position.z, mv = Math.hypot(dx,dz);
   if(P && Math.hypot(P.x-n.x, P.y-n.y)<4 && !n.moving){
    let a = Math.atan2(P.x-n.x, P.y-n.y) - g.rotation.y;
    while(a>Math.PI)a-=6.283; while(a<-Math.PI)a+=6.283;
    g.rotation.y += a*Math.min(1,fdt*4);
   }else if(mv>.002 && mv<1.2){
    let a = Math.atan2(dx,dz) - g.rotation.y;
    while(a>Math.PI)a-=6.283; while(a<-Math.PI)a+=6.283;
    g.rotation.y += a*Math.min(1,fdt*9);
   }
   g.position.set(n.x, targetY, n.y);
   if(n.glow) n.glow.scale.setScalar(1.3 + Math.sin(time*7+i)*.15);
   animPerson(n.mesh, time+i*1.3, {walk:n.moving, hold:!!n.glow});
  });
 },
 nearTarget(){
  if(!P) return null;
  for(const n of npcs){
   if(n.m===P.m && Math.hypot(n.x-P.x, n.y-P.y)<1.9) return {t:'صحبت با '+n.name.split(' ')[0]+' 💬', f:()=>talkNPC(n)};
  }
  return null;
 },
 nearFriendly(m,x,y,r){
  return npcs.some(n=>n.m===m && Math.hypot(n.x-x,n.y-y)<r);
 }
};

/* ---------- ۳. سیستم فیزیک و تعامل واقعی با اشیا ---------- */
const PROP_DEFS = [
 {id:'ball_yard',name:'توپ بسکتبال',kind:'ball',m:'g',x:11.5,y:25.5,r:.21,mass:.7,noise:12,col:'#e86a17'},
 {id:'bucket_cor',name:'سطل فلزی',kind:'bucket',m:'g',x:9.5,y:8.5,r:.22,mass:1.0,noise:15,col:'#94a3b8'},
 {id:'chair_c1',name:'صندلی چوبی',kind:'chair',m:'g',x:5.5,y:3.5,r:.28,mass:1.8,noise:13,col:'#7c4d25'},
 {id:'book_lib',name:'کتاب سنگین',kind:'book',m:'g',x:27.5,y:6.5,r:.2,mass:.8,noise:11,col:'#7f1d1d'},
 {id:'crate_b',name:'جعبه چوبی',kind:'crate',m:'b',x:17.5,y:30.5,r:.32,mass:2.2,noise:14,col:'#855832'},
 {id:'bucket_u',name:'ظرف آزمایشگاهی',kind:'bucket',m:'u',x:26.5,y:3.5,r:.2,mass:.9,noise:16,col:'#38bdf8'},
 {id:'ball_roof',name:'قوطی فلزی',kind:'bucket',m:'r',x:16.5,y:8.5,r:.19,mass:.75,noise:14,col:'#cbd5e1'},
 {id:'chair_tun',name:'سنگ تونل',kind:'stone',m:'b',x:29.5,y:29.5,r:.22,mass:1.1,noise:15,col:'#64748b'}
];

const props = [];
let heldProp = null, propsBuilt = false;

function mkPropMesh(def){
 const g = new THREE.Group();
 if(def.kind==='ball'){
  g.add(new THREE.Mesh(new THREE.SphereGeometry(def.r,14,12),new THREE.MeshPhongMaterial({color:def.col})));
 }else if(def.kind==='bucket'){
  const m = new THREE.Mesh(new THREE.CylinderGeometry(def.r,def.r*.78,.36,12),new THREE.MeshPhongMaterial({color:def.col,shininess:60}));
  m.position.y = .18; g.add(m);
 }else if(def.kind==='book'){
  const m = new THREE.Mesh(new THREE.BoxGeometry(.3,.09,.38),new THREE.MeshPhongMaterial({color:def.col}));
  m.position.y = .045; g.add(m);
 }else if(def.kind==='stone'){
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(def.r,0),new THREE.MeshPhongMaterial({color:def.col}));
  m.position.y = def.r*.8; g.add(m);
 }else if(def.kind==='chair'){
  const mat = new THREE.MeshPhongMaterial({color:def.col});
  const s = new THREE.Mesh(new THREE.BoxGeometry(.44,.06,.44),mat); s.position.y=.42; g.add(s);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(.44,.42,.06),mat); bk.position.set(0,.66,-.19); g.add(bk);
  [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].forEach(([a,b])=>{
   const l=new THREE.Mesh(new THREE.BoxGeometry(.05,.42,.05),mat);l.position.set(a,.21,b);g.add(l);
  });
 }else{
  const m = new THREE.Mesh(new THREE.BoxGeometry(.54,.48,.54),new THREE.MeshPhongMaterial({color:def.col}));
  m.position.y = .24; g.add(m);
 }
 return g;
}

function buildProps(){
 if(propsBuilt || typeof scene==='undefined') return;
 propsBuilt = true;
 PROP_DEFS.forEach(def=>{
  const mesh = mkPropMesh(def);
  const baseY = LEVH[def.m]||0;
  mesh.position.set(def.x, baseY + (def.kind==='ball'?def.r:0), def.y);
  scene.add(mesh);
  props.push(Object.assign({vx:0,vy:0,vz:0,z:0,ry:0,thrown:false,mesh,baseX:def.x,baseY:def.y,baseM:def.m}, def));
 });
}

function bounceSound(p, speed){
 if(speed < 1.2) return;
 if(typeof noiseHit3D==='function') noiseHit3D(.09, Math.min(.22,speed*.045), p.kind==='bucket'?1400:p.kind==='ball'?240:600, 1.4, p.x, p.y);
 if(p.thrown && speed > 1.8){
  noiseAt(p.m, p.x, p.y, p.noise);
  let lured = false;
  if(window.SJ_BRAIN && Math.random() > window.SJ_BRAIN.decoyAcceptChance()){
   window.SJ_BRAIN.record('decoy');
   say('🧠 دشمن قبلاً با صدا فریب خورده و این بار مشکوک نشد!',3.2);
   p.thrown = false;
   return;
  }
  foes.forEach(f=>{
   if(f.m===p.m && Math.hypot(f.x-p.x,f.y-p.y) <= p.noise+4){
    if(f.wait>0) f.wait=0;
    f.last=[Math.floor(p.x),Math.floor(p.y)];f.path=[];f.think=0;f.invest=6;lured=true;
   }
  });
  if(lured){
   if(window.SJ_BRAIN) window.SJ_BRAIN.record('decoy');
   if(S){S.decoys=(S.decoys||0)+1;if(window.SJ_ACH)window.SJ_ACH.incRec('decoys',1)}
   say('🎯 صدای برخورد '+p.name+' حواس دشمن رو پرت کرد!',3.2);
   if(window.SJ_ACH) window.SJ_ACH.unlock('physics_trick');
  }
  p.thrown = false;
 }
}

const SJ_PHYS = {
 props,
 build(){buildProps()},
 hasHeld(){return !!heldProp},
 heldName(){return heldProp?heldProp.name:''},
 reset(){
  heldProp = null;
  props.forEach(p=>{
   p.m=p.baseM; p.x=p.baseX; p.y=p.baseY; p.z=0; p.vx=p.vy=p.vz=0; p.thrown=false;
  });
 },
 pickup(p){
  if(heldProp) this.throwProp();
  heldProp = p; p.vx=p.vy=p.vz=0; p.thrown=false;
  say('✋ «'+p.name+'» رو برداشتی! دکمه 🪨 را بزن تا پرتابش کنی و حواس دشمن رو پرت کنی.',3.8);
 },
 throwProp(){
  if(!heldProp || !P) return false;
  const p = heldProp; heldProp = null;
  p.m = P.m;
  const fx = -Math.sin(yaw), fy = -Math.cos(yaw);
  p.x = P.x + fx*.55; p.y = P.y + fy*.55; p.z = 1.15;
  const spd = 7.4 / Math.sqrt(p.mass);
  p.vx = fx * spd; p.vy = fy * spd; p.vz = 2.6 + Math.max(0, pitch)*2.8;
  p.thrown = true;
  beep(280,.07,'triangle',.06);
  say('💨 '+p.name+' پرتاب شد!',1.8);
  return true;
 },
 tick(dt){
  if(!propsBuilt) buildProps();
  if(!P) return;
  for(const p of props){
   if(p === heldProp){
    const fx=-Math.sin(yaw), fy=-Math.cos(yaw);
    p.m=P.m; p.x=P.x+fx*.6; p.y=P.y+fy*.6; p.z=1.05;
    continue;
   }
   // برخورد نرم بازیکن با جسم -> هل دادن واقعی (Push/Kick)
   if(p.m===P.m && !P.hidden && p.z<0.6){
    const dx=p.x-P.x, dy=p.y-P.y, d=Math.hypot(dx,dy);
    if(d < p.r+0.42 && d>0.01){
     const push=(P.run?4.2:2.4)/p.mass;
     p.vx += (dx/d)*push*dt*10;
     p.vy += (dy/d)*push*dt*10;
     if(p.kind==='ball') p.vz = Math.max(p.vz, 1.3);
     if(d < p.r+0.35){p.x = P.x + (dx/d)*(p.r+0.36); p.y = P.y + (dy/d)*(p.r+0.36)}
    }
   }
   // جاذبه و حرکت
   const spd = Math.hypot(p.vx, p.vy);
   if(spd > 0.02 || p.z > 0.005 || Math.abs(p.vz) > 0.02){
    p.vz -= 12.5*dt;
    p.z += p.vz*dt;
    if(p.z <= 0){
     p.z = 0;
     if(Math.abs(p.vz) > 1.0){
      bounceSound(p, Math.abs(p.vz));
      p.vz = -p.vz * (p.kind==='ball'?0.62:0.28);
     }else p.vz = 0;
     const fric = Math.pow(p.kind==='ball'?0.38:0.08, dt);
     p.vx *= fric; p.vy *= fric;
    }
    const nx = p.x + p.vx*dt, ny = p.y + p.vy*dt;
    if(walk(p.m, Math.floor(nx), Math.floor(p.y), true)) p.x = nx;
    else {bounceSound(p, Math.abs(p.vx)); p.vx = -p.vx*0.5}
    if(walk(p.m, Math.floor(p.x), Math.floor(ny), true)) p.y = ny;
    else {bounceSound(p, Math.abs(p.vy)); p.vy = -p.vy*0.5}
    p.ry += spd * dt * 2.1;
   }
  }
 },
 draw(vis){
  if(!propsBuilt) return;
  for(const p of props){
   const g = p.mesh;
   g.visible = vis.has(p.m);
   if(!g.visible) continue;
   const flY = (LEVH[p.m]||0) + p.z + (p.kind==='ball'?p.r:0);
   g.position.set(p.x, flY, p.y);
   g.rotation.y = p.ry;
  }
 },
 nearTarget(){
  if(!P || heldProp) return null;
  for(const p of props){
   if(p.m===P.m && Math.hypot(p.x-P.x, p.y-P.y)<1.45){
    return {t:'برداشتن '+p.name+' 🪨', f:()=>this.pickup(p)};
   }
  }
  return null;
 }
};

window.SJ_NPCS = SJ_NPCS;
window.SJ_PHYS = SJ_PHYS;
})();
