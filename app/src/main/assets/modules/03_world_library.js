/* =====================================================================
 * ماژول ۳: کتابخانه اسرارآمیز، اتاق بهداشت، تونل‌های مخفی، تغییرات محیطی
 *          و نقشه زنده با رادار گوشه تصویر
 * ===================================================================== */
(function(){
"use strict";

/* ---------- گسترش نقشه برای کتابخانه، درمانگاه و تونل‌های زیرزمینی ---------- */
function expandWorldV2(){
 // --- بال شرقی طبقه اول (g): راهروی شرقی، کتابخانه اسرارآمیز، اتاق بهداشت ---
 const gg = maps.g.g;
 for(let y=0;y<=16;y++)for(let x=22;x<=35;x++) if(y<16) gg[y][x]='#';
 // اتصال مستقیم راهروی طبقه اول به بال شرقی
 for(let y=7;y<=9;y++)for(let x=21;x<=33;x++) gg[y][x]='.';
 // کتابخانه اسرارآمیز (شمال بال شرقی)
 for(let y=1;y<=5;y++)for(let x=23;x<=33;x++) gg[y][x]='.';
 gg[6][26]='D'; // در کتابخانه
 gg[2][25]='L'; gg[2][30]='L'; gg[4][25]='L'; // قفسه‌های مخفی‌گاه
 // اتاق بهداشت / درمانگاه (جنوب بال شرقی)
 for(let y=11;y<=15;y++)for(let x=23;x<=32;x++) gg[y][x]='.';
 gg[10][27]='D'; // در درمانگاه
 gg[13][24]='K'; gg[14][30]='K';

 // درهای جدید طبقه اول
 [['g',26,6,null,false],['g',27,10,null,false]].forEach(([m,x,y,key,sec])=>{
  if(!doorAt(m,x,y)) doors.push({m,x,y,key,open:false,a:0,hold:0,secret:!!sec,foeOpened:false,lastOpen:0});
 });

 // --- بال شرقی زیرزمین (b): شبکه تونل‌های قدیمی و پناهگاه مخفی ---
 const bg = maps.b.g;
 // اتصال ایمن از کف صاف پای راه‌پله زیرزمین (ردیف ۳۴، ستون ۲۰) به تونل غربی-شرقی
 for(let y=29;y<=32;y++)for(let x=23;x<=36;x++) bg[y][x]='.';
 bg[34][21]='D'; bg[34][22]='.'; bg[33][22]='.'; bg[32][22]='.'; bg[31][22]='.'; bg[32][21]='#';
 // شاخه شمالی تونل به زیر قفسه مخفی کتابخانه
 for(let y=23;y<=29;y++)for(let x=32;x<=34;x++) bg[y][x]='.';
 // شاخه شرقی به چاه قدیمی حیاط مدرسه
 for(let y=30;y<=33;y++)for(let x=34;x<=36;x++) bg[y][x]='.';
 // جای مخفی داخل تونل
 bg[26][32]='K'; bg[31][27]='K';

 if(!doorAt('b',21,34)){
  doors.push({m:'b',x:21,y:34,key:'crowbar',open:false,a:0,hold:0,secret:true,foeOpened:false,lastOpen:0});
 }

 // ثبت جاهای مخفی جدید
 for(const id of ['g','b']){
  maps[id].g.forEach((row,y)=>row.forEach((c,x)=>{
   if('TCKL'.includes(c) && !hides.find(h=>h.m===id&&h.x===x&&h.y===y)){
    hides.push({m:id,x,y,k:c,grp:null});
   }
  }));
 }

 // ثبت نام مناطق و برچسب‌ها
 AREAS.g.push([23,1,33,5,'کتابخانه اسرارآمیز'],[23,7,33,9,'راهروی شرقی ۱'],[23,11,32,15,'اتاق بهداشت']);
 AREAS.b.push([23,29,36,33,'تونل‌های قدیمی'],[32,23,34,29,'راهروی مخفی کتابخانه']);
 LABELS.g.push([26,6,'کتابخانه اسرارآمیز 📚'],[27,10,'اتاق بهداشت 🏥']);
 LABELS.b.push([21,34,'در تونل مخفی 🕳️'],[33,24,'دریچه کتابخانه ⬆️'],[35,32,'چاه حیاط ⬆️']);

 // تجهیزات و مصرفی‌های جدید
 Object.assign(NAMES,{
  medkit:'بسته کمک‌های اولیه', calmdrink:'نوشیدنی آرام‌بخش', libnote:'برگه رمز کتابخانه'
 });
 Object.assign(ICON,{
  medkit:'🩹', calmdrink:'🍵', libnote:'📖'
 });
 items.push(
  {id:'medkit',m:'g',x:29,y:13,n:1},
  {id:'calmdrink',m:'g',x:25,y:14,n:1},
  {id:'libnote',m:'g',x:29,y:4,n:1},
  {id:'batpack3',m:'b',x:26,y:30,n:1}
 );
 NAMES.batpack3='باتری یدکی'; ICON.batpack3='🔋';
 IINFO.medkit=['مصرفی‌ها','یک جان (+۱ ❤️) برمی‌گرداند و کمی استرس را کم می‌کند.','مصرف از کوله‌پشتی'];
 IINFO.calmdrink=['مصرفی‌ها','استرس و ترس را ۴۵٪ کاهش می‌دهد.','مصرف از کوله‌پشتی'];
 IINFO.libnote=['مدارک','ترتیب کتاب‌های ممنوعه: ۱) فهرست گمشدگان، ۲) نقشه تونل‌ها، ۳) دفترچه ۱۳۶۳','معمای قفسه مخفی کتابخانه'];
 IINFO.batpack3=['مصرفی‌ها','باتری یدکی چراغ‌قوه (+۵۵٪ شارژ).','مصرف از کوله‌پشتی'];

 // دوربین زنده در کتابخانه و تونل
 CAMS.push({m:'g',x:32.4,y:1.6,a:Math.PI*0.75});
 CAMS.push({m:'b',x:28.5,y:29.4,a:0});
}

// دریچه‌های تونل‌های سه‌راهه
const HATCHES = [
 {id:'lib_tun', m:'g', x:33, y:3, tm:'b', tx:33.5, ty:24.5, label:'تونل زیر کتابخانه 🕳️', need:'libOpen'},
 {id:'tun_lib', m:'b', x:33, y:24, tm:'g', tx:32.2, ty:3.5, label:'بالا رفتن به کتابخانه ⬆️', need:null},
 {id:'tun_yard', m:'b', x:35, y:32, tm:'g', tx:37.5, ty:22.5, label:'خروج از چاه حیاط ⬆️', need:null},
 {id:'yard_tun', m:'g', x:37, y:22, tm:'b', tx:35.0, ty:31.5, label:'ورود به تونل چاه حیاط 🕳️', need:null}
];

// قفسه کتاب‌های معمای کتابخانه
const LIB_BOOKS = [
 {id:'b1', name:'دفترچه ۱۳۶۳', m:'g', x:24, y:1.5, col:'#7f1d1d'},
 {id:'b2', name:'فهرست گمشدگان', m:'g', x:28, y:1.5, col:'#1e3a8a'},
 {id:'b3', name:'نقشه تونل‌ها', m:'g', x:31, y:1.5, col:'#14532d'}
];

// تابلو فیوز سه‌گانه در زیرزمین
const BREAKER_POS = {m:'b', x:18, y:33};

let worldBuilt = false, secretShelf = null, nightDecals = [];

function buildSpecialDecor(){
 if(worldBuilt || !views.g || !views.b) return;
 worldBuilt = true;
 const vg = views.g.g, vb = views.b.g;

 // --- دکور کتابخانه اسرارآمیز ---
 // دیوار/قفسه بلند کتاب‌ها + میز مطالعه + چراغ سقفی گرم
 const shelfMat = new THREE.MeshPhongMaterial({color:'#4a2c18'});
 [[24,1.2],[28,1.2],[31,1.2]].forEach(([x,y],i)=>{
  const bk = new THREE.Mesh(new THREE.BoxGeometry(2.1,2.3,.45),shelfMat);
  bk.position.set(x,1.15,y); vg.add(bk);
  // رنگ کتاب‌های معمایی
  const accent = new THREE.Mesh(new THREE.BoxGeometry(.38,.48,.48),new THREE.MeshBasicMaterial({color:LIB_BOOKS[i].col}));
  accent.position.set(x,1.2,y+.06); vg.add(accent);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:LIB_BOOKS[i].col,transparent:true,opacity:.65,blending:THREE.AdditiveBlending,depthWrite:false}));
  gl.scale.set(1.2,1.2,1); gl.position.set(x,1.3,y+.35); vg.add(gl);
 });
 // میز مطالعه کتابخانه
 Bx(vg,2.8,.12,1.3,'#5c3a21',27.5,.8,3.6);
 [[-1.2,-.5],[1.2,-.5],[-1.2,.5],[1.2,.5]].forEach(([a,b])=>Bx(vg,.1,.8,.1,'#3a2210',27.5+a,.4,3.6+b));
 // قفسه مخفی کشویی که با حل معما کنار می‌رود
 secretShelf = new THREE.Group();
 secretShelf.position.set(33.4,1.15,3.5);
 const sf = new THREE.Mesh(new THREE.BoxGeometry(.5,2.3,1.8),new THREE.MeshPhongMaterial({color:'#3f2314'}));
 secretShelf.add(sf);
 const sRune = new THREE.Mesh(new THREE.BoxGeometry(.54,.36,.36),new THREE.MeshBasicMaterial({color:'#a855f7'}));
 sRune.position.set(-.02,.1,0); secretShelf.add(sRune);
 vg.add(secretShelf);

 // دریچه تونل زیر قفسه
 const hLib = new THREE.Mesh(new THREE.CircleGeometry(.52,16),new THREE.MeshBasicMaterial({color:'#09090b'}));
 hLib.rotation.x=-Math.PI/2; hLib.position.set(33.1,.03,3.5); vg.add(hLib);
 const hRim = new THREE.Mesh(new THREE.RingGeometry(.52,.66,16),new THREE.MeshBasicMaterial({color:'#a855f7',side:THREE.DoubleSide}));
 hRim.rotation.x=-Math.PI/2; hRim.position.set(33.1,.035,3.5); vg.add(hRim);

 // چراغ‌های گرم کتابخانه
 LAMPPOS.g.push({x:27.5,y:3.5,z:2.6,col:0xffcf86,k:1.25});
 LAMPPOS.g.push({x:27.5,y:13,z:2.6,col:0xa7f3d0,k:1.15});

 // --- دکور اتاق بهداشت / درمانگاه ---
 Bx(vg,2.2,.55,.95,'#e2e8f0',25.5,.28,12.2); // تخت درمانگاه
 Bx(vg,.55,.22,.9,'#93c5fd',24.7,.66,12.2); // بالش
 const cr1 = new THREE.Mesh(new THREE.BoxGeometry(.6,.18,.04),new THREE.MeshBasicMaterial({color:'#ef4444'}));
 cr1.position.set(27.5,2.0,15.72); vg.add(cr1);
 const cr2 = new THREE.Mesh(new THREE.BoxGeometry(.18,.6,.04),new THREE.MeshBasicMaterial({color:'#ef4444'}));
 cr2.position.set(27.5,2.0,15.72); vg.add(cr2);
 // کابینت دارو
 Bx(vg,1.1,1.6,.42,'#cbd5e1',30.6,.8,12.0);

 // --- دکور چاه قدیمی حیاط ---
 const well = new THREE.Group(); well.position.set(37.5,0,22.5);
 const wr = new THREE.Mesh(new THREE.CylinderGeometry(.68,.75,.72,14,1,true),new THREE.MeshPhongMaterial({color:'#475569',side:THREE.DoubleSide}));
 wr.position.y=.36; well.add(wr);
 const wi = new THREE.Mesh(new THREE.CircleGeometry(.65,14),new THREE.MeshBasicMaterial({color:'#020617'}));
 wi.rotation.x=-Math.PI/2; wi.position.y=.05; well.add(wi);
 vg.add(well);

 // --- دکور تونل‌های قدیمی زیرزمین ---
 [24,28,32,35].forEach(x=>{
  const archL = new THREE.Mesh(new THREE.BoxGeometry(.35,2.5,.35),new THREE.MeshPhongMaterial({color:'#334155'}));
  archL.position.set(x,1.25,29.15); vb.add(archL);
  const archR = archL.clone(); archR.position.z = 31.85; vb.add(archR);
  const archT = new THREE.Mesh(new THREE.BoxGeometry(.4,.32,3.1),new THREE.MeshPhongMaterial({color:'#475569'}));
  archT.position.set(x,2.55,30.5); vb.add(archT);
 });
 // برکه‌های آب بازتاب‌دار داخل تونل (تغییر فیزیکی محیط)
 [[26,30.4],[31,30.6],[33.5,26.5]].forEach(([x,y])=>{
  const pd = new THREE.Mesh(new THREE.CircleGeometry(.95,14),new THREE.MeshPhongMaterial({color:'#0f172a',shininess:120,transparent:true,opacity:.78}));
  pd.rotation.x=-Math.PI/2; pd.position.set(x,.02,y); vb.add(pd);
 });
 // نردبان خروجی تونل به حیاط و کتابخانه
 [[33.5,24.5,'#a855f7'],[35.2,32.5,'#38bdf8']].forEach(([x,y,col])=>{
  const h = new THREE.Mesh(new THREE.BoxGeometry(.55,2.2,.08),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5}));
  h.position.set(x,1.1,y); vb.add(h);
 });
 // تابلو فیوز سه‌گانه در زیرزمین
 const bp = new THREE.Mesh(new THREE.BoxGeometry(.68,.9,.16),new THREE.MeshPhongMaterial({color:'#1e293b'}));
 bp.position.set(BREAKER_POS.x+.5,1.4,BREAKER_POS.y+.82); vb.add(bp);
 ['#ef4444','#3b82f6','#f59e0b'].forEach((c,i)=>{
  const sw = new THREE.Mesh(new THREE.BoxGeometry(.12,.22,.08),new THREE.MeshBasicMaterial({color:c}));
  sw.position.set(BREAKER_POS.x+.28+i*.22,1.4,BREAKER_POS.y+.72); vb.add(sw);
 });
 LAMPPOS.b.push({x:27,y:30.5,z:2.4,col:0xfbbf24,k:.85},{x:33.5,y:25.5,z:2.4,col:0xc4b5fd,k:.85});

 // آوار و ترک‌های پویا با تغییر شب‌ها (تغییرات فیزیکی محیط)
 for(let i=0;i<6;i++){
  const deb = new THREE.Mesh(new THREE.DodecahedronGeometry(.18+(i%3)*.06,0),new THREE.MeshPhongMaterial({color:'#475569'}));
  deb.position.set(6+i*2.8,.12,7.4+(i%2)*1.9);
  deb.visible = false; vg.add(deb); nightDecals.push({m:deb, minNight:i<2?2:i<4?3:4});
 }
}

const SJ_WORLD = {
 HATCHES, LIB_BOOKS, BREAKER_POS,
 expand(){expandWorldV2()},
 buildDecor(){buildSpecialDecor()},
 tick(dt){
  if(!worldBuilt) buildSpecialDecor();
  // انیمیشن فیزیکی کنار رفتن قفسه مخفی کتابخانه
  if(secretShelf && S){
   const tz = S.libOpen ? 1.8 : 3.5;
   secretShelf.position.z += (tz - secretShelf.position.z) * Math.min(1, dt*3.2);
  }
  // تغییرات فیزیکی محیط با بالا رفتن شب‌ها
  if(S){
   nightDecals.forEach(d=>{d.m.visible = S.night >= d.minNight});
  }
 },
 nearTarget(){
  if(!P || !S) return null;
  // دریچه‌های تونل
  for(const h of HATCHES){
   if(h.m===P.m && Math.hypot(P.x-h.x-.5, P.y-h.y-.5)<1.6){
    if(h.need==='libOpen' && !S.libOpen) return {t:'قفسه مشکوک کتابخانه 📚', f:()=>say('📚 این قفسه مثل یک در مخفی می‌مونه! اول معمای ترتیب سه کتاب ممنوعه رو حل کن.',4)};
    return {t:h.label, f:()=>{
     P.m = h.tm; P.x = h.tx; P.y = h.ty; P.z = LEVH[h.tm]||0; P.zs = P.z;
     if(!S.tunVisited){S.tunVisited=true; if(window.SJ_PZL) window.SJ_PZL.playCine(104)}
     if(window.SJ_ACH){window.SJ_ACH.unlock('tunnel_explorer'); window.SJ_ACH.visit(h.tm)}
     beep(420,.14,'triangle',.08);
     say('🕳️ وارد '+({g:'طبقه اول / حیاط',b:'تونل‌های قدیمی'}[h.tm])+' شدی!',3);
    }};
   }
  }
  // کتاب‌های معمای کتابخانه
  for(const b of LIB_BOOKS){
   if(b.m===P.m && Math.hypot(P.x-b.x, P.y-b.y)<1.85){
    return {t:'بررسی '+b.name+' 📕', f:()=>{if(window.SJ_PZL) window.SJ_PZL.pressBook(b)}};
   }
  }
  // تابلو فیوز سه‌گانه
  if(P.m===BREAKER_POS.m && Math.hypot(P.x-BREAKER_POS.x-.5, P.y-BREAKER_POS.y-.5)<1.8){
   return {t:'تابلوی فیوز سه‌گانه ⚡', f:()=>{if(window.SJ_PZL) window.SJ_PZL.openBreakers()}};
  }
  return null;
 },
 mapFloor: null
};

/* ---------- نقشه زنده با تب تغییر طبقه و مینی‌رادار گوشه صفحه ---------- */
let radarOn = true;
const SJ_MAP = {
 radarOn: true,
 toggleRadar(){this.radarOn=!this.radarOn; const r=$('minirad'); if(r)r.style.display=this.radarOn?'block':'none'; say(this.radarOn?'📡 رادار گوشه فعال شد':'📡 رادار گوشه خاموش شد',2)},
 setFloor(lv){SJ_WORLD.mapFloor = lv; if(typeof drawMap==='function') drawMap()},
 enhanceOverlay(g, L, s, ox, oy, mlv){
  // مکان شخصیت‌های مستقل AI (امیر و نگهبان)
  if(window.SJ_NPCS){
   window.SJ_NPCS.list.forEach(n=>{
    if(n.m!==L) return;
    g.fillStyle = n.id==='amir_npc' ? '#38bdf8' : '#fde047';
    g.beginPath(); g.arc(ox+n.x*s, oy+n.y*s, s*.46, 0, 7); g.fill();
    g.fillStyle='#fff'; g.font='bold 10px Tahoma';
    g.fillText(n.id==='amir_npc'?'امیر':'نگهبان', ox+n.x*s, oy+n.y*s-s*.85);
   });
  }
  // مکان دریچه‌های تونل
  if(mlv>=2 || (S && S.tunVisited) || (S && S.libOpen)){
   HATCHES.forEach(h=>{
    if(h.m!==L) return;
    g.fillStyle='#c084fc'; g.font=(s*.95)+'px Tahoma';
    g.fillText('🕳️', ox+(h.x+.5)*s, oy+(h.y+.5)*s);
   });
  }
  // مکان اشیای فیزیکی
  if(window.SJ_PHYS && mlv>=2){
   window.SJ_PHYS.props.forEach(p=>{
    if(p.m!==L) return;
    g.fillStyle='#f97316'; g.beginPath(); g.arc(ox+p.x*s, oy+p.y*s, s*.24, 0, 7); g.fill();
   });
  }
  // مخروط دید بازیکن
  if(L===P.m){
   const px=ox+P.x*s, py=oy+P.y*s;
   g.save(); g.translate(px,py);
   const ang = Math.atan2(-Math.cos(yaw), -Math.sin(yaw));
   g.rotate(ang);
   g.fillStyle='rgba(56,189,248,0.22)';
   g.beginPath(); g.moveTo(0,0); g.arc(0,0,s*4.8,-.45,.45); g.closePath(); g.fill();
   g.restore();
  }
  // نمایش ساعت و استرس روی نقشه زنده
  if(window.SJ_TIME && window.SJ_FEAR){
   const w = g.canvas.width;
   g.textAlign='right'; g.font='bold 12px Tahoma'; g.fillStyle='#fde047';
   g.fillText(window.SJ_TIME.getPhase().icon+' '+window.SJ_TIME.getLabel()+' · 😨 '+fa(Math.round(S.fear||0))+'٪', w-18, calcTop()+28);
   g.textAlign='center';
  }
 },
 drawMiniRadar(){
  const cv = $('minirad');
  if(!cv) return;
  const show = this.radarOn && mode==='play' && !stage && !mapOn && !modal && !!P && !!S;
  cv.style.display = show ? 'block' : 'none';
  if(!show) return;
  const w = cv.width, h = cv.height, cx = w/2, cy = h/2, r = w/2 - 4, sc = 5.6;
  const g = cv.getContext('2d');
  g.clearRect(0,0,w,h);
  g.save();
  g.beginPath(); g.arc(cx,cy,r,0,7); g.clip();
  g.fillStyle='rgba(7,12,24,0.82)'; g.fillRect(0,0,w,h);
  // دیوارهای اطراف بازیکن
  const mx = Math.floor(P.x), my = Math.floor(P.y);
  for(let dy=-9;dy<=9;dy++)for(let dx=-9;dx<=9;dx++){
   const c = cell(P.m, mx+dx, my+dy);
   if(c==='#'||c==='V'){
    g.fillStyle='#475569';
    g.fillRect(cx+(mx+dx-P.x)*sc, cy+(my+dy-P.y)*sc, sc+.5, sc+.5);
   }else if(c==='D'){
    g.fillStyle='#eab308';
    g.fillRect(cx+(mx+dx-P.x)*sc, cy+(my+dy-P.y)*sc, sc+.5, sc+.5);
   }
  }
  // NPCها
  if(window.SJ_NPCS){
   window.SJ_NPCS.list.forEach(n=>{
    if(n.m!==P.m)return;
    const dx=(n.x-P.x)*sc, dy=(n.y-P.y)*sc;
    if(Math.hypot(dx,dy)>r)return;
    g.fillStyle=n.id==='amir_npc'?'#38bdf8':'#fde047';
    g.beginPath(); g.arc(cx+dx, cy+dy, 3.2, 0, 7); g.fill();
   });
  }
  // دشمن‌ها (در نقشه سطح ۳ یا حس ششم یا نزدیکی)
  const mlv = (S && S.mapLv)||1;
  foes.forEach(f=>{
   if(f.m!==P.m)return;
   const d = Math.hypot(f.x-P.x, f.y-P.y);
   if(mlv>=3 || P.senseT>0 || d<6.5){
    const dx=(f.x-P.x)*sc, dy=(f.y-P.y)*sc;
    if(Math.hypot(dx,dy)<r){
     g.fillStyle='#ef4444'; g.beginPath(); g.arc(cx+dx, cy+dy, 3.8, 0, 7); g.fill();
    }
   }
  });
  // پیکان بازیکن
  const fx=-Math.sin(yaw), fy=-Math.cos(yaw);
  g.fillStyle='#38bdf8';
  g.beginPath(); g.moveTo(cx+fx*6,cy+fy*6);
  g.lineTo(cx-fx*3-fy*3.5,cy-fy*3+fx*3.5);
  g.lineTo(cx-fx*3+fy*3.5,cy-fy*3-fx*3.5);
  g.closePath(); g.fill();
  g.restore();
  g.strokeStyle='rgba(255,215,106,0.55)'; g.lineWidth=1.8;
  g.beginPath(); g.arc(cx,cy,r,0,7); g.stroke();
 }
};

window.SJ_WORLD = SJ_WORLD;
window.SJ_MAP = SJ_MAP;
})();
