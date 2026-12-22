/* =====================================================================
 * ماژول ۵: یکپارچه‌سازی تمیز همه ۱۵ قابلیت با هسته بازی بدون حذف کد قبلی
 * ===================================================================== */
(function(){
"use strict";

// ۱) گسترش نقشه قبل از initGfx تا کل دیوارها، درها، کتابخانه و تونل‌ها یک‌بار ساخته شوند
if(window.SJ_WORLD) window.SJ_WORLD.expand();
if(window.SJ_CUST) window.SJ_CUST.registerCinematics();

// ۲) نگهداری ارجاع به توابع اصلی هسته
const _initGfx = window.initGfx;
const _update = window.update;
const _draw = window.draw;
const _target = window.target;
const _hud = window.hud;
const _syncX = window.syncX;
const _drawMap = window.drawMap;
const _snapS = window.snapS;
const _restoreS = window.restoreS;
const _showInv = window.showInv;
const _startNight = window.startNight;
const _morning = window.morning;
const _buildUpgradedPlayer = window.buildUpgradedPlayer;
const _getPlayerState = window.getPlayerState;
const _cutPower = window.cutPower;
const _pauseMenu = window.pauseMenu;
const _title = window.title;

// مقدار پیش‌فرض فیلدهای شخصی‌سازی جدید در UPG
if(typeof UPG !== 'undefined'){
 if(!UPG.acc) UPG.acc = 'none';
 if(!UPG.beam) UPG.beam = 'warm';
}

// ۳) ساخت دکور کتابخانه، درمانگاه، تونل‌ها، NPCها و اشیای فیزیکی بعد از initGfx
window.initGfx = function(){
 const ok = _initGfx();
 if(ok){
  if(window.SJ_WORLD) window.SJ_WORLD.buildDecor();
  if(window.SJ_NPCS) window.SJ_NPCS.build();
  if(window.SJ_PHYS) window.SJ_PHYS.build();
 }
 return ok;
};

// ۴) ذخیره و بازیابی سازگار با نسخه‌های قبلی
window.snapS = function(){
 const d = _snapS();
 return Object.assign(d, {
  clock: S.clock || 0,
  fear: Math.round(S.fear || 0),
  libOpen: !!S.libOpen,
  bookSeq: S.bookSeq || [],
  breakerSeq: S.breakerSeq || [],
  powerStable: !!S.powerStable,
  tunVisited: !!S.tunVisited,
  visited: S.visited || ['g'],
  decoys: S.decoys || 0,
  introCineDone: !!S.introCineDone,
  cinePowDone: !!S.cinePowDone
 });
};
window.restoreS = function(d, slot){
 _restoreS(d, slot);
 if(!S) return;
 S.clock = d.clock !== undefined ? d.clock : 0;
 S.fear = d.fear !== undefined ? d.fear : 12;
 S.libOpen = !!d.libOpen;
 S.bookSeq = Array.isArray(d.bookSeq) ? d.bookSeq : [];
 S.breakerSeq = Array.isArray(d.breakerSeq) ? d.breakerSeq : [];
 S.powerStable = !!d.powerStable;
 S.tunVisited = !!d.tunVisited;
 S.visited = Array.isArray(d.visited) ? d.visited : ['g'];
 S.decoys = d.decoys || 0;
 S.introCineDone = !!d.introCineDone;
 S.cinePowDone = !!d.cinePowDone;
};

// ۵) شروع شب و صبح + دستاوردها و میان‌پرده ورود
window.startNight = function(){
 if(S){
  if(S.clock===undefined) S.clock = ((S.night-1)*35)%220;
  if(S.fear===undefined) S.fear = 12;
  if(!S.visited) S.visited = ['g'];
 }
 if(window.SJ_NPCS) window.SJ_NPCS.reset();
 if(window.SJ_PHYS) window.SJ_PHYS.reset();
 _startNight();
 if(S && S.night===1 && !S.introCineDone && window.SJ_PZL){
  S.introCineDone = true;
  // اجرای میان‌پرده ورود بعد از پایان دیالوگ کوتاه شب ۱
  setTimeout(()=>{if(mode==='play' && !modal) window.SJ_PZL.playCine(101)}, 1800);
 }
};
window.morning = function(){
 const n = S ? S.night : 1;
 if(window.SJ_ACH) window.SJ_ACH.onMorning(n);
 _morning();
};

// ۶) جلوگیری از قطع برق تصادفی بعد از حل معمای تابلو فیوز + میان‌پرده قطع برق
window.cutPower = function(z){
 if(S && S.powerStable){
  if(typeof say==='function') say('⚡ نوسان برق مهار شد! (تابلو فیوز پایدار است)',2.8);
  return;
 }
 _cutPower(z);
 if(window.SJ_FEAR) window.SJ_FEAR.add(14);
 if(S && !S.cinePowDone && window.SJ_PZL && mode==='play' && !modal){
  S.cinePowDone = true;
  setTimeout(()=>{if(mode==='play' && !modal) window.SJ_PZL.playCine(103)}, 900);
 }
};

// ۷) مدل سه‌بعدی بازیکن با اکسسوری و رنگ پرتو چراغ‌قوه
window.buildUpgradedPlayer = function(){
 const p = _buildUpgradedPlayer();
 if(window.SJ_CUST) window.SJ_CUST.applyCustomToPlayer(p);
 return p;
};

// ۸) حلقه منطقی بازی
window.update = function(dt){
 _update(dt);
 if(mode!=='play' || !S || !P) return;
 if(window.SJ_TIME) window.SJ_TIME.tick(dt);
 if(window.SJ_FEAR) window.SJ_FEAR.tick(dt);
 if(window.SJ_NPCS) window.SJ_NPCS.tick(dt);
 if(window.SJ_PHYS) window.SJ_PHYS.tick(dt);
 if(window.SJ_WORLD) window.SJ_WORLD.tick(dt);
 if(window.SJ_ACH){
  window.SJ_ACH.visit(P.m);
  if(Math.floor(S.pt||0)%5===0) window.SJ_ACH.check();
 }
};

// ۹) حلقه رندر سه‌بعدی با چرخه شب و روز، لرزش استرس، NPCها، فیزیک و مینی‌رادار
window.draw = function(){
 _draw();
 if(stage || !P || !S) return;
 if(camView!=null) return;

 const out = (P.m==='g'&&P.y>16.3&&P.zs<.5)||P.m==='r';
 // اعمال چرخه شب و روز روی آسمان، مه و نور محیطی
 if(window.SJ_TIME && typeof scene!=='undefined' && scene){
  const skyHex = window.SJ_TIME.getSkyHex(out);
  scene.background.setHex(skyHex);
  scene.fog.color.setHex(skyHex);
  scene.fog.far = Math.max(8, scene.fog.far * window.SJ_TIME.getFogMul());
  if(typeof amb!=='undefined' && amb) amb.intensity *= window.SJ_TIME.getAmbMul();
 }
 // اعمال رنگ نور چراغ‌قوه شخصی‌سازی‌شده
 if(window.SJ_CUST && typeof spot!=='undefined' && spot){
  const bm = window.SJ_CUST.BEAM_COLORS[UPG.beam] || window.SJ_CUST.BEAM_COLORS.warm;
  spot.color.setHex(bm.hex);
 }
 // لرزش ظریف دوربین بر اثر استرس و ترس بالا
 if(window.SJ_FEAR){
  const tr = window.SJ_FEAR.tremor();
  if(tr > 0){
   cam.rotation.z += Math.sin(time*17) * tr;
   cam.position.y += Math.cos(time*11) * tr * 0.45;
  }
  window.SJ_FEAR.applyFX();
 }
 // رسم NPCها و اشیای فیزیکی
 const vis = new Set([P.m]);
 for(const s of STAIRS){
  if(s.a!==P.m && s.b!==P.m) continue;
  const o = s.a===P.m?s.b:s.a, cx=(s.x0+s.x1+1)/2, cy=(s.y0+s.y1+1)/2;
  if(P.st===s || Math.hypot(P.x-cx,P.y-cy)<9) vis.add(o);
 }
 if(window.SJ_NPCS) window.SJ_NPCS.draw(vis);
 if(window.SJ_PHYS) window.SJ_PHYS.draw(vis);
 if(window.SJ_MAP) window.SJ_MAP.drawMiniRadar();
};

// ۱۰) هدف‌های تعاملی جدید (NPC، فیزیک، کتابخانه، تونل، تابلو فیوز)
window.target = function(){
 const wt = window.SJ_WORLD ? window.SJ_WORLD.nearTarget() : null;
 if(wt) return wt;
 const nt = window.SJ_NPCS ? window.SJ_NPCS.nearTarget() : null;
 if(nt) return nt;
 const base = _target();
 if(base) return base;
 return window.SJ_PHYS ? window.SJ_PHYS.nearTarget() : null;
};

// ۱۱) HUD + ساعت چرخه شب و روز
window.hud = function(){
 _hud();
 if(!S||!P||mode!=='play') return;
 const clk = $('clockbadge');
 if(clk && window.SJ_TIME){
  const ph = window.SJ_TIME.getPhase();
  clk.textContent = ph.icon+' '+window.SJ_TIME.getLabel()+' · '+ph.name;
  clk.style.display = 'block';
 }
};

// ۱۲) دکمه‌های جدید روی صفحه (پرتاب شیء، رادار، دستاوردها، تب‌های طبقه نقشه)
window.syncX = function(){
 _syncX();
 const on = mode==='play' && !stage && !!P && !!S;
 const tb = $('throwb');
 if(tb) tb.style.display = (on && window.SJ_PHYS && window.SJ_PHYS.hasHeld()) ? 'block' : 'none';
 const rb = $('radarbtn');
 if(rb) rb.style.display = on ? 'block' : 'none';
 const ab = $('achbtn');
 if(ab) ab.style.display = on ? 'block' : 'none';
 const mt = $('maptabs');
 if(mt) mt.style.display = (on && mapOn && !pcView) ? 'flex' : 'none';
 const clk = $('clockbadge');
 if(clk && !on) clk.style.display = 'none';
 if(!on){
  const mr = $('minirad'); if(mr) mr.style.display = 'none';
  const fb = $('fearbar'), fl = $('fearlbl'); if(fb) fb.style.display='none'; if(fl) fl.style.display='none';
 }
};

// ۱۳) نقشه زنده با امکان جابه‌جایی بین طبقات
window.drawMap = function(){
 const origM = P ? P.m : 'g';
 const override = (!pcView && window.SJ_WORLD && window.SJ_WORLD.mapFloor) ? window.SJ_WORLD.mapFloor : null;
 if(override && P) P.m = override;
 _drawMap();
 if(override && P) P.m = origM;
 const L = pcView ? pcLv : (override || origM);
 const c = $('mapfs');
 if(c && window.SJ_MAP){
  const w=c.width, h=c.height, s=Math.min((w-20)/W,(h-200)/H), ox=(w-W*s)/2, oy=(h-H*s)/2-6, mlv=(S&&S.mapLv)||1;
  window.SJ_MAP.enhanceOverlay(c.getContext('2d'), L, s, ox, oy, mlv);
 }
 // برجسته‌سازی تب فعال نقشه
 const mt = $('maptabs');
 if(mt){
  Array.from(mt.children).forEach(btn=>{
   btn.classList.toggle('on', btn.dataset.lv === L);
  });
 }
};

// ۱۴) جایگزینی کوله‌پشتی با نسخه پیشرفته و دسته‌بندی‌شده
window.showInv = function(){
 if(window.SJ_INV) window.SJ_INV.open();
 else _showInv();
};

// ۱۵) اضافه کردن دکمه دستاوردها به منوی اصلی و توقف
window.pauseMenu = function(){
 _pauseMenu();
 const bx = $('box');
 if(bx){
  const b = document.createElement('button');
  b.textContent = '🏆 دستاوردها و رکوردها ('+fa(window.SJ_ACH.unlocked.size)+'/'+fa(window.SJ_ACH.defs.length)+')';
  b.onclick = ()=>window.SJ_ACH.openModal();
  bx.appendChild(b);
 }
};
window.title = function(){
 _title();
 const bx = $('box');
 if(bx && window.SJ_ACH){
  const b = document.createElement('button');
  b.textContent = '🏆 دستاوردها و رکوردها ('+fa(window.SJ_ACH.unlocked.size)+'/'+fa(window.SJ_ACH.defs.length)+')';
  b.onclick = ()=>window.SJ_ACH.openModal();
  bx.appendChild(b);
 }
};

// ۱۶) همگام‌سازی کامل با پل اندروید (PlayerAPI)
window.getPlayerState = function(){
 const st = _getPlayerState();
 const ach = window.SJ_ACH ? window.SJ_ACH.exportState() : {achCount:0,achTotal:12,decoys:0,nightsCleared:0};
 return Object.assign(st, {
  fear: Math.round(S && S.fear !== undefined ? S.fear : 0),
  clock: window.SJ_TIME ? window.SJ_TIME.getLabel() : '۲۲:۰۰',
  phase: window.SJ_TIME ? window.SJ_TIME.getPhase().name : 'شامگاه',
  acc: UPG.acc || 'none',
  beam: UPG.beam || 'warm',
  achCount: ach.achCount,
  achTotal: ach.achTotal,
  decoys: ach.decoys,
  nightsCleared: ach.nightsCleared
 });
};
if(window.PlayerAPI){
 window.PlayerAPI.setAcc = (a)=>{
  if(!window.SJ_CUST || !window.SJ_CUST.ACC_STYLES[a]) return false;
  UPG.acc = a; rebuildPlayerModel(); saveUpg();
  say('🕶️ اکسسوری جدید: '+window.SJ_CUST.ACC_STYLES[a].n, 2.2);
  return true;
 };
 window.PlayerAPI.setBeam = (b)=>{
  if(!window.SJ_CUST || !window.SJ_CUST.BEAM_COLORS[b]) return false;
  UPG.beam = b; rebuildPlayerModel(); saveUpg();
  say('🔦 رنگ نور چراغ‌قوه: '+window.SJ_CUST.BEAM_COLORS[b].n, 2.2);
  return true;
 };
 window.PlayerAPI.openAchievements = ()=>{
  if(window.SJ_ACH) window.SJ_ACH.openModal();
  return true;
 };
 window.PlayerAPI.resetPause = ()=>{
  if(mode==='play'&&!modal) window.pauseMenu();
  else if(modal){$('ov').style.display='none';modal=false}
 };
}

// ۱۷) اتصال رویدادهای دکمه‌های جدید
const tb = $('throwb'); if(tb) tb.onclick = ()=>{if(window.SJ_PHYS) window.SJ_PHYS.throwProp()};
const rb = $('radarbtn'); if(rb) rb.onclick = ()=>{if(window.SJ_MAP) window.SJ_MAP.toggleRadar()};
const ab = $('achbtn'); if(ab) ab.onclick = ()=>{if(window.SJ_ACH) window.SJ_ACH.openModal()};
const mt = $('maptabs');
if(mt){
 Array.from(mt.children).forEach(btn=>{
  btn.onclick = ()=>{if(window.SJ_MAP) window.SJ_MAP.setFloor(btn.dataset.lv)};
 });
}
const origMapToggle = window.toggleMap;
window.toggleMap = function(){
 if(window.SJ_WORLD && !mapOn) window.SJ_WORLD.mapFloor = null;
 origMapToggle();
 const mt2 = $('maptabs'); if(mt2) mt2.style.display = (mapOn && !pcView) ? 'flex' : 'none';
};

// ۱۸) شروع بازی به پایان ماژول ۰۹ منتقل شد تا تمام ماژول‌ها پیش از initGfx بارگذاری شوند
})();
