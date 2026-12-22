/* =====================================================================
 * ماژول ۴: معماهای چندمرحله‌ای، میان‌پرده‌های سینمایی، Inventory پیشرفته،
 *          شخصی‌سازی ظاهری پیشرفته و سیستم دستاوردها و رکوردها
 * ===================================================================== */
(function(){
"use strict";

/* ---------- ۸. معماهای چندمرحله‌ای ---------- */
const BOOK_ORDER = ['b2','b3','b1']; // فهرست گمشدگان ← نقشه تونل‌ها ← دفترچه ۱۳۶۳
const BREAKER_ORDER = ['red','blue','amber'];

const SJ_PZL = {
 pressBook(b){
  if(!S) return;
  if(S.libOpen) return say('📚 قفسه مخفی قبلاً باز شده! دریچه پشتش منتظرته.',3);
  if(!S.bookSeq) S.bookSeq = [];
  if(S.bookSeq[S.bookSeq.length-1] === b.id) return;
  S.bookSeq.push(b.id);
  const idx = S.bookSeq.length - 1;
  if(BOOK_ORDER[idx] !== b.id){
   S.bookSeq = [];
   if(typeof beep==='function') beep(180,.2,'sawtooth',.08);
   if(window.SJ_FEAR) window.SJ_FEAR.add(6);
   return say('❌ صدای تق‌تق اومد... ترتیب کتاب‌ها اشتباه بود! راهنما: «فهرست گمشدگان ← نقشه تونل‌ها ← دفترچه ۱۳۶۳»',4.5);
  }
  if(typeof beep==='function') beep(520+idx*160,.14,'triangle',.09);
  if(S.bookSeq.length === 3){
   S.libOpen = true;
   grantXP(60,'حل معمای کتابخانه اسرارآمیز');
   if(window.SJ_ACH) window.SJ_ACH.unlock('library_secret');
   saveGame();
   this.playCine(102);
  }else{
   say('✅ صدای قفل مکانیکی شنیده شد! ('+fa(S.bookSeq.length)+' از ۳ کتاب)',3.5);
  }
 },
 openBreakers(){
  if(!S) return;
  if(S.powerStable) return show('⚡ تابلوی فیوز سه‌گانه','تمام کلیدها با ترتیب درست روشن شده‌اند و برق مدرسه پایدار است! ✅',[['باشه',()=>{}]]);
  if(!S.breakerSeq) S.breakerSeq = [];
  const step = S.breakerSeq.length;
  const labels = {red:'🔴 کلید قرمز',blue:'🔵 کلید آبی',amber:'🟡 کلید کهربایی'};
  const press = col=>{
   if(BREAKER_ORDER[S.breakerSeq.length] !== col){
    S.breakerSeq = [];
    if(typeof beep==='function') beep(160,.25,'sawtooth',.1);
    if(window.SJ_FEAR) window.SJ_FEAR.add(7);
    return show('⚡ جرقه زد!','ترتیب اشتباه بود و فیوز پرید.\nسرنخ روی درب تابلو: ابتدا قرمز (ولتاژ)، سپس آبی (مدار اصلی)، در آخر کهربایی (تثبیت).',[['تلاش دوباره',()=>this.openBreakers()]]);
   }
   S.breakerSeq.push(col);
   beep(600+S.breakerSeq.length*140,.14,'sine',.09);
   if(S.breakerSeq.length === 3){
    S.powerStable = true;
    POW.g = POW.u = POW.r = true;
    grantXP(50,'تثبیت برق مدرسه');
    if(window.SJ_ACH) window.SJ_ACH.unlock('puzzle_pro');
    saveGame();
    show('⚡ برق تثبیت شد!','تمام کلیدها در جای درست قرار گرفتند. دیگر برق بخش‌ها ناگهانی قطع نمی‌شود و آرامش بیشتری داری!',[['عالی!',()=>{if(window.SJ_FEAR)window.SJ_FEAR.calm(20)}]]);
   }else{
    this.openBreakers();
   }
  };
  show('⚡ تابلوی فیوز سه‌گانه ('+fa(step)+' از ۳)',
   'سرنخ حکاکی‌شده: «قرمز ← آبی ← کهربایی»\n'+['قرمز','آبی','کهربایی'].map((n,i)=>i<step?'✅ '+n:'▫️ '+n).join('  '),
   [
    [labels.red,()=>press('red')],
    [labels.blue,()=>press('blue')],
    [labels.amber,()=>press('amber')],
    ['بستن',()=>{}]
   ]);
 },
 playCine(id){
  if(typeof SCN==='undefined' || !SCN[id]) return;
  if(typeof cine==='function') cine(id, ()=>{
   mode='play';
   if(typeof syncX==='function') syncX();
   if(id===102) say('🕳️ قفسه مخفی کتابخانه کنار رفت! دریچه تونل باز است.',4);
   else if(id===104) say('🕯️ وارد تونل‌های قدیمی مدرسه سجاد شدی.',3.5);
  });
 }
};

/* ---------- ۷. چهار میان‌پرده سینمایی میانی بازی ---------- */
function registerCinematics(){
 if(typeof SCN==='undefined' || typeof scnBase!=='function') return;
 // 101: مقدمه سینمایی ورود به مدرسه در شب ۱
 SCN[101] = ()=>{
  const sc=scnBase(101),g=sc.g;
  yardSet(g,{day:false});
  const bc=chaosGlow(g,'#38bdf8',3.4,10,10.5,-14);
  Cy(g,.14,.3,9,'#64748b',10,4.5,-14,8);
  sc.dur=7.5; sc.bg='#060916'; sc.fog=[12,80];
  sc.subs=[[0,3.5,'مدرسه سجاد... ساعت ۲۲:۰۰.'],[3.8,7.5,'درهای قدیمی بسته می‌شوند. امشب فقط زنده بمان و راز را کشف کن.']];
  sc.tick=(t)=>{
   bc.scale.setScalar(2.6+Math.sin(t*7)*.9);
   const c=kf(t,[[0,-10,8,24,0,2,-4],[4,4,4.5,14,0,2,-8],[7.5,0,2.2,8,0,1.5,-12]]);
   setCam(sc,c[0],c[1],c[2],c[3],c[4],c[5],60);
   lights([sc.o[0]+10,10,sc.o[1]-14,'#38bdf8',1.6,40],[sc.o[0],6,sc.o[1]+10,'#fde68a',1.0,45],null,null);
   amb.intensity=.34;
  };
  return sc;
 };
 // 102: باز شدن قفسه مخفی کتابخانه
 SCN[102] = ()=>{
  const sc=scnBase(102),g=sc.g;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshPhongMaterial({map:TX.bfloor}));fl.rotation.x=-Math.PI/2;g.add(fl);
  Bx(g,12,4,.4,'#3b2517',0,2,-6);
  const sh=Bx(g,2.6,3.2,.6,'#4a2c18',0,1.6,-5.4);
  const gl=chaosGlow(g,'#a855f7',3.8,0,1.3,-5.7);
  sc.dur=7.2; sc.bg='#0a0614'; sc.fog=[4,22];
  sc.subs=[[0,3.2,'سه کتاب در ترتیب درست قرار گرفتند...'],[3.5,7.2,'قفسه قدیمی کنار رفت و راه تونل مخفی آشکار شد! 🕳️']];
  sc.tick=(t)=>{
   sh.position.x = lerp(0, 2.7, seg(t,1.2,5.6));
   gl.scale.setScalar(2.2+seg(t,1.2,5.6)*2.6+Math.sin(t*6)*.4);
   setCam(sc,Math.sin(t*.4)*.8,1.8,2.2,0,1.5,-5.5,58);
   lights([sc.o[0],2.2,sc.o[1]-5,'#a855f7',2.2,14],[sc.o[0],3.2,sc.o[1]+1,'#ffcf86',1.0,14],null,null);
   amb.intensity=.32;
  };
  return sc;
 };
 // 103: قطع برق دراماتیک
 SCN[103] = ()=>{
  const sc=scnBase(103),g=sc.g;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(8,22),new THREE.MeshPhongMaterial({map:TX.bfloor}));fl.rotation.x=-Math.PI/2;g.add(fl);
  Bx(g,.4,3.5,22,'#262936',-4,1.75,0); Bx(g,.4,3.5,22,'#262936',4,1.75,0);
  sc.dur=5.2; sc.bg='#050205'; sc.fog=[2,16];
  sc.subs=[[0,2.5,'صدای قطع شدن فیوز در کل راهرو پیچید...'],[2.8,5.2,'چراغ اضطراری روشن شد. مراقب سایه‌ها باش! ⚡🔴']];
  sc.tick=(t)=>{
   const fk = t<2.6 ? (Math.sin(t*28)>0?1:.15) : .22;
   setCam(sc,0,1.65,7-t*.8,0,1.5,-10,64);
   lights([sc.o[0],2.9,sc.o[1]-2,t<2.6?'#fff4d8':'#ef4444',1.8*fk,18],null,null,null);
   amb.intensity=.12+.14*fk;
  };
  return sc;
 };
 // 104: کشف شبکه تونل‌های قدیمی
 SCN[104] = ()=>{
  const sc=scnBase(104),g=sc.g;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(7,22),new THREE.MeshPhongMaterial({color:'#1e293b'}));fl.rotation.x=-Math.PI/2;g.add(fl);
  for(let z=-8;z<=6;z+=4){
   Bx(g,.4,2.8,.4,'#334155',-3.1,1.4,z); Bx(g,.4,2.8,.4,'#334155',3.1,1.4,z); Bx(g,6.6,.35,.45,'#475569',0,2.8,z);
  }
  const gl=chaosGlow(g,'#fde047',2.6,0,1.2,-7);
  sc.dur=6.2; sc.bg='#05060b'; sc.fog=[3,18];
  sc.subs=[[0,3,'دالان‌های سنگی و مرطوب زیر مدرسه...'],[3.2,6.2,'این تونل‌ها کتابخانه، زیرزمین و چاه حیاط را به هم وصل می‌کنند!']];
  sc.tick=(t)=>{
   gl.scale.setScalar(2.2+Math.sin(t*8)*.5);
   setCam(sc,Math.sin(t*.7)*.25,1.55,lerp(5,-1,seg(t,0,6)),0,1.3,-9,60);
   lights([sc.o[0],1.6,sc.o[1]-6,'#fbbf24',2.0,16],[sc.o[0],1.6,sc.o[1]+3,'#a855f7',.9,14],null,null);
   amb.intensity=.2;
  };
  return sc;
 };
}

/* ---------- ۱۰. شخصی‌سازی اضافه: اکسسوری سه‌بعدی و رنگ نور چراغ‌قوه ---------- */
const ACC_STYLES = {
 none:{n:'بدون اکسسوری'},
 glasses:{n:'عینک شب'},
 cap:{n:'کلاه لبه‌دار'},
 pack:{n:'کوله‌پشتی تاکتیکی'}
};
const BEAM_COLORS = {
 warm:{n:'گرم کلاسیک',hex:0xfff4d8,css:'#fff4d8'},
 ice:{n:'یخی پرقدرت',hex:0xbae6fd,css:'#bae6fd'},
 nv:{n:'سبز دید در شب',hex:0x86efac,css:'#86efac'},
 amber:{n:'کهربایی مه‌شکن',hex:0xfcd34d,css:'#fcd34d'}
};

function applyCustomToPlayer(p){
 if(!p || !p.body) return;
 const acc = UPG.acc || 'none';
 const bm = BEAM_COLORS[UPG.beam] || BEAM_COLORS.warm;
 // اعمال اکسسوری روی مدل سه‌بعدی
 if(acc==='glasses'){
  const glMat = new THREE.MeshBasicMaterial({color:'#38bdf8'});
  Bx(p.head,.09,.045,.02,glMat,-.055,.02,.15);
  Bx(p.head,.09,.045,.02,glMat,.055,.02,.15);
  Bx(p.head,.04,.016,.02,glMat,0,.025,.15);
 }else if(acc==='cap'){
  Bx(p.head,.29,.08,.29,'#1e293b',0,.145,0);
  Bx(p.head,.27,.025,.15,'#0f172a',0,.115,.16);
 }else if(acc==='pack'){
  Bx(p.body,.36,.44,.16,'#334155',0,1.18,-.24);
  Bx(p.body,.08,.08,.04,new THREE.MeshBasicMaterial({color:'#fde047'}),0,1.3,-.33);
 }
 // تغییر رنگ واقعی پرتو چراغ‌قوه سه‌بعدی
 if(p.flLens && p.flLens.material) p.flLens.material.color.setHex(bm.hex);
 if(tpBeam && tpBeam.material) tpBeam.material.color.setHex(bm.hex);
 if(typeof spot!=='undefined' && spot) spot.color.setHex(bm.hex);
}

/* ---------- ۱۳. سیستم Inventory پیشرفته و دسته‌بندی‌شده ---------- */
function useInvItem(id){
 if(!S || !S.inv.has(id)) return;
 if(id==='batpack' || id==='batpack2' || id==='batpack3'){
  S.bat = Math.min(100, (S.bat||0)+55);
  S.inv.delete(id);
  beep(880,.12,'sine',.09);
  say('🔋 چراغ‌قوه +۵۵٪ شارژ شد! ('+fa(Math.round(S.bat))+'٪)',3.2);
 }else if(id==='medkit'){
  S.hp = Math.min(maxHp(), S.hp+1);
  if(window.SJ_FEAR) window.SJ_FEAR.calm(18);
  S.inv.delete(id);
  beep(740,.14,'sine',.09);
  say('🩹 یک جان بازیابی شد! ('+fa(S.hp)+'/'+fa(maxHp())+')',3.2);
 }else if(id==='calmdrink'){
  if(window.SJ_FEAR) window.SJ_FEAR.calm(45);
  S.inv.delete(id);
  beep(660,.16,'triangle',.08);
  say('🍵 استرس و ترست به شدت کاهش یافت!',3.2);
 }else if(id==='camera'){
  if(typeof takePhoto==='function') takePhoto();
 }else if(id==='walkie'){
  if(typeof openWalkie==='function') openWalkie();
 }else{
  const info = IINFO[id];
  if(info) return show(ICON2(id)+' '+NAMES[id], info[1]+'\n\nکاربرد: '+info[2],[['برگشت به کوله‌پشتی',()=>SJ_INV.open()]]);
 }
 saveGame();
}

const SJ_INV = {
 tab:'همه',
 open(cat){
  if(mode!=='play') return;
  if(cat) this.tab = cat;
  const tabs = ['همه','کلیدها','ابزار','مدارک','مصرفی‌ها'];
  const all = [...S.inv].filter(i=>IINFO[i]||NAMES[i]);
  const filtered = this.tab==='همه' ? all : all.filter(i=>(IINFO[i]&&IINFO[i][0]===this.tab));
  const b = [];
  b.push(['🗂️ فیلتر: '+this.tab+' (کلیک برای تغییر)',()=>{
   const next = tabs[(tabs.indexOf(this.tab)+1)%tabs.length];
   this.open(next);
  }]);
  if(!filtered.length){
   b.push(['(این بخش خالی است)',()=>{}]);
  }else{
   filtered.forEach(i=>{
    const usable = ['batpack','batpack2','batpack3','medkit','calmdrink','camera','walkie'].includes(i);
    b.push([(ICON2(i)||'📦')+' '+(NAMES[i]||i)+(usable?'  [مصرف/استفاده]':''),()=>useInvItem(i)]);
   });
  }
  b.push(['بستن',()=>{}]);
  show('🎒 کوله‌پشتی پیشرفته ('+fa(all.length)+' قلم)',
   '🔋 باتری: '+fa(Math.round(S.bat||0))+'٪  ·  😨 استرس: '+fa(Math.round(S.fear||0))+'٪  ·  📷 عکس: '+fa((S.photos||[]).length)+'/۵', b);
 }
};

/* ---------- ۱۵. سیستم دستاوردها و رکوردها ---------- */
const ACH_DEFS = [
 {id:'first_night',icon:'🌅',t:'بازمانده شب اول',d:'شب اول را با موفقیت تمام کن.'},
 {id:'stealth_master',icon:'🥷',t:'شبح بی‌صدا',d:'یک شب را بدون گیر افتادن تمام کن.'},
 {id:'photographer',icon:'📷',t:'خبرنگار شجاع',d:'از ۵ سوژه مهم مدرسه عکس بگیر.'},
 {id:'library_secret',icon:'📚',t:'رمزگشای کتابخانه',d:'قفسه مخفی کتابخانه را باز کن.'},
 {id:'tunnel_explorer',icon:'🕳️',t:'کاوشگر تونل‌ها',d:'وارد تونل‌های مخفی مدرسه شو.'},
 {id:'physics_trick',icon:'🪨',t:'فریب هوشمند',d:'با پرتاب یک جسم، حواس دشمن را پرت کن.'},
 {id:'fearless',icon:'😎',t:'اعصاب پولادین',d:'شبی را با استرس زیر ۴۰٪ به پایان برسان.'},
 {id:'puzzle_pro',icon:'⚡',t:'مهندس برق',d:'معمای تابلوی فیوز سه‌گانه را حل کن.'},
 {id:'social_ally',icon:'🤝',t:'همراه وفادار',d:'میزان اعتماد همراه را به ۶۰ برسان.'},
 {id:'room14',icon:'🗝️',t:'کاشف اتاق ۱۴',d:'قفل رمزدار اتاق فراموش‌شده را باز کن.'},
 {id:'all_floors',icon:'🏫',t:'سرایدار همه‌جا',d:'به تمام طبقات (۱، ۲، زیرزمین و پشت‌بام) سر بزن.'},
 {id:'ending_hunter',icon:'🏁',t:'شکارچی پایان‌ها',d:'حداقل ۴ پایان مختلف کشف کن.'}
];

let achSet = new Set();
let recs = {bestTime:0, maxEndings:0, photos:0, decoys:0, nightsCleared:0, lowestFear:100};
try{achSet = new Set(JSON.parse(localStorage.getItem('sj_ach')||'[]'))}catch(e){}
try{recs = Object.assign(recs, JSON.parse(localStorage.getItem('sj_rec')||'{}'))}catch(e){}

function saveAch(){
 try{localStorage.setItem('sj_ach', JSON.stringify([...achSet]))}catch(e){}
 try{localStorage.setItem('sj_rec', JSON.stringify(recs))}catch(e){}
}

const SJ_ACH = {
 defs: ACH_DEFS,
 unlocked: achSet,
 recs,
 unlock(id){
  if(achSet.has(id)) return false;
  const d = ACH_DEFS.find(a=>a.id===id);
  if(!d) return false;
  achSet.add(id);
  saveAch();
  if(typeof grantXP==='function') grantXP(25,'دستاورد: '+d.t);
  if(typeof beep==='function'){beep(880,.1,'sine',.09); setTimeout(()=>beep(1174,.16,'sine',.09),110)}
  if(typeof say==='function') say('🏆 دستاورد جدید باز شد: '+d.icon+' '+d.t+' (+۲۵ XP)',4.5);
  return true;
 },
 incRec(k, n){
  recs[k] = (recs[k]||0) + (n||1);
  saveAch();
 },
 visit(m){
  if(!S) return;
  if(!S.visited) S.visited = [];
  if(!S.visited.includes(m)) S.visited.push(m);
  if(['g','u','b','r'].every(f=>S.visited.includes(f))) this.unlock('all_floors');
 },
 check(){
  if(!S) return;
  if((S.photos||[]).length >= 5) this.unlock('photographer');
  if((S.photos||[]).length > (recs.photos||0)){recs.photos = S.photos.length; saveAch()}
  if((S.trust||0) >= 60) this.unlock('social_ally');
  if(S.forgOpen) this.unlock('room14');
  if(found && found.size >= 4) this.unlock('ending_hunter');
  if(found && found.size > (recs.maxEndings||0)){recs.maxEndings = found.size; saveAch()}
 },
 onMorning(n){
  this.incRec('nightsCleared', 1);
  if(n >= 1) this.unlock('first_night');
  if((S.fear||0) < 40) this.unlock('fearless');
  if((S.fear||0) < (recs.lowestFear===undefined?100:recs.lowestFear)){recs.lowestFear = Math.round(S.fear||0); saveAch()}
  if(S.hp >= maxHp()-1) this.unlock('stealth_master');
  this.check();
 },
 openModal(){
  const list = ACH_DEFS.map(d=>(achSet.has(d.id)?'✅ ':'🔒 ')+d.icon+' '+d.t+' — '+d.d).join('\n');
  const rtxt = '📊 رکوردها:\n• شب‌های تمام‌شده: '+fa(recs.nightsCleared||0)+
   ' · پایان‌ها: '+fa(Math.max(recs.maxEndings||0,found?found.size:0))+'/۸\n• فریب دشمن با فیزیک: '+fa(recs.decoys||0)+
   ' · بیشترین عکس: '+fa(recs.photos||0)+'/۵\n• کمترین استرس پایان شب: '+fa(recs.lowestFear===undefined?100:recs.lowestFear)+'٪';
  show('🏆 دستاوردها ('+fa(achSet.size)+' از '+fa(ACH_DEFS.length)+')', rtxt+'\n\n'+list, [['بستن',()=>{}]]);
 },
 exportState(){
  return {achCount:achSet.size, achTotal:ACH_DEFS.length, decoys:recs.decoys||0, nightsCleared:recs.nightsCleared||0};
 }
};

window.SJ_PZL = SJ_PZL;
window.SJ_INV = SJ_INV;
window.SJ_ACH = SJ_ACH;
window.SJ_CUST = {ACC_STYLES, BEAM_COLORS, applyCustomToPlayer, registerCinematics};
})();
