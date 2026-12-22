/* =====================================================================
 * ماژول ۶: هوش مصنوعی با حافظه رفتاری، احساسات و مکالمه شاخه‌ای،
 *          برنامه زمانی مستقل NPCها، داستان پویا و سیستم همراه فعال
 * ===================================================================== */
(function(){
"use strict";

/* ---------- ۱. هوش مصنوعی دشمن‌ها با حافظه رفتاری ---------- */
const SJ_BRAIN = {
 ensure(){
  if(!S) return;
  if(!S.aiMem) S.aiMem = {sprints:0, decoysSeen:0, hideCount:0, doorSlams:0, camTrips:0, floorHits:{g:0,u:0,b:0,r:0,t:0}};
 },
 record(kind, val){
  this.ensure();
  if(!S||!S.aiMem) return;
  const m = S.aiMem;
  if(kind==='sprint') m.sprints++;
  else if(kind==='decoy') m.decoysSeen++;
  else if(kind==='hide') m.hideCount++;
  else if(kind==='door') m.doorSlams++;
  else if(kind==='cam') m.camTrips++;
  else if(kind==='floor' && val) m.floorHits[val] = (m.floorHits[val]||0)+1;
 },
 // هوش مصنوعی اگر زیاد فریب بخورد، دیگر به‌راحتی دنبال صدا نمی‌رود و مشکوک‌تر می‌شود
 decoyAcceptChance(){
  this.ensure();
  const n = (S && S.aiMem) ? S.aiMem.decoysSeen : 0;
  return Math.max(0.28, 1 - n * 0.16);
 },
 // افزایش هوشیاری دشمن نسبت به رفتار تکراری بازیکن
 alertMultiplier(){
  this.ensure();
  if(!S||!S.aiMem) return 1;
  const m = S.aiMem;
  let k = 1;
  if(m.sprints > 12) k += 0.08;
  if(m.hideCount > 5) k += 0.1;
  if(m.camTrips > 1) k += 0.12;
  if(S.dif==='extreme') k += 0.25;
  if(S.ngPlus && S.ngPlus > 0) k += Math.min(0.3, S.ngPlus * 0.1);
  return Math.min(1.65, k);
 },
 // انتخاب طبقه محبوب بازیکن برای گشت‌زنی هدفمند دشمن
 favoriteFloor(){
  this.ensure();
  if(!S||!S.aiMem) return 'g';
  const fh = S.aiMem.floorHits || {};
  let best = 'g', mx = -1;
  for(const k of ['g','u','b','r']){ if((fh[k]||0) > mx){ mx = fh[k]||0; best = k; } }
  return best;
 },
 tick(dt){
  if(!S||!P||mode!=='play') return;
  this.ensure();
  // نمونه‌برداری دوره‌ای از رفتار بازیکن
  this._t = (this._t||0) + dt;
  if(this._t >= 3){
   this._t = 0;
   this.record('floor', P.m);
   if(P.run && P.moving) this.record('sprint');
  }
  // اعمال حافظه رفتاری روی هوش دشمن‌ها
  const am = this.alertMultiplier();
  foes.forEach(f=>{
   f.aiAdapt = am;
   if(f.chase>0 && S.aiMem.hideCount>=6) f.hunt = Math.max(f.hunt||0, 6);
  });
 },
 summaryText(){
  this.ensure();
  const m = S.aiMem;
  const flName = {g:'طبقه اول',u:'طبقه دوم',b:'زیرزمین',r:'پشت‌بام',t:'شهر'}[this.favoriteFloor()] || 'طبقه اول';
  return 'سطح هوشیاری: '+fa(Math.round(this.alertMultiplier()*100))+'٪ · منطقه حساس: '+flName+' · فریب‌های شناخته‌شده: '+fa(m.decoysSeen);
 }
};

/* ---------- ۵. سیستم داستان پویا ---------- */
const SJ_STORY = {
 ensure(){
  if(!S) return;
  if(!S.storyFlags) S.storyFlags = {};
 },
 setFlag(k, v=true){
  this.ensure();
  if(S) S.storyFlags[k] = v;
 },
 hasFlag(k){
  return !!(S && S.storyFlags && S.storyFlags[k]);
 },
 headline(){
  this.ensure();
  const f = S.storyFlags || {};
  if(f.exposedTruth) return 'تیتر کیوسک: «افشای اسناد سری مدرسه سجاد؛ مدیر تحت تعقیب است!»';
  if(S.libOpen) return 'تیتر کیوسک: «پیدا شدن تونل‌های قدیمی ۱۳۶۳ در زیر مدرسه سجاد!»';
  if(S.powerStable) return 'تیتر کیوسک: «قطعی مرموز برق در خیابان سجاد پس از نیمه‌شب برطرف شد.»';
  if((S.photos||[]).length>=3) return 'تیتر کیوسک: «گزارش‌های شبانه از نورهای مشکوک روی پشت‌بام مدرسه!»';
  if((S.ngPlus||0)>0) return 'تیتر کیوسک: «ساکنان محله می‌گویند حوادث مدرسه سجاد دوباره تکرار شده...»';
  return 'تیتر کیوسک: «هشدار پلیس: پس از ساعت ۲۲ نزدیک مدرسه متروکه سجاد نشوید.»';
 },
 dynamicWhisper(){
  this.ensure();
  const msgs = [];
  if(S.libOpen) msgs.push('قفسه کتابخانه باز شده... حالا راه فرار زیرزمینی را داری.');
  if(S.powerStable) msgs.push('برق مدرسه تثبیت شده و ترس از تاریکی کمتر است.');
  if(this.hasFlag('visitedTown')) msgs.push('فروشگاه شبانه‌روزی محله هنوز باز است؛ از سکه‌هایت استفاده کن!');
  if(this.hasFlag('helpedGuard')) msgs.push('آقای رضایی پشتت است و گشت دشمن‌ها را کندتر می‌کند.');
  if(this.hasFlag('helpedAmir')) msgs.push('امیر دوربین‌های مدرسه را زیر نظر دارد.');
  if(!msgs.length) return 'هر تصمیم تو با شخصیت‌ها و شهر، جریان داستان را عوض می‌کند.';
  return msgs[Math.floor((S.pt||0)/12) % msgs.length];
 }
};

/* ---------- ۲. سیستم احساسات و مکالمه شاخه‌ای + ۳. برنامه زمانی مستقل NPCها ---------- */
const MOOD_INFO = {
 calm:{n:'آرام',icon:'😌',col:'#34d399'},
 worried:{n:'نگران',icon:'😟',col:'#fbbf24'},
 friendly:{n:'صمیمی',icon:'😊',col:'#38bdf8'},
 tired:{n:'خسته',icon:'😪',col:'#94a3b8'},
 alert:{n:'هوشیار',icon:'🧐',col:'#f97316'}
};

const SCHEDULES = {
 amir_npc:[
  {from:22, to:24, task:'بررسی راهرو و کتابخانه', pts:[['g',26,19],['g',26,8],['g',27,3]]},
  {from:0, to:2.5, task:'تحلیل سیستم امنیتی و اتاق دوربین', pts:[['g',26,19],['g',14,19],['g',21,8]]},
  {from:2.5, to:4.5, task:'کاوش آزمایشگاه علوم', pts:[['u',26,8],['u',26,3],['u',18,8]]},
  {from:4.5, to:6, task:'آماده‌باش برای طلوع در حیاط', pts:[['g',12,24],['g',12,32]]}
 ],
 guard_npc:[
  {from:22, to:24, task:'گشت‌زنی حیاط و ورودی', pts:[['g',12,24],['g',30,22],['g',16,32]]},
  {from:0, to:2.5, task:'سرکشی راهروی طبقه اول', pts:[['g',4,8],['g',16,8],['g',27,8]]},
  {from:2.5, to:4.5, task:'استراحت نزدیک درمانگاه', pts:[['g',27,13],['g',21,19]]},
  {from:4.5, to:6, task:'بازرسی دروازه اصلی مدرسه', pts:[['g',11,32],['g',12,26]]}
 ]
};

const SJ_EMOTION = {
 ensure(){
  if(!S) return;
  if(!S.npcMoods) S.npcMoods = {amir_npc:'calm', guard_npc:'worried'};
 },
 getMood(id){
  this.ensure();
  const key = (S && S.npcMoods && S.npcMoods[id]) || 'calm';
  return MOOD_INFO[key] || MOOD_INFO.calm;
 },
 setMood(id, mood){
  this.ensure();
  if(S && MOOD_INFO[mood]) S.npcMoods[id] = mood;
 },
 currentSchedule(id){
  const h = window.SJ_TIME ? (((22*60 + (window.SJ_TIME.getClock()||0))/60)%24) : 23;
  const list = SCHEDULES[id] || [];
  for(const sc of list){
   if(sc.from < sc.to ? (h>=sc.from && h<sc.to) : (h>=sc.from || h<sc.to)) return sc;
  }
  return list[0] || {task:'گشت‌زنی', pts:[['g',12,19]]};
 },
 openBranchDialog(n){
  this.ensure();
  const mood = this.getMood(n.id);
  const sch = this.currentSchedule(n.id);
  const isAlly = window.SJ_ALLY && window.SJ_ALLY.activeId === n.id;

  if(n.id === 'amir_npc'){
   const txt = mood.icon+' وضعیت: '+mood.n+'  ·  🕒 برنامه فعلی: '+sch.task+'\n\n'+(
    mood.n==='صمیمی' ? 'امیر: «رفیق! هر کاری بگی انجام می‌دم. سیستم دوربین‌ها زیر نظر منه.»' :
    mood.n==='نگران' ? 'امیر: «اوضاع داره خطرناک می‌شه... می‌تونم کمکت کنم یا یه باتری بدم.»' :
    'امیر: «سلام! برای کشف راز مدرسه یا رفتن به شهر چه برنامه‌ای داری؟»'
   );
   const b = [
    ['🤝 به عنوان همراه بیا پیشم'+(isAlly?' ✅':''), ()=>{if(window.SJ_ALLY) window.SJ_ALLY.recruit('amir_npc')}],
    ['📷 دوربین‌ها رو ۵۰ ثانیه مختل کن (اعتماد/رایگان)', ()=>{
     if(S.trust>=10 || SJ_STORY.hasFlag('helpedAmir')){
      SJ_STORY.setFlag('helpedAmir',true); this.setMood('amir_npc','friendly');
      CAMS.forEach(c=>c.cd=50);
      say('📡 امیر دوربین‌های مداربسته را به مدت ۵۰ ثانیه مختل کرد!',4);
      if(S.coins!==undefined) S.coins+=10;
     }else{
      say('ابتدا با صحبت صمیمی یا دادن مدرک اعتماد امیر را بالا ببر!',3.2);
     }
    }],
    ['🔋 باتری یدکی بگیر / فروش مدرک (+۲۵ سکه)', ()=>{
     if((S.photos||[]).length>0 && !SJ_STORY.hasFlag('soldAmirPhoto')){
      SJ_STORY.setFlag('soldAmirPhoto',true); S.coins=(S.coins||0)+25; S.trust=(S.trust||0)+12;
      this.setMood('amir_npc','friendly');
      say('💰 یکی از نسخه‌های عکس را به امیر دادی! +۲۵ سکه و +۱۲ اعتماد.',4);
     }else{
      S.trust=(S.trust||0)+6; S.bat=Math.min(100,(S.bat||0)+25);
      this.setMood('amir_npc','calm');
      say('🔋 امیر کمی شارژ داد (+۲۵٪) و +۶ اعتماد.',3.2);
     }
    }],
    ['📰 شنیدن تحلیل هوشمند دشمن', ()=>show('🧠 حافظه رفتاری دشمن', SJ_BRAIN.summaryText()+'\n\n'+SJ_STORY.dynamicWhisper(), [['ممنون',()=>{}]])],
    ['بستن', ()=>{}]
   ];
   return show('🗣️ '+n.name, txt, b);
  }

  // آقای رضایی (نگهبان پیر)
  const txt = mood.icon+' وضعیت: '+mood.n+'  ·  🕒 برنامه فعلی: '+sch.task+'\n\n'+(
   mood.n==='صمیمی' ? 'آقای رضایی: «پسرم، امشب مراقبتم. اگر بیای همراهم، نمی‌گذارم ترس غلبه کنه.»' :
   'آقای رضایی: «هوا سرده و سایه‌ها زیادن. دروازه اصلی که باز شه می‌تونی بری فروشگاه محله.»'
  );
  const b = [
   ['🤝 همراهی با من'+(isAlly?' ✅':''), ()=>{if(window.SJ_ALLY) window.SJ_ALLY.recruit('guard_npc')}],
   ['🍵 دلداری دادن و شنیدن خاطره مدرسه', ()=>{
    S.trust=(S.trust||0)+10; this.setMood('guard_npc','friendly'); SJ_STORY.setFlag('helpedGuard',true);
    if(window.SJ_FEAR) window.SJ_FEAR.calm(35);
    S.coins=(S.coins||0)+15;
    say('😌 آقای رضایی خوشحال شد! استرس -۳۵٪ · +۱۵ سکه · +۱۰ اعتماد.',4);
   }],
   ['🔑 درخواست راهنمایی برای مکان‌های مخفی', ()=>{
    this.setMood('guard_npc','alert');
    show('🗺️ راهنمایی نگهبان','۱) در کتابخانه بال شرقی طبقه اول، ترتیب کتاب‌ها قفسه مخفی تونل را باز می‌کند.\n۲) دروازه اصلی در حالت آزاد یا شب ۵ به خیابان و فروشگاه شبانه‌روزی شهر می‌رسد.\n۳) تابلوی فیوز زیرزمین برق را پایدار می‌کند.',[['ممنون',()=>{}]]);
   }],
   ['بستن', ()=>{}]
  ];
  show('🗣️ '+n.name, txt, b);
 }
};

/* ---------- ۷. سیستم همراه فعال (Active 3D Companion) ---------- */
const SJ_ALLY = {
 activeId: null,
 followMode: true,
 skillCd: 0,
 recruit(id){
  this.activeId = id;
  this.followMode = true;
  if(S){S.ally = id; S.trust = (S.trust||0)+10;}
  SJ_EMOTION.setMood(id, 'friendly');
  if(typeof beep==='function') beep(760,.14,'sine',.09);
  const nm = id==='amir_npc' ? 'امیر' : 'آقای رضایی';
  say('🤝 '+nm+' به عنوان همراه فعال پیشت می‌ماند! دکمه 🤝 را برای دستور یا مهارت ویژه بزن.',4.2);
 },
 dismiss(){
  this.activeId = null;
  if(S) S.ally = '';
  say('همراه به برنامه گشت‌زنی مستقل خودش برگشت.',2.5);
 },
 tick(dt){
  this.skillCd = Math.max(0, this.skillCd - dt);
  if(!this.activeId || !P || !S || !window.SJ_NPCS) return;
  const n = window.SJ_NPCS.list.find(x=>x.id===this.activeId);
  if(!n) return;

  // اعمال اثر همراه روی کاهش ترس
  if(window.SJ_FEAR && n.m===P.m && Math.hypot(n.x-P.x,n.y-P.y)<5.5) window.SJ_FEAR.calm(dt*2.4);

  // به‌روزرسانی برنامه زمانی برای NPC غیرهمراه
  window.SJ_NPCS.list.forEach(o=>{
   if(o.id===this.activeId && this.followMode) return;
   const sch = SJ_EMOTION.currentSchedule(o.id);
   if(sch && sch.pts) o.route = sch.pts;
  });

  if(!this.followMode) return;

  // اگر بازیکن طبقه عوض کرد، همراه هم دنبالش می‌آید (با تاخیر نرم)
  if(n.m !== P.m){
   n.m = P.m; n.x = P.x + 0.9; n.y = P.y + 0.9; n.st = null; n.path = [];
   return;
  }
  const dist = Math.hypot(P.x-n.x, P.y-n.y);
  if(dist > 1.85){
   const dx = P.x-n.x, dy = P.y-n.y;
   const sp = Math.min(3.4, (P.run?2.9:1.95) + (dist>5?0.8:0));
   const nx = n.x + dx/dist*sp*dt, ny = n.y + dy/dist*sp*dt;
   if(walk(n.m, Math.floor(nx), Math.floor(n.y), true)) n.x = nx;
   if(walk(n.m, Math.floor(n.x), Math.floor(ny), true)) n.y = ny;
   n.moving = true; n.wait = 0;
  }else n.moving = false;
 },
 useAbility(){
  if(!this.activeId) return say('ابتدا با صحبت با امیر یا آقای رضایی، یک همراه انتخاب کن!',3);
  if(this.skillCd > 0) return say('⏳ مهارت همراه تا '+fa(Math.ceil(this.skillCd))+' ثانیه دیگر آماده می‌شود.',2.5);
  this.skillCd = 38;
  if(this.activeId === 'amir_npc'){
   CAMS.forEach(c=>c.cd=45);
   if(P) P.senseT = Math.max(P.senseT||0, 9);
   say('📡 امیر اسکن هوشمند زد و دوربین‌ها را مختل کرد!',4);
   beep(920,.16,'triangle',.09);
  }else{
   foes.forEach(f=>{if(f.m===P.m){f.wait = Math.max(f.wait||0, 5.5); f.chase = 0}});
   if(window.SJ_FEAR) window.SJ_FEAR.calm(40);
   say('🔦 آقای رضایی با فانوسش مسیر را روشن کرد و حواس دشمن‌ها را به مدت ۵ ثانیه نگه داشت!',4);
   beep(540,.18,'sine',.09);
  }
 },
 openMenu(){
  if(!this.activeId){
   return show('🤝 سیستم همراه','هنوز همراهی انتخاب نکرده‌ای.\nبا «امیر» یا «آقای رضایی» در مدرسه صحبت کن و گزینه همراهی را بزن تا کمکت کنند!',[['باشه',()=>{}]]);
  }
  const nm = this.activeId==='amir_npc' ? 'امیر (هکر)' : 'آقای رضایی (نگهبان)';
  show('🤝 همراه فعال: '+nm,
   'حالت فعلی: '+(this.followMode?'دنبال کردن تو':'منتظر در مکان فعلی')+'\nمهارت ویژه: '+(this.skillCd>0?fa(Math.ceil(this.skillCd))+' ثانیه تا آماده‌سازی':'آماده ✅'),
   [
    ['⚡ اجرای مهارت ویژه همراه', ()=>this.useAbility()],
    [this.followMode?'✋ همینجا منتظر بمان':'🚶 دوباره دنبالم بیا', ()=>{this.followMode=!this.followMode; say(this.followMode?'همراه دنبالت می‌آید.':'همراه منتظر می‌ماند.',2.2)}],
    ['👋 پایان همراهی', ()=>this.dismiss()],
    ['بستن', ()=>{}]
   ]);
 }
};

window.SJ_BRAIN = SJ_BRAIN;
window.SJ_STORY = SJ_STORY;
window.SJ_EMOTION = SJ_EMOTION;
window.SJ_ALLY = SJ_ALLY;
})();
