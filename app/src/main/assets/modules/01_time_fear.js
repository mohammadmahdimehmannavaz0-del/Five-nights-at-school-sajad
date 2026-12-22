/* =====================================================================
 * ماژول ۱: چرخه شب و روز + سیستم استرس و ترس (SJ_TIME & SJ_FEAR)
 * ===================================================================== */
(function(){
"use strict";

const CYCLE_LEN = 480; // ۲۲:۰۰ تا ۰۶:۰۰ = ۴۸۰ دقیقه بازی
const REAL_TO_GAME_MIN = 1.65; // سرعت قابل‌مشاهده و متوازن چرخه

function pad2(n){return String(Math.floor(n)).padStart(2,'0')}
function formatClock(m){
 const tot = (22*60 + Math.floor(m||0)) % (24*60);
 const hh = Math.floor(tot/60), mm = tot%60;
 return fa(pad2(hh)+':'+pad2(mm));
}
function clockHour(m){return ((22*60 + (m||0))/60) % 24}
function phaseInfo(m){
 const h = clockHour(m);
 if(h >= 22) return {id:'dusk',name:'شامگاه',icon:'🌆',fogMul:1.05,ambMul:1.08,skyTop:'#0d1633',fearMul:.9};
 if(h < 2) return {id:'mid',name:'نیمه‌شب',icon:'🌙',fogMul:.94,ambMul:.92,skyTop:'#070d24',fearMul:1.15};
 if(h < 4.5) return {id:'deep',name:'تاریک‌ترین ساعت',icon:'🌑',fogMul:.84,ambMul:.78,skyTop:'#040614',fearMul:1.35};
 if(h < 5.5) return {id:'dawn',name:'سپیده‌دم',icon:'🌅',fogMul:1.18,ambMul:1.22,skyTop:'#282046',fearMul:.75};
 return {id:'sunrise',name:'طلوع',icon:'🌄',fogMul:1.38,ambMul:1.45,skyTop:'#6b4e68',fearMul:.45};
}
function lerpColorHex(a,b,t){
 const c1=new THREE.Color(a),c2=new THREE.Color(b);
 return c1.lerp(c2,Math.max(0,Math.min(1,t))).getHex();
}

const SJ_TIME = {
 ensure(){if(!S)return;if(S.clock===undefined)S.clock=(S.night-1)*35%220;},
 tick(dt){
  if(!S)return;
  this.ensure();
  S.clock = (S.clock + dt * REAL_TO_GAME_MIN) % CYCLE_LEN;
 },
 getClock(){return S ? (S.clock||0) : 0},
 getLabel(){return formatClock(this.getClock())},
 getPhase(){return phaseInfo(this.getClock())},
 getSkyHex(isOut){
  if(!isOut) return (P && P.m==='b') ? 0x050303 : 0x03040a;
  const h = clockHour(this.getClock());
  if(h >= 22) return lerpColorHex('#162142','#0a1230',(h-22)/2);
  if(h < 2) return lerpColorHex('#0a1230','#050816',h/2);
  if(h < 4.5) return 0x040713;
  if(h < 5.5) return lerpColorHex('#0a1230','#3a2c4f',h-4.5);
  return lerpColorHex('#3a2c4f','#8c6352',Math.min(1,(h-5.5)*2));
 },
 getAmbMul(){
  const h = clockHour(this.getClock());
  if(h >= 4.5 && h < 6) return 1.15 + (h-4.5)*0.45;
  if(h >= 2 && h < 4.5) return 0.78;
  return 1.0;
 },
 getFogMul(){
  const ph = this.getPhase();
  return ph.fogMul;
 }
};

let breathT = 0, fearHbT = 0, panicCooldown = 0;

const SJ_FEAR = {
 ensure(){if(!S)return;if(S.fear===undefined)S.fear=12;if(S.maxFearNight===undefined)S.maxFearNight=S.fear;},
 add(amount,reason){
  if(!S)return;this.ensure();
  const prev = S.fear;
  S.fear = Math.max(0, Math.min(100, S.fear + amount));
  if(S.fear > (S.maxFearNight||0)) S.maxFearNight = S.fear;
  if(amount >= 10 && S.fear >= 65 && prev < 65 && typeof say==='function'){
   say('😰 استرست خیلی بالا رفت! کنار نور یا آرام‌بخش استراحت کن.',3.5);
  }
 },
 calm(amount){
  if(!S)return;this.ensure();
  S.fear = Math.max(0, S.fear - amount);
 },
 tick(dt){
  if(!S||!P||mode!=='play')return;
  this.ensure();
  const ph = SJ_TIME.getPhase();
  let delta = 0;

  // تاریکی و قطع برق
  const powOff = (typeof POW!=='undefined' && POW[P.m]===false);
  const flOn = S.inv && S.inv.has('flash') && !S.fOff && (S.bat||0)>0;
  if(powOff && !flOn) delta += 3.6 * ph.fearMul;
  else if(!flOn && P.m==='b') delta += 2.6 * ph.fearMul;
  else if(!flOn && P.m!=='r') delta += 1.0 * ph.fearMul;
  else if(flOn) delta -= 1.2;

  // نزدیکی به دشمن‌ها
  let nearFoe = 99;
  for(const f of foes){
   if(f.m!==P.m)continue;
   const d = Math.hypot(f.x-P.x, f.y-P.y);
   if(d < nearFoe) nearFoe = d;
   if(f.chase>0 && d<10) delta += 7.5;
  }
  if(nearFoe < 4.5) delta += 5.5;
  else if(nearFoe < 9) delta += 2.4;

  // مکان‌های امن / روشن / کنار شخصیت‌های دوست
  const safeInfirm = (P.m==='g' && P.x>=23 && P.x<=32 && P.y>=11 && P.y<=15);
  const safeGuardRoom = (P.m==='g' && P.x>=24 && P.x<=29 && P.y>=17 && P.y<=21);
  if((safeInfirm || safeGuardRoom) && !powOff) delta -= 3.8;

  if(typeof CHARGE_STATIONS!=='undefined'){
   if(CHARGE_STATIONS.some(cs=>cs.m===P.m && Math.hypot(cs.x+.5-P.x,cs.y+.5-P.y)<3.5)) delta -= 2.2;
  }
  if(window.SJ_NPCS && window.SJ_NPCS.nearFriendly(P.m,P.x,P.y,4.8)) delta -= 4.2;

  // قایم شدن دلهره‌آور وقتی دشمن نزدیکه
  if(P.hidden && nearFoe < 6) delta += 2.8;
  else if(P.hidden) delta += 0.3;

  // سختی بازی
  if(S.dif==='easy') delta *= 0.65;
  else if(S.dif==='hard') delta *= 1.25;

  S.fear = Math.max(0, Math.min(100, S.fear + delta * dt));
  if(S.fear > (S.maxFearNight||0)) S.maxFearNight = S.fear;

  // افکت‌های واقعی استرس روی استقامت، لرزش دوربین و صدا
  if(S.fear >= 70 && P.sta!==undefined && P.run) P.sta = Math.max(0, P.sta - dt*0.07);
  if(S.fear >= 58){
   if((breathT-=dt) <= 0){
    const k = (S.fear-55)/45;
    if(typeof noiseHit3D==='function') noiseHit3D(.22, .025 + k*.04, 650, 1.8);
    else if(typeof beep==='function') beep(110,.15,'sine',.02);
    breathT = Math.max(1.25, 2.7 - k*1.3);
   }
  }
  if(S.fear >= 75){
   if((fearHbT-=dt) <= 0){
    if(typeof beep==='function') beep(52,.14,'sine',.07);
    if(typeof vib==='function') vib(18);
    fearHbT = Math.max(.48, .92 - (S.fear-75)/100);
   }
  }
  panicCooldown = Math.max(0, panicCooldown-dt);
  if(S.fear >= 92 && panicCooldown<=0 && !P.hidden){
   panicCooldown = 14;
   if(typeof say==='function') say('💓 ضربان قلبت شدید شده! سریع نفس بکش و به جای روشن برو.',3.2);
   if(typeof vib==='function') vib(75);
  }
 },
 tremor(){
  if(!S) return 0;
  const f = S.fear || 0;
  if(f < 50) return 0;
  return ((f - 50) / 50) * 0.018;
 },
 applyFX(){
  const el = document.getElementById('fearfx');
  if(!el || !S) return;
  const f = S.fear || 0;
  const op = f < 40 ? 0 : Math.min(0.88, ((f-40)/60) * (0.65 + 0.25*Math.sin(time*(f>75?7:3))));
  el.style.opacity = op.toFixed(2);
  const bar = document.getElementById('fearbar');
  const lbl = document.getElementById('fearlbl');
  if(bar && lbl && mode==='play' && !stage && P){
   bar.style.display = lbl.style.display = 'block';
   bar.firstChild.style.width = Math.round(f)+'%';
   bar.firstChild.style.background = f>=75 ? 'linear-gradient(90deg,#ef4444,#991b1b)' : f>=45 ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#34d399,#38bdf8)';
   lbl.textContent = (f>=75?'😱 ':'😨 ')+fa(Math.round(f))+'٪';
  }else if(bar && lbl){
   bar.style.display = lbl.style.display = 'none';
  }
 }
};

window.SJ_TIME = SJ_TIME;
window.SJ_FEAR = SJ_FEAR;
})();
