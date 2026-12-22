/* =====================================================================
 * ماژول ۹: یکپارچه‌سازی ماژول‌های ۶ تا ۸ با هسته بازی، حلقه‌ی کنترل FPS،
 *          دکمه‌های فروشگاه/همراه، شهر، New Game Plus و پل اندروید
 * ===================================================================== */
(function(){
"use strict";

// مقداردهی اولیه نقشه شهر پیش از ساخت سه‌بعدی
if(window.SJ_CITY) window.SJ_CITY.init();

const _initGfx = window.initGfx;
const _update = window.update;
const _draw = window.draw;
const _target = window.target;
const _hud = window.hud;
const _syncX = window.syncX;
const _drawMap = window.drawMap;
const _snapS = window.snapS;
const _restoreS = window.restoreS;
const _startNight = window.startNight;
const _morning = window.morning;
const _difMenu = window.difMenu;
const _newGame = window.newGame;
const _title = window.title;
const _pauseMenu = window.pauseMenu;
const _settings = window.settings;
const _animPerson = window.animPerson;
const _getPlayerState = window.getPlayerState;
const _hideIn = window.hideIn;

// ۱) ساخت صحنه سه‌بعدی شهر هنگام initGfx
window.initGfx = function(){
 const ok = _initGfx();
 if(ok && window.SJ_CITY) window.SJ_CITY.build();
 return ok;
};

// ۲) ذخیره و بازیابی ۵ جایگاهی شامل تمام فیلدهای جدید
window.snapS = function(){
 const d = _snapS();
 return Object.assign(d, {
  coins: S.coins || 0,
  seed: S.seed || 0,
  ngPlus: S.ngPlus || 0,
  aiMem: S.aiMem || null,
  npcMoods: S.npcMoods || null,
  storyFlags: S.storyFlags || {},
  batCapUp: !!S.batCapUp,
  soldNotes: S.soldNotes || 0
 });
};
window.restoreS = function(d, slot){
 _restoreS(d, slot);
 if(!S) return;
 S.coins = d.coins !== undefined ? d.coins : 40;
 S.seed = d.seed || 0;
 S.ngPlus = d.ngPlus || 0;
 S.aiMem = d.aiMem || null;
 S.npcMoods = d.npcMoods || null;
 S.storyFlags = d.storyFlags || {};
 S.batCapUp = !!d.batCapUp;
 S.soldNotes = d.soldNotes || 0;
 if(S.ally && window.SJ_ALLY) window.SJ_ALLY.activeId = S.ally;
 if(S.seed && window.SJ_SEED) window.SJ_SEED.apply(S.seed);
};

// ۳) منوی انتخاب درجه سختی و حالت‌های جدید (آزاد، سخت/کابوس و New Game Plus)
window.difMenu = function(){
 const b = [
  ['🌿 حالت آزاد (کاوش بدون خطر + شهر باز)', ()=>newGame('free')],
  ['😌 آسان', ()=>newGame('easy')],
  ['😐 معمولی (پیشنهاد Galaxy A26)', ()=>newGame('normal')],
  ['😈 سخت', ()=>newGame('hard')],
  ['💀 کابوس (هوش مصنوعی با حافظه پیشرفته)', ()=>newGame('extreme')]
 ];
 if(window.SJ_NGP && window.SJ_NGP.unlocked()){
  b.push(['🌟 New Game Plus (چرخه '+fa(window.SJ_NGP.level()+1)+') — جایزه +۵۰٪', ()=>window.SJ_NGP.start('extreme')]);
 }
 b.push(['↩️ برگشت', title]);
 show('🎚️ انتخاب حالت بازی و درجه سختی',
  '• حالت آزاد: کاوش کامل مدرسه و شهر اطراف بدون خطر باخت.\n• کابوس: دشمن‌های تیزهوش با حافظه رفتاری، مصرف سریع‌تر و پاداش ۱.۸ برابری سکه!\n• New Game Plus: شروع دوباره با تمام مهارت‌ها و چالش قوی‌تر.', b);
};

window.newGame = function(dif, slot){
 if(!slot && window.SJ_SAVES) return window.SJ_SAVES.openMenu('new', dif);
 _newGame(dif, slot);
 if(S){
  S.coins = dif==='free' ? 150 : 40;
  S.seed = Math.floor(Math.random()*99999)+1;
  S.ngPlus = (typeof UPG!=='undefined' && UPG.ngPlus) ? UPG.ngPlus : 0;
  if(window.SJ_SEED) window.SJ_SEED.apply(S.seed);
 }
};

window.title = function(){
 _title();
 // جایگزینی دکمه ادامه بازی با منوی ۵ جایگاهی + افزودن دسترسی سریع فروشگاه/گرافیک در صورت نیاز
 const bx = $('box');
 if(bx){
  const any5 = [1,2,3,4,5].some(i=>{const r=readSlot(i); return r&&!r.bad});
  Array.from(bx.querySelectorAll('button')).forEach(btn=>{
   if(btn.textContent.includes('ادامه بازی')){
    btn.textContent = '⏩ ادامه بازی (۵ جایگاه ذخیره)';
    btn.onclick = ()=>{if(window.SJ_SAVES) window.SJ_SAVES.openMenu('load')};
   }
  });
  if(any5 && !Array.from(bx.querySelectorAll('button')).some(bt=>bt.textContent.includes('ادامه بازی'))){
   const b = document.createElement('button');
   b.textContent = '⏩ ادامه بازی (۵ جایگاه ذخیره)';
   b.onclick = ()=>{if(window.SJ_SAVES) window.SJ_SAVES.openMenu('load')};
   bx.insertBefore(b, bx.children[2]||null);
  }
  if(window.SJ_NGP && window.SJ_NGP.unlocked()){
   const ngb = document.createElement('button');
   ngb.textContent = '🌟 New Game Plus (چرخه '+fa(window.SJ_NGP.level()+1)+')';
   ngb.onclick = ()=>window.SJ_NGP.start('extreme');
   bx.appendChild(ngb);
  }
 }
};

window.pauseMenu = function(){
 _pauseMenu();
 const bx = $('box');
 if(bx){
  if(window.SJ_SHOP){
   const sb = document.createElement('button');
   sb.textContent = '🛒 فروشگاه شبانه‌روزی ('+fa(S?S.coins||0:0)+' سکه)';
   sb.onclick = ()=>window.SJ_SHOP.open();
   bx.appendChild(sb);
  }
  if(window.SJ_ALLY){
   const ab = document.createElement('button');
   ab.textContent = '🤝 مدیریت همراه فعال';
   ab.onclick = ()=>window.SJ_ALLY.openMenu();
   bx.appendChild(ab);
  }
  if(window.SJ_SAVES){
   const svb = document.createElement('button');
   svb.textContent = '🗂️ مدیریت ۵ جایگاه ذخیره';
   svb.onclick = ()=>window.SJ_SAVES.openMenu('load');
   bx.appendChild(svb);
  }
  if(window.SJ_GFX){
   const gb = document.createElement('button');
   gb.textContent = '⚡ تنظیمات گرافیک و سقف FPS';
   gb.onclick = ()=>window.SJ_GFX.openPanel(pauseMenu);
   bx.appendChild(gb);
  }
 }
};

window.settings = function(back){
 _settings(back);
 const bx = $('box');
 if(bx && window.SJ_GFX){
  const gb = document.createElement('button');
  gb.textContent = '⚡ سقف FPS و بهینه‌ساز Galaxy A26';
  gb.onclick = ()=>window.SJ_GFX.openPanel(()=>window.settings(back));
  bx.insertBefore(gb, bx.lastElementChild);
 }
};

// ۴) ثبت رفتار پنهان شدن در حافظه رفتاری AI
window.hideIn = function(k){
 _hideIn(k);
 if(window.SJ_BRAIN) window.SJ_BRAIN.record('hide');
};

// ۵) پاداش سکه در پایان هر شب
window.morning = function(){
 if(window.SJ_SHOP) window.SJ_SHOP.addCoins(40, 'پاداش زنده ماندن شب');
 _morning();
};

// ۶) جایگزینی دیالوگ NPCها با سیستم احساسات و مکالمه شاخه‌ای
window.startNight = function(){
 if(S && S.coins===undefined) S.coins = S.dif==='free'?150:40;
 _startNight();
};

// ۷) اتصال همه سیستم‌ها به حلقه update
window.update = function(dt){
 // کاهش مصرف باتری وقتی ارتقای فروشگاه خریده شده
 const prevBat = S ? S.bat : 100;
 _update(dt);
 if(S && S.batCapUp && prevBat !== undefined && S.bat < prevBat){
  S.bat = Math.min(100, S.bat + (prevBat - S.bat)*0.28);
 }
 if(mode!=='play' || !S || !P) return;
 if(window.SJ_BRAIN) window.SJ_BRAIN.tick(dt);
 if(window.SJ_ALLY) window.SJ_ALLY.tick(dt);
 if(window.SJ_AV) window.SJ_AV.tick(dt);
};

// ۸) انیمیشن‌های حرفه‌ای‌تر
window.animPerson = function(p, t, opt){
 _animPerson(p, t, opt);
 if(window.SJ_ANIM) window.SJ_ANIM.enhance(p, t, opt);
};

// ۹) هدف‌های تعاملی شهر و مکالمه شاخه‌ای NPCها
window.target = function(){
 const ct = window.SJ_CITY ? window.SJ_CITY.nearTarget() : null;
 if(ct) return ct;
 // مکالمه شاخه‌ای با NPCهای مستقل
 if(P && window.SJ_NPCS && window.SJ_EMOTION){
  for(const n of window.SJ_NPCS.list){
   if(n.m===P.m && Math.hypot(n.x-P.x, n.y-P.y)<1.95){
    return {t:'صحبت با '+n.name.split(' ')[0]+' 💬', f:()=>window.SJ_EMOTION.openBranchDialog(n)};
   }
  }
 }
 return _target();
};

// ۱۰) پشتیبانی شهر در نقشه و آسمان فضای باز
window.draw = function(){
 _draw();
 if(stage || !P || !S || camView!=null) return;
 if(P.m==='t' && typeof scene!=='undefined' && scene){
  stars.visible = true;
  if(window.SJ_TIME){
   const sk = window.SJ_TIME.getSkyHex(true);
   scene.background.setHex(sk); scene.fog.color.setHex(sk); scene.fog.far = 48;
  }
 }
};

window.hud = function(){
 _hud();
 if(!S||!P||mode!=='play') return;
 const pl = $('place');
 if(pl && P.m==='t') pl.textContent = '🌆 محله سجاد';
 const pb = $('plrbadge');
 if(pb && S.coins!==undefined){
  pb.textContent += ' · 💰 '+fa(S.coins);
 }
};

window.syncX = function(){
 _syncX();
 const on = mode==='play' && !stage && !!P && !!S;
 const sb = $('shopbtn'); if(sb) sb.style.display = on ? 'block' : 'none';
 const ab = $('allybtn'); if(ab) ab.style.display = (on && window.SJ_ALLY && window.SJ_ALLY.activeId) ? 'block' : 'none';
};

window.drawMap = function(){
 _drawMap();
 // افزودن نشانگر شهر روی تب‌های نقشه
 const mt = $('maptabs');
 if(mt && !mt.querySelector('[data-lv="t"]')){
  const b = document.createElement('button');
  b.dataset.lv = 't'; b.textContent = 'شهر';
  b.onclick = ()=>{if(window.SJ_MAP) window.SJ_MAP.setFloor('t')};
  mt.appendChild(b);
 }
};

// ۱۱) همگام‌سازی کامل با Android Bridge
window.getPlayerState = function(){
 const st = _getPlayerState();
 return Object.assign(st, {
  coins: S ? (S.coins||0) : 0,
  ngPlus: S ? (S.ngPlus||0) : 0,
  fpsCap: (typeof G!=='undefined' && G.fpsCap!==undefined) ? G.fpsCap : 60,
  activeAlly: (window.SJ_ALLY && window.SJ_ALLY.activeId) ? window.SJ_ALLY.activeId : ''
 });
};
if(window.PlayerAPI){
 window.PlayerAPI.openShop = ()=>{if(window.SJ_SHOP) window.SJ_SHOP.open(); return true};
 window.PlayerAPI.openSaves = ()=>{if(window.SJ_SAVES) window.SJ_SAVES.openMenu('load'); return true};
 window.PlayerAPI.openGfx = ()=>{if(window.SJ_GFX) window.SJ_GFX.openPanel(); return true};
 window.PlayerAPI.allySkill = ()=>{if(window.SJ_ALLY) window.SJ_ALLY.useAbility(); return true};
 window.PlayerAPI.enterTown = ()=>{if(window.SJ_CITY && window.SJ_CITY.canEnterTown()){window.SJ_CITY.enter(); return true} return false};
}

// ۱۲) کنترل واقعی سقف FPS و شمارنده فریم‌تایم (بهینه برای Galaxy A26)
let lastFrameMs = 0, capLast = 0;
const origLoop = window.loop;
window.loop = function(t){
 const cap = (typeof G!=='undefined' && G.fpsCap) ? G.fpsCap : 0;
 if(cap > 0 && t - capLast < (1000 / cap) - 2){
  requestAnimationFrame(window.loop);
  return;
 }
 const ft = lastFrameMs ? (t - lastFrameMs) : 16;
 lastFrameMs = t; capLast = t;
 // به‌روزرسانی دقیق نمایش FPS + ms روی صفحه
 origLoop(t);
 if(typeof G!=='undefined' && G.fps){
  const fe = $('fps');
  if(fe && fe.textContent && !fe.textContent.includes('ms')) fe.textContent += ' ('+Math.round(ft)+'ms)';
 }
};

// ۱۳) اتصال دکمه‌های جدید روی صفحه
const sb = $('shopbtn'); if(sb) sb.onclick = ()=>{if(window.SJ_SHOP) window.SJ_SHOP.open()};
const alb = $('allybtn'); if(alb) alb.onclick = ()=>{if(window.SJ_ALLY) window.SJ_ALLY.openMenu()};

// ۱۴) اجرای ایمن بازی پس از بارگذاری کامل همه ۹ ماژول
if(typeof window.bootGame === 'function') window.bootGame();
})();
