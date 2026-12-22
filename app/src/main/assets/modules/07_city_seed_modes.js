/* =====================================================================
 * ماژول ۷: شهر اطراف مدرسه، نقشه‌های نیمه‌تصادفی، حالت آزاد/سخت
 *          و حالت New Game Plus
 * ===================================================================== */
(function(){
"use strict";

/* ---------- ۱۰. حالت آزاد و حالت سخت (در کنار آسان، معمولی و سخت قبلی) ---------- */
if(typeof DIFS !== 'undefined'){
 DIFS.free = {n:'آزاد (کاوش)', sp:.55, sight:2.2, hp:9, ign:true, free:true};
 DIFS.extreme = {n:'کابوس (خیلی سخت)', sp:1.38, sight:6.8, hp:2, extreme:true};
}

/* ---------- ۴. شهر اطراف مدرسه (محله سجاد — نقشه قابل اکتشاف t) ---------- */
const TOWN_POINTS = [
 {id:'back_school', x:19, y:3, label:'بازگشت به مدرسه 🏫'},
 {id:'shop_door', x:8, y:10, label:'فروشگاه شبانه‌روزی 🛒'},
 {id:'newsstand', x:29, y:10, label:'کیوسک روزنامه 📰'},
 {id:'bus_stop', x:19, y:24, label:'ایستگاه اتوبوس 🚌'},
 {id:'park_bench', x:8, y:23, label:'نیمکت پارک (آرامش) 🪑'}
];

function initTownMap(){
 if(maps.t) return;
 LEVH.t = 0;
 POW.t = true;
 LAMPPOS.t = [
  {x:19,y:14,z:3.8,col:0xffb86c,k:1.3,out:true},
  {x:8,y:14,z:3.8,col:0xffb86c,k:1.25,out:true},
  {x:30,y:14,z:3.8,col:0xffb86c,k:1.25,out:true},
  {x:19,y:21,z:3.8,col:0x93c5fd,k:1.1,out:true}
 ];
 maps.t = {g:Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>{
  if(y<1||y>28||x<2||x>37) return '#';
  if(y===1||y===28||x===2||x===37) return '#';
  // ساختمان‌های حاشیه خیابان (فروشگاه و کیوسک و آپارتمان‌ها)
  if(y>=5&&y<=9&&x>=4&&x<=12) return '#';
  if(y>=5&&y<=9&&x>=26&&x<=34) return '#';
  return '.';
 }))};
 AREAS.t = [
  [14,2,24,6,'دروازه بیرونی مدرسه'],
  [4,10,12,15,'فروشگاه شبانه‌روزی'],
  [25,10,34,15,'کیوسک روزنامه'],
  [4,19,14,26,'پارک محله سجاد'],
  [15,21,24,26,'ایستگاه اتوبوس'],
  [10,14,30,19,'خیابان اصلی']
 ];
 LABELS.t = [
  [19,3,'مدرسه سجاد 🏫'],
  [8,10,'فروشگاه 🛒'],
  [29,10,'کیوسک 📰'],
  [19,24,'اتوبوس 🚌']
 ];
}

let townBuilt = false;
function buildTown3D(){
 if(townBuilt || !scene) return;
 townBuilt = true;
 const g = new THREE.Group();
 g.position.y = 0;

 // آسفالت خیابان و پیاده‌رو
 const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(38,28),new THREE.MeshPhongMaterial({color:'#1f2430'}));
 asphalt.rotation.x=-Math.PI/2; asphalt.position.set(20,0,15); g.add(asphalt);
 // خط‌کشی خیابان
 for(let x=5;x<=35;x+=4){
  const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.9,.22),new THREE.MeshBasicMaterial({color:'#fde047'}));
  ln.rotation.x=-Math.PI/2; ln.position.set(x,.015,16.5); g.add(ln);
 }
 // پیاده‌رو شمالی و جنوبی
 [11.5,20.5].forEach(z=>{
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(36,3.2),new THREE.MeshPhongMaterial({color:'#475569'}));
  sw.rotation.x=-Math.PI/2; sw.position.set(20,.02,z); g.add(sw);
 });
 // فضای سبز پارک محله
 const park = new THREE.Mesh(new THREE.PlaneGeometry(11,8),new THREE.MeshPhongMaterial({color:'#1b3d28'}));
 park.rotation.x=-Math.PI/2; park.position.set(8.5,.02,23); g.add(park);

 // ساختمان فروشگاه شبانه‌روزی (نورانی و واقعی)
 Bx(g,8.6,4.2,4.4,'#334155',8,2.1,7.2);
 Bx(g,7.4,.55,.2,new THREE.MeshBasicMaterial({color:'#34d399'}),8,3.6,9.52);
 const sSign = sprite('فروشگاه شبانه‌روزی 🛒',3.6,.6,'#a7f3d0',36); sSign.position.set(8,4.6,9.5); g.add(sSign);
 Bx(g,2.2,2.4,.12,new THREE.MeshBasicMaterial({color:'#fef08a'}),8,1.2,9.45);

 // کیوسک روزنامه
 Bx(g,8.2,3.8,4.2,'#475569',30,1.9,7.2);
 Bx(g,6.8,.45,.2,new THREE.MeshBasicMaterial({color:'#38bdf8'}),30,3.2,9.42);
 const nSign = sprite('کیوسک اخبار محله 📰',3.6,.6,'#bae6fd',36); nSign.position.set(30,4.2,9.4); g.add(nSign);

 // ساختمان‌های بلند دوردست (خط آسمان شهر)
 [[5,-3,9,11,'#1e293b'],[16,-5,12,14,'#0f172a'],[31,-4,10,12,'#1e293b'],[38,14,6,10,'#0f172a'],[1,14,5,9,'#1e293b']].forEach(([x,z,w,h,c])=>{
  Bx(g,w,h,5,c,x,h/2,z);
  for(let wy=2;wy<h-1;wy+=2.2){
   if((x+wy)%2===0) Bx(g,.8,.8,.1,new THREE.MeshBasicMaterial({color:'#fde68a'}),x-1.2,wy,z+2.56);
  }
 });

 // درخت‌های پارک و نیمکت
 [[5.2,21],[11.8,21],[6.2,26]].forEach(([x,z])=>{
  Cy(g,.18,.26,2.2,'#5c3d22',x,1.1,z,7);
  Sp(g,1.25,'#166534',x,2.8,z,1,1.1,1);
 });
 Bx(g,2.0,.14,.6,'#7c4d25',8,.52,23); Bx(g,2.0,.5,.1,'#7c4d25',8,.8,22.75);

 // ایستگاه اتوبوس
 Bx(g,4.2,.18,1.8,'#334155',19,2.4,24);
 Bx(g,.14,2.4,.14,'#64748b',17.1,1.2,23.2); Bx(g,.14,2.4,.14,'#64748b',20.9,1.2,23.2);
 Bx(g,3.8,1.2,.08,new THREE.MeshBasicMaterial({color:'#bae6fd',transparent:true,opacity:.35}),19,1.2,24.8);
 const bSign = sprite('ایستگاه سجاد 🚌',2.8,.5,'#fde047',34); bSign.position.set(19,2.95,24); g.add(bSign);

 // تیرچراغ‌های نارنجی خیابان
 [[8,13],[19,13],[30,13],[14,20],[25,20]].forEach(([x,z])=>{
  Cy(g,.07,.1,4.2,'#334155',x,2.1,z,6);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:'#ffcf86'}));
  bulb.position.set(x,4.2,z); g.add(bulb);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:'#ffb86c',transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(2.8,2.8,1); gl.position.set(x,4.15,z); g.add(gl);
 });

 // دروازه بازگشت به مدرسه
 Bx(g,4.4,3.1,.35,'#334155',19,1.55,1.2);
 const gSign = sprite('ورودی مدرسه سجاد 🏫',3.2,.55,'#ffd76a',36); gSign.position.set(19,3.55,1.45); g.add(gSign);

 g.visible = false;
 scene.add(g);
 views.t = {id:'t', g, doors:[], items:[], notes:[]};
}

const SJ_CITY = {
 init(){initTownMap()},
 build(){buildTown3D()},
 canEnterTown(){
  if(!S) return false;
  return S.dif==='free' || S.night===5 || S.inv.has('gatekey') || (S.ngPlus||0)>0;
 },
 enter(){
  if(!views.t) buildTown3D();
  P.m = 't'; P.x = 19.5; P.y = 4.5; P.z = 0; P.zs = 0; yaw = Math.PI;
  if(window.SJ_STORY) window.SJ_STORY.setFlag('visitedTown', true);
  if(window.SJ_ACH) window.SJ_ACH.visit('t');
  beep(520,.14,'sine',.09);
  say('🌆 وارد محله و خیابان اطراف مدرسه سجاد شدی! فروشگاه شبانه‌روزی و کیوسک اخبار اینجاست.',4.5);
 },
 returnToSchool(){
  P.m = 'g'; P.x = 11.5; P.y = 33.2; P.z = 0; P.zs = 0; yaw = 0;
  say('🏫 برگشتی به حیاط مدرسه سجاد.',2.5);
 },
 nearTarget(){
  if(!P || !S) return null;
  // دروازه مدرسه -> ورود به شهر اطراف
  if(P.m==='g' && (near('g',11,35,2.2)||near('g',12,35,2.2)) && this.canEnterTown() && S.night<5){
   return {t:'خروج به شهر اطراف 🌆', f:()=>this.enter()};
  }
  if(P.m!=='t') return null;
  for(const pt of TOWN_POINTS){
   if(Math.hypot(P.x-pt.x-.5, P.y-pt.y-.5)<2.4){
    return {t:pt.label, f:()=>{
     if(pt.id==='back_school') this.returnToSchool();
     else if(pt.id==='shop_door' && window.SJ_SHOP) window.SJ_SHOP.open();
     else if(pt.id==='newsstand'){
      const hl = window.SJ_STORY ? window.SJ_STORY.headline() : 'اخبار شبانه محله آرام است.';
      const coinsBonus = !SJ_STORY.hasFlag('readNews_'+S.night);
      if(coinsBonus){SJ_STORY.setFlag('readNews_'+S.night,true); S.coins=(S.coins||0)+12}
      show('📰 کیوسک روزنامه محله', hl+'\n\n'+(coinsBonus?'💰 +۱۲ سکه بابت پیدا کردن سرنخ روزنامه!':'برای اطلاعات جدیدتر در ادامه شب سر بزن.'), [['باشه',()=>{}]]);
     }
     else if(pt.id==='park_bench'){
      if(window.SJ_FEAR) window.SJ_FEAR.calm(50);
      say('😌 روی نیمکت پارک نفس عمیقی کشیدی. استرس خیلی کم شد!',3.5);
     }
     else if(pt.id==='bus_stop'){
      show('🚌 ایستگاه اتوبوس محله سجاد','اتوبوس بعدی ساعت ۰۶:۰۰ صبح می‌آید.\nفعلاً باید راز مدرسه را حل کنی یا به فروشگاه شبانه‌روزی سر بزنی!',[['برگشت',()=>{}]]);
     }
    }};
   }
  }
  return null;
 }
};

/* ---------- ۶. نقشه‌های نیمه‌تصادفی (Seeded Loot & Decor) ---------- */
function mulberry32(a){return function(){let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

const SJ_SEED = {
 apply(seed){
  if(!S) return;
  const sNum = seed || S.seed || Math.floor(Math.random()*99999)+1;
  S.seed = sNum;
  const rnd = mulberry32(sNum);
  // جابه‌جایی ایمن و تصادفی آیتم‌های مصرفی/کمکی در مکان‌های باز و قابل‌دسترس
  const poolG = [[6,8],[13,8],[19,8],[25,8],[30,8],[24,13],[28,12],[6,24],[15,24]];
  const poolU = [[8,8],[14,8],[25,8],[31,8],[28,14]];
  const bonusItems = ['batpack','medkit','calmdrink'];
  bonusItems.forEach((id,idx)=>{
   const it = items.find(x=>x.id===id);
   if(!it || S.inv.has(id)) return;
   const pool = (idx%2===0) ? poolG : poolU;
   const pick = pool[Math.floor(rnd()*pool.length)];
   if(walk(idx%2===0?'g':'u', pick[0], pick[1], true)){
    it.m = idx%2===0?'g':'u'; it.x = pick[0]; it.y = pick[1];
   }
  });
 }
};

/* ---------- ۱۱. حالت New Game Plus ---------- */
const SJ_NGP = {
 unlocked(){return (found && found.size >= 1) || ((typeof UPG!=='undefined' && (UPG.ngPlus||0)>0));},
 level(){return (typeof UPG!=='undefined' && UPG.ngPlus) ? UPG.ngPlus : 0;},
 start(dif, slot){
  const cyc = this.level() + 1;
  if(typeof UPG!=='undefined'){
   UPG.ngPlus = cyc;
   UPG.points = (UPG.points||0) + 50;
   saveUpg();
  }
  newGame(dif||'extreme', slot);
  if(S){
   S.ngPlus = cyc;
   S.coins = (S.coins||0) + 60;
   S.seed = Math.floor(Math.random()*99999)+1;
   SJ_SEED.apply(S.seed);
  }
  say('🌟 New Game Plus چرخه '+fa(cyc)+' شروع شد! +۵۰ امتیاز شجاعت و +۶۰ سکه.',4.8);
 }
};

window.SJ_CITY = SJ_CITY;
window.SJ_SEED = SJ_SEED;
window.SJ_NGP = SJ_NGP;
})();
