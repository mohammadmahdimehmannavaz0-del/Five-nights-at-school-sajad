/* =====================================================================
 * ماژول ۸: اقتصاد و فروشگاه شبانه، ذخیره چندگانه ۵ جایگاهی،
 *          تنظیمات FPS و Galaxy A26، انیمیشن‌های حرفه‌ای و صدای فضایی
 * ===================================================================== */
(function(){
"use strict";

/* ---------- ۸ و ۹. سیستم اقتصاد (سکه مدرسه) و فروشگاه تجهیزات ---------- */
if(typeof NAMES!=='undefined') NAMES.flare='فشفشه صوتی';
if(typeof ICON!=='undefined') ICON.flare='🧨';
if(typeof IINFO!=='undefined') IINFO.flare=['مصرفی‌ها','با انفجار صوتی و نوری، دشمن‌های نزدیک را ۶ ثانیه گیج و به سمت دیگر منحرف می‌کند.','استفاده از کوله‌پشتی'];

const SHOP_ITEMS = [
 {id:'batpack', name:'🔋 باتری یدکی (+۵۵٪ شارژ)', price:20, desc:'چراغ‌قوه را سریعاً ۵۵٪ شارژ می‌کند.', buy:()=>{S.bat=Math.min(100,(S.bat||0)+55); say('🔋 باتری خریداری و استفاده شد! ('+fa(Math.round(S.bat))+'٪)',3)}},
 {id:'medkit', name:'🩹 بسته کمک‌های اولیه (+۱ جان)', price:35, desc:'یک قلب بازیابی می‌کند و کمی استرس را کم می‌کند.', buy:()=>{S.hp=Math.min(maxHp(),S.hp+1); if(window.SJ_FEAR)window.SJ_FEAR.calm(15); say('🩹 بسته کمک‌های اولیه استفاده شد! ❤️ '+fa(S.hp)+'/'+fa(maxHp()),3)}},
 {id:'calmdrink', name:'🍵 نوشیدنی آرام‌بخش (-۴۵٪ استرس)', price:22, desc:'فوراً استرس و ترس را کاهش می‌دهد.', buy:()=>{if(window.SJ_FEAR)window.SJ_FEAR.calm(45); say('🍵 استرس و ترست خیلی کم شد!',3)}},
 {id:'flare', name:'🧨 فشفشه صوتی (انحراف دشمن)', price:30, desc:'دشمن‌های نزدیک را به مدت ۵.۵ ثانیه گیج و منحرف می‌کند.', buy:()=>{
  S.inv.add('flare');
  foes.forEach(f=>{if(f.m===P.m && Math.hypot(f.x-P.x,f.y-P.y)<16){f.wait=5.5;f.chase=0;f.last=[Math.floor(P.x+4),Math.floor(P.y)]}});
  if(typeof noiseHit3D==='function') noiseHit3D(.25,.28,1800,1.1);
  if(typeof vib==='function') vib(60);
  say('🧨 فشفشه صوتی روشن شد! دشمن‌ها گیج شدند.',3.5);
 }},
 {id:'bat_cap', name:'⚡ تقویت ظرفیت باتری (دائمی)', price:55, desc:'مصرف باتری چراغ‌قوه را ۲۵٪ کاهش می‌دهد.', once:'batCapUp', buy:()=>{
  S.batCapUp = true; S.bat = 100;
  say('⚡ مصرف باتری چراغ‌قوه برای همیشه ۲۵٪ کمتر شد!',3.8);
 }},
 {id:'xp_pack', name:'✨ بسته تجربه (+۳۵ امتیاز شجاعت)', price:45, desc:'امتیاز شجاعت برای ارتقای مهارت‌های بازیکن می‌دهد.', buy:()=>{
  if(typeof grantXP==='function') grantXP(35,'خرید بسته شجاعت');
  say('✨ +۳۵ امتیاز شجاعت به حسابت اضافه شد!',3);
 }}
];

const SJ_SHOP = {
 ensure(){
  if(!S) return;
  if(S.coins===undefined) S.coins = (S.dif==='free'?120:40);
 },
 addCoins(n, reason){
  this.ensure();
  if(!S) return;
  const bonus = (S.dif==='extreme'?1.8:1) * (1 + (S.ngPlus||0)*0.5);
  const amt = Math.round(n * bonus);
  S.coins = (S.coins||0) + amt;
  if(reason && typeof say==='function') say('💰 +'+fa(amt)+' سکه ('+reason+')',2.8);
 },
 open(){
  this.ensure();
  if(!S) return;
  const b = SHOP_ITEMS.map(it=>{
   const owned = it.once && S[it.once];
   const lbl = owned ? ('✅ '+it.name+' (خریداری‌شده)') : (it.name+' — '+fa(it.price)+' سکه');
   return [lbl, ()=>{
    if(owned) return say('این ارتقا قبلاً فعال شده است!',2);
    if((S.coins||0) < it.price) return say('💰 سکه کافی نداری! (نیاز به '+fa(it.price)+' سکه)',2.8);
    S.coins -= it.price;
    it.buy();
    beep(860,.12,'sine',.09);
    saveGame();
    this.open();
   }];
  });
  // تبدیل مدرک/یادداشت اضافی به سکه (اقتصاد واقعی)
  b.push(['♻️ فروش گزارش یادداشت‌ها ('+fa(S.notes?S.notes.size:0)+'×۱۰ سکه)', ()=>{
   const sold = S.soldNotes || 0;
   const canSell = Math.max(0, (S.notes?S.notes.size:0) - sold);
   if(!canSell) return say('یادداشت جدیدی برای فروش گزارش نداری!',2.5);
   S.soldNotes = sold + canSell;
   this.addCoins(canSell*10, 'فروش گزارش');
   saveGame(); this.open();
  }]);
  b.push(['بستن', ()=>{}]);
  show('🛒 فروشگاه شبانه‌روزی سجاد',
   '💰 موجودی فعلی: '+fa(S.coins||0)+' سکه  ·  ✨ امتیاز شجاعت: '+fa(UPG.points||0)+'\nهر شب با کشف مدارک، یادداشت‌ها و پایان دادن به شب‌ها سکه می‌گیری!', b);
 }
};

/* ---------- ۱۵. سیستم ذخیره چندگانه (۵ جایگاه، کپی، حذف و پشتیبان) ---------- */
const MAX_SLOTS = 5;
const SJ_SAVES = {
 MAX_SLOTS,
 slotMeta(i){
  const r = readSlot(i);
  if(!r) return 'خالی';
  if(r.bad) return '⚠️ خراب';
  const d = r.d;
  let w = ''; try{w = new Date(r.t).toLocaleString('fa-IR',{hour:'2-digit',minute:'2-digit',month:'numeric',day:'numeric'})}catch(e){}
  const ng = (d.ngPlus||0)>0 ? ' · NG+'+fa(d.ngPlus) : '';
  const dn = DIFS[d.dif] ? DIFS[d.dif].n : d.dif;
  return 'شب '+fa(d.night)+' · '+dn+ng+' · ❤️'+fa(d.hp)+' · 💰'+fa(d.coins||0)+' ('+w+')';
 },
 openMenu(kind, dif){
  const b = [];
  for(let i=1;i<=MAX_SLOTS;i++){
   const r = readSlot(i);
   const lab = '💾 جایگاه '+fa(i)+': '+this.slotMeta(i);
   if(kind==='load'){
    b.push(r&&!r.bad ? [lab, ()=>restoreS(r.d, i)] : ['▫️ جایگاه '+fa(i)+': خالی', ()=>this.openMenu(kind)]);
   }else{
    b.push([(r?'⚠️ جایگزین — ':'')+lab, ()=>newGame(dif, i)]);
   }
  }
  b.push(['🗂️ مدیریت ذخیره‌ها (کپی/حذف/پشتیبان)', ()=>this.manageMenu()]);
  b.push(['↩️ برگشت', kind==='load'?title:difMenu]);
  show(kind==='load'?'⏩ ادامه بازی (۵ جایگاه)':'💾 انتخاب جایگاه ذخیره',
   kind==='load'?'یکی از ۵ ذخیره را انتخاب کن:':'بازی در کدام جایگاه ذخیره شود؟', b);
 },
 manageMenu(){
  const b = [];
  for(let i=1;i<=MAX_SLOTS;i++){
   const r = readSlot(i);
   if(!r||r.bad) continue;
   b.push(['🗑️ حذف جایگاه '+fa(i)+' ('+this.slotMeta(i).slice(0,22)+')', ()=>{
    try{localStorage.removeItem(SK+i); localStorage.removeItem(SK+i+'b')}catch(e){}
    say('جایگاه '+fa(i)+' حذف شد.',2.2); this.manageMenu();
   }]);
   if(i < MAX_SLOTS){
    b.push(['📋 کپی جایگاه '+fa(i)+' ← جایگاه '+fa(i+1), ()=>{
     try{const raw=localStorage.getItem(SK+i); if(raw) localStorage.setItem(SK+(i+1), raw)}catch(e){}
     say('کپی به جایگاه '+fa(i+1)+' انجام شد.',2.2); this.manageMenu();
    }]);
   }
  }
  b.push(['📤 خروجی پشتیبان (JSON)', ()=>{
   try{
    const dump={}; for(let i=1;i<=MAX_SLOTS;i++){const v=localStorage.getItem(SK+i); if(v) dump[i]=v}
    const txt = JSON.stringify(dump);
    if(navigator.clipboard) navigator.clipboard.writeText(txt).catch(()=>{});
    show('📤 پشتیبان ذخیره‌ها','کد پشتیبان در کلیپ‌بورد کپی شد (طول: '+fa(txt.length)+' کاراکتر).',[['باشه',()=>this.manageMenu()]]);
   }catch(e){say('خطا در پشتیبان‌گیری',2.5)}
  }]);
  b.push(['↩️ برگشت', ()=>this.openMenu('load')]);
  show('🗂️ مدیریت ۵ جایگاه ذخیره','می‌توانی ذخیره‌ها را کپی، حذف یا پشتیبان‌گیری کنی.', b);
 }
};

/* ---------- ۱۴. تنظیمات گرافیکی پیشرفته و سقف FPS ویژه Galaxy A26 ---------- */
const SJ_GFX = {
 ensure(){
  if(typeof G!=='undefined' && G.fpsCap===undefined) G.fpsCap = 60;
 },
 applyA26Preset(){
  if(typeof G==='undefined') return;
  Object.assign(G, PRESETS.mid, {q:'mid', scale:88, shadow:false, far:'mid', vig:true, auto:true, fps:true, fpsCap:60});
  applyGfx();
  say('📱 تنظیمات بهینه Samsung Galaxy A26 فعال شد (۶۰ FPS متوازن)!',4);
 },
 openPanel(back){
  this.ensure();
  const on = v=>v?'روشن ✅':'خاموش ⬜';
  const fpsLbl = G.fpsCap===0 ? 'نامحدود' : fa(G.fpsCap)+' FPS';
  const b = [
   ['📱 پیشنهاد ویژه Galaxy A26 (متوازن و روان)', ()=>{this.applyA26Preset(); this.openPanel(back)}],
   ['🎯 سقف نرخ فریم: '+fpsLbl, ()=>{
    const opts = [30, 60, 0];
    G.fpsCap = opts[(opts.indexOf(G.fpsCap)+1)%opts.length];
    applyGfx(); this.openPanel(back);
   }],
   ['📊 نمایش شمارنده FPS و تاخیر فریم: '+on(G.fps), ()=>{G.fps=!G.fps; applyGfx(); this.openPanel(back)}],
   ['⚙️ کاهش وضوح خودکار هنگام افت فریم: '+on(G.auto), ()=>{G.auto=!G.auto; applyGfx(); this.openPanel(back)}],
   ['✨ سایه‌های سه‌بعدی: '+on(G.shadow), ()=>{G.shadow=!G.shadow; applyGfx(); this.openPanel(back)}],
   ['🌫️ افکت ویگنت ترس: '+on(G.vig), ()=>{G.vig=!G.vig; applyGfx(); this.openPanel(back)}],
   ['🖼️ وضوح تصویر: '+fa(G.scale)+'٪', ()=>{const o=[58,72,84,100,120]; G.scale=o[(o.indexOf(G.scale)+1)%o.length]||84; applyGfx(); this.openPanel(back)}],
   ['↩️ برگشت', ()=>back?back():settings()]
  ];
  show('⚡ گرافیک، وضوح و نرخ فریم (FPS)',
   'پروفایل فعلی: '+(G.q||'mid').toUpperCase()+' · وضوح: '+fa(G.scale)+'٪ · سقف FPS: '+fpsLbl, b);
 }
};

/* ---------- ۱۲. انیمیشن‌های حرفه‌ای‌تر روی مدل‌های سه‌بعدی ---------- */
const SJ_ANIM = {
 enhance(p, t, opt){
  if(!p || !p.torso || !p.head) return;
  opt = opt || {};
  const fear = (S && S.fear) ? S.fear : 0;
  // تنفس طبیعی قفسه سینه
  p.torso.scale.y = 1 + Math.sin(t * (fear>65?3.6:1.9)) * (fear>65?0.024:0.013);
  // متمایل شدن بدن هنگام دویدن یا مخفی شدن
  if(p.body){
   const tgtX = opt.crouch ? 0.24 : opt.run ? 0.14 : opt.walk ? 0.05 : 0;
   p.body.rotation.x += (tgtX - (p.body.rotation.x||0)) * 0.16;
  }
  // لرزش ظریف شانه‌ها وقتی ترس خیلی بالاست
  if(fear >= 72 && p === pmod){
   p.head.rotation.z = Math.sin(t*22) * 0.032;
  }else if(p.head){
   p.head.rotation.z *= 0.85;
  }
 }
};

/* ---------- ۱۳. صدای محیط سه‌بعدی وابسته به منطقه ---------- */
let zoneAmbT = 6;
const SJ_AV = {
 tick(dt){
  if(!P || !S || mode!=='play' || !G || G.amb<=0) return;
  if((zoneAmbT-=dt) > 0) return;
  if(typeof noiseHit3D!=='function') return;
  if(P.m==='t'){
   // همهمه آرام خیابان و باد شبانه شهر
   noiseHit3D(.65, .025*(G.amb/100), 190, 0.8);
   zoneAmbT = 5.5 + Math.random()*4;
  }else if(P.m==='r'){
   // صدای باد بالای پشت‌بام
   noiseHit3D(.8, .038*(G.amb/100), 420, 1.4);
   zoneAmbT = 4.2 + Math.random()*3.5;
  }else if(P.m==='b'){
   // چکه آب درون تونل‌های قدیمی
   noiseHit3D(.06, .04*(G.amb/100), 1950, 4.0, P.x+(Math.random()-.5)*6, P.y+(Math.random()-.5)*6);
   zoneAmbT = 3.2 + Math.random()*4.5;
  }else if(P.m==='g' && P.x>=23 && P.x<=33 && P.y>=1 && P.y<=5){
   // تیک‌تاک آرام ساعت قدیمی کتابخانه
   if(typeof beep==='function') beep(1180,.025,'square',.015*(G.amb/100));
   zoneAmbT = 1.0;
  }else{
   zoneAmbT = 4;
  }
 }
};

window.SJ_SHOP = SJ_SHOP;
window.SJ_SAVES = SJ_SAVES;
window.SJ_GFX = SJ_GFX;
window.SJ_ANIM = SJ_ANIM;
window.SJ_AV = SJ_AV;
})();
