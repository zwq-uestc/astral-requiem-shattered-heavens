/* ASTRAL REQUIEM — UI layer. Renders every screen from AR.S; all buttons call
   AR.Engine (guarded) or mutate run state for real. Graphics-first: every
   name is paired with drawn art (hero/enemy/npc/card/relic/potion/scene). */
(function(){
'use strict';
var AR=window.AR=window.AR||{};
var app=document.getElementById('app');
function D(){return AR.DATA||{}}
/* English-only: drop alt-names that merely repeat the main name */
(function(){var seen=[];function walk(o){if(!o||typeof o!=='object'||seen.indexOf(o)>=0)return;seen.push(o);
 if(o.cn&&o.name&&o.cn===o.name)delete o.cn;
 for(var k in o)walk(o[k])}walk(AR.DATA||{})})();
function E(){return AR.Engine||{}}
function S(){return AR.S||(AR.S={screen:'title',meta:{},run:null,battle:null,shop:null,event:null,reward:null,pending:null})}
function arr(x){return Array.isArray(x)?x:[]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(sel,root){return (root||document).querySelector(sel)}
function $all(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
function byId(list,id){return arr(list).filter(function(x){return x&&(x.id===id)})[0]||null}
function num(v,d){return (typeof v==='number'&&isFinite(v))?v:(d||0)}
/* ---------- settings / language ---------- */
var settings={lang:'en',music:70,sfx:80,mute:false,speed:1,confirmEnd:true,shake:true,tips:true,uiScale:1};
try{var saved=JSON.parse(localStorage.getItem('ar_settings')||'null');if(saved)for(var k in saved)settings[k]=saved[k];}catch(e){}
settings.lang='en';
function applyUiScale(){try{var z=settings.uiScale||1;app.style.zoom=z;document.documentElement.style.setProperty('--uiscale',z)}catch(e){}}
function saveSettings(){applyUiScale();try{localStorage.setItem('ar_settings',JSON.stringify(settings))}catch(e){}
 if(AR.Audio){try{AR.Audio.setVolume&&AR.Audio.setVolume(settings.music/100,settings.sfx/100);AR.Audio.mute&&AR.Audio.mute(settings.mute)}catch(e){}}}
var L={
 zh:{newRun:'New Adventure',cont:'Continue Adventure',archive:'Character Profile',cards:'Card Codex',relics:'Relic Collection',bestiary:'Monster Codex',atlas:'Constellation Codex',
  ach:'Achievements',history:'Run History',daily:'Daily Challenge',custom:'Custom Adventure',asc:'Ascension Difficulty',stats:'Lifetime Stats',settings:'Settings',
  howto:'How to Play',chronicle:'World Chronicle',credits:'Credits',back:'Back',start:'Start Adventure',map:'Map',deck:'Deck',endTurn:'End Turn',
  hp:'Health',gold:'Gold',chapter:'Chapter',room:'Room',difficulty:'Difficulty',seed:'Seed',time:'Time',pause:'Pause',turn:'Turn',
  draw:'Draw Pile',discard:'Discard',exhaust:'Exhaust',master:'Full Deck',energy:'Energy',block:'Block',intent:'Enemy Intent',
  resonance:'Constellation Resonance',log:'Battle Log',bstats:'Battle Stats',tactics:'Tactical Intel',profile:'Character Profile',vault:'Relic Vault',
  build:'Deck Analysis',status:'Status Effects',objectives:'This Run\'s Goal',chron:'Adventure Chronicle',potions:'Potion',choose:'Select',skip:'Skip',
  leave:'Leave',buy:'Buy',sold:'Sold Out',confirm:'Confirm',cancel:'Cancel',close:'Close',victory:'Victory',defeat:'Defeat',
  reward:'Battle Rewards',shop:'Celestial Collection Shop',camp:'Camp',event:'Event',treasure:'Treasure Chest',continue:'Press On',again:'One More Run',menu:'Back to Main Menu'},
 en:{newRun:'New Expedition',cont:'Continue Expedition',archive:'Character Archive',cards:'Card Compendium',relics:'Relic Collection',
  bestiary:'Bestiary',atlas:'Constellation Atlas',ach:'Achievements',history:'Run History',daily:'Daily Challenge',custom:'Custom Expedition',
  asc:'Ascension',stats:'Statistics',settings:'Settings',howto:'How to Play',chronicle:'World Chronicle',credits:'Credits',back:'Back',
  start:'Begin Expedition',map:'Map',deck:'Deck',endTurn:'END TURN',hp:'HP',gold:'Gold',chapter:'Chapter',room:'Room',difficulty:'Difficulty',
  seed:'Seed',time:'Time',pause:'Pause',turn:'Turn',draw:'Draw Pile',discard:'Discard',exhaust:'Exhaust',master:'Master Deck',
  energy:'Energy',block:'Block',intent:'Enemy Intent',resonance:'Constellation',log:'Combat Log',bstats:'Battle Stats',tactics:'Tactical Notes',
  profile:'Character Profile',vault:'Relic Vault',build:'Build Overview',status:'Active Effects',objectives:'Run Objectives',chron:'Chronicle',
  potions:'Potions',choose:'Choose',skip:'Skip',leave:'Leave',buy:'Buy',sold:'Sold Out',confirm:'Confirm',cancel:'Cancel',close:'Close',
  victory:'VICTORY',defeat:'DEFEAT',reward:'Battle Reward',shop:'Curator’s Shop',camp:'Camp',event:'Event',treasure:'Treasure',
  continue:'Continue',again:'New Run',menu:'Main Menu'}};
function t(key){return L.en[key]||key}
function bi(en,cn){return esc(en||cn||'')}
function nameOf(def){if(!def)return'?';return def.name||def.cn||def.id}
function subName(def){if(!def)return'';return (def.cn&&def.cn!==def.name)?def.cn:''}
var ATTR={solar:{cn:'Solar',en:'Solar',c:'#d9a84f'},lunar:{cn:'Lunar',en:'Lunar',c:'#d9c49a'},void:{cn:'Void',en:'Void',c:'#9864bd'},
 nature:{cn:'Nature',en:'Nature',c:'#6fbf8f'},astral:{cn:'Astral',en:'Astral',c:'#f0e4cc'},wild:{cn:'Wild',en:'Wild',c:'#f2d38a'},none:{cn:'None',en:'None',c:'#a08b74'}};
var CLS={dawn:{cn:'Dawnwarden',en:'Dawn Sentinel',c:'#d9a84f'},lunar:{cn:'Moonshadow Weaver',en:'Lunar Weaver',c:'#d9c49a'},
 void:{cn:'Abyssal Apostle',en:'Void Harbinger',c:'#9864bd'},verdant:{cn:'Oracle of the Verdant Star',en:'Verdant Oracle',c:'#6fbf8f'},common:{cn:'Universal',en:'Common',c:'#e5d7be'}};
var RAR={starter:'Initial',common:'Common',uncommon:'Excellent',rare:'Rare',legendary:'Legendary',corrupted:'Corrupted'};
var TYPE={attack:'Attack',skill:'Skill',power:'Ongoing',status:'Status',curse:'Curse',summon:'Summon',ritual:'Ritual'};
var RES={resolve:{cn:'Resolve',c:'#d9a84f'},echo:{cn:'Echo',c:'#d9c49a'},entropy:{cn:'Entropy',c:'#9864bd'},seed:{cn:'Seed',c:'#6fbf8f'}};
/* ---------- art guards ---------- */
function art(fn,fallback){try{var r=AR.Art&&AR.Art[fn]&&AR.Art[fn].apply(null,[].slice.call(arguments,2));
 if(r)return r}catch(e){}return fallback||''}
var ICON_ALIAS={gear:'settings',chapter:'gate',room:'door',chart:'compass',target:'eye',hero:'wing',
 play:'arrow',home:'tent',undo:'arrow',hammer:'anvil',seed:'leaf',void:'orbit'};
function icon(name,color){return '<span class="ic">'+art('icon','<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="'+(color||'#c69a50')+'"/></svg>',ICON_ALIAS[name]||name,color)+'</span>'}
function achIcon(a,done){return '<span class="ic ach-ic">'+art('achievementIcon','<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#c69a50"/></svg>',a,!!done)+'</span>'}
function attrIcon(a){var m=ATTR[a]||ATTR.none;return '<span class="ic" style="color:'+m.c+'">'+
 art('attrIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="'+m.c+'" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="'+m.c+'"/></svg>',a)+'</span>'}
function sceneBg(ch,boss,phase){return '<div class="scene-bg">'+art('scene',
 '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#290f17"/><circle cx="1180" cy="210" r="150" fill="#c69a50" opacity=".5"/></svg>',
 ch||0,!!boss,phase||1)+'</div><div class="stars">'+stars(70)+'</div>'}
function stars(n){var s='';for(var i=0;i<n;i++){var x=(i*137.5)%100,y=(i*89.3)%100,r=1+(i%3)*0.8;
 s+='<i style="left:'+x+'%;top:'+y+'%;width:'+r+'px;height:'+r+'px;animation-delay:'+(i%7*0.45)+'s"></i>'}return s}
function heroFig(charId,stage){var r=run();
 if(stage==null&&r&&r.charId===charId)stage=r.growthStage;
 stage=Math.max(1,Math.min(4,num(stage,1)));
 return art('hero','<svg viewBox="0 0 200 260"><circle cx="100" cy="70" r="34" fill="#c69a50"/><path d="M40 260 L70 120 L130 120 L160 260Z" fill="#6b333c"/></svg>',charId,stage)}
function enemyFig(def,boss,phase){return art('enemy','<svg viewBox="0 0 200 220"><circle cx="100" cy="90" r="55" fill="#7a323e"/><circle cx="82" cy="80" r="9" fill="#d94d58"/><circle cx="118" cy="80" r="9" fill="#d94d58"/></svg>',def,{boss:!!boss,phase:phase||1})}
function npcFig(def){return art('npc','<svg viewBox="0 0 200 260"><circle cx="100" cy="66" r="32" fill="#e5d7be"/><path d="M45 260 L75 115 L125 115 L155 260Z" fill="#712e39"/></svg>',def)}
function snd(name){if(AR.Audio&&AR.Audio.play){try{AR.Audio.play(name)}catch(e){}}}
function music(ch,boss){if(AR.Audio&&AR.Audio.music){try{AR.Audio.music(ch,boss)}catch(e){}}}
/* ---------- toast / modal / tooltip / confirm ---------- */
function toast(msg,ic,color){var root=document.getElementById('toast-root');if(!root)return;
 var d=document.createElement('div');d.className='toast';d.innerHTML=icon(ic||'star',color||'#c69a50')+'<span>'+msg+'</span>';
 root.appendChild(d);setTimeout(function(){d.style.opacity='0';d.style.transition='opacity .4s';
 setTimeout(function(){d.remove()},420)},3400)}
var modalStack=[];
function openModal(title,bodyHTML,wide){var root=document.getElementById('modal-root');
 var back=document.createElement('div');back.className='modal-back';
 back.innerHTML='<div class="modal'+(wide?' wide':'')+'" role="dialog" aria-label="'+esc(title)+'">'+
  '<div class="modal-head"><h2>'+esc(title)+'</h2><button class="x-btn" data-close aria-label="close">✕</button></div>'+
  '<div class="modal-body">'+bodyHTML+'</div></div>';
 back.addEventListener('mousedown',function(e){if(e.target===back)closeModal()});
 back.querySelector('[data-close]').addEventListener('click',closeModal);
 root.appendChild(back);modalStack.push(back);snd('click');return back}
function closeModal(){var m=modalStack.pop();if(m)m.remove()}
function closeAllModals(){while(modalStack.length)closeModal()}
function confirmBox(title,msg,onYes){var m=openModal(title,'<p style="font-size:15px;line-height:1.6;padding:6px 2px 14px">'+msg+'</p>'+
 '<div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn" data-no>'+t('cancel')+'</button>'+
 '<button class="btn primary" data-yes>'+t('confirm')+'</button></div>');
 m.querySelector('[data-no]').onclick=closeModal;
 m.querySelector('[data-yes]').onclick=function(){closeModal();onYes&&onYes()}}
var tipEl=null;
function bindTips(root){$all('[data-tip]',root||document).forEach(function(el){
 if(el._tipBound)return;el._tipBound=true;
 el.addEventListener('mouseenter',function(e){tipEl=tipEl||document.getElementById('tooltip');
  tipEl.innerHTML=el.getAttribute('data-tip');tipEl.classList.add('show');moveTip(e)});
 el.addEventListener('mousemove',moveTip);
 el.addEventListener('mouseleave',function(){if(tipEl)tipEl.classList.remove('show')})})}
function moveTip(e){if(!tipEl)return;var x=e.clientX+16,y=e.clientY+14;
 if(x+340>innerWidth)x=e.clientX-346;if(y+150>innerHeight)y=e.clientY-150;
 tipEl.style.left=x+'px';tipEl.style.top=y+'px'}
function tipAttr(html){return ' data-tip="'+esc(html)+'"'}
/* ---------- data accessors ---------- */
function cardDefOf(inst){if(!inst)return null;if(inst.name&&inst.fx)return inst;
 try{if(E().cardDef){var d=E().cardDef(inst);if(d)return d}}catch(e){}
 return byId(D().cards,inst.id||inst.defId||inst)}
function isUp(inst){return !!(inst&&(inst.up===true||inst.up===1))}
function potionCap(r){return (r&&(r.potionSlots||r.potionCap))||3}
function canPlayInst(inst){try{var r=E().canPlay?E().canPlay(inst):true;return typeof r==='object'?!!r.ok:!!r}catch(e){return true}}
function metaSetCount(key){var st=(S().meta&&S().meta.stats)||{};return Object.keys(st[key]||{}).length}
function cardText(def,up){if(!def)return'';var tx=up?(def.upText||def.text):def.text;
 if(!tx&&def.fx)tx=def.fx.map(fxText).join('; ');
 return esc(tx||'').replace(/(\d+)/g,'<b>$1</b>')}
function fxText(f){if(!f)return'';var m={dmg:'Deal '+f.n+' damage'+(f.hits>1?' x'+f.hits:''),block:'Gain '+f.n+' Block',
 draw:'Draw '+f.n+' card'+(f.n>1?'s':''),energy:'Gain '+f.n+' Energy',heal:'Heal '+f.n+' HP',loseHp:'Lose '+f.n+' HP',
 status:'Apply '+f.n+' '+statusName(f.s),resource:'Gain '+f.n+' '+(RES[f.r]?RES[f.r].cn:f.r),gold:'Gain '+f.n+' Gold',
 cleanse:'Cleanse all debuffs',summon:'Summon a spirit',exhaustRandom:'Exhaust a random card in hand',discardRandom:'Discard a random card in hand',
 retrieveDiscard:'Return a discard to hand',searchDraw:'Search your draw pile',retain:'Retain',costReduceNext:'Next card costs 1 less'};
 return m[f.k]||f.k}
function statusDef(id){var st=D().statuses;if(Array.isArray(st))return byId(st,id);return st&&st[id]}
function statusName(id){var d=statusDef(id);return d?nameOf(d):id}
function statusChip(id,n){var d=statusDef(id)||{};var c=d.color||'#b6a38d';
 return '<span class="status-chip" style="color:'+c+';border-color:'+c+'"'+
  tipAttr('<b>'+esc(nameOf(d)||id)+'</b> ×'+n+'<br>'+esc(d.desc||d.text||''))+'><span class="ic">'+
  art('statusIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="'+c+'" opacity=".85"/></svg>',id)+
  '</span>'+esc(nameOf(d)||id)+' '+n+'</span>'}
function statusChips(map){var keys=Object.keys(map||{}).filter(function(k){return map[k]});
 if(!keys.length)return '<span style="color:var(--mut);font-size:11px">— No Status —</span>';
 return keys.map(function(k){return statusChip(k,map[k])}).join('')}
function relicDefOf(r){return (r&&r.name)?r:byId(D().relics,r&&r.id||r)}
function potionDefOf(p){return (p&&p.name)?p:byId(D().potions,p&&p.id||p)}
function charDefOf(id){return byId(D().chars,id)||arr(D().chars)[0]||{id:'dawn',name:'Dawn Sentinel',cn:'Dawnwarden',hp:80}}
function chapterDef(i){return arr(D().chapters)[i]||{name:'Chapter '+(i+1),cn:'Chapter '+(i+1)+''}}
function run(){return S().run} function battle(){return S().battle}
function fmtTime(sec){sec=Math.max(0,Math.floor(sec||0));var m=Math.floor(sec/60),s=sec%60;
 return (m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function runSeconds(){var r=run();if(!r)return 0;
 if(r.startedAt)return (r.elapsedBase||0)+(Date.now()-r.startedAt)/1000;return r.elapsed||r.playSeconds||0}
/* ---------- card / item components ---------- */
function cardHTML(inst,opt){opt=opt||{};var def=cardDefOf(inst);if(!def)return'';
 var up=opt.up!=null?opt.up:isUp(inst);
 var cost=opt.cost!=null?opt.cost:(up&&def.up&&def.up.cost!=null?def.up.cost:def.cost);
 var a=ATTR[def.attr]||ATTR.none;
 var cls='card r-'+(def.rarity||'common')+' cls-'+(def.cls||'common')+' attr-'+(def.attr||'none')+
  ' type-'+(def.type||'skill')+(opt.size?' '+opt.size:'')+
  (opt.cant?' cant':'')+(opt.selected?' sel':'');
 var KWC={exhaust:'Exhaust',retain:'Retain',unplayable:'Unplayable',ethereal:'Ethereal',innate:'Innate'};
 var kw=arr(def.kw).map(function(k){return '<span class="kw">'+esc(KWC[k]||k)+'</span>'}).join(' ');
 return '<div class="'+cls+'" '+(opt.attrs||'')+tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+
   esc((up?(def.upText||def.text):def.text)||'')+'<br><i>'+esc(def.flavor||'')+'</i>')+'>'+
  (up?'<div class="upflag">★ Upgraded</div>':'')+
  (def.type==='ritual'?'<div class="ritual-crown" title="Ritual card: leaves the combat cycle after being played">'+icon('crown','#f4ce83')+'</div>':'')+
  '<div class="inner"><div class="chead"><div class="cost">'+cost+'</div>'+
  '<div class="cname" title="'+esc(def.name||def.id)+'"><b>'+esc(def.name||def.cn||def.id)+'</b>'+((def.cn&&def.cn!==def.name)?'<small>'+esc(def.cn)+'</small>':'')+'</div>'+
  '<div class="attr" style="color:'+a.c+'">'+attrIcon(def.attr)+'</div></div>'+
  '<div class="art">'+art('cardArt','<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#4c222e"/><circle cx="100" cy="60" r="34" fill="'+a.c+'" opacity=".8"/></svg>',def)+'</div>'+
  '<div class="ctype">'+(TYPE[def.type]||def.type||'')+' · '+(RAR[def.rarity]||def.rarity||'')+'</div>'+
  '<div class="ctext">'+cardText(def,up)+(kw?'<br>'+kw:'')+'</div>'+
  '<div class="cfoot"><span>'+icon(def.type==='attack'?'sword':def.type==='ritual'?'crown':def.type==='power'?'star':def.type==='summon'?'leaf':'scroll',a.c)+' '+(TYPE[def.type]||'')+'</span><span style="color:'+a.c+'">◆ '+a.cn+' Affinity</span></div>'+
  '</div></div>'}
function relicCell(r){var def=relicDefOf(r);if(!def)return'';
 var used=r&&r.used,avail=r&&r.available;
 return '<button class="relic-cell'+(r&&r.flash?' flash':'')+'" data-relic="'+esc(def.id)+'"'+
  tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+esc(def.desc||def.text||'')+'<br><i>'+esc(def.flavor||'')+'</i>'+
   (r&&r.count!=null?'<br>Triggered '+r.count+' times':''))+
  '>'+art('relicIcon','<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#c69a50"/></svg>',def)+
  '<small>'+esc(def.name||def.cn||'')+'</small>'+
  (avail&&!used?'<span class="dot"></span>':'')+'</button>'}
function potionBtn(p,i,cls){var def=potionDefOf(p);
 if(!def)return '<button class="'+(cls||'potion-slot')+' empty" disabled'+tipAttr('Empty Potion Slot')+'>'+
  art('potionIcon','<svg viewBox="0 0 48 48"><path d="M20 6h8v10l7 10v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V26l7-10z" fill="#6b333c"/></svg>',null)+'</button>';
 return '<button class="'+(cls||'potion-slot')+'" data-potion="'+i+'" draggable="true"'+
  tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+esc(def.desc||def.text||'')+'<br>Click to confirm use · or drag onto the battlefield / an enemy')+
  '>'+art('potionIcon','<svg viewBox="0 0 48 48"><path d="M20 6h8v10l7 10v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V26l7-10z" fill="#c69a50"/></svg>',def)+'</button>'}
function hpBar(hp,max,block){var pct=max?Math.max(0,Math.min(100,hp/max*100)):0;
 return '<div class="bar hp"><i style="width:'+pct+'%"></i><span>'+hp+' / '+max+
  (block?'　🛡'+block:'')+'</span></div>'}
var GROWTH_CN=['','Starbinder','Waxing Starlight','Throne Echo','Astral Overflow'];
var GROWTH_C=['','#b6a38d','#6fbf8f','#d9a84f','#f0e4cc'];
function growthBadge(compact){var r=run()||{};var st=Math.max(1,Math.min(4,num(r.growthStage,1)));
 var label=(r.growth&&r.growth.label)||GROWTH_CN[st];
 var pips='';for(var i=1;i<=4;i++)pips+='<i class="'+(i<=st?'on':'')+'"></i>';
 return '<span class="growth-badge g'+st+'" style="--gc:'+GROWTH_C[st]+'"'+
  tipAttr('<b>Stellar Growth · Stage '+st+'「'+esc(label)+'」</b><br>4+ Relics: Stage 2 · Defeat the Chapter Boss: Stage 3 · Enter Chapter 4: Stage 4')+'>'+
  icon('star',GROWTH_C[st])+'<span class="gb-pips">'+pips+'</span>'+
  (compact?'':'<b>Phase '+st+' '+esc(label)+'</b>')+'</span>'}
function panelTitle(icName,title,color,extra){return '<div class="ptitle">'+icon(icName,color||'#c69a50')+
 '<span>'+esc(title)+'</span><span class="sp"></span>'+(extra||'')+'</div>'}
/* top HUD shared by battle/map */
function topBar(inBattle){var r=run()||{};var ch=charDefOf(r.charId);var chap=chapterDef(r.chapter||0);
 var diff=byId(D().difficulties,r.difficulty)||arr(D().difficulties)[r.difficulty||0]||{};
 function hud(icName,lab,val,act,cls,tip){return '<button class="hud '+(cls||'')+'" data-act="'+act+'"'+(tip?tipAttr(tip):'')+'>'+
  icon(icName)+'<span><span class="lab">'+lab+'</span><span class="val">'+val+'</span></span></button>'}
 return '<div class="topbar">'+
  '<button class="hud" data-act="pause"'+tipAttr('Pause menu (Esc)')+'><span class="ic" style="width:30px;height:30px">'+
   art('logo','<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#c69a50" stroke-width="3"/></svg>')+'</span></button>'+
  '<button class="hud" data-act="charDetail"'+tipAttr('<b>'+esc(ch.name||'')+'</b><br>'+esc(ch.story||ch.desc||''))+
   '><span class="ava">'+heroFig(ch.id)+'</span><span><span class="lab">'+'Starbinder'+'</span><span class="val">'+esc(ch.name||'')+'</span></span></button>'+
  hud('heart',t('hp'),'<b>'+num(r.hp)+'</b>/'+num(r.maxHp),'hpLog','hp','Health · Click to view damage / healing history')+
  hud('coin',t('gold'),'<b>'+num(r.gold)+'</b>','goldLog','gold','Gold · Click to view economy log')+
  hud('chapter',t('chapter'),esc(chap.name||chap.cn||''),'chapterInfo','','Chapter Lore and Progress')+
  hud('room',t('room'),num(r.floor)+' · '+esc(r.roomLabel||''),'roomInfo','','Current Room Details')+
  hud('map',t('map'),'M','openMap','','Open Full Map (M)')+
  hud('deck',t('deck'),arr(r.deck).length,'openDeck','','Deck Browser (D)')+
  hud('relic',t('relics'),arr(r.relics).length,'openRelics','','Relic Collection')+
  hud('potion',t('potions'),arr(r.potions).filter(Boolean).length+'/'+potionCap(r),'openPotions','','Potion Management')+
  hud('skull',t('difficulty'),esc(diff.name||diff.cn||'Standard')+(r.ascension?' A'+r.ascension:''),'diffInfo','hide-narrow2','Difficulty Modifiers')+
  hud('seed',t('seed'),esc(String(r.seed==null?'—':r.seed)),'seedInfo','hide-narrow2','Random Seed · Click to copy')+
  topFill(inBattle)+
  '<span class="hud">'+icon('clock')+'<span><span class="lab">'+t('time')+'</span><span class="val" data-clock>'+fmtTime(runSeconds())+'</span></span></span>'+
  '<button class="hud" data-act="settings">'+icon('gear')+t('settings')+'</button>'+
  '<button class="hud" data-act="pause">'+icon('pause')+t('pause')+'</button></div>'}
/* top-bar centre: constellation / chapter progress / objective / resource — fills the bar */
function topFill(inBattle){var r=run()||{},b=battle(),ch=charDefOf(r.charId);
 var chap=chapterDef(r.chapter||0);
 var dots='<span class="chap-dots">'+[0,1,2,3].map(function(i){
  return '<i class="'+(i<(r.chapter||0)?'done':i===(r.chapter||0)?'now':'lock')+'"></i>'}).join('')+'</span>';
 var prog='<button class="hud" data-act="chapterInfo"'+tipAttr('<b>'+esc(chap.name||'')+' '+esc(chap.cn||'')+
   '</b><br>Chapter '+((r.chapter||0)+1)+' / 4 · Room '+(num(r.floor)+1))+'>'+dots+
   '<span><span class="lab">Expedition Progress</span><span class="val">Chapter '+((r.chapter||0)+1)+' · Room '+(num(r.floor)+1)+'</span></span></button>';
 var objs=arr(r.objectives),obj=objs.filter(function(o){return !o.done})[0]||objs[0];
 var objHtml=obj?'<button class="hud hide-narrow" data-act="openChronicle"'+tipAttr('<b>Run Objective</b><br>'+esc(obj.label||''))+'>'+
   icon(obj.icon||'target','#6fbf8f')+'<span><span class="lab">Objective</span><span class="val">'+esc(obj.label||'')+
   ' <b>'+num(obj.cur!=null?obj.cur:obj.progress)+'/'+num(obj.max!=null?obj.max:obj.goal,1)+'</b></span></span></button>':'';
 if(inBattle&&b){
  var slots=arr(b.constellation);
  var mini='<button class="hud" data-act="openAtlas"'+tipAttr('<b>Constellation Resonance</b><br>Origin / Orbit / Zenith — fill all three slots to trigger 16 Resonances')+
   '><span class="mini-slots">'+[0,1,2].map(function(i){var a=slots[i];var m=ATTR[a]||ATTR.none;
    return '<span class="mslot'+(a?' filled':'')+'" style="color:'+(a?m.c:'#786e62')+';border-color:'+(a?m.c:'#87673d')+'">'+
     (a?attrIcon(a):'<span style="font-size:13px">✦</span>')+'</span>'}).join('')+'</span>'+
   '<span><span class="lab">Constellation</span><span class="val">'+slots.length+' / 3</span></span></button>';
  var resKey=ch.resource,resVal=b.resource?num(b.resource[resKey]):0;
  var res=resKey?'<button class="hud hide-narrow" data-act="charDetail">'+
    icon('energy',RES[resKey]?RES[resKey].c:'#f4ce83')+'<span><span class="lab">Class Resource</span><span class="val" style="color:'+
    (RES[resKey]?RES[resKey].c:'#fff')+'">'+(RES[resKey]?RES[resKey].cn:resKey)+' <b>'+resVal+'</b></span></span></button>':'';
  var turn='<span class="hud hide-narrow">'+icon('clock','#d9c49a')+
   '<span><span class="lab">Turn</span><span class="val">'+(b.turn||1)+' turns</span></span></span>';
  return '<span class="top-fill">'+mini+prog+objHtml+res+turn+'</span>'}
 var deckN=arr(r.deck).length,upN=arr(r.deck).filter(isUp).length;
 return '<span class="top-fill">'+prog+objHtml+
  '<button class="hud hide-narrow" data-act="openDeck">'+icon('deck','#d9c49a')+
  '<span><span class="lab">Deck</span><span class="val">'+deckN+' cards · ★'+upN+'</span></span></button>'+
  '<button class="hud hide-narrow" data-act="openRelics">'+icon('relic','#d9a84f')+
  '<span><span class="lab">Relics</span><span class="val">'+arr(r.relics).length+' items</span></span></button></span>'}
/* reusable side panels (battle + map) */
function buildStats(){try{if(E().buildStats){var e=E().buildStats();return{total:e.total,byType:e.types||{},byAttr:e.attrs||{},byRar:e.rarities||{},avgCost:e.avgCost,upgraded:e.upgraded,tags:e.tags||[]}}}catch(e){}
 var r=run()||{},deck=arr(r.deck),byType={},byAttr={},byRar={},cost=0,up=0;
 deck.forEach(function(inst){var d=cardDefOf(inst);if(!d)return;
  byType[d.type]=(byType[d.type]||0)+1;byAttr[d.attr]=(byAttr[d.attr]||0)+1;
  byRar[d.rarity]=(byRar[d.rarity]||0)+1;cost+=num(d.cost);if(isUp(inst))up++});
 return {total:deck.length,byType:byType,byAttr:byAttr,byRar:byRar,avgCost:deck.length?(cost/deck.length).toFixed(2):0,upgraded:up,tags:[]}}
function buildPanel(){var st=buildStats();var total=Math.max(1,st.total);
 var types=[['attack','#d94d58','Attack'],['skill','#c69a50','Skill'],['power','#9864bd','Ongoing'],['summon','#6fbf8f','Summon'],['curse','#9056ba','Curse']];
 var acc=0,segs=types.map(function(x){var v=(st.byType&&st.byType[x[0]])||0;var p=v/total*100;
  var s=x[1]+' '+acc+'% '+(acc+p)+'%';acc+=p;return s}).join(',');
 var attrRows=['solar','lunar','void','nature','astral','wild'].map(function(a){var v=(st.byAttr&&st.byAttr[a])||0;
  return '<div class="attrbar">'+attrIcon(a)+'<span style="width:40px;flex:none;color:'+ATTR[a].c+'">'+ATTR[a].cn+'</span>'+
  '<span class="track"><i style="width:'+(v/total*100)+'%;background:'+ATTR[a].c+'"></i></span><b>'+v+'</b></div>'}).join('');
 return '<div class="panel buildbox">'+panelTitle('chart',t('build'),'#d9c49a','<button data-act="openDeck">Details›</button>')+
  '<div style="display:flex;gap:8px;align-items:center;min-height:0">'+
  '<div class="donut" style="border-radius:50%;background:conic-gradient('+segs+');display:flex;align-items:center;justify-content:center">'+
  '<div style="width:40px;height:40px;border-radius:50%;background:#2f131c;display:flex;flex-direction:column;align-items:center;justify-content:center">'+
  '<b style="color:var(--gold);font-size:15px;line-height:1">'+st.total+'</b><small style="font-size:9px;color:var(--mut)">cards</small></div></div>'+
  '<div class="attrbars">'+attrRows+'</div></div>'+
  '<div class="build-chips" style="display:flex;flex-wrap:wrap;gap:3px;margin-top:4px">'+
  types.filter(function(x){return ['attack','skill','power'].indexOf(x[0])>=0||((st.byType&&st.byType[x[0]])||0)>0})
   .map(function(x){return '<span class="chip" style="border-color:'+x[1]+'"><i style="width:8px;height:8px;border-radius:2px;background:'+x[1]+';display:inline-block"></i>'+x[2]+' <b>'+((st.byType&&st.byType[x[0]])||0)+'</b></span>'}).join('')+
  '<span class="chip">Avg. Cost <b>'+st.avgCost+'</b></span><span class="chip">★Upgraded <b>'+st.upgraded+'</b></span>'+
  (types.filter(function(x){return ((st.byType&&st.byType[x[0]])||0)>0}).length<=3?
   arr(st.tags).slice(0,1).map(function(x){return '<span class="chip" style="border-color:#9864bd">'+esc(x)+'</span>'}).join(''):'')+
  '</div>'+(view==='battle'?'':'<div style="margin-top:auto;padding-top:6px;border-top:1px dashed rgba(135,103,61,.55)">'+
   [['starter','#a0937d','Initial'],['common','#a37f47','Common'],['uncommon','#e5d7be','Excellent'],
    ['rare','#c69a50','Rare'],['legendary','#f2d38a','Legendary'],['corrupted','#9864bd','Corrupted']].map(function(x){
    var v=(st.byRar&&st.byRar[x[0]])||0;
    return '<div class="attrbar" style="margin-bottom:2.5px"><span style="width:62px;flex:none;color:'+x[1]+'">'+x[2]+'</span>'+
     '<span class="track"><i style="width:'+(v/total*100)+'%;background:'+x[1]+'"></i></span><b>'+v+'</b></div>'}).join('')+
   '</div>')+'</div>'}
function objectivesPanel(){var r=run()||{};var objs=arr(r.objectives);
 if(!objs.length)objs=[{label:'Trigger Constellation Resonance',cur:(r.stats&&r.stats.resonances)||0,max:10,icon:'star'},
  {label:'Elites Defeated',cur:(r.stats&&r.stats.elites)||0,max:3,icon:'skull'},
  {label:'Collect Relics',cur:arr(r.relics).length,max:5,icon:'relic'}];
 return '<div class="panel objbox">'+panelTitle('target',t('objectives'),'#6fbf8f')+
  objs.slice(0,3).map(function(o){var cur=num(o.cur!=null?o.cur:o.progress),max=num(o.max!=null?o.max:o.goal,1);
   var done=o.done||cur>=max;
   return '<div class="obj-row'+(done?' done':'')+'">'+icon(o.icon||'target',done?'#6fbf8f':'#c69a50')+
   '<span style="flex:1">'+esc(o.label||o.name||'')+(o.reward?' <small style="color:var(--gold)">🪙'+esc(o.reward)+'</small>':'')+'</span>'+
   '<span class="bar xp" style="width:64px;flex:none"><i style="width:'+Math.min(100,cur/max*100)+'%"></i><span>'+cur+'/'+max+'</span></span></div>'}).join('')+
  chapterNodeStrip()+'</div>'}
function chapterNodeStrip(){var r=run()||{},nodes=arr(r.map&&r.map.nodes);
 if(!nodes.length)return'';
 var done=nodes.filter(function(n){return n.visited||n.done}).length;
 return '<div class="node-strip" style="margin-top:auto;padding-top:3px;border-top:1px dashed rgba(135,103,61,.55);display:flex;align-items:center;gap:3px;flex-wrap:wrap;font-size:10.5px;color:var(--mut)">'+
  icon('map','#f4ce83')+'<span>This Chapter</span><b style="color:var(--gold)">'+done+'/'+nodes.length+'</b>'+
  nodes.map(function(n){
   var m=NODE[n.type]||NODE.battle,isDone=n.visited||n.done;
   return '<span title="'+m.cn+'" style="width:11px;height:11px;border-radius:50%;border:1.5px solid '+m.c+
    ';background:'+(isDone?m.c:'rgba(31,11,23,.7)')+';box-shadow:'+(isDone?'0 0 6px '+m.c:'none')+'"></span>'}).join('')+
  '</div>'}
function chroniclePanel(){var r=run()||{};var rows=arr(r.chronicle).slice(view==='battle'?-3:-6).reverse();
 if(!rows.length)rows=[{icon:'star',text:'The Starbinder enters the Fallen-Star Sanctuary'}];
 var st=r.stats||{};
 return '<div class="panel chronbox">'+panelTitle('scroll',t('chron'),'#d98a94','<button data-act="openChronicle">All›</button>')+
  rows.map(function(x){return '<div class="chron-row">'+icon(x.icon||'star')+'<span>'+esc(x.text||x)+'</span></div>'}).join('')+
  '<div class="log-cats" style="margin-top:auto;padding-top:4px">'+
  [['sword','Wins',st.wins||0,'#d94d58'],['star','Resonance',st.resonances||0,'#f0e4cc'],
   ['skull','Elite',st.elites||0,'#d98a94'],['coin','Gold',num(r.gold),'#f4ce83']].map(function(x){
   return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
  '</div></div>'}
function relicVaultPanel(){var r=run()||{};var rels=arr(r.relics);
 var slots=Math.max(view==='battle'?6:12,rels.length),cells=rels.map(relicCell).join('');
 for(var i=rels.length;i<slots;i++)
  cells+='<span class="relic-cell empty-slot"'+tipAttr('Empty relic slot — Elites, chests, and Bosses drop Relics')+'>'+
   art('relicIcon','<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#87673d" stroke-dasharray="4 4"/></svg>',null)+
   '<small>Empty</small></span>';
 return '<div class="panel relicvault">'+panelTitle('relic',t('vault')+' · '+rels.length,'#d9a84f','<button data-act="openRelics">Collection›</button>')+
  '<div class="relic-strip">'+cells+'</div></div>'}
/* deck browser modal with sort/filter/upgrade compare */
function openDeckBrowser(title,cards,opt){opt=opt||{};cards=arr(cards);
 var state={sort:'name',type:'all',attr:'all',up:'all'};
 function render(){var list=cards.filter(function(inst){var d=cardDefOf(inst);if(!d)return false;
   return (state.type==='all'||d.type===state.type)&&(state.attr==='all'||d.attr===state.attr)&&
    (state.up==='all'||(state.up==='up')===isUp(inst))});
  list.sort(function(a,b){var da=cardDefOf(a),db=cardDefOf(b);
   if(state.sort==='cost')return num(da.cost)-num(db.cost);
   if(state.sort==='rarity')return String(da.rarity).localeCompare(String(db.rarity));
   return String(da.name).localeCompare(String(db.name))});
  return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">'+
   '<span class="chip">Total <b>'+list.length+'</b> cards</span>'+
   '<select data-f="sort"><option value="name">By Name</option><option value="cost">By Cost</option><option value="rarity">By Rarity</option></select>'+
   '<select data-f="type"><option value="all">All Types</option>'+Object.keys(TYPE).map(function(k){return '<option value="'+k+'">'+TYPE[k]+'</option>'}).join('')+'</select>'+
   '<select data-f="attr"><option value="all">All Affinities</option>'+Object.keys(ATTR).map(function(k){return '<option value="'+k+'">'+ATTR[k].cn+'</option>'}).join('')+'</select>'+
   '<select data-f="up"><option value="all">Any upgrade status</option><option value="up">Upgraded</option><option value="no">Not upgraded</option></select>'+
   (opt.note?'<span style="color:var(--mut);font-size:12px">'+esc(opt.note)+'</span>':'')+'</div>'+
   '<div class="card-grid">'+list.map(function(inst){return cardHTML(inst,{size:'sm',attrs:'data-card-detail="'+esc(cardDefOf(inst).id)+'" data-up="'+(isUp(inst)?1:0)+'"'})}).join('')+'</div>'}
 var m=openModal(title,render(),true);
 function rebind(){$all('select[data-f]',m).forEach(function(sel){sel.value=state[sel.getAttribute('data-f')];
   sel.onchange=function(){state[sel.getAttribute('data-f')]=sel.value;
    m.querySelector('.modal-body').innerHTML=render();rebind()}});
  bindCardDetail(m)}
 rebind()}
function bindCardDetail(root){$all('[data-card-detail]',root||document).forEach(function(el){
 if(el._cd)return;el._cd=true;el.addEventListener('click',function(){
  var def=byId(D().cards,el.getAttribute('data-card-detail'));if(!def)return;
  openModal((def.name||'')+' · '+(def.cn||''),
   '<div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap">'+
   '<div><div style="text-align:center;color:var(--mut);margin-bottom:5px">Base</div>'+cardHTML(def,{size:'lg',up:false})+'</div>'+
   '<div style="align-self:center;font-size:30px;color:var(--gold)">➜</div>'+
   '<div><div style="text-align:center;color:#f4ce83;margin-bottom:5px">★ After Upgrade</div>'+cardHTML(def,{size:'lg',up:true})+'</div></div>'+
   '<p style="text-align:center;margin-top:12px;color:#e5d7be"><i>'+esc(def.flavor||'')+'</i></p>')})});
 bindTips(root)}
/* ---------- view router ---------- */
var view='title',viewArg=null,selChar=null,selDiff=1,selBlessing=null,selAsc=0,customOpts={};
var logFilter='all',codexSel=null,codexFilter={};
function go(v,arg){view=v;viewArg=arg||null;S().screen=v;render()}
function render(){var fn=VIEWS[view]||VIEWS.title;app.innerHTML=fn();bindCommon();bindTips(app);
 if(VIEWS[view+'Bind'])VIEWS[view+'Bind']();checkAchUnlocks()}
var VIEWS={};
function shellHead(title,sub,right){return '<div class="shell-head"><button class="btn sm" data-act="backTitle">◀ '+t('back')+'</button>'+
 '<h2>'+esc(title)+'</h2><span class="sub">'+esc(sub||'')+'</span><span style="flex:1"></span>'+(right||'')+'</div>'}
function meta(){return S().meta||{}}
function metaStats(){var m=meta();return m.stats||m.career||{}}
/* ---------- title / main menu (17 entries) ---------- */
VIEWS.title=function(){var m=meta(),ms=metaStats(),hasSave=false;
 try{hasSave=!!(E().hasSave&&E().hasSave())||!!run()}catch(e){hasSave=!!run()}
 var chars=arr(D().chars);var achDone=Object.keys(m.achievements||{}).filter(function(k){return m.achievements[k]}).length;
 var menu=[['newRun','sword',t('newRun'),'Four thrones await',1],['cont','play',t('cont'),'Resume the run',0,hasSave],
  ['archive','hero',t('archive'),'Four Starbinders'],['cards','deck',t('cards'),'All 60 cards'],
  ['relics','relic',t('relics'),'28 relics'],['bestiary','skull',t('bestiary'),'40 foes and bosses'],
  ['atlas','star',t('atlas'),'16 resonances'],['ach','trophy',t('ach'),'40 deeds'],
  ['history','scroll',t('history'),'Past expeditions'],['daily','sun',t('daily'),'One seed a day'],
  ['custom','gear',t('custom'),'Shape the run'],['asc','flame',t('asc'),'Harder thrones'],
  ['stats','chart',t('stats'),'Career ledger'],['settings','gear',t('settings'),'Sound and display'],
  ['howto','book',t('howto'),'Learn the ropes'],['chronicle','moon',t('chronicle'),'Lore of the fall'],
  ['credits','heart',t('credits'),'Who made this']];
 var last=arr(m.history)[0];
 var daily=null;try{daily=E().dailySeed&&E().dailySeed()}catch(e){}
 return '<div class="screen">'+sceneBg(3,true,2)+
 '<div class="title-wrap"><div class="title-left">'+
   '<div class="logo-box">'+art('logo','')+
  '<div class="game-sub">ASTRAL REQUIEM · SHATTERED HEAVENS</div>'+
  '<div class="title-tagline">'+icon('star','#f4ce83')+' Seven Thrones · One Annihilation · Sixteen Resonances '+icon('moon','#d9c49a')+'</div></div>'+
  '<nav class="menu-grid" aria-label="main menu">'+menu.map(function(x,i){
   var palette=['#f4ce83','#6fbf8f','#d9a84f','#d9c49a','#f2d38a','#d94d58','#f0e4cc','#f4ce83','#d98a94',
    '#d9a84f','#4d9b73','#d94d58','#d9c49a','#b6a38d','#6fbf8f','#9864bd','#d98a94'];
   return '<button class="menu-btn'+(x[4]?' hero':'')+'" data-menu="'+x[0]+'"'+(x[0]==='cont'&&!hasSave?' disabled title="No save found"':'')+'>'+
   icon(x[1],palette[i%palette.length])+'<span class="mb-main"><b>'+esc(x[2])+'</b><small>'+esc(x[3])+(x[0]==='cont'&&!hasSave?' · No save yet':'')+'</small></span>'+
   '<span class="mb-art" style="color:'+palette[i%palette.length]+'">'+icon(x[1],palette[i%palette.length])+'</span></button>'}).join('')+
  '</nav></div>'+
  '<div class="title-mid"><div class="title-heroes">'+chars.slice(0,4).map(function(c){
   return '<div class="th"'+tipAttr('<b>'+esc(c.name||'')+' '+esc(c.cn||'')+'</b><br>'+esc(c.role||c.desc||''))+'>'+heroFig(c.id)+
   '<span class="th-name" style="border-color:'+((CLS[c.id]||{}).c||'#c69a50')+'">'+esc(c.name||c.cn||'')+'</span></div>'}).join('')+'</div></div>'+
  '<div class="title-right">'+
   '<div class="panel">'+panelTitle('trophy','Unlock Progress · Career Lv.'+(m.level||1),'#f4ce83')+
    [['deck','Card Codex',metaSetCount('cardsCollected')+'/'+arr(D().cards).length],
     ['relic','Relic Collection',metaSetCount('relicsFound')+'/'+arr(D().relics).length],
     ['skull','Monster Codex',metaSetCount('enemiesSeen')+'/'+(arr(D().enemies).length+arr(D().bosses).length)],
     ['star','Constellation Resonance',metaSetCount('resonanceTypes')+'/16'],
     ['trophy','Achievements',achDone+'/'+arr(D().achievements).length]].map(function(x){
      var p=x[2].split('/'),pct=+p[1]?Math.min(100,+p[0]/+p[1]*100):0;
      return '<div class="mini-row">'+icon(x[0])+'<span style="width:88px;flex:none">'+x[1]+'</span>'+
      '<span class="bar xp" style="flex:1"><i style="width:'+pct+'%"></i><span>'+x[2]+'</span></span></div>'}).join('')+
    '<div class="hero-strip">'+chars.slice(0,4).map(function(c){
     return '<button class="hs" data-menu="archive"'+tipAttr('<b>'+esc(c.name||'')+' '+esc(c.cn||'')+'</b><br>'+esc(c.role||c.desc||''))+'>'+
      heroFig(c.id)+'<small style="color:'+((CLS[c.id]||{}).c||'#fff')+'">'+esc(c.cn||'')+'</small></button>'}).join('')+'</div></div>'+
   '<div class="panel">'+panelTitle('scroll','Last Adventure','#d98a94')+
    (last?'<div class="mini-row">'+icon(last.win?'trophy':'skull',last.win?'#f4ce83':'#d94d58')+
      '<b>'+(last.win?'Cleared':'Defeat')+'</b><span>'+esc(last.charName||last.charId||'')+' · Chapter '+(last.chapter||1)+' · '+fmtTime(last.elapsed||last.seconds)+'</span></div>'+
      '<div class="mini-row">'+icon('deck')+'Deck <b>'+(last.deckSize||'—')+'</b> cards · Relics <b>'+(last.relics||0)+'</b> · Resonance <b>'+(last.resonances||0)+'</b> times</div>'
     :'<div style="color:#e5d7be;font-size:12.5px;line-height:1.55">No expedition records yet. The Seven Astral Thrones lie shattered, Starbinder — your first expedition begins at the Sanctum of the Fallen Star.</div>')+
    '<div class="mini-row">'+icon('sun','#d9a84f')+'<span>Daily Challenge Seed <b>'+esc(String(daily==null?'—':daily))+'</b> · Local best '+
      esc(String((m.dailyBest||{}).score||'—'))+'</span></div>'+
    '<div class="mini-row">'+icon('hero','#6fbf8f')+'<span>Recommended character <b>'+esc((chars[0]&&chars[0].cn)||'Dawnwarden')+'</b> (Beginner-friendly)</span></div>'+
    '<div class="ach-strip">'+arr(D().achievements).slice(0,6).map(function(a){
     var done=!!(m.achievements&&m.achievements[a.id]);
     return '<span class="as '+(done?'done':'locked')+'"'+tipAttr('<b>'+esc(a.name||a.cn||'')+'</b><br>'+esc(a.desc||''))+'>'+
      achIcon(a,done)+'<small>'+esc(a.name||a.cn||'')+'</small></span>'}).join('')+'</div>'+
    '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">'+
     ['Shield-Slam Build','Echo Chain','Corrosion Offering','Summon Growth','Solar Resonance','Wild Constellation'].map(function(x){
      return '<span class="chip" style="border-color:#9864bd">'+icon('star','#f0e4cc')+x+'</span>'}).join('')+'</div></div>'+
   '<div class="panel">'+panelTitle('star','Constellation Resonance · Core Mechanic','#f0e4cc')+
    '<div style="display:flex;gap:5px;justify-content:space-around;padding:2px 0">'+
    ['solar','lunar','void','nature','astral'].map(function(a){
     return '<span style="text-align:center"><span class="ic" style="width:34px;height:34px;display:block;margin:auto">'+attrIcon(a)+'</span>'+
     '<small style="color:'+ATTR[a].c+'">'+ATTR[a].cn+'</small></span>'}).join('')+'</div>'+
    '<div style="font-size:12px;color:#e5d7be;line-height:1.5">Play cards of three astral affinities in order to fill the Origin / Orbit / Zenith slots and trigger 16 kinds of Resonance. Play order is strategy.</div>'+
    '<div class="reso-mini">'+arr(D().resonances).slice(0,16).map(function(rs){
     var combo=arr(rs.combo||rs.attrs||rs.pattern);
     return '<button data-menu="atlas"'+tipAttr('<b>'+esc(rs.name||'')+' '+esc(rs.cn||'')+'</b><br>'+esc(rs.desc||rs.text||''))+'>'+
      '<span class="dots">'+(combo.length?combo:['any','any','any']).map(function(a){
       return '<i style="background:'+((ATTR[a]||{}).c||'#b6a38d')+'"></i>'}).join('')+'</span>'+
      '<small>'+esc(rs.name||rs.cn||'')+'</small></button>'}).join('')+'</div></div>'+
  '</div></div>'+
  '<div class="footbar"><span>🖱 Click to play · 1–9 Select card · E End Turn · M Map · D Deck · Esc Menu</span><span class="sp"></span>'+
  '<span>'+(hasSave?'● Local save ready':'○ No adventure in progress')+'</span><span>v1.0 · Play Offline</span>'+
  '<button class="btn sm" data-act="mute">'+(settings.mute?'🔇 Muted':'🔊 Music')+'</button>'+
  '</div></div>'};
VIEWS.titleBind=function(){$all('[data-menu]').forEach(function(b){b.onclick=function(){
 var k=b.getAttribute('data-menu');snd('click');if(AR.Audio&&AR.Audio.init)try{AR.Audio.init()}catch(e){}
 if(k==='newRun')go('char');
 else if(k==='cont'){try{E().loadRun&&E().loadRun()}catch(e){}
   if(battle()&&!battle().over)go('battle');else if(run())go('map');else toast('No adventure to continue','scroll','#d94d58')}
 else if(k==='daily')go('daily');else if(k==='custom')go('custom');else if(k==='asc')go('ascension');
 else if(k==='settings')openSettings();else if(k==='howto')go('howto');
 else go(k)}})};
/* ---------- character select ---------- */
VIEWS.char=function(){var chars=arr(D().chars);if(!selChar&&chars[0])selChar=chars[0].id;
 var sel=charDefOf(selChar);var diffs=arr(D().difficulties);var blessings=arr(D().blessings);
 if(!selBlessing&&blessings[0])selBlessing=blessings[0].id;
 var starterRelic=relicDefOf(sel.relic||sel.relicId);
 var deckCounts={};arr(sel.deck).forEach(function(id){var k=typeof id==='string'?id:id.id;deckCounts[k]=(deckCounts[k]||0)+1});
 return '<div class="screen">'+sceneBg(0,false,1)+'<div class="shell">'+
  shellHead('Choose Your Starbinder','Four classes · Unique Decks / Relics / resources / archetypes',
   '<span class="chip">'+icon('clock')+' Enter your first battle within 60 seconds</span>')+
  '<div class="char-grid">'+chars.slice(0,4).map(function(c){
   var m=CLS[c.id]||CLS.common;
   return '<button class="char-card'+(c.id===selChar?' sel':'')+'" data-char="'+esc(c.id)+'" style="--cc:'+m.c+'">'+
   '<div class="fig" style="background:radial-gradient(85% 80% at 50% 25%,'+m.c+'33,transparent 70%)">'+heroFig(c.id)+'</div>'+
   '<div class="cinfo"><h3>'+esc(c.name||'')+'</h3><div class="role" style="color:'+m.c+'">'+esc(c.cn||'')+' · '+esc(c.role||c.title||'')+'</div>'+
   '<div style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap"><span class="chip">'+icon('heart','#d94d58')+'<b>'+c.hp+'</b></span>'+
   '<span class="chip">'+icon('energy','#d9a84f')+'<b>'+(c.energy||3)+'</b></span>'+
   '<span class="chip" style="border-color:'+m.c+'">'+esc(RES[c.resource]?RES[c.resource].cn:c.resource||'')+'</span>'+
   '<span class="chip">'+esc(c.difficultyLabel||c.difficulty||'')+'</span></div></div></button>'}).join('')+
  '<div class="panel char-detail">'+panelTitle('hero',(sel.name||'')+' · '+(sel.cn||''),(CLS[sel.id]||{}).c)+
   '<p style="font-size:12.5px;line-height:1.55;color:#e6ddc9">'+esc(sel.story||sel.desc||'')+'</p>'+
   '<div class="kv"><span>❤ Health / ⚡ Energy</span><b>'+sel.hp+' / '+(sel.energy||3)+'</b></div>'+
   '<div class="kv"><span>Passive</span><b style="text-align:right;max-width:62%">'+esc(sel.passive||'')+'</b></div>'+
   '<div class="kv"><span>Class Resource</span><b style="color:'+(RES[sel.resource]?RES[sel.resource].c:'#fff')+'">'+
     esc(RES[sel.resource]?RES[sel.resource].cn:sel.resource||'')+'</b></div>'+
   (starterRelic?'<div style="display:flex;gap:9px;align-items:center;padding:5px;border:1px solid var(--bronze);border-radius:8px;background:rgba(31,11,23,.55)">'+
     '<span class="ic" style="width:48px;height:48px">'+art('relicIcon','',starterRelic)+'</span><span><b style="color:var(--gold)">'+
     esc(starterRelic.name||'')+' '+esc(starterRelic.cn||'')+'</b><br><small style="color:#e5d7be">'+esc(starterRelic.desc||'')+'</small></span></div>':'')+
   '<div>'+panelTitle('deck','Starting Deck')+'<div style="display:flex;flex-wrap:wrap;gap:4px">'+
     Object.keys(deckCounts).map(function(id){var d=byId(D().cards,id);if(!d)return'';
      return '<span class="chip" data-card-detail="'+esc(id)+'" style="cursor:pointer">'+attrIcon(d.attr)+esc(d.name||d.cn)+' ×'+deckCounts[id]+'</span>'}).join('')+'</div></div>'+
   '<div>'+panelTitle('flame','Recommended Build')+'<div style="display:flex;flex-wrap:wrap;gap:4px">'+
     arr(sel.builds).map(function(b){return '<span class="chip" style="border-color:#9864bd">'+esc(b)+'</span>'}).join('')+'</div></div>'+
   '<div>'+panelTitle('skull','Difficulty')+'<div class="pick-row">'+diffs.map(function(d,i){
     return '<button class="pick'+(i===selDiff?' on':'')+'" data-diff="'+i+'">'+esc(d.name||d.cn)+'<small>'+esc(d.desc||'')+'</small></button>'}).join('')+'</div></div>'+
   '<div class="blessing-zone">'+panelTitle('star','Starting Blessing ('+blessings.length+' — choose 1)','#f4ce83','<span class="scroll-hint">Scroll for all '+blessings.length+' ▾</span>')+'<div class="pick-row blessing-scroll">'+blessings.map(function(b){
     var bicons=['sun','moon','void','leaf','star','flame','shield'];
     return '<button class="pick blessing-pick'+(b.id===selBlessing?' on':'')+'" data-blessing="'+esc(b.id)+'"'+
      tipAttr('<b>'+esc(b.name||b.cn||'')+'</b><br>'+esc(b.desc||''))+'>'+icon(b.icon||bicons[blessings.indexOf(b)%bicons.length],'#f4ce83')+
      '<span><b>'+esc(b.name||b.cn)+'</b><small>'+esc(b.desc||'')+'</small></span></button>'}).join('')+'</div></div>'+
   '<button class="btn primary" data-act="startRun" style="margin-top:auto;padding:13px">'+icon('sword','#f0e4cc')+t('start')+' · '+
     esc(sel.cn||'')+'</button>'+
  '</div></div></div></div>'};
VIEWS.charBind=function(){
 $all('[data-char]').forEach(function(b){b.onclick=function(){selChar=b.getAttribute('data-char');snd('click');render()}});
 $all('[data-diff]').forEach(function(b){b.onclick=function(){selDiff=+b.getAttribute('data-diff');render()}});
 $all('[data-blessing]').forEach(function(b){b.onclick=function(){selBlessing=b.getAttribute('data-blessing');render()}});
 bindCardDetail(app)};
function showLoading(text,ms,done){
 if(new URLSearchParams(location.search).get('shot')){done&&done();return}
 var root=document.getElementById('modal-root');if(!root){done&&done();return}
 var d=document.createElement('div');d.className='loading-overlay';
 d.innerHTML='<div class="load-rings"><span class="lr lr1"></span><span class="lr lr2"></span><span class="lr lr3"></span>'+
  '<span class="load-core">'+icon('star','#f4ce83')+'</span></div>'+
  '<div class="load-text">'+esc(text||'Rearranging the Constellation…')+'</div>'+
  '<div class="load-sub">ASTRAL REQUIEM · The stars are rearranging</div>';
 root.appendChild(d);
 setTimeout(function(){d.classList.add('done');
  setTimeout(function(){d.remove();done&&done()},180)},ms||650)}
function startRunWith(opts){opts=opts||{};opts.charId=opts.charId||selChar;
 if(opts.difficulty==null){var d=arr(D().difficulties)[selDiff];opts.difficulty=d?d.id:'standard'}
 else if(typeof opts.difficulty==='number'){var d2=arr(D().difficulties)[opts.difficulty];opts.difficulty=d2?d2.id:'standard'}
 opts.blessingId=opts.blessingId||opts.blessing||selBlessing;delete opts.blessing;
 opts.ascension=opts.ascension!=null?opts.ascension:selAsc;
 try{if(E().newRun)E().newRun(opts)}catch(e){toast('Failed to start run: '+esc(e.message),'skull','#d94d58');return}
 snd('start');music(0,false);
 showLoading('Rearranging constellations · Generating expedition map…',650,function(){go('map');
  toast('The expedition begins — choose a glowing node to advance','map','#6fbf8f')})}
/* ---------- map ---------- */
var NODE={battle:{cn:'Battle',ic:'sword',c:'#d94d58'},elite:{cn:'Elite',ic:'skull',c:'#d98a94'},
 event:{cn:'Event',ic:'moon',c:'#9864bd'},shop:{cn:'Shop',ic:'coin',c:'#f4ce83'},camp:{cn:'Camp',ic:'flame',c:'#d9a84f'},
 treasure:{cn:'Treasure Chest',ic:'chest',c:'#6fbf8f'},boss:{cn:'Boss',ic:'crown',c:'#d94d58'},smith:{cn:'Blacksmith',ic:'hammer',c:'#f2d38a'},
 alchemy:{cn:'Alchemy',ic:'potion',c:'#4d9b73'},shrine:{cn:'Temple',ic:'star',c:'#f0e4cc'},hidden:{cn:'Hidden',ic:'eye',c:'#d9c49a'},forge:{cn:'Blacksmith',ic:'hammer',c:'#f2d38a'},
 observatory:{cn:'Observatory',ic:'eye',c:'#d9c49a'},rift:{cn:'Rift',ic:'void',c:'#9864bd'},
 start:{cn:'Start',ic:'hero',c:'#6fbf8f'}};
/* v4: recompute layout in UI so every row spreads across the middle band
   (engine x puts 2-node rows at 12/88, leaving the centre empty).
   Row order/col order preserved, so engine edges stay sensible. */
function nodePos(n,i,nodes){
 var row=n.row!=null?n.row:(n.floor||0);
 var maxRow=Math.max.apply(null,nodes.map(function(x){return x.row!=null?x.row:(x.floor||0)}).concat([1]));
 var inRow=nodes.filter(function(x){return (x.row!=null?x.row:(x.floor||0))===row})
   .sort(function(a,b){return (a.col||0)-(b.col||0)});
 var idx=Math.max(0,inRow.indexOf(n)),cnt=inRow.length;
 var spread={1:[50],2:[31,69],3:[20,50,80],4:[15,38,62,85],5:[12,31,50,69,88]};
 var xs=spread[Math.min(5,cnt)]||spread[5];
 var x=xs[Math.min(idx,xs.length-1)];
 /* gentle deterministic stagger so rows don't form a rigid grid */
 var h=0,idStr=String(n.id||i);for(var k=0;k<idStr.length;k++)h=(h*31+idStr.charCodeAt(k))%997;
 x+=((h%9)-4)*0.55;
 var y=maxRow>0?11+(row/maxRow)*81:50; /* first row under title, boss near bottom */
 return{x:Math.max(9,Math.min(91,x)),y:Math.max(9,Math.min(93,y))}}
var MAP_LANDMARKS=[
 [['sun','Fallen-Star Altar','#d9a84f',40,35],['flame','Candlelit Corridor','#d9a84f',75,62],['star','Rose Window','#f0e4cc',50,51.5]],
 [['moon','Silvermoon Fountain','#d9c49a',40,35],['eye','Mirror Lake','#d9c49a',75,62],['star','Moonphase Orrery','#f0e4cc',50,51.5]],
 [['void','Void Rift','#9864bd',40,35],['eye','Eye of the Abyss','#9864bd',75,62],['star','Name-Devouring Altar','#f0e4cc',50,51.5]],
 [['crown','Shattered Throne','#f4ce83',40,35],['flame','Torch of Ending','#d94d58',75,62],['star','Firmament Rift','#f0e4cc',50,51.5]]];
function mapDecor(chapter){var lm=MAP_LANDMARKS[Math.min(3,chapter||0)];
 /* big constellation figure filling the centre band + landmark medallions */
 var pts=[[50,16],[38,26],[62,26],[30,42],[50,40],[70,42],[38,60],[62,60],[50,74],[42,86],[58,86]];
 var links=[[0,1],[0,2],[1,3],[2,5],[1,4],[2,4],[3,6],[5,7],[4,8],[6,8],[7,8],[8,9],[8,10]];
 var svg='<svg class="map-constellation" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
  links.map(function(l){return '<line x1="'+pts[l[0]][0]+'" y1="'+pts[l[0]][1]+'" x2="'+pts[l[1]][0]+
   '" y2="'+pts[l[1]][1]+'" stroke="rgba(198,188,208,.20)" stroke-width="1.1" vector-effect="non-scaling-stroke"/>'}).join('')+
  pts.map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===4?1.5:1)+
   '" fill="rgba(255,243,214,.55)"/>'}).join('')+'</svg>';
 var marks=lm.map(function(m){
  return '<div class="map-landmark" style="left:'+m[3]+'%;top:'+m[4]+'%;--lc:'+m[2]+'">'+
   '<span class="lm-disc">'+icon(m[0],m[2])+'</span><small>'+m[1]+'</small></div>'}).join('');
 return '<div class="map-decor" aria-hidden="true">'+svg+marks+
  '<div class="map-route-flag left">'+icon('sword','#d94d58')+'<small>Journey</small></div>'+
  '<div class="map-route-flag right">'+icon('crown','#f4ce83')+'<small>Throne</small></div></div>'}
var mapView={z:1,x:0,y:0};
VIEWS.map=function(){var r=run();if(!r)return VIEWS.title();
 var map=r.map||{},nodes=arr(map.nodes),chap=chapterDef(r.chapter||0);
 var avail=[];try{avail=arr(E().availableNodes&&E().availableNodes())}catch(e){}
 var availIds=avail.map(function(x){return x&&x.id!=null?x.id:x});
 var pos={};nodes.forEach(function(n,i){pos[n.id]=nodePos(n,i,nodes)});
 var edges=arr(map.edges).map(function(e){return Array.isArray(e)?{from:e[0],to:e[1]}:e});
 if(!edges.length)nodes.forEach(function(n){arr(n.next).forEach(function(to){edges.push({from:n.id,to:to})})});
 var orin=byId(D().npcs,'orin')||arr(D().npcs)[3];
 return '<div class="screen">'+topBar(false)+
 '<div class="shell" style="padding-top:6px"><div class="map-wrap">'+
  '<div class="bcol"><div class="panel" style="flex:1.2">'+panelTitle('hero','Starbinder','#d9a84f')+
   '<div style="flex:1;min-height:170px;border:1px solid var(--bronze);border-radius:7px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#6b333c,#290f17)">'+heroFig(r.charId)+'</div>'+
   '<div style="margin-top:5px">'+hpBar(r.hp,r.maxHp,0)+'</div>'+
   '<div class="kv"><span>🪙 Gold</span><b>'+num(r.gold)+'</b></div>'+
   '<div class="kv"><span>🃏 Deck / ✦ Relics</span><b>'+arr(r.deck).length+' / '+arr(r.relics).length+'</b></div>'+
   '<div class="kv"><span>🧪 Potions</span><b>'+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</b></div>'+
   '<div style="display:flex;gap:4px;margin-top:5px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div>'+
   '<div class="log-cats" style="margin-top:6px">'+
    [['sword','Wins',(r.stats&&r.stats.wins)||0,'#d94d58'],['star','Resonance',(r.stats&&r.stats.resonances)||0,'#f0e4cc'],
     ['deck','★Upgraded',arr(r.deck).filter(isUp).length,'#f4ce83'],['room','Room',num(r.floor)+1,'#d9c49a']].map(function(x){
     return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
   '</div></div>'+
   relicVaultPanel()+objectivesPanel()+'</div>'+
  '<div class="map-stage" id="map-stage">'+sceneBg(r.chapter||0,false,1)+
   '<div class="map-tools"><button class="tool-btn" data-mapzoom="in" title="Zoom in">＋</button>'+
   '<button class="tool-btn" data-mapzoom="out" title="Zoom Out">－</button>'+
   '<button class="tool-btn" data-mapzoom="reset" title="Reset">⌂ Reset</button>'+
   '<span class="chip">'+icon('map','#f4ce83')+'Scroll to zoom · Drag to pan</span></div>'+
   '<div class="map-viewport" id="map-viewport" style="transform:translate('+mapView.x+'px,'+mapView.y+'px) scale('+mapView.z+')">'+
   mapDecor(r.chapter||0)+
   '<div style="position:absolute;top:10px;left:14px;z-index:5"><div class="serif" style="font-size:27px;color:#f0e4cc;text-shadow:0 2px 10px #000">'+
    esc(chap.name||'')+'</div><div style="color:#f0e6d6;letter-spacing:.35em">'+esc(chap.cn||'')+' · Chapter '+((r.chapter||0)+1)+' / 4 Chapters</div></div>'+
   '<svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">'+edges.map(function(e){
     var a=pos[e.from],b=pos[e.to];if(!a||!b)return'';
     var hot=availIds.indexOf(e.to)>=0;
     var doneE=nodes.some(function(n){return n.id===e.from&&(n.visited||n.done)})&&
      nodes.some(function(n){return n.id===e.to&&(n.visited||n.done)});
     var glow=hot?'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+
      '" stroke="rgba(233,168,71,.4)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>':'';
     return glow+'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke-linecap="round" stroke="'+
      (hot?'#f4ce83':doneE?'#6fbf8f':'rgba(152,135,143,.16)')+
      '" stroke-width="'+(hot?4.6:doneE?3:1)+'" stroke-dasharray="'+(hot||doneE?'':'1.6 3.4')+
      '" vector-effect="non-scaling-stroke"/>'}).join('')+'</svg>'+
   nodes.map(function(n){var p=pos[n.id],meta2=NODE[n.type]||NODE.battle;
    var isAvail=availIds.indexOf(n.id)>=0,isDone=n.visited||n.done||(map.visited&&map.visited.indexOf(n.id)>=0);
    var isCur=map.current===n.id||r.currentNode===n.id;
    var revealed=n.revealed!==false||isAvail||isDone;
    return '<button class="map-node '+(n.type==='boss'?'bossnode ':'')+(isAvail?'avail':isDone?'done':'locked')+(isCur?' current':'')+'" '+
     'style="left:'+Math.min(93,Math.max(7,p.x))+'%;top:'+Math.min(93,Math.max(9,p.y))+'%" data-node="'+esc(n.id)+'" '+(isAvail?'':'disabled')+
     tipAttr('<b>'+meta2.cn+'</b>'+(n.label?' · '+esc(n.label):'')+'<br>'+(isAvail?'Click to Enter':isDone?'Completed':'Not Yet Reached'))+'>'+
     '<span class="disc" style="border-color:'+(isAvail?'#f4ce83':isDone?'#6fbf8f':revealed?meta2.c:'#555')+
     ';color:'+(revealed?meta2.c:'#a08b74')+
     ';background:radial-gradient(circle at 50% 28%,'+(revealed?meta2.c:'#6b333c')+(isAvail?'cc':isDone?'88':'44')+',#290f17 80%)">'+
     art('nodeIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="'+meta2.c+'"/></svg>',n.type)+
     (isDone?'<span class="node-check">✓</span>':'')+'</span>'+
     '<small>'+(revealed?meta2.cn:'？')+(isAvail?' · Available':isDone?' · Done':'')+'</small></button>'}).join('')+
   '</div>'+
   '<div style="position:absolute;bottom:9px;left:12px;z-index:5" class="chip">'+icon('map','#f4ce83')+' <b style="color:#f4ce83">Glowing gold = can enter</b> · <b style="color:#6fbf8f">Green = completed</b> · Gray = not reached</div>'+
  '</div>'+
  '<div class="bcol">'+buildPanel()+chroniclePanel()+
   '<div class="panel" style="flex:1.1">'+panelTitle('eye','Orin, the Blind Astronomer','#d9c49a')+
    '<div style="display:flex;gap:8px"><div style="width:74px;height:96px;flex:none;border:1px solid var(--bronze);border-radius:7px;overflow:hidden">'+
     (orin?npcFig(orin):'')+'</div><div style="font-size:12px;line-height:1.5;color:#e6ddc9">“The Constellation never lies. Let me reveal the road ahead.”'+
     '<button class="btn sm royal" data-act="orinReveal" style="margin-top:6px">'+icon('eye')+'Reveal Map</button></div></div>'+
    '<div class="log-cats" style="margin-top:auto;padding-top:6px">'+
     Object.keys(NODE).filter(function(k){return ['battle','elite','event','shop','camp','treasure','boss'].indexOf(k)>=0})
      .map(function(k){var m=NODE[k];var cnt=nodes.filter(function(n){return n.type===k}).length;
       return '<span class="chip" style="border-color:'+m.c+'">'+icon(m.ic,m.c)+m.cn+' <b>'+cnt+'</b></span>'}).join('')+
    '</div></div>'+
   '<div class="panel chapter-panel" style="flex:1.05">'+panelTitle('star','Chapter Progress','#f0e4cc')+
    [0,1,2,3].map(function(i){var c=chapterDef(i);var st=i<(r.chapter||0)?'done':i===(r.chapter||0)?'now':'lock';
     return '<div class="mini-row" style="flex:1">'+
      '<span style="width:64px;height:100%;min-height:34px;flex:none;border:1px solid '+(st==='now'?'#f4ce83':'var(--bronze)')+
      ';border-radius:6px;overflow:hidden;position:relative;opacity:'+(st==='lock'?.45:1)+'">'+sceneBg(i,false,1)+'</span>'+
      icon(st==='done'?'check':st==='now'?'sword':'lock',
      st==='done'?'#6fbf8f':st==='now'?'#f4ce83':'#786e62')+'<span style="color:'+(st==='lock'?'#786e62':'#e9e4d9')+'">'+
      esc(c.name||c.cn||'')+'<br><small style="color:var(--mut)">'+esc(c.name||'')+'</small></span>'+
      (st==='now'?'<b style="margin-left:auto">In progress</b>':st==='done'?'<b style="margin-left:auto;color:#6fbf8f">Completed</b>':'')+'</div>'}).join('')+'</div>'+
  '</div></div></div>'+mapTutHTML()+'</div>'};
/* map tutorial (M-579): first map entry, 3 steps, skippable, persisted */
var mapTutStep=0,mapTutForce=false;
var MAP_TUT=[['map','Nodes: advance through the glowing gold',
  'The discs on the map are room nodes. Golden, glowing nodes marked “Enter” can be clicked now; green means completed, gray means not yet reached. Icons show the type: crossed swords for battle, skull for Elite, coin pouch for shop, campfire for Camp, crown for Boss.','#f4ce83'],
 ['sword','Paths: every branch is a choice',
  'Thick gold lines lead to nodes you can enter, green lines mark the path taken, and thin dashed lines are branches not yet reached. Every step is a route choice: play safe with Camps and shops, or snowball by challenging Elites for Relics. Scroll to zoom and drag to pan to see the whole map.','#6fbf8f'],
 ['crown','Objective: Reach the Chapter Boss',
  'Each chapter has 9 floors of exploration before its Chapter Boss (the crowned node at the bottom), across four chapters in all. The left column shows health and deck, the right your build and chapter progress; victory offers 1 of 3 cards, and the leaner your deck, the steadier your Constellation Resonance.','#d94d58']];
function mapTutSeen(){try{return localStorage.getItem('ar_map_tut_done')==='1'}catch(e){return false}}
function mapTutHTML(){if(!mapTutForce&&mapTutSeen())return'';
 var st=MAP_TUT[Math.min(mapTutStep,MAP_TUT.length-1)];
 var legend=[['#f4ce83','Glowing gold = can enter'],['#6fbf8f','Green = Completed'],['#a08b74','Gray = Not Yet Reached']]
  .map(function(x){return '<span class="chip" style="border-color:'+x[0]+';color:'+x[0]+'">'+x[1]+'</span>'}).join('');
 return '<div class="map-tut" role="dialog" aria-label="Map Tutorial"><div class="map-tut-card">'+
  '<div class="mt-ic">'+icon(st[0],st[3])+'</div>'+
  '<h3>Star Chart Guide '+(mapTutStep+1)+' / '+MAP_TUT.length+' · '+st[1]+'</h3><p>'+st[2]+'</p>'+
  '<div class="map-tut-legend">'+legend+'</div>'+
  '<div class="tut-dots">'+MAP_TUT.map(function(_,i){
   return '<i class="'+(i===mapTutStep?'on':i<mapTutStep?'done':'')+'"></i>'}).join('')+'</div>'+
  '<div class="map-tut-btns"><button class="btn sm" data-maptut="skip">Skip Tutorial</button>'+
  (mapTutStep>0?'<button class="btn sm" data-maptut="prev">Previous</button>':'')+
  '<button class="btn sm primary" data-maptut="next">'+
  (mapTutStep>=MAP_TUT.length-1?'Begin Exploration':'Next')+'</button></div></div></div>'}
function bindMapTut(){$all('[data-maptut]').forEach(function(b){b.onclick=function(){
 var k=b.getAttribute('data-maptut');
 if(k==='skip'||(k==='next'&&mapTutStep>=MAP_TUT.length-1)){
  mapTutForce=false;mapTutStep=0;
  try{localStorage.setItem('ar_map_tut_done','1')}catch(e){}
  snd('click');render();return}
 mapTutStep=Math.max(0,Math.min(MAP_TUT.length-1,mapTutStep+(k==='next'?1:-1)));
 snd('click');render()}})}
VIEWS.mapBind=function(){bindMapTut();$all('[data-node]').forEach(function(b){b.onclick=function(){
 enterNodeUI(b.getAttribute('data-node'))}});
 var stage=document.getElementById('map-stage'),vp=document.getElementById('map-viewport');
 function applyMapView(){if(vp)vp.style.transform='translate('+mapView.x+'px,'+mapView.y+'px) scale('+mapView.z+')'}
 $all('[data-mapzoom]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-mapzoom');
  if(k==='in')mapView.z=Math.min(2.2,mapView.z*1.2);
  else if(k==='out')mapView.z=Math.max(0.65,mapView.z/1.2);
  else{mapView={z:1,x:0,y:0}}
  applyMapView();snd('click')}});
 if(stage){stage.addEventListener('wheel',function(e){e.preventDefault();
   mapView.z=Math.max(0.65,Math.min(2.2,mapView.z*(e.deltaY<0?1.1:0.9)));applyMapView()},{passive:false});
  var drag=null;
  stage.addEventListener('pointerdown',function(e){
   if(e.target.closest('button'))return;
   drag={x:e.clientX-mapView.x,y:e.clientY-mapView.y};stage.setPointerCapture(e.pointerId)});
  stage.addEventListener('pointermove',function(e){if(!drag)return;
   mapView.x=e.clientX-drag.x;mapView.y=e.clientY-drag.y;applyMapView()});
  stage.addEventListener('pointerup',function(){drag=null});
  stage.addEventListener('pointercancel',function(){drag=null})}};
function enterNodeUI(nodeId){var res=null;
 try{res=E().enterNode&&E().enterNode(nodeId)}catch(e){toast(esc(e.message),'skull','#d94d58');return}
 snd('click');routeAfterEnter(res)}
function routeAfterEnter(res){var type=(res&&(res.type||res.screen))||'';
 var b=battle();
 if(b&&!b.over){go('battle');music(run()?(run().chapter||0):0,b.nodeType==='boss');return}
 if(S().shop||type==='shop')return go('shop');
 if(S().event||type==='event')return go('event');
 if(type==='camp')return go('camp');
 if(type==='treasure')return go('treasure');
 if(type==='forge')return go('special','forge');
 if(type==='shrine')return go('special','shrine');
 if(type==='observatory')return go('special','observatory');
 if(['smith','special'].indexOf(type)>=0)return go('special',type);
 if(S().reward||type==='reward')return go('reward');
 go('map')}
/* ---------- battle ---------- */
var selHand=-1,hoverHand=-1,pendingWild=null,bannerHTML='';
function enemyDefOf(e){if(!e)return{};return byId(D().enemies,e.defId||e.id)||byId(D().bosses,e.defId||e.id)||e.def||e}
function intentOf(e){var it=e.intent||{};return{kind:it.kind||it.type||it.intent||'attack',dmg:num(it.dmg!=null?it.dmg:it.damage),
 hits:num(it.hits,1),label:it.label||it.name||'',block:num(it.block)}}
function intentBadge(e){var it=intentOf(e);
 var cls=it.kind==='attack'||it.kind==='multi'?'':(it.kind==='curse'||it.kind==='debuff')?'curse':
  (it.kind==='block'||it.kind==='defend')?'safe':'buff';
 var txt=(it.kind==='attack'||it.kind==='multi')?(it.dmg+(it.hits>1?'×'+it.hits:'')):
  it.kind==='block'||it.kind==='defend'?('🛡'+it.block):(it.label||it.kind);
 return '<div class="intent-badge intent-banner '+cls+'"'+tipAttr('<b>Intent: '+esc(it.label||it.kind)+'</b><br>'+
  ((it.kind==='attack'||it.kind==='multi')?'Deal '+it.dmg+(it.hits>1?'×'+it.hits+' hits':'')+' damage':esc(it.label||'')))+'>'+
  '<span class="ic">'+art('intentIcon','<svg viewBox="0 0 24 24"><path d="M4 4l16 8-16 8z" fill="#fff"/></svg>',it.kind)+'</span>'+esc(txt)+'</div>'}
function resonanceSlotsHTML(previewAttr){var b=battle()||{};var slots=arr(b.constellation);
 var names=['ORIGIN','ORBIT','ZENITH'];
 var html='';
 for(var i=0;i<3;i++){var a=slots[i];var isPreview=!a&&previewAttr&&i===slots.length;
  var show=a||(isPreview?previewAttr:null);var m=ATTR[show]||ATTR.none;
  html+=(i?'<span class="slot-link"></span>':'')+
  '<span class="slot'+(show?' filled':'')+'" style="border-color:'+(show?m.c:'#87673d')+
   ';box-shadow:'+(show?'0 0 16px '+m.c:'none')+';opacity:'+(isPreview?0.55:1)+'"'+
   tipAttr('<b>'+names[i]+'</b><br>'+(a?m.cn+' Astral attribute filled':isPreview?'Playing the hovered card will fill '+m.cn:'Empty slot — play a star card to fill it'))+'>'+
   (show?attrIcon(show):'<span style="color:#786e62;font-size:19px">✦</span>')+'<small>'+names[i]+'</small></span>'}
 return html}
function previewAttrOfHand(){var b=battle();if(!b)return null;
 var idx=hoverHand>=0?hoverHand:selHand;var inst=arr(b.hand)[idx];var d=cardDefOf(inst);
 return d&&d.attr&&d.attr!=='none'?d.attr:null}
function resonancePanel(){var b=battle()||{};var slots=arr(b.constellation);
 var poss=[];try{if(E().previewResonance){var pr=E().previewResonance(previewAttrOfHand());if(pr)poss=[pr]}}catch(e){}
 if(!poss.length){var pa=previewAttrOfHand();
  if(pa&&slots.length===2){var r=null;try{r=E().resonanceFor&&E().resonanceFor(slots.concat([pa]))}catch(e){}
   if(r)poss=[r]}}
 var hist=arr(b.resonanceHistory||(run()&&run().stats&&run().stats.resonanceHistory)).slice(-1).reverse();
 return '<div class="panel resobox">'+panelTitle('star',t('resonance'),'#f0e4cc','<button data-act="openAtlas">Codex›</button>')+
  '<div style="display:flex;align-items:center;gap:5px;padding:2px 6px 3px">'+resonanceSlotsHTML(previewAttrOfHand())+'</div>'+
  (poss.length?poss.slice(0,1).map(function(r){return '<div class="reso-preview hot">'+icon('star','#f4ce83')+
    '<span><b style="color:#f0e4cc">'+esc(r.name||r.cn||'')+'</b> <small>'+esc(r.desc||r.text||'')+'</small></span></div>'}).join('')
   :'<div class="reso-preview">'+icon('moon','#d9c49a')+'<span>Fill all three slots to trigger a resonance <small style="color:var(--mut)">Hover a card to preview the combination</small></span></div>')+
  hist.map(function(h){return '<div class="chron-row">'+icon('star','#f0e4cc')+'<span>Triggered '+
   esc(typeof h==='string'?h:(h.name||h.cn||''))+'</span></div>'}).join('')+'</div>'}
function intentPanel(){var b=battle()||{};var sum=null;
 try{sum=E().intentSummary&&E().intentSummary()}catch(e){}
 var total=sum?num(sum.total!=null?sum.total:sum.damage):arr(b.enemies).reduce(function(s,e){
  var it=intentOf(e);return s+((e.hp>0&&(it.kind==='attack'||it.kind==='multi'))?it.dmg*it.hits:0)},0);
 var after=sum&&sum.afterBlock!=null?sum.afterBlock:Math.max(0,total-num(b.block));
 return '<div class="panel intentbox">'+panelTitle('eye',t('intent'),'#d94d58')+
  '<div style="overflow-y:auto;min-height:0">'+arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){
   var def=enemyDefOf(e),it=intentOf(e);
   return '<button class="intent-row" data-enemy-focus="'+esc(e.uid)+'"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
   '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-family:var(--serif)">'+
   esc(def.name||def.cn||'')+'</b> <small style="color:var(--mut)">'+
   esc(it.label||it.kind)+'</small></span><span class="ic big">'+
   art('intentIcon','',it.kind)+'</span><b style="color:'+((it.kind==='attack'||it.kind==='multi')?'#ff8f9a':'#f4ce83')+';font-size:16px">'+
   ((it.kind==='attack'||it.kind==='multi')?it.dmg+(it.hits>1?'×'+it.hits:''):it.block?'🛡'+it.block:'')+'</b></button>'}).join('')+'</div>'+
  '<div class="intent-strip">'+arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){
   var def=enemyDefOf(e);
   return statusChips(e.statuses)}).join('')+
   (arr(b.enemies).some(function(e){return e.hp>0&&Object.keys(e.statuses||{}).length})?'':'<span class="chip">No enemy Status effects</span>')+'</div>'+
  '<div class="danger'+(after<=0?' safe':'')+'">'+(total<=0?'✦ No direct enemy attacks — go all out':after<=0?'🛡 Block covers the expected '+total+' damage':
   '⚠ Expected '+total+' · After Block '+after)+'</div></div>'}
function logPanel(){var b=battle()||{};var rows=arr(b.log).slice(-16);
 if(logFilter!=='all')rows=rows.filter(function(x){var c=x.cat||x.kind||x.type||'';
  return logFilter==='dmg'?(c==='damage'||c==='battle'||c==='card'):logFilter==='status'?(c==='status'||c==='resonance'):c==='relic'});
 return '<div class="panel logbox">'+panelTitle('scroll',t('log'),'#f2d38a',
  '<span class="log-filter">'+[['all','All'],['dmg','Damage'],['status','Status'],['relic','Relic']].map(function(x){
   return '<button data-logfilter="'+x[0]+'" class="'+(logFilter===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</span>')+
  '<div class="log" id="battle-log">'+rows.map(function(x){
   var txt=typeof x==='string'?x:(x.text||x.msg||'');var kind=typeof x==='string'?'':({damage:'dmg',resonance:'reso',constellation:'reso'}[x.cat]||x.cat||x.kind||'');
   return '<div class="'+esc(kind)+'">'+esc(txt)+'</div>'}).join('')+'</div>'+logFill()+'</div>'}
function logFill(){var b=battle()||{},r=run()||{};
 var cats={};arr(b.log).forEach(function(x){var c=(x&&x.cat)||'battle';cats[c]=(cats[c]||0)+1});
 var catMeta=[['damage','Damage','#d94d58','sword'],['card','Play Card','#d9c49a','deck'],
  ['status','Status','#9864bd','flame'],['resonance','Resonance','#f0e4cc','star'],['relic','Relic','#d9a84f','relic']];
 var hist=arr(b.resonanceHistory||(r.stats&&r.stats.resonanceHistory)).slice(-4);
 return '<div class="log-fill">'+
  arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){var def=enemyDefOf(e);
   return '<div class="foe-hp"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
    '<span style="width:52px;white-space:nowrap;overflow:hidden">'+esc(def.name||def.cn||'')+'</span>'+
    hpBar(Math.max(0,e.hp),e.maxHp,e.block)+'</div>'}).join('')+
  '<div class="log-cats">'+catMeta.map(function(c){
   return '<span class="chip" style="border-color:'+c[2]+'">'+icon(c[3],c[2])+c[1]+' <b>'+(cats[c[0]]||0)+'</b></span>'}).join('')+
  '<span class="chip" style="border-color:#f0e4cc">'+icon('star','#f0e4cc')+'Resonance History</span>'+
   (hist.length?hist.map(function(h){return '<span class="chip">'+esc(typeof h==='string'?h:(h.name||h.cn||''))+'</span>'}).join('')
    :'<span class="chip">Not triggered yet — fill all three slots</span>')+'</div></div>'}
function battleStatsPanel(){var b=battle()||{},st=b.stats||{};
 var cells=[['sword','Deal Damage',st.dealt||0,'#d94d58'],['heart','Damage Taken',st.taken||0,'#d98a94'],
  ['shield','Gain Block',st.blocked||0,'#c69a50'],['deck','Play Cards',st.played||0,'#d9c49a'],
  ['flame','Highest Single',st.bestHit||0,'#d9a84f'],['star','Resonances Triggered',st.resonances||0,'#f0e4cc'],
  ['energy','Remaining Energy',b.energy||0,'#f4ce83'],['leaf','Healing Done',st.healed||0,'#6fbf8f']];
 return '<div class="panel statbox">'+panelTitle('chart',t('bstats')+' · '+t('turn')+' '+(b.turn||1),'#4d9b73')+
  '<div class="stat-grid">'+cells.map(function(c){return '<div class="stat-cell">'+icon(c[0],c[3])+
   '<span>'+c[1]+'</span><b>'+c[2]+'</b></div>'}).join('')+'</div></div>'}
function tacticsPanel(){var hints=[];try{hints=arr(E().tacticalHints&&E().tacticalHints())}catch(e){}
 if(!settings.tips)hints=[];
 return '<div class="panel tactbox">'+panelTitle('eye',t('tactics'),'#6fbf8f',
  '<button data-act="toggleTips">'+(settings.tips?'Hidden':'Show')+'</button>')+
  (hints.length?hints.slice(0,2).map(function(h){var tx=typeof h==='string'?h:h.text;
   tx=String(tx).replace(/solar/g,'Solar').replace(/lunar/g,'Lunar').replace(/void/g,'Void').replace(/nature/g,'Nature').replace(/astral/g,'Astral');
   return '<div class="tact-row">'+icon('star','#f4ce83')+'<span>'+esc(tx)+'</span></div>'}).join('')
   :'<div class="tact-row">'+icon('moon','#d9c49a')+'<span>'+(settings.tips?'The situation is stable — mind your play order to build Resonance.':'Tactical hints turned off.')+'</span></div>')+'</div>'}
function profilePanel(){var r=run()||{},b=battle()||{},ch=charDefOf(r.charId);
 var res=b.resource||{};var resKey=ch.resource;
 return '<div class="panel profile">'+panelTitle('hero',t('profile'),'#d9a84f','<button data-act="charDetail">Profile›</button>')+
  '<div style="display:flex;gap:8px;flex:1;min-height:0">'+
  '<button class="portrait" data-act="charDetail" style="padding:0;width:44%;flex:none">'+heroFig(ch.id)+'</button>'+
  '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px">'+
   '<div class="pname">'+esc(ch.name||ch.cn||'')+((ch.cn&&ch.cn!==ch.name)?' <small>'+esc(ch.cn)+'</small>':'')+'</div>'+
   '<div class="growth-row">'+growthBadge(true)+'<span class="growth-lab">Growth Stage '+
    Math.max(1,Math.min(4,num(r.growthStage,1)))+'</span></div>'+
  hpBar(r.hp,r.maxHp,b.block)+
  '<div class="kv"><span>🛡 Block</span><b style="color:#f4ce83">'+num(b.block)+'</b></div>'+
  (resKey?'<div class="kv"><span style="color:'+(RES[resKey]?RES[resKey].c:'#fff')+'">◆ '+
   (RES[resKey]?RES[resKey].cn:resKey)+'</span><b>'+num(res[resKey])+'</b></div>':'')+
  '</div></div></div>'}
function handSideLeft(){var r=run()||{},b=battle()||{};
 var slots=arr(b.constellation),pa=previewAttrOfHand();
 var reso=null;if(pa&&slots.length===2){try{reso=E().resonanceFor&&E().resonanceFor(slots.concat([pa]))}catch(e){}}
 var hist=arr(b.resonanceHistory).slice(-3).reverse();
 return '<div class="hand-side left"><div class="hs-title">'+icon('star','#f0e4cc')+'Constellation Preview</div>'+
  '<div class="hs-slots">'+resonanceSlotsHTML(pa)+'</div>'+
  (reso?'<div class="hs-reso hot">'+icon('star','#f4ce83')+'<span><b>'+esc(reso.name||reso.cn||'')+'</b><small>'+esc(reso.desc||reso.text||'')+'</small></span></div>'
   :'<div class="hs-reso">'+icon('moon','#d9c49a')+'<span><b>'+slots.length+' / 3 filled</b><small>Hover a card to preview the next slot and Resonance</small></span></div>')+
  '<div class="hs-title">'+icon('relic','#d9a84f')+'Relic Triggered</div>'+
  '<div class="hs-relics">'+arr(r.relics).slice(0,4).map(relicCell).join('')+
  (arr(r.relics).length?'':'<span class="chip">No Relics Yet</span>')+'</div>'+
  (hist.length?'<div class="hs-hist">'+hist.map(function(h){
    return '<span class="chip" style="border-color:#f0e4cc">'+icon('star','#f0e4cc')+esc(typeof h==='string'?h:(h.name||h.cn||''))+'</span>'}).join('')+'</div>':'')+
  '</div>'}
function handSideRight(){var r=run()||{},b=battle()||{};
 var foes=arr(b.enemies).filter(function(e){return e.hp>0});
 return '<div class="hand-side right"><div class="hs-title">'+icon('eye','#d94d58')+'Enemy Intent</div>'+
  foes.map(function(e){var def=enemyDefOf(e),it=intentOf(e);
   return '<button class="hs-foe" data-enemy-focus="'+esc(e.uid)+'"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
   '<span class="hs-foe-main"><b>'+esc(def.name||def.cn||'')+'</b><small>'+esc(it.label||it.kind)+'</small>'+
   '<span class="hs-hp"><i style="width:'+Math.max(0,Math.min(100,e.hp/e.maxHp*100))+'%"></i></span></span>'+
   '<span class="hs-intent">'+art('intentIcon','',it.kind)+
   '<b>'+((it.kind==='attack'||it.kind==='multi')?it.dmg+(it.hits>1?'×'+it.hits:''):it.block?'🛡'+it.block:'')+'</b></span></button>'}).join('')+
  '<div class="hs-title">'+icon('flame','#9864bd')+'My Status</div>'+
  '<div class="hs-status">'+statusChips(b.statuses)+'</div>'+
  '<div class="hs-title">'+icon('potion','#4d9b73')+'Potions (drag onto the battlefield)</div>'+
  '<div class="hs-potions">'+Array.from({length:r.potionCap||3}).map(function(_,i){
    return potionBtn(arr(r.potions)[i],i)}).join('')+'</div></div>'}
VIEWS.battle=function(){var r=run(),b=battle();if(!r||!b)return VIEWS.title();
 var ch=charDefOf(r.charId);var enemies=arr(b.enemies);
 var alive=enemies.filter(function(e){return e.hp>0});
 var hand=arr(b.hand);var selDef=selHand>=0?cardDefOf(hand[selHand]):null;
 var targeting=selDef&&(selDef.target==='enemy');
 var previewDmg=null;
 if(selDef){var fx=arr(isUp(hand[selHand])&&selDef.up&&selDef.up.fx?selDef.up.fx:selDef.fx);
  var dmgFx=fx.filter(function(f){return f.k==='dmg'})[0];
  if(dmgFx)previewDmg=dmgFx.n+num(b.statuses&&b.statuses.strength)+(dmgFx.hits>1?'×'+dmgFx.hits:'')}
 var enemyPos=alive.length===1?[68]:alive.length===2?[55,82]:[47,67,87];
 var playable=hand.filter(function(inst){return canPlayInst(inst)}).length;
 return '<div class="screen"><div class="battle" id="battle-root">'+topBar(true)+
 '<div class="bmid"><div class="bcol">'+profilePanel()+relicVaultPanel()+buildPanel()+
  '<div class="panel statusbox">'+panelTitle('flame',t('status'),'#9864bd')+
   '<div class="status-row">'+statusChips(b.statuses)+'</div></div>'+
  objectivesPanel()+chroniclePanel()+'</div>'+
 '<div class="stage" id="stage">'+sceneBg(r.chapter||0,b.nodeType==='boss',b.phase||1)+
  '<div class="stage-floor"></div>'+
  (bannerHTML?'<div class="stage-banner"><div>'+bannerHTML+'</div></div>':'')+
  '<div class="fighter hero" id="hero-fig"><div class="fig">'+heroFig(ch.id)+'</div><div class="shadow"></div>'+
   '<div class="nameplate hero-plate"><div class="nm">'+esc(ch.name||ch.cn||'')+' '+growthBadge(true)+'</div>'+
   hpBar(r.hp,r.maxHp,b.block)+
   '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:3px;justify-content:center">'+statusChips(b.statuses)+'</div></div></div>'+
  arr(b.summons).slice(0,2).map(function(s,i){var sd=s.def||s;
   return '<div class="summon" style="left:'+(24+i*10)+'%"'+tipAttr('<b>'+esc(sd.name||sd.cn||'Astral')+'</b><br>'+esc(sd.desc||''))+'>'+
   art('summonArt','<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#6fbf8f" opacity=".85"/></svg>',s.id||sd.id)+
   '<span class="chip">'+esc(sd.name||sd.cn||'Astral')+' ❤'+num(s.hp)+'</span></div>'}).join('')+
  enemies.map(function(e,i){var def=enemyDefOf(e);var ai=alive.indexOf(e);
   var isBoss=!!(e.boss||b.nodeType==='boss');
   var isElite=!isBoss&&(b.nodeType==='elite'||e.tier==='elite'||e.elite);
   var left=e.hp>0?(isBoss&&alive.length===1?64:isElite&&alive.length===1?66:enemyPos[Math.max(0,ai)]):68;
   /* round6 §73: boss fig 62vh vs hero 36vh = 1.72x; elite 44vh = 1.22x */
   var w=isBoss?54:isElite?31:alive.length>2?22:25;
   return '<div class="fighter enemy'+(isBoss?' boss-fig':isElite?' elite-fig':'')+(ai%2===1?' np-up':'')+(e.hp<=0?' dead':'')+(targeting&&e.hp>0?' targetable':'')+
    (b.selectedTarget===e.uid?' selected':'')+'" data-enemy="'+esc(e.uid)+'" '+
    'style="left:'+left+'%;width:'+w+'%;transform:translateX(-50%);z-index:'+(3+i)+'">'+
    (e.hp>0?intentBadge(e):'')+
    (targeting&&previewDmg!=null&&e.hp>0?'<div class="dmg-preview">Incoming -'+previewDmg+'</div>':'')+
    '<div class="fig" style="animation-delay:'+(i*0.6)+'s">'+enemyFig(def,e.boss||b.nodeType==='boss',e.phase)+'</div><div class="shadow"></div>'+
    '<div class="nameplate"><div class="nm">'+esc(def.name||def.cn||'')+' <small>'+esc((def.cn&&def.cn!==def.name)?def.cn:'')+
     ((e.boss||b.nodeType==='boss')?' · Stage '+(e.phase||1):'')+'</small></div>'+hpBar(Math.max(0,e.hp),e.maxHp,e.block)+
    '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:3px;justify-content:center">'+statusChips(e.statuses)+'</div></div></div>'}).join('')+
  '<div id="floaters"></div></div>'+
 '<div class="bcol">'+intentPanel()+resonancePanel()+logPanel()+battleStatsPanel()+tacticsPanel()+'</div></div>'+
 '<div class="bbottom">'+
  '<div class="piles">'+
   [['draw',t('draw'),arr(b.draw).length,'deck'],['discard',t('discard'),arr(b.discard).length,'scroll'],
    ['exhaust',t('exhaust'),arr(b.exhaust).length,'flame'],['master',t('master'),arr(r.deck).length,'book']].map(function(p){
     var pcols={draw:'#d9c49a',discard:'#b6a38d',exhaust:'#d94d58',master:'#f4ce83'};
     return '<button class="pile" data-pile="'+p[0]+'"><span class="pile-art" style="--pc:'+pcols[p[0]]+'">'+
      '<i class="pcard pc1"></i><i class="pcard pc2"></i><i class="pcard pc3">'+icon(p[3],pcols[p[0]])+'</i></span>'+
      '<span class="pile-meta"><b>'+p[2]+'</b><small>'+p[1]+'</small></span></button>'}).join('')+'</div>'+
  '<div class="energy-const">'+
   '<div class="panel energy-orb"'+tipAttr('<b>'+t('energy')+'</b> '+num(b.energy)+' / '+num(b.maxEnergy,3)+
     '<br>Exhausted this turn '+num(b.energySpent)+'<br>Source: Base '+(ch.energy||3)+(b.bonusEnergy?' + Temporary '+b.bonusEnergy:''))+'>'+
    '<div class="orb">'+num(b.energy)+'<small style="font-size:13px">/'+num(b.maxEnergy,3)+'</small></div>'+
    '<div><div style="font-family:var(--serif);color:var(--gold);letter-spacing:.15em">'+'ENERGY</div>'+
    '<div style="font-size:11.5px;color:#e5d7be">Used '+num(b.energySpent)+' · playable <b style="color:#8fd0a8">'+playable+'</b> cards</div>'+
    '<div style="display:flex;gap:2px;margin-top:2px">'+Array.from({length:num(b.maxEnergy,3)}).map(function(_,i){
      return '<span style="width:16px;height:16px;border-radius:50%;border:1.5px solid #c69a50;background:'+
      (i<num(b.energy)?'radial-gradient(circle at 35% 30%,#f0e4cc,#d9a84f)':'#2f131c')+'"></span>'}).join('')+'</div></div></div>'+
   '<button class="panel constellation" data-act="openAtlas">'+resonanceSlotsHTML(previewAttrOfHand())+'</button>'+
  '</div>'+
  '<div class="hand-zone">'+handSideLeft()+
   '<div class="hand-main">'+(targeting?'<div class="hand-hint chip" style="border-color:#d94d58;color:#ffd9dd">'+
    icon('target','#d94d58')+' Choose a target — click a glowing enemy (Esc to cancel)</div>':'')+
   '<div class="hand" id="hand">'+hand.map(function(inst,i){var d=cardDefOf(inst);if(!d)return'';
     var can=canPlayInst(inst);
     var cost=null;try{cost=E().cardCost?E().cardCost(inst):null}catch(e){}
     var rot=hand.length>1?(i/(hand.length-1)-0.5)*4:0;
     var lift=hand.length>1?Math.abs(i/(hand.length-1)-0.5)*7:0;
     return cardHTML(inst,{cant:!can,selected:i===selHand,cost:cost,
      attrs:'data-hand="'+i+'" draggable="true" style="transform:rotate('+rot+'deg) translateY('+lift+'px);z-index:'+(10+i)+'"'})}).join('')+
   (hand.length?'':'<div style="align-self:center;color:var(--mut)">Hand empty — end your turn to draw new cards</div>')+'</div></div>'+handSideRight()+'</div>'+
  '<div class="turnbox">'+
   '<button class="btn primary endturn" data-act="endTurn">'+t('endTurn')+
    '<small>'+t('turn')+' '+(b.turn||1)+' · Energy left '+num(b.energy)+' · Playable '+playable+' cards (E)</small></button>'+
   '<div class="potion-row">'+Array.from({length:r.potionCap||3}).map(function(_,i){
     return potionBtn(arr(r.potions)[i],i)}).join('')+'</div>'+
   '<div class="tool-row">'+
    '<button class="tool-btn" data-act="speed">'+icon('clock')+'Speed ×'+settings.speed+'</button>'+
    '<button class="tool-btn" data-act="keys">'+icon('book')+'Hotkeys</button>'+
    '<button class="tool-btn" data-act="cancelTarget">'+icon('undo')+'Undo Target</button>'+
    '<button class="tool-btn" data-act="battleHelp">'+icon('eye')+'Combat Help</button></div>'+
  '</div></div>'+tutOverlayHTML()+'</div></div>'};
function showBanner(main,sub){bannerHTML=esc(main)+(sub?'<small>'+esc(sub)+'</small>':'');
 setTimeout(function(){bannerHTML='';var el=$('.stage-banner');if(el)el.remove()},1750/settings.speed)}
/* 16 resonance FX identities (§98 round6): each resonance has its own
   silhouette in art.resonanceFx + its own CSS motion class fx-<id> */
var RESO_FX={
 solar_trinity:['#c69a50','sun'],lunar_trinity:['#f0e4cc','moon'],void_trinity:['#9864bd','void'],
 verdant_trinity:['#4d9b73','leaf'],astral_trinity:['#f4ce83','star'],eclipse:['#d94d58','moon'],
 dawn_resonance:['#f4ce83','sun'],dusk:['#d94d58','flame'],singularity:['#9864bd','orbit'],
 genesis:['#4d9b73','leaf'],celestial_storm:['#f4ce83','star'],blood_moon:['#d94d58','moon'],
 wild_growth_resonance:['#4d9b73','leaf'],supernova:['#f4ce83','sun'],twilight:['#9864bd','moon'],
 harmony:['#4d9b73','star']};
function showResonanceFx(meta,hold){var stage=document.getElementById('stage');if(!stage||!meta)return;
 var fx=RESO_FX[meta.id]||['#f0e4cc','star'];
 var combo=arr(meta.combo).map(function(a){
  return '<span class="ic" style="border-color:'+((ATTR[a]||{}).c||'#c69a50')+'">'+attrIcon(a)+'</span>'}).join('');
 var d=document.createElement('div');
 d.className='reso-fx fx-'+String(meta.id||'harmony').replace(/[^a-z_]/g,'')+(hold?' hold':'');
 d.style.setProperty('--rc',fx[0]);
 d.setAttribute('aria-hidden','true');
 d.innerHTML='<div class="rays"></div><div class="halo"></div><div class="halo h2"></div>'+
  '<div class="core"><div class="ric">'+
  art('resonanceFx','<span class="ic">'+icon(fx[1],fx[0])+'</span>',meta.id,fx[0])+'</div>'+
  '<h3>'+esc(meta.name||meta.cn||'Constellation Resonance')+'</h3>'+
  '<small>'+esc((meta.name||'CONSTELLATION RESONANCE').toUpperCase())+(meta.rare?' · Rare Resonance':'')+'</small>'+
  (meta.text?'<span class="rdesc">'+esc(meta.text)+'</span>':'')+
  (combo?'<div class="combo">'+combo+'</div>':'')+'</div>';
 stage.appendChild(d);
 if(!hold)setTimeout(function(){d.remove()},1250/settings.speed)}
/* round6: achievement unlock banner — icon spin-grow + stardust + name plate */
var achSeen=null,achQueue=[],achShowing=false;
function showAchUnlock(def,hold){if(!def)return;
 if(achShowing&&!hold){achQueue.push(def);return}
 achShowing=true;
 var old=document.querySelector('.ach-unlock');if(old)old.remove();
 var d=document.createElement('div');d.className='ach-unlock'+(hold?' hold':'');
 d.setAttribute('role','status');
 var sparks='';for(var i=0;i<14;i++)sparks+='<i style="--a:'+(i*25.7)+'deg;--d:'+(64+(i%4)*22)+'px;animation-delay:'+(i%5*0.05)+'s"></i>';
 d.innerHTML='<div class="au-sparks">'+sparks+'</div><div class="au-ic">'+achIcon(def,true)+'</div>'+
  '<div class="au-txt"><small>ACHIEVEMENT UNLOCKED</small><b>'+esc(def.name||def.cn||def.id)+'</b>'+
  '<span>'+esc(def.desc||def.name||'')+'</span></div><div class="au-medal">'+icon('trophy','#f4ce83')+'</div>';
 document.body.appendChild(d);snd('achievement');
 if(!hold)setTimeout(function(){d.classList.add('out');
  setTimeout(function(){d.remove();achShowing=false;
   if(achQueue.length)showAchUnlock(achQueue.shift())},420)},2800/settings.speed)}
function checkAchUnlocks(){var m=meta(),cur=m.achievements||{};
 if(!achSeen){achSeen={};Object.keys(cur).forEach(function(k){if(cur[k])achSeen[k]=1});return}
 Object.keys(cur).forEach(function(k){if(cur[k]&&!achSeen[k]){achSeen[k]=1;
  var def=byId(D().achievements,k);if(def)showAchUnlock(def)}})}
/* round6: attack animation — hero lunge + weapon arc, foe hit shake */
var pendingAnim=null;
function playAttackAnim(){if(!pendingAnim)return;var pa=pendingAnim;pendingAnim=null;
 var hero=document.getElementById('hero-fig');
 if(pa.who==='hero'&&hero){hero.classList.add('attacking');
  var arc=document.createElement('div');arc.className='weapon-arc';arc.innerHTML='<i></i><i></i><i></i>';
  var stage=document.getElementById('stage');if(stage)stage.appendChild(arc);
  setTimeout(function(){arc.remove()},620/settings.speed);
  setTimeout(function(){hero.classList.remove('attacking')},640/settings.speed)}
 if(pa.who==='enemy')$all('.fighter.enemy:not(.dead)').forEach(function(el,i){
  setTimeout(function(){el.classList.add('attacking');
   setTimeout(function(){el.classList.remove('attacking')},600/settings.speed)},i*130/settings.speed)});
 if(pa.targetUid){var t=document.querySelector('[data-enemy="'+pa.targetUid+'"]');
  if(t)setTimeout(function(){t.classList.add('hit');
   setTimeout(function(){t.classList.remove('hit')},560/settings.speed)},190/settings.speed)}
 if(pa.hitHero&&hero)setTimeout(function(){hero.classList.add('hit');
  setTimeout(function(){hero.classList.remove('hit')},560/settings.speed)},260/settings.speed)}
function spawnFloaters(){var b=battle();if(!b)return;var q=arr(b.fxQueue);if(!q.length)return;
 b.fxQueue=[];var host=document.getElementById('floaters');if(!host)return;
 q.forEach(function(f,i){setTimeout(function(){
  var d=document.createElement('div');var kind=f.kind||f.type||'dmg';
  d.className='floater '+(kind==='damage'?'dmg':kind==='heal'?'heal':kind==='block'||kind==='blocked'?'block':kind==='gold'?'gold':'reso');
  if(f.color)d.style.color=f.color;
  d.textContent=f.text||((kind==='dmg'||kind==='damage'?'-':'+')+num(f.amount!=null?f.amount:f.n));
  var x=f.x!=null?f.x:(f.target==='player'||f.targetUid==='player'?18:62+((i*13)%22));
  var y=f.y!=null?f.y:34+((i*7)%14);
  d.style.left=x+'%';d.style.top=y+'%';host.appendChild(d);
  setTimeout(function(){d.remove()},1300/settings.speed);
  if(kind==='resonance'){if(f.meta)showResonanceFx(f.meta,!!b.fxHold);
   else showBanner(f.text||'Constellation Resonance','CONSTELLATION RESONANCE')}
  if(kind==='achievement'){var nm=String(f.text||'').replace(/^Achievement: /,'');
   var adef=arr(D().achievements).filter(function(a){return a.cn===nm||a.name===nm||a.id===nm})[0];
   if(adef){if(achSeen)achSeen[adef.id]=1;showAchUnlock(adef)}}
  if(kind==='damage'||kind==='dmg'){var sl=document.createElement('div');sl.className='slash-fx';
   sl.style.left=x+'%';sl.style.top=(y+4)+'%';host.appendChild(sl);
   setTimeout(function(){sl.remove()},520/settings.speed)}
 },i*140/settings.speed)});
 if(settings.shake&&q.some(function(f){return (f.kind||f.type)==='dmg'||(f.kind||f.type)==='damage'})){
  var root=document.getElementById('battle-root');if(root){root.classList.add('shaking');
  setTimeout(function(){root.classList.remove('shaking')},480)}}}
function afterBattleAction(){var b=battle();selHand=-1;hoverHand=-1;
 if(b&&b.over){if(b.over==='win'||b.over===true&&b.won){showBanner('Victory','VICTORY');snd('victory');
   setTimeout(function(){routeAfterWin()},1500/settings.speed)}
  else{showBanner('Defeat','DEFEAT');snd('defeat');
   setTimeout(function(){try{E().finishRun&&E().finishRun(false)}catch(e){}go('result',{win:false})},1500/settings.speed)}
  render();spawnFloaters();playAttackAnim();checkAchUnlocks();return}
 render();spawnFloaters();playAttackAnim();checkAchUnlocks()}
function routeAfterWin(){var r=run(),b=battle();
 if(!S().reward){try{var rw=E().genReward&&E().genReward(b?b.nodeType||'battle':'battle');if(rw)S().reward=rw}catch(e){}}
 go('reward')}
function tryPlayCard(idx,targetUid){var b=battle();if(!b)return;var inst=arr(b.hand)[idx];var def=cardDefOf(inst);
 if(!def)return;
 var can=canPlayInst(inst);
 if(!can){snd('error');toast('Not enough Energy or conditions not met: '+esc(def.name||def.cn),'energy','#d94d58');
  var el=$('[data-hand="'+idx+'"]');if(el){el.style.animation='shake .4s ease';setTimeout(function(){el.style.animation=''},450)}return}
 if(def.attr==='wild'&&!pendingWild){openWildPicker(idx,targetUid);return}
 var wild=pendingWild;pendingWild=null;
 try{E().playCard&&E().playCard(idx,targetUid,wild)}catch(e){toast(esc(e.message),'skull','#d94d58');return}
 pendingAnim={who:'hero',targetUid:targetUid||null};
 snd(def.type==='attack'?'attack':def.type==='power'?'power':'card');
 if(tutActive&&tutStep<3)tutStep=Math.min(TUT.length-1,tutStep+1);
 afterBattleAction()}
function openWildPicker(idx,targetUid){var m=openModal('Wild Attribute — Choose a Substitute Astral Attribute',
 '<p style="text-align:center;color:#e5d7be;margin-bottom:12px">The choice is yours — nothing is random. This card is played immediately after you choose.</p>'+
 '<div class="wild-grid">'+['solar','lunar','void','nature','astral'].map(function(a){
  return '<button class="wild-btn" data-wild="'+a+'" style="border-color:'+ATTR[a].c+';color:'+ATTR[a].c+'">'+
  attrIcon(a)+'<div style="font-family:var(--serif);font-size:16px;margin-top:5px">'+ATTR[a].cn+'</div>'+
  '<small>'+ATTR[a].en+'</small></button>'}).join('')+'</div>');
 $all('[data-wild]',m).forEach(function(b){b.onclick=function(){pendingWild=b.getAttribute('data-wild');
  closeModal();tryPlayCard(idx,targetUid)}})}
function endTurnUI(){var b=battle();if(!b||b.over)return;
 var doEnd=function(){var hpBefore=num(run()&&run().hp);
  try{E().endTurn&&E().endTurn()}catch(e){toast(esc(e.message),'skull','#d94d58');return}
  pendingAnim={who:'enemy',hitHero:num(run()&&run().hp)<hpBefore};
  snd('turn');var nb=battle();if(nb&&!nb.over)showBanner('Turn '+(nb.turn||1),'YOUR TURN');afterBattleAction()};
 var hand=arr(b.hand),playable=hand.filter(function(inst){return canPlayInst(inst)}).length;
 if(settings.confirmEnd&&num(b.energy)>0&&playable>0)
  confirmBox('End turn?','You still have <b style="color:var(--gold)">'+num(b.energy)+' Energy</b>, and have '+playable+
   ' playable cards. End your turn anyway? (You can disable this prompt in Settings)',doEnd);
 else doEnd()}
VIEWS.battleBind=function(){var b=battle();if(!b)return;
 var log=document.getElementById('battle-log');if(log)log.scrollTop=log.scrollHeight;
 $all('[data-hand]').forEach(function(el){var idx=+el.getAttribute('data-hand');
  el.addEventListener('mouseenter',function(){hoverHand=idx;snd('hover');
   var rp=$('.resobox');if(rp){var tmp=document.createElement('div');tmp.innerHTML=resonancePanel();
    rp.replaceWith(tmp.firstChild);bindCommon();bindTips(app)}});
  el.addEventListener('mouseleave',function(){hoverHand=-1});
  el.addEventListener('click',function(){var def=cardDefOf(arr(b.hand)[idx]);
   if(selHand===idx){selHand=-1;render();return}
   if(def&&def.target==='enemy'){selHand=idx;snd('click');render()}
   else tryPlayCard(idx,null)});
  el.addEventListener('dblclick',function(){var def=cardDefOf(arr(b.hand)[idx]);
   if(def&&def.target==='enemy'){var first=arr(b.enemies).filter(function(e){return e.hp>0})[0];
    if(first)tryPlayCard(idx,first.uid)}});
  el.addEventListener('dragstart',function(e){e.dataTransfer.setData('text/plain',String(idx));selHand=idx})});
 $all('[data-enemy]').forEach(function(el){var uid=el.getAttribute('data-enemy');
  el.addEventListener('click',function(){
   if(selHand>=0){tryPlayCard(selHand,uid)}
   else{b.selectedTarget=uid;openEnemyDetail(uid);render()}});
  el.addEventListener('dragover',function(e){e.preventDefault()});
  el.addEventListener('drop',function(e){e.preventDefault();
   var raw=e.dataTransfer.getData('text/plain');
   if(raw.indexOf('potion:')===0){usePotionUI(+raw.slice(7),uid);return}
   var idx=+raw;tryPlayCard(idx,uid)})});
 var stage=document.getElementById('stage');
 if(stage){stage.addEventListener('dragover',function(e){e.preventDefault()});
  stage.addEventListener('drop',function(e){e.preventDefault();
   var raw=e.dataTransfer.getData('text/plain');
   if(raw.indexOf('potion:')===0){usePotionUI(+raw.slice(7),null);return}
   var idx=+raw;var def=cardDefOf(arr(b.hand)[idx]);
   if(def&&def.target!=='enemy')tryPlayCard(idx,null);
   else toast('Attack cards must be dragged onto an enemy','target','#d94d58')})}
 $all('[data-pile]').forEach(function(el){el.onclick=function(){var k=el.getAttribute('data-pile');var r=run();
  var titles={draw:t('draw'),discard:t('discard'),exhaust:t('exhaust'),master:t('master')};
  var cards=k==='master'?arr(r.deck):arr(b[k]);
  openDeckBrowser(titles[k]+' · '+cards.length+' cards',cards,
   {note:k==='draw'?'Shows the remaining composition only; draw order stays hidden':''})}});
 $all('[data-logfilter]').forEach(function(el){el.onclick=function(){logFilter=el.getAttribute('data-logfilter');render()}});
 $all('[data-enemy-focus]').forEach(function(el){el.onclick=function(){openEnemyDetail(el.getAttribute('data-enemy-focus'))}});
 var handEl=document.getElementById('hand');
 if(handEl)handEl.addEventListener('wheel',function(e){e.preventDefault();
  var n=arr(b.hand).length;if(!n)return;
  selHand=((selHand<0?0:selHand)+(e.deltaY>0?1:-1)+n)%n;hoverHand=selHand;render()},{passive:false});
 bindPotionButtons(app);bindTutorial();spawnFloaters()};
function usePotionUI(i,targetUid){
 try{E().usePotion&&E().usePotion(i,targetUid)}catch(e){toast(esc(e.message),'potion','#d94d58');return}
 snd('potion');if(view==='battle')afterBattleAction();else render()}
function bindPotionButtons(root){$all('[data-potion]',root||document).forEach(function(el){
 if(el._pot)return;el._pot=true;
 el.addEventListener('dragstart',function(e){el.classList.add('dragging');
  e.dataTransfer.setData('text/potion',el.getAttribute('data-potion'));
  e.dataTransfer.setData('text/plain','potion:'+el.getAttribute('data-potion'))});
 el.addEventListener('dragend',function(){el.classList.remove('dragging')});
 el.onclick=function(){var i=+el.getAttribute('data-potion');
  var def=potionDefOf(arr(run().potions)[i]);if(!def)return;
  confirmBox('Use Potion','<div style="display:flex;gap:14px;align-items:center"><span class="ic" style="width:74px;height:74px">'+
   art('potionIcon','',def)+'</span><span><b style="color:var(--gold);font-size:17px">'+esc(def.name||'')+' '+esc(def.cn||'')+
   '</b><br>'+esc(def.desc||def.text||'')+'</span></div>',function(){
   usePotionUI(i)})}})}
function openEnemyDetail(uid){var b=battle();var e=arr(b&&b.enemies).filter(function(x){return x.uid===uid})[0];
 if(!e)return;var def=enemyDefOf(e);var it=intentOf(e);
 openModal((def.name||'')+' · '+(def.cn||''),
 '<div style="display:grid;grid-template-columns:300px 1fr;gap:16px"><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#6b333c,#290f17)">'+
  enemyFig(def,e.boss,e.phase)+'</div><div>'+
  hpBar(Math.max(0,e.hp),e.maxHp,e.block)+
  '<div class="kv"><span>Current Intent</span><b>'+esc(it.label||it.kind)+
   ((it.kind==='attack'||it.kind==='multi')?' · '+it.dmg+(it.hits>1?'×'+it.hits:''):'')+'</b></div>'+
  '<div class="kv"><span>Block</span><b style="color:#f4ce83">'+num(e.block)+'</b></div>'+
  (e.phase?'<div class="kv"><span>Boss Phase</span><b>'+e.phase+'</b></div>':'')+
  '<div style="margin:7px 0">'+statusChips(e.statuses)+'</div>'+
  '<p style="line-height:1.6;color:#e6ddc9">'+esc(def.mechanic||def.desc||'')+'</p>'+
  '<p style="line-height:1.6;color:var(--mut)"><i>'+esc(def.flavor||'')+'</i></p>'+
  '<h3 class="serif" style="color:var(--gold);margin:9px 0 4px">Known Action Patterns</h3>'+
  arr(def.moves).map(function(mv){return '<div class="mini-row"><span class="ic">'+
   art('intentIcon','',mv.kind||mv.type||'attack')+'</span><b>'+esc(mv.name||mv.label||mv.kind||'')+'</b><span>'+
   esc(mv.desc||((mv.dmg?'Deal '+mv.dmg+(mv.hits>1?'×'+mv.hits:'')+' damage':'')+(mv.block?' Gain '+mv.block+' Block':'')))+'</span></div>'}).join('')+
  '</div></div>',true)}
/* ---------- reward / shop / camp / event / treasure / special ---------- */
function npcByRole(keys,fallbackIdx){var npcs=arr(D().npcs);
 for(var i=0;i<keys.length;i++){var f=npcs.filter(function(n){
  return (n.id||'').indexOf(keys[i])>=0||(n.role||'').indexOf(keys[i])>=0})[0];if(f)return f}
 return npcs[fallbackIdx||0]||{name:'???',cn:'Mysterious Stranger'}}
function npcStage(npc,speech,chapter,boss){return '<div class="npc-portrait">'+sceneBg(chapter||0,!!boss,1)+
 '<div class="fig">'+npcFig(npc)+'</div><div class="npc-speech"><b>'+esc(npc.name||'')+' · '+esc(npc.cn||'')+
 '</b><br>'+speech+'</div></div>'}
function backToMapBtn(label){return '<button class="btn primary" data-act="toMap">'+icon('map')+(label||t('continue'))+'</button>'}
var RELIC_CAT={attack:'Offense',offense:'Offense',defense:'Defense',draw:'Card Draw & Energy',energy:'Card Draw & Energy',status:'Status / Special',
 special:'Status / Special',economy:'Economy & Exploration',explore:'Economy & Exploration',boss:'Boss Relic',starter:'Class Starter'};
var RELIC_TRIG={battleStart:'Battle Start',turnStart:'Start of Turn',turnEnd:'End Turn',firstAttack:'First Attack Card',
 firstBlock:'First Defense Card',resonance:'Trigger Resonance',kill:'Enemies Killed',bossKill:'Defeat the Boss',cardPlayed:'Play Cards',
 exhaustCard:'Exhaust a Card',potionUse:'Use Potion',shopVisit:'Enter Shop',campRest:'Rest at Camp',chapterStart:'Chapter Begins',
 hpLow:'Health Critical',lowHp:'Health Critical',damageTaken:'Damage Taken',goldGain:'Gain Gold',always:'Always Active',
 attackPlayed:'Play an Attack Card',shopDiscount:'Shop Discount',restHeal:'Rest at Camp'};
function relicChips(d){if(!d)return'';
 var chips=[['relic',RELIC_CAT[d.cat]||d.cat||'Relic','#f4ce83'],
  ['clock',RELIC_TRIG[d.trigger]||d.trigger||'Passive Triggered','#d9c49a'],
  ['hero',(CLS[d.cls]?CLS[d.cls].cn:d.cls==='any'?'Available to all classes':d.cls||'Available to all classes'),'#6fbf8f']];
 return '<span class="relic-fx-chips">'+chips.map(function(c){
  return '<span class="chip" style="border-color:'+c[2]+'">'+icon(c[0],c[2])+esc(c[1])+'</span>'}).join('')+'</span>'}
function rewardLeftRail(){var r=run(),ch=charDefOf(r.charId),st=buildStats();
 return '<div class="reward-rail"><div class="panel">'+panelTitle('hero','Starbinder Status','#d9a84f',growthBadge(true))+
  '<div class="reward-hero"><div class="fig">'+heroFig(r.charId)+'</div><div style="flex:1;min-width:0">'+
  '<b style="color:#f0e4cc;font-size:16px">'+esc(ch.name||ch.cn||'')+'</b>'+
  '<div style="margin:6px 0">'+hpBar(r.hp,r.maxHp,0)+'</div>'+
  '<div class="kv"><span>🪙 Gold</span><b>'+num(r.gold)+'</b></div>'+
  '<div class="kv"><span>🃏 Deck</span><b>'+st.total+' cards · Avg. cost '+st.avgCost+'</b></div>'+
  '<div class="kv"><span>✦ Relics</span><b>'+arr(r.relics).length+' items</b></div>'+
  '<div class="kv"><span>🧪 Potions</span><b>'+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</b></div>'+
  '<div style="display:flex;gap:4px;margin-top:6px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div>'+
  '</div></div></div>'+buildPanel()+'</div>'}
function rewardRightRail(cards){var r=run();
 var offers=arr(cards).map(function(c){var d=cardDefOf(typeof c==='string'?{id:c}:c);if(!d)return'';
  var a=ATTR[d.attr]||ATTR.none;
  var rel=arr(D().resonances).filter(function(rs){return arr(rs.combo).indexOf(d.attr)>=0}).slice(0,2);
  var names=rel.length?rel.map(function(rs){return rs.name||rs.cn}).join(' · '):'Harmony (any three affinities)';
  return '<div class="ro"><span class="ic" style="color:'+a.c+'">'+attrIcon(d.attr)+'</span><span>'+
   '<b>'+esc(d.name||d.cn)+'</b> <small style="display:inline;color:'+a.c+'">'+a.cn+' Aspect · '+(TYPE[d.type]||'')+'</small>'+
   '<small>Boosts Resonance: '+esc(names)+'</small></span></div>'}).join('');
 var next=[];try{next=arr(E().availableNodes&&E().availableNodes())}catch(e){}
 if(!next.length){var nodes=arr(r.map&&r.map.nodes);
  var cur=nodes.filter(function(n){return n.id===(r.map&&r.map.current)})[0];
  var row=cur?(cur.row||0)+1:0;
  next=nodes.filter(function(n){return (n.row||0)===row&&!n.visited})}
 var nextHTML=next.slice(0,4).map(function(n){var m=NODE[n.type]||NODE.battle;
  var hint={battle:'Normal Battle · Choose 1 of 3 cards',elite:'Elite Battle · Relic Reward',event:'Random Event · Choices & Fortune',
   shop:'Shop · Buy cards and Relics; card removal available',camp:'Camp · Rest or Smith to Upgrade',treasure:'Chest · Gold, Potions, Relics',
   boss:'Chapter Boss · Choose 1 of 3 Major Relics',smith:'Blacksmith · Upgrade Cards',alchemy:'Alchemy · Potion Exchange',
   shrine:'Shrine · Blessings & Purification',observatory:'Observatory · Reveal the Path',rift:'Rift · High risk, high reward'}[n.type]||'Unknown Room';
  return '<div class="next-node" style="--nc:'+m.c+'"><span class="disc">'+
   art('nodeIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="'+m.c+'"/></svg>',n.type)+
   '</span><span><b style="color:'+m.c+'">'+m.cn+'</b><small>'+hint+'</small></span><span class="go">›</span></div>'}).join('');
 return '<div class="reward-rail"><div class="panel">'+panelTitle('star','Resonance Preview · Card Selection Impact','#f0e4cc',
   '<button data-act="openAtlas">Constellation Codex›</button>')+
  '<div class="reso-offer">'+(offers||'<span style="color:var(--mut)">Card reward claimed</span>')+'</div></div>'+
  '<div class="panel">'+panelTitle('map','Next Node Preview','#6fbf8f')+
  '<div class="reward-next">'+(nextHTML||'<span style="color:var(--mut)">The road ahead has not yet been revealed</span>')+'</div></div></div>'}
VIEWS.reward=function(){var r=run(),rw=S().reward||{};if(!r)return VIEWS.title();
 var cards=arr(rw.cards||rw.cardChoices),relics=arr(rw.relicChoices||rw.relics);var claimed=rw.claimed||{};
 var pot=rw.potion?potionDefOf(rw.potion):null;
 var owned=arr(r.relics).slice(-6).map(function(rel){var d=relicDefOf(rel);if(!d)return'';
  return '<span class="ros-ic"'+tipAttr('<b>'+esc(d.name||'')+' '+esc(d.cn||'')+'</b><br>'+esc(d.desc||''))+'>'+
   art('relicIcon','',d)+'</span>'}).join('');
 var ownedCats={};arr(r.relics).forEach(function(rel){var d=relicDefOf(rel);
  if(d)ownedCats[d.cat]=(ownedCats[d.cat]||0)+1});
 var ownedCatChips=Object.keys(ownedCats).map(function(c){
  return '<span class="chip" style="border-color:#f4ce83">'+icon('relic','#f4ce83')+
   esc(RELIC_CAT[c]||c)+' <b>'+ownedCats[c]+'</b></span>'}).join('');
 return '<div class="screen">'+sceneBg(r.chapter||0,!!rw.boss,1)+topBar(false)+
 '<div class="shell"><div class="result-banner" style="padding:9px 14px"><h2 style="font-size:29px">'+(rw.nodeType==='boss'?'Chapter Boss defeated':rw.nodeType==='elite'?'Elite Defeated':'Battle Won')+'</h2>'+
 '<div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:4px;flex-wrap:wrap">'+
 '<span>🪙 Gold <b style="color:#f4ce83">+'+num(rw.gold)+'</b></span>'+
 (pot?'<span>🧪 Potions '+esc(pot.name||pot.cn)+'</span>':'')+
 (rw.heal?'<span>❤ Heal '+rw.heal+'</span>':'')+
 '<button class="btn sm" data-act="claimGold" '+(claimed.gold?'disabled':'')+'>'+(claimed.gold?'Gold claimed':'Claim Gold 🪙'+num(rw.gold))+'</button>'+
 (pot?'<button class="btn sm" data-act="claimPotion" '+(claimed.potion?'disabled':'')+'>'+(claimed.potion?'Potion claimed':'Claim Potion 🧪')+'</button>':'')+
 '</div></div>'+
 (relics.length&&!claimed.relic?'<div class="panel">'+panelTitle('relic',(rw.nodeType==='boss'?'Choose 1 of 3 Boss Relics':'Relic Reward'),'#f4ce83',
   '<span style="color:var(--mut);font-size:11.5px">Click a Relic to claim it · Owned '+arr(r.relics).length+' items</span>')+
  '<div class="choice-grid">'+relics.map(function(rel,i){var d=relicDefOf(rel);
   return '<button class="choice relic-choice" data-reward-relic="'+i+'"><span class="ic" style="width:72px;height:72px;flex:none">'+
    art('relicIcon','',d)+'</span><span style="flex:1;min-width:0"><h3>'+esc(d.name||'')+' '+esc(d.cn||'')+'</h3><p>'+esc(d.desc||'')+
    '</p><p><i>'+esc(d.flavor||'')+'</i></p>'+relicChips(d)+'</span>'+
    (relics.length===1&&owned?'<span class="relic-owned-strip"><span style="display:flex;flex-direction:column;gap:5px;align-items:flex-end">'+
     '<small style="color:var(--mut);letter-spacing:.14em">Relics Owned · By Category</small>'+
     '<span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">'+ownedCatChips+'</span></span>'+owned+'</span>':'')+
    '</button>'}).join('')+'</div></div>':'')+
 '<div class="reward-layout">'+rewardLeftRail()+
 '<div class="panel reward-panel" style="overflow:hidden;display:flex;flex-direction:column;min-height:0">'+
  panelTitle('deck','Choose a card to add to your Deck (or skip)','#d9c49a',
   '<button data-act="openDeck">View Deck›</button>')+
  '<div style="display:flex;gap:16px;justify-content:center;align-items:center;flex:1;min-height:0;overflow-x:auto;padding:8px">'+
  (claimed.card?[]:cards).map(function(c,i){var inst=typeof c==='string'?{id:c}:c;
   return '<div style="text-align:center">'+cardHTML(inst,{size:'lg',attrs:'data-reward-card="'+i+'"'})+
   '<button class="btn sm primary" data-reward-card="'+i+'" style="margin-top:7px">'+t('choose')+'</button></div>'}).join('')+
  ((cards.length&&!claimed.card)?'':'<span style="color:var(--mut)">Card reward claimed</span>')+'</div>'+
  '<div style="display:flex;gap:10px;justify-content:center;padding-top:6px">'+
  '<button class="btn" data-act="skipReward">'+t('skip')+' Cards</button>'+backToMapBtn('Claim and Continue')+'</div></div>'+
 rewardRightRail(claimed.card?[]:cards)+'</div>'+
 '</div></div>'};
VIEWS.rewardBind=function(){
 $all('[data-reward-card]').forEach(function(el){el.onclick=function(){
  var rw=S().reward||{};var c=arr(rw.cards)[+el.getAttribute('data-reward-card')];
  var res=null;try{res=E().takeRewardCard&&E().takeRewardCard(typeof c==='string'?c:c.id)}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'Selected'),'deck','#d94d58');return}
  snd('card');toast('Card added to Deck','deck','#6fbf8f');render()}});
 $all('[data-reward-relic]').forEach(function(el){el.onclick=function(){
  var rw=S().reward||{};var rel=arr(rw.relicChoices||rw.relics)[+el.getAttribute('data-reward-relic')];
  var res=null;try{res=E().takeRewardRelic&&E().takeRewardRelic(typeof rel==='string'?rel:rel.id)}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'Selected'),'relic','#d94d58');return}
  snd('relic');toast('Relic obtained','relic','#f4ce83');render()}});
 bindPotionButtons(app);bindCardDetail(app)};
function finishReward(){var res=null;
 try{res=E().skipReward?E().skipReward():null}catch(e){}
 if(res&&res.victory){go('result',{win:true});return}
 if(res&&res.nextChapter)showBannerSoon('New Chapter',chapterDef(run()?run().chapter||0:0).cn||'');
 go('map')}
function showBannerSoon(main,sub){setTimeout(function(){toast('<b>'+esc(main)+'</b> '+esc(sub||''),'chapter','#f4ce83')},60)}
VIEWS.shop=function(){var r=run(),shop=S().shop||{};if(!r)return VIEWS.title();
 var npc=npcByRole(['meridian','curator','merchant'],0);
 function itemCard(it,i,kind){var def=kind==='card'?cardDefOf(it):kind==='relic'?relicDefOf(it):potionDefOf(it);
  if(!def)return'';var key=kind+':'+i;
  var price=num(it&&it.price!=null?it.price:(shop.prices||{})[key]),cant=num(r.gold)<price;
  it={sold:!!(it&&it.sold)||!!(shop.sold||{})[key]};
  var visual=kind==='card'?cardHTML(def,{size:'sm'}):
   '<div class="big-ic">'+art(kind==='relic'?'relicIcon':'potionIcon','',def)+'</div>';
  return '<div class="shop-item'+(it.sold?' sold':'')+'">'+visual+
   (kind!=='card'?'<b class="serif" style="color:#f0e4cc;text-align:center">'+esc(def.name||'')+'<br><small style="color:var(--lunar)">'+
    esc((def.cn&&def.cn!==def.name)?def.cn:'')+'</small></b><small style="color:#e5d7be;text-align:center;line-height:1.35">'+esc(def.desc||'')+'</small>':'')+
   '<span class="price'+(cant?' cant':'')+'">'+icon('coin')+price+'</span>'+
   '<button class="btn sm '+(cant?'':'primary')+'" data-buy="'+kind+':'+i+'" '+(it.sold||cant?'disabled':'')+'>'+
   (it.sold?t('sold'):cant?'Not enough Gold':t('buy'))+'</button></div>'}
 var services=arr(shop.services);
 if(!services.length)services=[{kind:'remove',label:'Remove a Card',price:shop.removePrice||60,icon:'flame'},
  {kind:'upgrade',label:'Upgrade a Card ★',price:shop.upgradePrice||65,icon:'hammer'},
  {kind:'transform',label:'Transform a Card',price:shop.transformPrice||70,icon:'star'},
  {kind:'reroll',label:'Reroll stock ('+(shop.rerollsLeft==null?3:shop.rerollsLeft)+' times)',price:25+num(r.rerollCount)*15,icon:'moon'}];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(t('shop'),'The Curator of Stars · Meridian\'s Ancient Collection Gallery',
   '<span class="chip">'+icon('coin')+' Gold <b>'+num(r.gold)+'</b></span>'+backToMapBtn(t('leave')+' Shop'))+
  '<div class="npc-stage shop">'+npcStage(npc,'“Star shards never lose their value, Starbinder. Take a look at today\'s collection — cards, relics, potions, and services to slim down your deck.”',r.chapter)+
  '<div class="shop-scroll"><div class="panel">'+panelTitle('deck','Card Shelf','#d9c49a')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.cards).length)+',1fr)">'+
   arr(shop.cards).map(function(it,i){return itemCard(it,i,'card')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">My Deck Composition · '+arr(r.deck).length+' cards (compare affinity & type before buying)</div>'+
   '<div class="log-cats">'+(function(){var st=buildStats();
     return ['solar','lunar','void','nature','astral','wild'].map(function(a){
      return '<span class="chip" style="border-color:'+ATTR[a].c+'">'+attrIcon(a)+ATTR[a].cn+' <b>'+((st.byAttr||{})[a]||0)+'</b></span>'}).join('')+
     '<span class="chip">'+icon('sword','#d94d58')+'Attack <b>'+((st.byType||{}).attack||0)+'</b></span>'+
     '<span class="chip">'+icon('shield','#c69a50')+'Skill <b>'+((st.byType||{}).skill||0)+'</b></span>'+
     '<span class="chip">'+icon('star','#9864bd')+'Lasts <b>'+((st.byType||{}).power||0)+'</b></span>'})()+
   '</div></div></div>'+
  '<div class="grid cols2"><div class="panel" style="display:flex;flex-direction:column">'+panelTitle('relic','Relic Collection','#d9a84f')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.relics).length)+',1fr)">'+
   arr(shop.relics).map(function(it,i){return itemCard(it,i,'relic')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">Relics Owned · '+arr(r.relics).length+' items</div>'+
   '<div class="relic-grid" style="grid-template-columns:repeat(8,1fr)">'+arr(r.relics).slice(0,8).map(relicCell).join('')+'</div></div></div>'+
  '<div style="display:flex;flex-direction:column;gap:9px;min-height:0"><div class="panel potion-panel" style="flex:1;display:flex;flex-direction:column">'+panelTitle('potion','Potion','#4d9b73')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.potions).length)+',1fr)">'+
   arr(shop.potions).map(function(it,i){return itemCard(it,i,'potion')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">Potion slots '+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</div>'+
   '<div style="display:flex;gap:4px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div></div></div>'+
  '<div class="panel">'+panelTitle('hammer','Services','#f2d38a')+
   services.map(function(s,i){var cant=num(r.gold)<num(s.price);
    var svcMeta={remove:['flame','#d94d58','Burn one card from your deck for good','Deck −1 · Slimmer draws'],
     upgrade:['hammer','#f4ce83','Forge one card into its stronger form','Card ★ · Bigger numbers'],
     transform:['star','#9864bd','Transmute one card into a random new card','Random card · New build path'],
     reroll:['moon','#d9c49a','The Curator restocks every shelf','Fresh stock · New choices']};
    var sm=svcMeta[s.kind]||['star','#f4ce83','A curatorial service',''];
    return '<div class="svc-row'+(cant?' cant':'')+'"><span class="svc-disc" style="--sc:'+sm[1]+'">'+icon(s.icon||sm[0],sm[1])+'</span>'+
    '<span class="svc-main"><b>'+esc(s.label||s.kind)+'</b><small>'+sm[2]+'</small>'+
    '<span class="svc-tags"><i>'+sm[3]+'</i></span></span>'+
    '<span class="price'+(cant?' cant':'')+'">'+icon('coin')+num(s.price)+'</span>'+
    '<button class="btn sm '+(cant?'':'primary')+'" data-service="'+i+'" '+(cant||s.sold?'disabled':'')+'>'+(s.sold?'Used':'Use')+'</button></div>'}).join('')+
   '</div></div></div></div></div></div></div>'};
VIEWS.shopBind=function(){var shop=S().shop||{};
 $all('[data-buy]').forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-buy').split(':');
  confirmBox('Confirm Purchase','Spend Gold to buy this item?',function(){
   var res=null;try{res=E().buy?E().buy(p[0],+p[1]):null}catch(e){toast(esc(e.message),'coin','#d94d58')}
   if(res&&res.ok===false)toast(esc(res.reason||'Purchase failed'),'coin','#d94d58');
   else{snd('coin');toast('Purchase Successful','coin','#f4ce83')}render()})}});
 $all('[data-service]').forEach(function(b){b.onclick=function(){
  var services=[{kind:'remove'},{kind:'upgrade'},{kind:'transform'},{kind:'reroll'}];
  var kind=(arr(shop.services)[+b.getAttribute('data-service')]||services[+b.getAttribute('data-service')]||{}).kind;
  function svc(uid){var res=null;try{res=E().shopService?E().shopService(kind,uid):null}catch(e){}
   if(res&&res.ok===false){toast(esc(res.reason||'Service Failed'),'hammer','#d94d58');return}
   snd('coin');toast('Service Complete','hammer','#f4ce83');render()}
  if(kind==='reroll')svc(null);
  else pickDeckCard(kind==='remove'?'Choose a card to remove':kind==='upgrade'?'Choose a Card to Upgrade':'Choose a card to transform',
   function(inst){svc(inst.uid)},
   kind==='upgrade'?function(inst){return !isUp(inst)}:null)}});
 bindCardDetail(app)};
function payService(s){var r=run();if(s&&s.price&&!s._paidByEngine)r.gold=Math.max(0,num(r.gold)-num(s.price));if(s)s.sold=true}
function pickDeckCard(title,onPick,filter){var r=run();var cards=arr(r.deck).filter(filter||function(){return true});
 var m=openModal(title,'<div class="card-grid">'+cards.map(function(inst,i){
  return cardHTML(inst,{size:'sm',attrs:'data-pick="'+i+'"'})}).join('')+'</div>',true);
 $all('[data-pick]',m).forEach(function(el){el.onclick=function(){closeModal();
  onPick(cards[+el.getAttribute('data-pick')])}});bindTips(m)}
VIEWS.camp=function(){var r=run();if(!r)return VIEWS.title();
 var mira=npcByRole(['mira','flame','keeper'],4),bram=npcByRole(['bram','smith','ember'],1);
 var heal=Math.floor(num(r.maxHp)*0.3);
 var opts=[['rest','flame','Rest','Recover '+heal+' HP (30% of max)','#d94d58'],
  ['smith','hammer','Smith','Have Bram upgrade a card ★','#f4ce83'],
  ['meditate','moon','Meditate','Gain Block and Energy at the start of your next battle','#d9c49a'],
  ['purify','star','Purify','Remove a Curse / Status card','#f0e4cc'],
  ['brew','potion','Brew','Gain a random Potion (if you have an empty slot)','#4d9b73'],
  ['scout','eye','Scout','Reveal all map nodes ahead','#6fbf8f'],
  ['study','book','Study','Gain a random premium card','#d98a94']];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(t('camp'),'The Keeper of the Last Flame · By Mira\'s Campfire',
   '<span class="chip">'+icon('heart','#d94d58')+' <b>'+num(r.hp)+'/'+num(r.maxHp)+'</b></span>')+
  '<div class="npc-stage">'+npcStage(mira,'“The fire still burns. Sit a while. Rest, forge, or simply gaze at the stars — then we journey on.”',r.chapter)+
  '<div><div class="choice-grid">'+opts.map(function(o){
   return '<button class="choice" data-camp="'+o[0]+'">'+icon(o[1],o[4])+
    '<span><h3>'+o[2]+'</h3><p>'+o[3]+'</p></span></button>'}).join('')+'</div>'+
  '<div class="panel" style="margin-top:10px;display:flex;gap:12px;align-items:center">'+
   '<div style="width:86px;height:112px;flex:none;border:1px solid var(--bronze);border-radius:8px;overflow:hidden">'+npcFig(bram)+'</div>'+
   '<div><b class="serif" style="color:var(--gold);font-size:16px">'+esc(bram.name||'Bram Ashforge')+' · '+esc(bram.cn||'Ember Blacksmith')+'</b>'+
   '<p style="color:#e5d7be;line-height:1.55">A mechanical arm hammers at the star-steel. “Lay the card upon the anvil, child. When the fire is right, it will remember the starlight on its own.” Choose Smith to upgrade cards; compare them before and after in your Deck.</p></div></div>'+
  '</div></div></div></div>'};
VIEWS.campBind=function(){$all('[data-camp]').forEach(function(b){b.onclick=function(){
 var k=b.getAttribute('data-camp');
 function done(res){if(res&&res.ok===false){toast(esc(res.reason||'Action failed'),'flame','#d94d58');return}
  snd('heal');toast('Camp action complete'+(res&&res.text?'：'+esc(res.text):''),'flame','#f4ce83');
  try{E().leaveRoom&&E().leaveRoom()}catch(e){}go('map')}
 function act(uid){var res=null;try{res=E().campAction?E().campAction(k,uid):null}catch(e){}
  if(!res){try{res=k==='rest'?E().restHeal():k==='smith'?E().smithUpgrade(uid):E().meditate&&E().meditate()}catch(e){}}
  done(res)}
 if(k==='smith')pickDeckCard('Bram\'s Anvil — Choose a card to upgrade',function(inst){act(inst.uid)},
  function(inst){return !isUp(inst)});
 else act(null)}})};
VIEWS.event=function(){var r=run(),ev=S().event||{};if(!r)return VIEWS.title();
 var def=ev.def||byId(D().events,ev.defId||ev.id)||ev;
 var npc=byId(D().npcs,def.npc)||npcByRole([],7);
 var choices=arr(ev.choices&&ev.choices.length?ev.choices:def.choices);
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(esc(def.name||def.cn||t('event')),esc(def.name||''),
   '<span class="chip">'+icon('heart','#d94d58')+' <b>'+num(r.hp)+'/'+num(r.maxHp)+'</b></span>'+
   '<span class="chip">'+icon('coin')+' <b>'+num(r.gold)+'</b></span>')+
  '<div class="npc-stage">'+npcStage(npc,esc(def.desc||def.text||''),r.chapter)+
  '<div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="panel" style="flex:1.15;min-height:190px;overflow:hidden;position:relative">'+
   sceneBg(r.chapter||0,false,1)+
   '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:26px">'+
   '<span class="ic" style="width:150px;height:150px;filter:drop-shadow(0 10px 22px #000)">'+
   art('icon','',def.icon||'moon','#f0e4cc')+'</span>'+
   '<span class="event-illu-text"><span class="serif">'+esc(def.name||def.cn||'')+'</span>'+
   '<span class="event-illu-desc">'+esc(def.desc||def.text||'')+'</span>'+
   '<span class="log-cats">'+choices.map(function(c,i){
     return '<span class="chip" style="border-color:#f4ce83">'+icon('star','#f4ce83')+'Option '+(i+1)+' '+esc(c.label||c.cn||'')+'</span>'}).join('')+
   '</span></span></div></div>'+
  (ev.result?'<div class="result-banner"><div style="font-size:16px;line-height:1.6">'+
    esc(typeof ev.result==='string'?ev.result:ev.result.text||'')+'</div></div>'+
    '<div style="text-align:center">'+backToMapBtn()+'</div>'
   :'<div class="event-choices">'+choices.map(function(c,i){
     var fxMeta={heal:['heart','#6fbf8f','Healing'],gold:['coin','#f4ce83','Gold'],goldRisk:['coin','#d9a84f','Gold Risk'],
      cardReward:['deck','#d9c49a',' Cards'],relic:['relic','#f2d38a','Relic'],potion:['potion','#4d9b73','Potion'],
      curse:['skull','#9864bd','Curse'],upgrade:['hammer','#f4ce83','Upgrade'],remove:['flame','#d94d58','Remove'],
      maxHp:['heart','#d98a94','Max HP'],damage:['sword','#d94d58','Damage Taken'],blessing:['star','#f0e4cc','Blessing']};
     var chips=arr(c.fx).map(function(f){var m=fxMeta[f.k]||['star','#f0e4cc',f.k];
      return '<span class="chip" style="border-color:'+m[1]+'">'+icon(m[0],m[1])+m[2]+(f.n?' <b>'+f.n+'</b>':'')+'</span>'}).join('');
     var firstFx=arr(c.fx)[0],fm=firstFx?fxMeta[firstFx.k]:null;
     return '<button class="choice event-opt" data-event-choice="'+i+'">'+
     '<span class="eo-icon" style="color:'+(fm?fm[1]:'#f4ce83')+';border-color:'+(fm?fm[1]:'#f4ce83')+'">'+
      icon(c.icon||(fm?fm[0]:'star'),fm?fm[1]:'#f4ce83')+'</span>'+
     '<span class="eo-main"><h3>'+esc(c.label||c.name||c.cn||('Option '+(i+1)))+'</h3><p>'+esc(c.desc||c.text||'')+'</p>'+
     (chips?'<span class="eo-chips">'+chips+'</span>':'')+'</span>'+
     '<span class="eo-go">'+icon('arrow','#f4ce83')+'<small>Select</small></span></button>'}).join('')+'</div>')+
  '<div class="panel party-strip"><span class="thumb">'+heroFig(r.charId)+'</span>'+
   '<span style="flex:1;min-width:0"><b class="serif" style="color:#f0e4cc">'+esc(charDefOf(r.charId).name||'')+'</b>'+
   '<span style="display:block;margin-top:3px">'+hpBar(r.hp,r.maxHp,0)+'</span></span>'+
   '<span class="log-cats">'+
    [['coin','Gold',num(r.gold),'#f4ce83'],['deck','Deck',arr(r.deck).length,'#d9c49a'],
     ['relic','Relic',arr(r.relics).length,'#d9a84f'],['potion','Potion',arr(r.potions).filter(Boolean).length+'/'+potionCap(r),'#4d9b73'],
     ['room','Room',num(r.floor)+1,'#d98a94']].map(function(x){
     return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
   '</span><span style="display:flex;gap:4px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</span></div>'+
  '</div></div></div></div>'};
VIEWS.eventBind=function(){$all('[data-event-choice]').forEach(function(b){b.onclick=function(){
 var i=+b.getAttribute('data-event-choice');var res=null;
 try{res=E().chooseEvent&&E().chooseEvent(i)}catch(e){toast(esc(e.message),'moon','#d94d58');return}
 snd('event');
 if(battle()&&!battle().over){go('battle');return}
 if(res&&res.ok===false){toast(esc(res.reason||'Selection failed'),'moon','#d94d58');return}
 if(res&&typeof res==='object'&&res.result&&S().event)S().event.result=res.result;
 else if(typeof res==='string'&&S().event)S().event.result=res;
 if(S().event&&!S().event.result)S().event.result='The threads of fate tremble softly; your choice has taken effect.';
 render()}})};
VIEWS.treasure=function(){var r=run();if(!r)return VIEWS.title();
 var opened=S().pending&&S().pending.opened?(S().pending._uiText||'Chest Opened'):null;
 return '<div class="screen">'+sceneBg(r.chapter||0,false,1)+topBar(false)+'<div class="shell">'+
  shellHead(t('treasure'),'Ancient Astral Chest · Claim it or leave it — the choice is yours','')+
  '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">'+
  '<button id="chest-btn" style="width:min(430px,60vh);animation:floaty 3s ease-in-out infinite"'+
   tipAttr(opened?'Chest Opened':'Click to Open Chest')+'>'+
   art('icon','<svg viewBox="0 0 200 160"><rect x="25" y="65" width="150" height="75" rx="10" fill="#5d3a0e" stroke="#c69a50" stroke-width="5"/><path d="M25 70a75 55 0 0 1 150 0z" fill="#8a5a1d" stroke="#c69a50" stroke-width="5"/><circle cx="100" cy="82" r="15" fill="#f4ce83"/></svg>','chest','#f4ce83')+'</button>'+
  (opened?'<div class="result-banner"><h2 style="font-size:26px">Treasure Chest Opened</h2><div>'+esc(opened)+'</div></div>'+backToMapBtn()
   :'<div style="display:flex;gap:11px"><button class="btn primary" data-act="openChest">'+icon('chest')+'Open Chest</button>'+
    '<button class="btn" data-act="toMap">Abandon and Leave</button></div>')+
  '</div></div></div>'};
VIEWS.treasureBind=function(){var b=document.getElementById('chest-btn');
 function open(){var res=null;try{res=E().openTreasure&&E().openTreasure()}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'Failed to open'),'chest','#d94d58');return}
  var rr=(res&&res.result)||{};
  var txt='🪙 +'+num(rr.gold)+' Gold';
  if(rr.relic){var rd=relicDefOf(rr.relic);txt+='　·　✦ Relics '+(rd?(rd.name||rd.cn):rr.relic)}
  if(rr.potion){var pd=potionDefOf(rr.potion);txt+='　·　🧪 Potions '+(pd?(pd.name||pd.cn):rr.potion)}
  S().pending=S().pending||{};S().pending.opened=true;S().pending._uiText=txt;
  snd('chest');render()}
 if(b)b.onclick=open;
 $all('[data-act="openChest"]').forEach(function(x){x.onclick=open})};
VIEWS.special=function(){var r=run(),kind=viewArg||'special';if(!r)return VIEWS.title();
 var conf={forge:{npc:['bram','smith'],title:'Ember Smithy',speech:'“Upgrade, transmute, duplicate — anything can be reforged upon the anvil.”'},
  smith:{npc:['bram','smith'],title:'Ember Smithy',speech:'“Upgrade, transmute, duplicate — anything can be reforged upon the anvil.”'},
  shrine:{npc:['priestess','silent'],title:'Temple of Silence',speech:'A priest cradles a white star-crystal, watching you in silence.'},
  observatory:{npc:['orin','astronomer'],title:'Constellation Observatory',speech:'“The constellations do not lie. Choose an aspect, and two slots will be preset for your next battle.”'},
  special:{npc:[],title:'Special Room',speech:'The stars shine especially bright here.'}}[kind]||{npc:[],title:'Special Room',speech:''};
 var npc=npcByRole(conf.npc,2);
 var opts={
  forge:[['upgrade','hammer','Upgrade a Card','Choose a card to upgrade ★'],['transform','star','Transform a Card','Transform a card into a random new card'],
   ['copy','deck','Duplicate a Card','Copy a card into your Deck (once only)']],
  shrine:[['purify','star','Cleanse Curse','Remove a Curse card'],['bless','sun','Stellar Blessing','Next battle: +14 Block, +1 Strength'],
   ['risk','void','Risk & Reward','Lose 8 HP in exchange for a Boss Relic']],
  observatory:[['constellation:solar','sun','Preset Solar Slots','Next battle starts with two Solar slots preset'],
   ['constellation:lunar','moon','Preset Lunar Constellation','Next battle: two Lunar slots preset in the Constellation'],
   ['constellation:void','void','Preset Void Constellation','Next battle: preset two Void constellation slots'],
   ['reveal','eye','Reveal Star Chart','Reveal all map nodes in this chapter'],
   ['card','deck','Astral Cards','Gain an Astral-aspect card']],
  special:[['reveal','eye','Reveal Star Chart','Reveal All Nodes']]}[kind]||[];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+shellHead(conf.title,'Special Room · Final Settlement','')+
  '<div class="npc-stage">'+npcStage(npc,conf.speech,r.chapter)+
  '<div><div class="choice-grid" style="grid-template-columns:1fr">'+opts.map(function(o){
   return '<button class="choice" data-special="'+o[0]+'">'+icon(o[1],'#f4ce83')+
   '<span><h3>'+o[2]+'</h3><p>'+o[3]+'</p></span></button>'}).join('')+'</div>'+
  '<div style="margin-top:12px;text-align:center"><button class="btn" data-act="toMap">'+t('leave')+'</button></div>'+
  '</div></div></div></div>'};
VIEWS.specialBind=function(){$all('[data-special]').forEach(function(b){b.onclick=function(){
 var raw=b.getAttribute('data-special'),parts=raw.split(':'),k=parts[0],arg=parts[1]||null;
 function done(res){if(res&&res.ok===false){toast(esc(res.reason||'Action failed'),'star','#d94d58');return}
  snd('relic');toast('Complete'+(res&&res.text?'：'+esc(res.text):''),'star','#f4ce83');
  try{E().leaveRoom&&E().leaveRoom()}catch(e){}go('map')}
 function act(a){var res=null;try{res=E().specialAction?E().specialAction(k,a):null}catch(e){}done(res)}
 if(k==='upgrade'||k==='transform'||k==='copy')
  pickDeckCard(k==='upgrade'?'Upgrade a Card':k==='transform'?'Transform a Card':'Duplicate a Card',
   function(inst){act(inst.uid)},k==='upgrade'?function(inst){return !isUp(inst)}:null);
 else act(arg)}})};
VIEWS.result=function(){var r=run()||{},win=viewArg&&viewArg.win,m=meta(),st=r.stats||{};
 var ch=charDefOf(r.charId);
 return '<div class="screen">'+sceneBg(win?3:(r.chapter||0),win,win?3:1)+
 '<div class="shell" style="align-items:center;justify-content:center">'+
 '<div style="width:min(880px,94vw);display:flex;flex-direction:column;gap:11px;position:relative;z-index:2">'+
 '<div class="result-banner"><h2>'+(win?'✦ Light Returns to the Heavens ✦':'Stars Extinguished')+'</h2>'+
 '<div>'+(win?'The Eternal Requiem falls silent, and the first light of a new dawn rises. The Starbinder has rewoven fate.':'The Starbinder fell in Chapter '+((r.chapter||0)+1)+', but the Constellation remembers every attempt.')+'</div></div>'+
 '<div class="grid cols2"><div class="panel" style="display:flex;gap:13px;align-items:center">'+
  '<div style="width:130px;height:170px;flex:none;border:1px solid var(--bronze);border-radius:9px;overflow:hidden">'+heroFig(ch.id)+'</div>'+
  '<div style="flex:1"><b class="serif" style="font-size:19px;color:#f0e4cc">'+esc(ch.name||'')+' · '+esc(ch.cn||'')+'</b>'+
  [['clock','Time Taken',fmtTime(runSeconds())],['room','Rooms Reached',(num(r.floor)+1)],
   ['deck','Final Deck',arr(r.deck).length+' cards'],['relic','Relic',arr(r.relics).length+' items'],
   ['coin','Gold Remaining',num(r.gold)]].map(function(x){
    return '<div class="kv"><span>'+icon(x[0])+' '+x[1]+'</span><b>'+x[2]+'</b></div>'}).join('')+'</div></div>'+
 '<div class="panel">'+panelTitle('chart','Run Stats','#4d9b73')+
  [['sword','Deal Damage',st.dealt||0],['skull','Battle Won',st.wins||0],['star','Constellation Resonance',st.resonances||0],
   ['flame','Elite Victory',st.elites||0],['deck','Play Cards',st.cardsPlayed||0],['trophy','Boss Victory',st.bosses||0]].map(function(x){
   return '<div class="kv"><span>'+icon(x[0])+' '+x[1]+'</span><b>'+x[2]+'</b></div>'}).join('')+'</div></div>'+
 '<div style="display:flex;gap:11px;justify-content:center">'+
 '<button class="btn primary" data-act="again">'+icon('sword')+t('again')+'</button>'+
 '<button class="btn" data-act="backTitle">'+icon('home')+t('menu')+'</button>'+
 '<button class="btn royal" data-act="openHistory">'+icon('scroll')+t('history')+'</button></div>'+
 '</div></div></div>'};
/* ---------- codex & meta screens ---------- */
function codexShell(title,sub,left,center,right){return '<div class="screen">'+sceneBg(1,false,1)+
 '<div class="shell">'+shellHead(title,sub,'')+'<div class="codex">'+
 '<div class="panel filter-col">'+left+'</div>'+
 '<div class="panel scroll" style="padding:10px">'+center+'</div>'+
 '<div class="panel scroll" style="padding:10px">'+right+'</div></div></div></div>'}
function filterBtns(key,options){return options.map(function(o){
 return '<button class="pick'+((codexFilter[key]||'all')===o[0]?' on':'')+'" data-cfilter="'+key+':'+o[0]+'">'+o[1]+'</button>'}).join('')}
function bindCodexFilters(){$all('[data-cfilter]').forEach(function(b){b.onclick=function(){
 var p=b.getAttribute('data-cfilter').split(':');codexFilter[p[0]]=p[1];render()}})}
VIEWS.cards=function(){var cards=arr(D().cards),m=meta();
 var f=codexFilter;var list=cards.filter(function(c){
  return (!f.cls||f.cls==='all'||c.cls===f.cls)&&(!f.rarity||f.rarity==='all'||c.rarity===f.rarity)&&
   (!f.attr||f.attr==='all'||c.attr===f.attr)&&(!f.q||(c.name+c.cn+(c.text||'')).toLowerCase().indexOf(f.q.toLowerCase())>=0)});
 var sel=byId(cards,codexSel)||list[0];
 return codexShell(t('cards'),'Total '+cards.length+' cards · Discovered '+metaSetCount('cardsCollected'),
  panelTitle('deck','Filter by Category')+
  '<input type="text" id="codex-q" placeholder="Search name / effect" value="'+esc(f.q||'')+'">'+
  '<div class="ptitle" style="margin-top:6px">Class</div>'+filterBtns('cls',[['all','All']].concat(
    Object.keys(CLS).map(function(k){return[k,CLS[k].cn]})))+
  '<div class="ptitle" style="margin-top:6px">Rarity</div>'+filterBtns('rarity',[['all','All']].concat(
    Object.keys(RAR).map(function(k){return[k,RAR[k]]})))+
  '<div class="ptitle" style="margin-top:6px">Astral Attributes</div>'+filterBtns('attr',[['all','All']].concat(
    Object.keys(ATTR).map(function(k){return[k,ATTR[k].cn]}))),
  '<div class="card-grid">'+list.map(function(c){
   return cardHTML(c,{size:'sm',attrs:'data-codex-card="'+esc(c.id)+'"'})}).join('')+'</div>',
  sel?'<div style="display:flex;flex-direction:column;align-items:center;gap:9px">'+cardHTML(sel,{size:'lg'})+
   '<button class="btn sm" data-card-detail="'+esc(sel.id)+'">Upgrade Comparison</button>'+
   '<p style="color:#e5d7be;line-height:1.6;text-align:center"><i>'+esc(sel.flavor||'')+'</i></p>'+
   '<div class="kv" style="width:100%"><span>Collection Status</span><b>'+(((m.stats||{}).cardsCollected||{})[sel.id]?'Discovered':'Undiscovered')+'</b></div>'+
   '<div class="kv" style="width:100%"><span>Times Used</span><b>'+(((m.cardStats||{})[sel.id]||{}).uses||0)+' times</b></div></div>':'')};
VIEWS.cardsBind=function(){bindCodexFilters();bindCardDetail(app);
 $all('[data-codex-card]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-card');render()}});
 var q=document.getElementById('codex-q');if(q)q.oninput=function(){codexFilter.q=q.value;
  var pos=q.selectionStart;render();var nq=document.getElementById('codex-q');
  if(nq){nq.focus();nq.setSelectionRange(pos,pos)}}};
VIEWS.relics=function(){var relics=arr(D().relics),m=meta();
 var sel=relicDefOf(codexSel)||relics[0];
 var cats={};relics.forEach(function(r){cats[r.cat||r.category||'Special']=1});
 var list=relics.filter(function(r){return !codexFilter.cat||codexFilter.cat==='all'||(r.cat||r.category)===codexFilter.cat});
 return codexShell(t('relics'),'Total '+relics.length+' items (incl. starting Relic) · Discovered '+metaSetCount('relicsFound'),
  panelTitle('relic','Category')+filterBtns('cat',[['all','All']].concat(Object.keys(cats).map(function(k){return[k,k]}))),
  '<div class="tile-grid">'+list.map(function(r){var seen=((m.stats||{}).relicsFound||{})[r.id];
   return '<button class="tile'+(sel&&sel.id===r.id?' sel':'')+(seen?'':' locked')+'" data-codex-relic="'+esc(r.id)+'">'+
   '<div class="big-ic">'+art('relicIcon','',r)+'</div><b>'+esc(r.name||'')+'</b><small>'+esc(r.cn||'')+' · '+esc(r.cat||'')+'</small></button>'}).join('')+'</div>',
  sel?'<div style="text-align:center"><div class="ic" style="width:150px;height:150px;margin:auto">'+art('relicIcon','',sel)+'</div>'+
   '<h3 class="serif" style="font-size:21px;color:#f0e4cc">'+esc(sel.name||'')+'</h3><div style="color:var(--lunar)">'+esc(sel.cn||'')+'</div>'+
   '<p style="line-height:1.65;margin:9px 0">'+esc(sel.desc||'')+'</p><p style="color:var(--mut)"><i>'+esc(sel.flavor||'')+'</i></p>'+
   '<div class="kv"><span>Discovery Status</span><b>'+(((m.stats||{}).relicsFound||{})[sel.id]?'Discovered':'Undiscovered')+'</b></div>'+
   '<div class="kv"><span>Lifetime Obtained / Triggered</span><b>'+(((m.relicStats||{})[sel.id]||{}).got||0)+' / '+(((m.relicStats||{})[sel.id]||{}).triggers||0)+'</b></div></div>':'')};
VIEWS.relicsBind=function(){bindCodexFilters();
 $all('[data-codex-relic]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-relic');render()}})};
VIEWS.bestiary=function(){var all=arr(D().enemies).concat(arr(D().bosses)),m=meta();
 var sel=byId(all,codexSel)||all[0];
 var list=all.filter(function(e){return !codexFilter.ch||codexFilter.ch==='all'||String(e.chapter)===codexFilter.ch});
 return codexShell(t('bestiary'),'32 enemy types + 8 Bosses · Encountered '+metaSetCount('enemiesSeen'),
  panelTitle('skull','Chapter')+filterBtns('ch',[['all','All'],['0','Chapter 1'],['1','Chapter Two'],['2','Chapter III'],['3','Chapter 4']]),
  '<div class="tile-grid">'+list.map(function(e){var seen=((m.stats||{}).enemiesSeen||{})[e.id];
   return '<button class="tile'+(sel&&sel.id===e.id?' sel':'')+(seen?'':' locked')+'" data-codex-enemy="'+esc(e.id)+'">'+
   '<div class="big-ic">'+enemyFig(e,e.tier==='boss'||e.boss,1)+'</div><b>'+esc(e.name||'')+'</b><small>'+
   esc(e.cn||'')+' · '+esc(e.tier||'')+'</small></button>'}).join('')+'</div>',
  sel?'<div><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#6b333c,#290f17)">'+
   enemyFig(sel,sel.tier==='boss'||sel.boss,1)+'</div>'+
   '<h3 class="serif" style="font-size:21px;color:#f0e4cc;margin-top:7px">'+esc(sel.name||'')+' · '+esc(sel.cn||'')+'</h3>'+
   '<div class="kv"><span>Region</span><b>'+esc(chapterDef(sel.chapter||0).cn||'')+'</b></div>'+
   '<div class="kv"><span>Health Range</span><b>'+(Array.isArray(sel.hp)?sel.hp.join(' – '):sel.hp||'—')+'</b></div>'+
   '<p style="line-height:1.6;margin:7px 0">'+esc(sel.mechanic||sel.desc||'')+'</p>'+
   arr(sel.moves).map(function(mv){return '<div class="mini-row"><span class="ic">'+
    art('intentIcon','',mv.kind||mv.type||'attack')+'</span><b>'+esc(mv.name||mv.label||'')+'</b><span>'+
    esc(mv.desc||(mv.dmg?'Damage '+mv.dmg+(mv.hits>1?'×'+mv.hits:''):''))+'</span></div>'}).join('')+
   '<p style="color:var(--mut)"><i>'+esc(sel.flavor||'')+'</i></p></div>':'')};
VIEWS.bestiaryBind=function(){bindCodexFilters();
 $all('[data-codex-enemy]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-enemy');render()}})};
VIEWS.atlas=function(){var res=arr(D().resonances),m=meta();
 return '<div class="screen">'+sceneBg(3,false,1)+'<div class="shell">'+
  shellHead(t('atlas'),'16 Constellation Resonances · Exact order takes priority · Wild is chosen by the player','')+
  '<div class="scroll"><div class="grid cols4">'+res.map(function(r){var seen=((m.stats||{}).resonanceTypes||{})[r.id];
   return '<div class="panel" style="'+(seen?'border-color:#f4ce83':'opacity:.88')+'">'+
   '<div style="display:flex;justify-content:center;gap:5px;padding:5px 0">'+
   arr(r.combo||r.attrs).map(function(a){return '<span class="slot filled" style="width:42px;height:42px;border-color:'+
    (ATTR[a]?ATTR[a].c:'#fff')+'">'+attrIcon(a)+'</span>'}).join('<span class="slot-link" style="align-self:center"></span>')+'</div>'+
   '<h3 class="serif" style="text-align:center;color:#f0e4cc;font-size:16.5px">'+esc(r.name||'')+'</h3>'+
   '<div style="text-align:center;color:var(--lunar);font-size:12px">'+esc(r.cn||'')+(seen?' · Triggered':'')+'</div>'+
   '<p style="text-align:center;font-size:12.5px;line-height:1.5;margin-top:4px">'+esc(r.desc||r.text||'')+'</p></div>'}).join('')+
  '</div></div></div></div>'};
VIEWS.archive=function(){var chars=arr(D().chars),m=meta();
 var sel=charDefOf(codexSel||(chars[0]&&chars[0].id));
 return codexShell(t('archive'),'Four Starbinders · Unique portraits / Decks / clear records',
  panelTitle('hero','Class')+chars.map(function(c){
   return '<button class="pick'+(c.id===sel.id?' on':'')+'" data-codex-char="'+esc(c.id)+'">'+esc(c.name||c.cn)+
   '<small>'+esc(c.name||'')+'</small></button>'}).join(''),
  '<div style="height:100%;min-height:420px;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(80% 85% at 50% 25%,'+
   ((CLS[sel.id]||{}).c||'#6b333c')+'2e,transparent 72%)">'+
   '<div style="height:100%;max-height:640px">'+heroFig(sel.id)+'</div></div>',
  '<h3 class="serif" style="font-size:22px;color:#f0e4cc">'+esc(sel.name||'')+'</h3>'+
  '<div style="color:var(--lunar)">'+esc(sel.cn||'')+' · '+esc(sel.role||sel.title||'')+'</div>'+
  '<p style="line-height:1.65;margin:9px 0">'+esc(sel.story||sel.desc||'')+'</p>'+
  '<div class="kv"><span>Health / Energy</span><b>'+sel.hp+' / '+(sel.energy||3)+'</b></div>'+
  '<div class="kv"><span>Passive</span><b style="max-width:64%;text-align:right">'+esc(sel.passive||'')+'</b></div>'+
  '<div class="kv"><span>Clears / Attempts</span><b>'+(((m.charStats||{})[sel.id]||{}).wins||0)+' / '+(((m.charStats||{})[sel.id]||{}).runs||0)+'</b></div>'+
  '<div style="margin-top:8px">'+panelTitle('flame','Recommended Build')+
  arr(sel.builds).map(function(b){return '<span class="chip" style="border-color:#9864bd;margin:2px">'+esc(b)+'</span>'}).join('')+'</div>')};
VIEWS.archiveBind=function(){$all('[data-codex-char]').forEach(function(el){
 el.onclick=function(){codexSel=el.getAttribute('data-codex-char');render()}})};
VIEWS.ach=function(){var list=arr(D().achievements),m=meta();
 var done=list.filter(function(a){return (m.achievements||{})[a.id]}).length;
 var achPct=list.length?Math.round(done/list.length*100):0;
 return '<div class="screen">'+sceneBg(0,false,1)+'<div class="shell">'+
  shellHead(t('ach'),'Unlocked '+done+' / '+list.length+' · Truly saved locally','')+
  '<div class="ach-head panel">'+icon('trophy','#f4ce83')+
   '<div class="ach-head-main"><b>Achievements Overview '+done+' / '+list.length+'</b>'+
   '<div class="bar xp"><i style="width:'+achPct+'%"></i><span>'+achPct+'%</span></div></div>'+
   '<span class="chip" style="border-color:#f4ce83">'+icon('check','#6fbf8f')+'Unlocked <b>'+done+'</b></span>'+
   '<span class="chip" style="border-color:#a08b74">'+icon('lock','#b6a38d')+'Locked <b>'+(list.length-done)+'</b></span>'+
   '<span class="chip" style="border-color:#d9c49a">'+icon('scroll','#d9c49a')+'Scroll below to view all '+list.length+' </span></div>'+
  '<div class="scroll ach-scroll"><div class="ach-grid ach40">'+list.map(function(a){
   var st=(m.achievements||{})[a.id];var ap=null;
   try{ap=E().achievementProgress&&E().achievementProgress(a)}catch(e){}
   var prog=ap?num(ap.value!=null?ap.value:ap.progress):(st?1:0);
   var goal=ap?num(ap.goal!=null?ap.goal:ap.target,1):(a.goal||a.max||(a.cond&&a.cond.n)||1);
   return '<div class="ach'+(st?' done':'')+'">'+achIcon(a,!!st)+
   '<div style="flex:1"><b class="serif" style="color:#f0e4cc">'+esc(a.name||'')+' '+esc(a.cn||'')+'</b>'+
   '<div style="font-size:12px;color:#e5d7be;line-height:1.45">'+esc(a.desc||'')+'</div>'+
   '<div class="bar xp" style="margin-top:4px"><i style="width:'+Math.min(100,prog/goal*100)+'%"></i><span>'+
   Math.min(prog,goal)+' / '+goal+(st?' · '+esc(String((typeof st==='object'&&st.at)||st).slice(0,10)):'')+'</span></div></div></div>'}).join('')+
  '</div></div></div></div>'};
VIEWS.history=function(){var m=meta(),rows=arr(m.history);
 return '<div class="screen">'+sceneBg(1,false,1)+'<div class="shell">'+
  shellHead(t('history'),'Local Records · Total: '+rows.length+' runs','')+
  '<div class="scroll">'+(rows.length?'<div class="grid cols2">'+rows.map(function(h){
   return '<div class="panel" style="display:flex;gap:12px;align-items:center">'+
   '<div style="width:76px;height:100px;flex:none;border:1px solid var(--bronze);border-radius:8px;overflow:hidden">'+heroFig(h.charId)+'</div>'+
   '<div style="flex:1"><b class="serif" style="font-size:17px;color:'+(h.win?'#f4ce83':'#ff8f9a')+'">'+
   (h.win?'✦ Cleared':'Defeat')+'</b> <span style="color:var(--mut)">'+esc(String(h.date||'').slice(0,10))+'</span>'+
   '<div class="kv"><span>Class / Chapter</span><b>'+esc(h.charName||h.charId||'')+' · Chapter '+((h.chapter||0)+1)+'</b></div>'+
   '<div class="kv"><span>Time / Deck / Relics</span><b>'+fmtTime(h.elapsed||h.seconds)+' · '+(h.deckSize||'—')+' cards · '+(h.relics||0)+' items</b></div>'+
   '<div class="kv"><span>Resonance / Seed</span><b>'+(h.resonances||0)+' times · '+esc(String(h.seed==null?'—':h.seed))+'</b></div></div></div>'}).join('')+'</div>'
   :'<div class="panel" style="text-align:center;padding:44px"><div class="serif" style="font-size:23px;color:#f0e4cc">No records yet</div>'+
    '<p style="color:#e5d7be;margin:9px 0 15px">After your first expedition, every run will be recorded here.</p>'+
    '<button class="btn primary" data-act="again">Start New Adventure</button></div>')+'</div></div></div>'};
VIEWS.stats=function(){var m=meta(),ms=metaStats();
 var cells=[['sword','Total Runs',ms.runs||0,'#d94d58'],['trophy','Cleared',ms.wins||0,'#f4ce83'],
  ['skull','Defeat Enemies',ms.kills||0,'#d98a94'],['star','Constellation Resonance',ms.resonances||0,'#f0e4cc'],
  ['deck','Collect Cards',metaSetCount('cardsCollected'),'#d9c49a'],['relic','Relics Found',metaSetCount('relicsFound'),'#d9a84f'],
  ['coin','Total Gold Earned',ms.goldEarned||0,'#f4ce83'],['clock','Battle Won',ms.battlesWon||0,'#4d9b73'],
  ['flame','Flawless Victory',ms.flawlessWins||0,'#d98a94'],['crown','Boss Kills',ms.bossesKilled||0,'#d94d58'],
  ['heart','Enemy Encounter',metaSetCount('enemiesSeen'),' #6fbf8f'.trim()],['moon','Event Complete',metaSetCount('eventsDone'),'#d9c49a']];
 return '<div class="screen">'+sceneBg(2,false,1)+'<div class="shell">'+
  shellHead(t('stats'),'Career Stats · Real local data','')+
  '<div class="grid cols4" style="flex:1;align-content:start">'+cells.map(function(c){
   return '<div class="panel" style="text-align:center;padding:18px 8px"><span class="ic" style="width:52px;height:52px;display:block;margin:auto">'+
   icon(c[0],c[3])+'</span><div class="serif" style="font-size:30px;color:#f0e4cc">'+c[2]+'</div>'+
   '<div style="color:var(--mut)">'+c[1]+'</div></div>'}).join('')+'</div>'+
  '<div class="panel">'+panelTitle('hero','Class Records')+'<div class="grid cols4">'+
   arr(D().chars).map(function(c){var cs=(m.charStats||{})[c.id]||{};
    return '<div style="display:flex;gap:9px;align-items:center"><div style="width:56px;height:74px;flex:none;border:1px solid var(--bronze);border-radius:7px;overflow:hidden">'+
    heroFig(c.id)+'</div><div><b style="color:#f0e4cc">'+esc(c.name||c.cn)+'</b><br><small style="color:#e5d7be">Runs '+
    (cs.runs||0)+' · Cleared '+(cs.wins||0)+'</small></div></div>'}).join('')+'</div></div>'+
  '</div></div>'};
VIEWS.chronicle=function(){var vesper=npcByRole(['vesper','archivist'],5);
 var chapters=arr(D().chapters);
 return '<div class="screen">'+topBarIfRun()+'<div class="shell">'+
  shellHead(t('chronicle'),'World Chronicle · Vesper, Star-Chart Archivist','')+
  '<div class="npc-stage"><div class="npc-portrait">'+sceneBg(3,false,1)+
   '<div class="fig">'+npcFig(vesper)+'</div><div class="npc-speech"><b>'+esc(vesper.name||'Vesper')+' · '+
   esc(vesper.cn||'Star Chart Archivist')+'</b><br>“Seven thrones, one extinction, endless night — I have written them all here.”</div></div>'+
  '<div class="scroll"><div class="panel" style="margin-bottom:10px"><h3 class="serif" style="color:#f0e4cc;font-size:20px">The First Annihilation</h3>'+
   '<p style="line-height:1.75;color:#e6ddc9;margin-top:6px">Millennia ago, the sky was held together by seven Stellar Thrones, ruling over life, time, death, memory, order, chaos, and gravity. The First Silence shattered the firmament: stars fell, time fractured, and the gods went mad. Starbinders seal star-shards, ancient runes, and the memories of gods into cards, crossing four regions to reach the depths of the shattered firmament.</p></div>'+
  chapters.map(function(c,i){return '<div class="panel" style="margin-bottom:10px;display:grid;grid-template-columns:1fr 300px;gap:12px">'+
   '<div><h3 class="serif" style="color:#f0e4cc;font-size:19px">Chapter '+(i+1)+' · '+esc(c.name||'')+' '+esc(c.cn||'')+'</h3>'+
   '<p style="line-height:1.7;color:#e6ddc9;margin-top:5px">'+esc(c.desc||c.story||'')+'</p></div>'+
   '<div style="height:150px;border:1px solid var(--bronze);border-radius:8px;overflow:hidden;position:relative">'+sceneBg(i,false,1)+'</div></div>'}).join('')+
  '</div></div></div></div>'};
function topBarIfRun(){return run()?topBar(false):''}
VIEWS.credits=function(){var npcs=arr(D().npcs);
 return '<div class="screen">'+sceneBg(3,true,3)+'<div class="shell" style="align-items:center">'+
  shellHead(t('credits'),'ASTRAL REQUIEM: THE SHATTERED HEAVENS','')+
  '<div class="scroll" style="width:min(980px,96vw)"><div class="panel" style="text-align:center;padding:22px">'+
  art('logo','')+
  '<p style="line-height:1.8;color:#e6ddc9;margin-top:10px">An original Roguelike Deckbuilder · Constellation Resonance system · 4 classes / 4 chapters / 60 cards / 24 relics / 32 enemies / 8 Bosses<br>'+
  'All art is procedurally generated SVG locally, and all music and sound effects are synthesized locally with Web Audio — zero external requests, playable offline.</p></div>'+
  '<div class="panel" style="margin-top:10px">'+panelTitle('hero','Characters · 12 NPCs')+
  '<div class="tile-grid">'+npcs.map(function(n){return '<div class="tile"><div class="big-ic" style="width:96px;height:120px">'+
   npcFig(n)+'</div><b>'+esc(n.name||'')+'</b><small>'+esc(n.cn||'')+' · '+esc(n.role||'')+'</small></div>'}).join('')+'</div></div>'+
  '</div></div></div>'};
var tutStep=0,tutActive=false;
var TUT=[['energy','Energy & Hand','Each turn you get 3 Energy and draw 5 cards. A card\'s cost is at its top-left; the golden Energy orb sits to the left of your hand.','#hand'],
 ['sword','Play an Attack Card','Click an attack card to select it, then click a glowing enemy; you can also drag it onto an enemy, or double-click to auto-attack the first enemy.','#hand'],
 ['eye','Read Enemy Intent','The badge above an enemy shows its action next Turn; the red number is the damage you will take. If your Block is not enough, play a defensive card first.','.stage'],
 ['star','Constellation Resonance','Card affinities fill the Origin / Orbit / Zenith slots in order, triggering 16 kinds of Resonance. Hover a card in hand to preview.','.constellation'],
 ['clock','End Turn','When you have played the cards you want, click "End Turn" at the bottom right. Enemies act on their intents, then you draw new cards.','.endturn'],
 ['map','Exploration & Deckbuilding','After victory, choose 1 of 3 cards; glowing gold nodes on the map can be entered — buy cards at shops, rest and forge at Camps.','.hand-side']];
function tutOverlayHTML(){if(!tutActive)return'';
 var st=TUT[Math.min(tutStep,TUT.length-1)];
 return '<div class="tutorial-overlay"><div class="tut-card">'+
  '<div class="tut-head">'+icon(st[0],'#f4ce83')+'<b>Interactive Tutorial '+(tutStep+1)+' / '+TUT.length+' · '+st[1]+'</b></div>'+
  '<p>'+st[2]+'</p><div class="tut-dots">'+TUT.map(function(_,i){
   return '<i class="'+(i===tutStep?'on':i<tutStep?'done':'')+'"></i>'}).join('')+'</div>'+
  '<div class="tut-btns"><button class="btn sm" data-tut="skip">Skip Tutorial</button>'+
  (tutStep>0?'<button class="btn sm" data-tut="prev">Back</button>':'')+
  '<button class="btn sm primary" data-tut="next">'+(tutStep>=TUT.length-1?'Finish Tutorial':'Next')+'</button></div></div></div>'}
function bindTutorial(){
 $all('[data-tut]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-tut');
  if(k==='skip'||(k==='next'&&tutStep>=TUT.length-1)){tutActive=false;tutStep=0;
   document.querySelectorAll('.tut-hl').forEach(function(x){x.classList.remove('tut-hl')});
   toast('Tutorial complete — may the constellations walk with you','star','#f4ce83');render();return}
  tutStep=Math.max(0,Math.min(TUT.length-1,tutStep+(k==='next'?1:-1)));snd('click');render()}});
 if(tutActive){var sel=TUT[Math.min(tutStep,TUT.length-1)][3];
  var el=document.querySelector(sel);if(el)el.classList.add('tut-hl')}}
VIEWS.howto=function(){var steps=[
 ['sword','1 · Card Combat','Each Turn you have 3 Energy and draw 5 cards. Click a card in hand to play it; for an Attack card, select it first, then click a glowing enemy. You can also drag cards onto enemies, or double-click an Attack card to strike the first enemy automatically.','#d94d58'],
 ['star','2 · Constellation Resonance','Cards bear Solar / Lunar / Void / Nature / Astral aspects. Fill the Origin, Transit, and Zenith slots in order to trigger 16 Resonances — the order you play in is the strategy. With Wild cards, you choose the aspect.','#f0e4cc'],
 ['eye','3 · Read Intent','The badge above an enemy shows its action next turn: a red number is the damage you will take. The right panel totals the expected damage — if your Block falls short, defend first.','#d9c49a'],
 ['map','4 · Explore the Map','Glowing nodes on the branching map can be entered: battles, Elites, events, shops, Camps, chests, and Bosses. Each chapter ends with a Chapter Boss; the fourth chapter holds the final Boss.','#6fbf8f'],
 ['deck','5 · Build Your Deck','After victory, choose 1 of 3 cards; shops sell cards / Relics / Potions and remove cards; at Camps you can rest or smith to upgrade. The leaner your Deck, the steadier your Resonance.','#d9a84f'],
 ['relic','6 · Relics & Potions','Relics grant passive boons and trigger automatically in battle; click a Potion at the bottom right to confirm its use. Class resources (Resolve / Echo / Entropy / Seed) are the core engine of each class.','#d98a94']];
 return '<div class="screen">'+sceneBg(0,false,1)+'<div class="shell">'+
  shellHead(t('howto'),'Learn in 60 seconds · Learn as you play',
   '<button class="btn primary" data-act="startTutorial">'+icon('play')+'Interactive Tutorial (guided first battle)</button>'+
   '<button class="btn" data-act="again">Start Now</button>')+
  '<div class="scroll"><div class="grid cols3">'+steps.map(function(s,i){
   return '<button class="panel tut-step'+(i===tutStep?' on':'')+'" data-tutstep="'+i+'" style="padding:16px;text-align:left">'+
   '<span class="ic" style="width:54px;height:54px;display:block">'+
   icon(s[0],s[3])+'</span><h3 class="serif" style="color:#f0e4cc;font-size:18px;margin:7px 0">'+s[1]+'</h3>'+
   '<p style="line-height:1.7;color:#e6ddc9">'+s[2]+'</p>'+
   '<span class="chip" style="border-color:'+s[3]+'">'+(i===tutStep?'● Current Step':'Click to view this step')+'</span></button>'}).join('')+'</div>'+
  '<div class="panel" style="margin-top:10px;display:flex;gap:10px;align-items:center;justify-content:center">'+
   '<button class="btn sm" data-tutnav="prev">Previous</button>'+
   '<span class="tut-dots">'+steps.map(function(_,i){return '<i class="'+(i===tutStep?'on':'')+'"></i>'}).join('')+'</span>'+
   '<button class="btn sm primary" data-tutnav="next">Next</button>'+
   '<button class="btn sm" data-act="startTutorial">Enter the First-Battle Tutorial</button></div>'+
  '<div class="panel" style="margin-top:10px">'+panelTitle('book','Hotkeys')+
  '<div style="display:flex;flex-wrap:wrap;gap:7px">'+['1–9 / 0 Select card','Tab Switch Target','Enter Confirm','E / Space End Turn','M Map','D Deck','R Relics','P Potions','C Constellation Codex','B Monster Codex','L Battle Log','H Help','Esc Close / Pause'].map(function(k){
   return '<span class="chip" style="font-size:13px;padding:4px 13px">'+k+'</span>'}).join('')+'</div></div>'+
  '</div></div></div>'};
VIEWS.howtoBind=function(){
 $all('[data-tutstep]').forEach(function(b){b.onclick=function(){tutStep=+b.getAttribute('data-tutstep');snd('click');render()}});
 $all('[data-tutnav]').forEach(function(b){b.onclick=function(){
  tutStep=Math.max(0,Math.min(5,tutStep+(b.getAttribute('data-tutnav')==='next'?1:-1)));snd('click');render()}})};
VIEWS.daily=function(){var seed=null;try{seed=E().dailySeed&&E().dailySeed()}catch(e){}
 var m=meta();var chars=arr(D().chars);
 var today=new Date();var dayIdx=(today.getFullYear()*372+today.getMonth()*31+today.getDate())%Math.max(1,chars.length);
 var fixed=chars[dayIdx]||{};
 return '<div class="screen">'+sceneBg(1,false,1)+'<div class="shell">'+
  shellHead(t('daily'),'Local date Seed · No online leaderboard · Local best records','')+
  '<div class="npc-stage"><div class="npc-portrait">'+sceneBg(1,false,1)+
   '<div class="fig">'+heroFig(fixed.id)+'</div><div class="npc-speech"><b>Today\'s fixed class: '+esc(fixed.cn||'')+
   '</b><br>Seed '+esc(String(seed==null?'—':seed))+' · Every player faces the same map today.</div></div>'+
  '<div><div class="choice-grid" style="grid-template-columns:1fr">'+
   [['sun','Fixed Seed','Generated from the local date: '+esc(String(seed==null?'—':seed))],
    ['hero','Fixed Class',(fixed.name||'')+' · '+(fixed.cn||'')],
    ['trophy','Local Best','Best Score '+esc(String((m.dailyBest||{}).score||'None Yet'))+'(Local records only)'],
    ['star','Special Rules','Constellation Resonance damage and Block +2; Elite rooms appear more often.']].map(function(x){
     return '<div class="choice" style="cursor:default">'+icon(x[0],'#f4ce83')+
     '<span><h3>'+x[1]+'</h3><p>'+x[2]+'</p></span></div>'}).join('')+'</div>'+
   '<div style="text-align:center;margin-top:14px"><button class="btn primary" data-act="startDaily" style="padding:13px 34px">'+
   icon('sun')+'Start Today\'s Challenge</button></div></div></div></div></div>'};
VIEWS.custom=function(){var chars=arr(D().chars),diffs=arr(D().difficulties);
 if(!customOpts.charId&&chars[0])customOpts={charId:chars[0].id,seed:'',difficulty:1,energyBonus:0,eventRate:1,eliteRate:1,ascension:0};
 return '<div class="screen">'+sceneBg(2,false,1)+'<div class="shell">'+
  shellHead(t('custom'),'Every parameter truly takes effect','')+
  '<div class="grid cols2" style="flex:1;align-content:start"><div class="panel">'+panelTitle('hero','Class and Difficulty')+
   '<div class="pick-row">'+chars.map(function(c){return '<button class="pick'+(customOpts.charId===c.id?' on':'')+
    '" data-custom-char="'+esc(c.id)+'">'+esc(c.name||c.cn)+'<small>'+esc(c.name||'')+'</small></button>'}).join('')+'</div>'+
   '<div class="pick-row" style="margin-top:9px">'+diffs.map(function(d,i){
    return '<button class="pick'+(customOpts.difficulty===i?' on':'')+'" data-custom-diff="'+i+'">'+esc(d.name||d.cn)+'</button>'}).join('')+'</div>'+
   '<label class="f">Random Seed <input type="text" id="custom-seed" placeholder="Leave blank for random" value="'+esc(customOpts.seed||'')+'"></label>'+
   '<label class="f">Starting Energy Modifier <select id="custom-energy">'+[-1,0,1,2].map(function(v){
     return '<option value="'+v+'"'+(customOpts.energyBonus===v?' selected':'')+'>'+(v>0?'+':'')+v+'</option>'}).join('')+'</select></label></div>'+
  '<div class="panel">'+panelTitle('gear','World Modifiers')+
   '<label class="f">Event Frequency <select id="custom-event">'+[[0.5,'Low'],[1,'Standard'],[1.8,'High']].map(function(v){
     return '<option value="'+v[0]+'"'+(customOpts.eventRate===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select></label>'+
   '<label class="f">Elite Frequency <select id="custom-elite">'+[[0.5,'Low'],[1,'Standard'],[1.8,'High']].map(function(v){
     return '<option value="'+v[0]+'"'+(customOpts.eliteRate===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select></label>'+
   '<label class="f">Ascension Level <select id="custom-asc">'+Array.from({length:11}).map(function(_,i){
     return '<option value="'+i+'"'+(customOpts.ascension===i?' selected':'')+'>Ascension '+i+'</option>'}).join('')+'</select></label>'+
   '<p style="color:#e5d7be;line-height:1.6;margin-top:7px">Modifiers are baked into this run\'s seed and map generation: event / Elite frequency changes node weighting, and the Energy modifier changes your base Energy each Turn.</p></div></div>'+
  '<div style="text-align:center"><button class="btn primary" data-act="startCustom" style="padding:13px 38px">'+
  icon('sword')+'Start Custom Adventure</button></div></div></div>'};
VIEWS.customBind=function(){
 $all('[data-custom-char]').forEach(function(b){b.onclick=function(){customOpts.charId=b.getAttribute('data-custom-char');render()}});
 $all('[data-custom-diff]').forEach(function(b){b.onclick=function(){customOpts.difficulty=+b.getAttribute('data-custom-diff');render()}})};
VIEWS.ascension=function(){var list=arr(D().ascensions);var m=meta();
 if(!list.length)list=Array.from({length:10}).map(function(_,i){
  return{level:i+1,cn:'Ascension '+(i+1),desc:'Enemies are stronger; rewards are richer.'}});
 return '<div class="screen">'+sceneBg(3,true,2)+'<div class="shell">'+
  shellHead(t('asc'),'Unlocked up to Ascension '+((m.unlocks||{}).ascension||0)+' · Choosing starts a new adventure','')+
  '<div class="scroll"><div class="grid cols2">'+
  '<button class="choice'+(selAsc===0?'':'')+'" data-asc="0" style="'+(selAsc===0?'border-color:#f4ce83':'')+'">'+
   icon('leaf','#6fbf8f')+'<span><h3>Ascension 0 · Standard</h3><p>No additional modifiers.</p></span></button>'+
  list.map(function(a,i){var lv=a.level!=null?a.level:i+1;var locked=lv>((m.unlocks||{}).ascension||0)+1;
   return '<button class="choice" data-asc="'+lv+'" '+(locked?'disabled':'')+
   ' style="'+(selAsc===lv?'border-color:#f4ce83':'')+'">'+icon(locked?'lock':'flame',locked?'#786e62':'#d94d58')+
   '<span><h3>Ascension '+lv+' · '+esc(a.name||a.cn||'')+'</h3><p>'+esc(a.desc||'')+(locked?'(Clear the previous level to unlock)':'')+'</p></span></button>'}).join('')+
  '</div></div><div style="text-align:center"><button class="btn primary" data-act="ascStart" style="padding:12px 34px">'+
  icon('flame')+'On Ascension '+selAsc+' Choose Class</button></div></div></div>'};
VIEWS.ascensionBind=function(){$all('[data-asc]').forEach(function(b){b.onclick=function(){
 selAsc=+b.getAttribute('data-asc');render()}})};
/* ---------- settings / pause ---------- */
function openSettings(){var m=openModal(t('settings'),
 '<div class="grid cols2"><div>'+
 '<label class="f">🎵 Music Volume <input type="range" id="set-music" min="0" max="100" value="'+settings.music+'"><b id="set-music-v">'+settings.music+'</b></label>'+
 '<label class="f">🔊 SFX Volume <input type="range" id="set-sfx" min="0" max="100" value="'+settings.sfx+'"><b id="set-sfx-v">'+settings.sfx+'</b></label>'+
 '<label class="f"><input type="checkbox" id="set-mute" '+(settings.mute?'checked':'')+'> Mute</label>'+
 '<label class="f">Animation Speed <span class="seg" id="set-speed">'+[0.5,1,1.5,2,3].map(function(v){
   return '<button data-speed="'+v+'" class="'+(settings.speed===v?'on':'')+'">×'+v+'</button>'}).join('')+'</span></label>'+
 '<label class="f"><input type="checkbox" id="set-confirm" '+(settings.confirmEnd?'checked':'')+'> Confirm before ending turn while playable cards remain</label>'+
 '<label class="f"><input type="checkbox" id="set-shake" '+(settings.shake?'checked':'')+'> Screen Shake</label>'+
 '<label class="f"><input type="checkbox" id="set-tips" '+(settings.tips?'checked':'')+'> Tactical Hints</label>'+
 '<label class="f">UI Scale <span class="seg" id="set-uiscale">'+[0.85,1,1.15,1.3].map(function(v){
   return '<button data-uiscale="'+v+'" class="'+((settings.uiScale||1)===v?'on':'')+'">'+Math.round(v*100)+'%</button>'}).join('')+'</span></label>'+
 '<label class="f">Language <span class="seg" id="set-lang">'+
  '<button data-lang="zh" class="'+(settings.lang==='zh'?'on':'')+'">English</button>'+
  '<button data-lang="en" class="'+(settings.lang==='en'?'on':'')+'">English</button></span></label></div>'+
 '<div><div class="ptitle">'+icon('scroll')+'Save Management</div>'+
 '<div style="display:flex;flex-direction:column;gap:8px">'+
 '<button class="btn royal" data-set="export">Export Save (Copy Text)</button>'+
 '<textarea id="save-text" rows="4" placeholder="Paste save text, then click Import"></textarea>'+
 '<button class="btn green" data-set="import">Import Save</button>'+
 '<button class="btn red" data-set="wipe">Delete Current Adventure</button>'+
 '<button class="btn" data-set="defaults">Restore Default Settings</button></div></div></div>');
 function bindRange(id,key){var el=m.querySelector('#set-'+id);
  el.oninput=function(){settings[key]=+el.value;m.querySelector('#set-'+id+'-v').textContent=el.value;saveSettings()}}
 bindRange('music','music');bindRange('sfx','sfx');
 m.querySelector('#set-mute').onchange=function(e){settings.mute=e.target.checked;saveSettings()};
 m.querySelector('#set-confirm').onchange=function(e){settings.confirmEnd=e.target.checked;saveSettings()};
 m.querySelector('#set-shake').onchange=function(e){settings.shake=e.target.checked;saveSettings()};
 m.querySelector('#set-tips').onchange=function(e){settings.tips=e.target.checked;saveSettings();if(view==='battle')render()};
 $all('#set-speed button',m).forEach(function(b){b.onclick=function(){settings.speed=+b.getAttribute('data-speed');
  saveSettings();closeModal();openSettings();if(view==='battle')render()}});
 $all('#set-uiscale button',m).forEach(function(b){b.onclick=function(){settings.uiScale=+b.getAttribute('data-uiscale');
  saveSettings();closeModal();openSettings();render()}});
 $all('#set-lang button',m).forEach(function(b){b.onclick=function(){settings.lang=b.getAttribute('data-lang');
  saveSettings();closeModal();render()}});
 $all('[data-set]',m).forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-set');
  if(k==='export'){var txt='';try{txt=E().exportSave?E().exportSave():JSON.stringify({run:run(),meta:meta()})}catch(e){}
   var ta=m.querySelector('#save-text');ta.value=typeof txt==='string'?txt:JSON.stringify(txt);ta.select();
   try{navigator.clipboard&&navigator.clipboard.writeText(ta.value)}catch(e){}
   toast('Save exported to the text box','scroll','#6fbf8f')}
  else if(k==='import'){var v=m.querySelector('#save-text').value.trim();if(!v)return;
   try{if(E().importSave)E().importSave(v);else{S().run=JSON.parse(v).run}
    toast('Save imported successfully','scroll','#6fbf8f');closeModal();go(run()?'map':'title')}
   catch(e){toast('Import failed: invalid save text','scroll','#d94d58')}}
  else if(k==='wipe')confirmBox('Delete this adventure?','Your current adventure will be deleted; career records will be kept.',function(){
   try{E().clearRun&&E().clearRun()}catch(e){}S().run=null;S().battle=null;closeAllModals();go('title')});
  else{settings={lang:settings.lang,music:70,sfx:80,mute:false,speed:1,confirmEnd:true,shake:true,tips:true,uiScale:1};
   saveSettings();closeModal();openSettings()}}})}
function openPause(){var r=run();
 var m=openModal(t('pause'),
 '<div style="display:flex;flex-direction:column;gap:9px;max-width:380px;margin:auto">'+
 '<button class="btn primary" data-pause="resume">'+icon('play')+'Continue</button>'+
 (r?'<button class="btn" data-pause="map">'+icon('map')+t('map')+'</button>'+
     '<button class="btn" data-pause="deck">'+icon('deck')+t('deck')+'</button>'+
     '<button class="btn" data-pause="save">'+icon('scroll')+'Save and Return to Main Menu</button>':'')+
 '<button class="btn" data-pause="settings">'+icon('gear')+t('settings')+'</button>'+
 '<button class="btn" data-pause="howto">'+icon('book')+t('howto')+'</button>'+
 '<button class="btn red" data-pause="abandon">'+icon('skull')+'Abandon Run</button></div>');
 $all('[data-pause]',m).forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-pause');
  closeModal();
  if(k==='map')go('map');else if(k==='deck'&&run())openDeckBrowser(t('master'),run().deck);
  else if(k==='save'){try{E().saveRun&&E().saveRun()}catch(e){}toast('Saved','scroll','#6fbf8f');go('title')}
  else if(k==='settings')openSettings();else if(k==='howto')go('howto');
  else if(k==='abandon')confirmBox('Abandon this run?','This run will be settled as a defeat and recorded in history.',function(){
   try{E().finishRun&&E().finishRun(false)}catch(e){}go('result',{win:false})})}})}
/* ---------- common actions ---------- */
function bindCommon(){
 $all('[data-act]').forEach(function(el){if(el._act)return;el._act=true;
  el.addEventListener('click',function(){handleAct(el.getAttribute('data-act'),el)})});
 $all('[data-relic]').forEach(function(el){if(el._rel)return;el._rel=true;
  el.addEventListener('click',function(){var d=relicDefOf(el.getAttribute('data-relic'));if(!d)return;
   openModal((d.name||'')+' · '+(d.cn||''),
    '<div style="text-align:center"><div class="ic" style="width:140px;height:140px;margin:auto">'+art('relicIcon','',d)+'</div>'+
    '<p style="line-height:1.65;margin:9px 0">'+esc(d.desc||'')+'</p><p style="color:var(--mut)"><i>'+esc(d.flavor||'')+'</i></p></div>')})});
 bindCardDetail(app)}
function handleAct(act,el){var r=run(),b=battle();snd('click');
 switch(act){
  case 'backTitle':go('title');break;
  case 'again':go('char');break;
  case 'toMap':if(view==='reward')finishReward();else{try{E().leaveRoom&&E().leaveRoom()}catch(e){}go('map')}break;
  case 'startRun':startRunWith({});break;
  case 'startDaily':{var seed=null;try{seed=E().dailySeed&&E().dailySeed()}catch(e){}
   var chars=arr(D().chars);var today=new Date();
   var fixed=chars[(today.getFullYear()*372+today.getMonth()*31+today.getDate())%Math.max(1,chars.length)];
   startRunWith({charId:fixed&&fixed.id,seed:seed,daily:true,difficulty:1});break}
  case 'startCustom':customOpts.seed=($('#custom-seed')||{}).value||'';
   customOpts.energyBonus=+(($('#custom-energy')||{}).value||0);
   customOpts.eventRate=+(($('#custom-event')||{}).value||1);
   customOpts.eliteRate=+(($('#custom-elite')||{}).value||1);
   customOpts.ascension=+(($('#custom-asc')||{}).value||0);
   startRunWith({charId:customOpts.charId,seed:customOpts.seed||undefined,
    difficulty:customOpts.difficulty,custom:Object.assign({},customOpts)});break;
  case 'ascStart':go('char');break;
  case 'mute':settings.mute=!settings.mute;saveSettings();render();break;
  case 'lang':settings.lang='en';saveSettings();render();break;
  case 'settings':openSettings();break;
  case 'pause':openPause();break;
  case 'endTurn':endTurnUI();break;
  case 'speed':settings.speed=settings.speed>=2?0.5:settings.speed*1.5;saveSettings();render();break;
  case 'cancelTarget':selHand=-1;if(b)b.selectedTarget=null;render();break;
  case 'toggleTips':settings.tips=!settings.tips;saveSettings();render();break;
  case 'keys':openModal('Hotkeys','<div class="grid cols2">'+
    [['1–9 / 0','Select / play a card from hand (0 = 10th card)'],['Tab','Switch Attack Target'],['Enter','Confirm Play'],
     ['E / Space','End Turn'],['M','Open Map'],['D','Open Deck'],['R','Relic Collection'],['P','Potion Management'],
     ['C','Constellation Codex'],['B','Monster Codex'],['L','Battle Log Filter'],['H','How to Play'],
     ['Esc','Close Window / Pause / Cancel Targeting'],['Drag','Drag attack cards onto enemies; drag potions onto the battlefield'],
     ['Scroll Wheel','Scroll over your hand to select cards; scroll on the map to zoom'],['Double-click an Attack card','Auto-attack the first enemy']].map(function(x){
      return '<div class="mini-row"><span class="chip"><b>'+x[0]+'</b></span><span>'+x[1]+'</span></div>'}).join('')+'</div>');break;
  case 'battleHelp':go('howto');break;
  case 'startTutorial':tutActive=true;tutStep=0;
   if(!run()){selChar=selChar||'dawn';startRunWith({charId:selChar,seed:20261212});
    setTimeout(function(){var av=[];try{av=E().availableNodes()}catch(e){}
     if(av&&av[0])enterNodeUI(av[0].id)},800)}
   else if(battle()&&!battle().over)go('battle');
   else{var av2=[];try{av2=E().availableNodes()}catch(e){}
    if(av2&&av2[0])enterNodeUI(av2[0].id);else go('map')}
   toast('Interactive tutorial started — follow the card at the bottom left','star','#f4ce83');break;
  case 'openMap':if(r)openModal(t('map'),'').querySelector('.modal-body').innerHTML=
    '<p style="text-align:center;color:#e5d7be">View the full map on the exploration screen.</p>'+
    '<div style="text-align:center;margin-top:10px"><button class="btn primary" onclick="document.querySelectorAll(\'.modal-back\').forEach(function(x){x.remove()});window.__arGoMap&&window.__arGoMap()">Go to Map</button></div>';
   break;
  case 'openDeck':if(r)openDeckBrowser(t('master')+' · '+arr(r.deck).length+' cards',r.deck);break;
  case 'openRelics':codexSel=null;go('relics');break;
  case 'openAtlas':go('atlas');break;
  case 'openChronicle':go('chronicle');break;
  case 'openHistory':go('history');break;
  case 'openPotions':if(r){var m=openModal(t('potions'),
    '<div style="display:flex;gap:13px;justify-content:center;padding:8px">'+
    Array.from({length:r.potionCap||3}).map(function(_,i){
     var d=potionDefOf(arr(r.potions)[i]);
     return '<div style="text-align:center;width:130px">'+potionBtn(arr(r.potions)[i],i)+
     '<div style="margin-top:5px"><b style="color:#f0e4cc">'+esc(d?(d.name||d.cn):'Empty slot')+'</b><br><small style="color:#e5d7be">'+
     esc(d?(d.desc||''):'Obtainable from battle rewards / shops / alchemy')+'</small></div></div>'}).join('')+'</div>');
    bindPotionButtons(m);bindTips(m)}break;
  case 'charDetail':{var ch=charDefOf(r?r.charId:selChar);
   openModal((ch.name||'')+' · '+(ch.cn||''),
    '<div style="display:grid;grid-template-columns:260px 1fr;gap:16px"><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden">'+
    heroFig(ch.id)+'</div><div><p style="line-height:1.7">'+esc(ch.story||ch.desc||'')+'</p>'+
    '<div class="kv"><span>Passive</span><b style="max-width:66%;text-align:right">'+esc(ch.passive||'')+'</b></div>'+
    '<div class="kv"><span>Recommended Build</span><b>'+esc(arr(ch.builds).join(' / '))+'</b></div>'+
    (r&&r.stats?'<div class="kv"><span>Run Stats</span><b>Damage '+(r.stats.damageDealt||0)+' · Resonance '+(r.stats.resonances||0)+'</b></div>':'')+
    '</div></div>',true);break}
  case 'hpLog':openModal('Health History','<div class="log" style="max-height:50vh">'+
    arr(b&&b.log).filter(function(x){return /damage|heal|HP|hurt/i.test(typeof x==='string'?x:x.text||'')})
     .map(function(x){return '<div>'+esc(typeof x==='string'?x:x.text)+'</div>'}).join('')+
    (b?'':'<div>Current Health '+(r?r.hp+'/'+r.maxHp:'—')+'</div>')+'</div>');break;
  case 'goldLog':openModal('Gold Ledger','<div class="log" style="max-height:50vh">'+
    arr(r&&r.chronicle).filter(function(x){return /gold|buy|bought|shop/i.test(x.text||x)})
     .map(function(x){return '<div>'+esc(x.text||x)+'</div>'}).join('')+
    '<div>Current Gold '+(r?num(r.gold):0)+' 🪙</div></div>');break;
  case 'chapterInfo':{var chap=chapterDef(r?r.chapter||0:0);
   openModal((chap.name||'')+' · '+(chap.cn||''),
    '<div style="height:240px;border:1px solid var(--bronze);border-radius:9px;overflow:hidden;position:relative;margin-bottom:11px">'+
    sceneBg(r?r.chapter||0:0,false,1)+'</div><p style="line-height:1.75">'+esc(chap.desc||chap.story||'')+'</p>');break}
  case 'roomInfo':openModal('Current Room','<p style="line-height:1.7">Chapter '+((r?r.chapter||0:0)+1)+' · Room '+
    ((r?num(r.floor):0)+1)+' · '+esc(r&&r.roomLabel||'')+'<br>Seed '+esc(String(r&&r.seed))+'</p>');break;
  case 'diffInfo':{var diff=arr(D().difficulties)[r?r.difficulty||0:1]||{};
   openModal('Difficulty Modifiers','<p style="line-height:1.75"><b style="color:var(--gold)">'+esc(diff.name||diff.cn||'Standard')+
    '</b>'+(r&&r.ascension?' · Ascension '+r.ascension:'')+'<br>'+esc(diff.desc||'')+'</p>');break}
  case 'seedInfo':{var seed=r?String(r.seed):'—';
   try{navigator.clipboard&&navigator.clipboard.writeText(seed)}catch(e){}
   toast('Seed copied: '+esc(seed),'seed','#f4ce83');break}
  case 'orinReveal':arr(r&&r.map&&r.map.nodes).forEach(function(n){n.revealed=true});
   toast('Orin revealed all nodes 👁','eye','#d9c49a');render();break;
  case 'skipReward':finishReward();break;
  case 'claimGold':{var rg=null;try{rg=E().claimRewardGold&&E().claimRewardGold()}catch(e){}
   if(rg&&rg.ok===false)toast(esc(rg.reason||''),'coin','#d94d58');else snd('coin');render();break}
  case 'claimPotion':{var rp=null;try{rp=E().claimRewardPotion&&E().claimRewardPotion()}catch(e){}
   if(rp&&rp.ok===false)toast(esc(rp.reason||'Potion slots full'),'potion','#d94d58');else snd('potion');render();break}
 }}
window.__arGoMap=function(){modalStack=[];go('map')};
/* keyboard + clock */
document.addEventListener('keydown',function(e){
 var tag=(e.target&&e.target.tagName)||'';
 if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
 if(e.key==='Escape'){if(modalStack.length)closeModal();
  else if(selHand>=0){selHand=-1;render()}
  else if(view==='battle'||view==='map')openPause();return}
 if(modalStack.length)return;
 var b=battle(),k=e.key.toLowerCase();
 if(view==='battle'&&b&&!b.over){
  if(/^[0-9]$/.test(e.key)){var idx=e.key==='0'?9:+e.key-1;var inst=arr(b.hand)[idx];if(!inst)return;
   var def=cardDefOf(inst);
   if(def&&def.target==='enemy'){selHand=idx;render()}else tryPlayCard(idx,null);return}
  if(e.key==='Tab'){e.preventDefault();
   var foes=arr(b.enemies).filter(function(x){return x.hp>0});if(!foes.length)return;
   var cur=foes.map(function(x){return x.uid}).indexOf(b.selectedTarget);
   b.selectedTarget=foes[(cur+1)%foes.length].uid;snd('click');render();return}
  if(e.key==='Enter'){e.preventDefault();
   if(selHand>=0){var foes2=arr(b.enemies).filter(function(x){return x.hp>0});
    var tgt=foes2.filter(function(x){return x.uid===b.selectedTarget})[0]||foes2[0];
    tryPlayCard(selHand,tgt?tgt.uid:null)}
   return}
  if(k==='e'||e.key===' '){e.preventDefault();endTurnUI();return}
  if(k==='l'){var order=['all','dmg','status','relic'];
   logFilter=order[(order.indexOf(logFilter)+1)%order.length];
   toast('Battle Log Filter: '+({all:'All',dmg:'Damage',status:'Status',relic:'Relic'}[logFilter]),'scroll','#f2d38a');
   render();return}}
 if(!run()&&['m','d','r','p'].indexOf(k)>=0)return;
 if(k==='m'&&view!=='map')go('map');
 else if(k==='d')openDeckBrowser(t('master'),run().deck);
 else if(k==='r')handleAct('openRelics');
 else if(k==='p')handleAct('openPotions');
 else if(k==='c')go('atlas');
 else if(k==='b')go('bestiary');
 else if(k==='h')go('howto')});
setInterval(function(){$all('[data-clock]').forEach(function(el){el.textContent=fmtTime(runSeconds())})},1000);
document.addEventListener('pointerdown',function(){if(AR.Audio&&AR.Audio.init)try{AR.Audio.init()}catch(e){}},{once:true});
/* ---------- init / screenshot mode ---------- */
function init(){try{E().init&&E().init()}catch(e){}
 saveSettings();applyUiScale();
 var q=new URLSearchParams(location.search);var shot=q.get('shot');
 if(shot){var seed=q.get('seed')||'1';
  var growth=parseInt(q.get('growth')||'',10);
  var shotRelics=parseInt(q.get('relics')||'',10);
  if(shot==='maptut')mapTutForce=true;
  else try{localStorage.setItem('ar_map_tut_done','1')}catch(e){} /* shots stay clean */
  try{E().shotSetup&&E().shotSetup(shot==='maptut'?'map':shot,seed,
   {growth:isFinite(growth)?growth:0,relics:isFinite(shotRelics)?shotRelics:0})}catch(e){}
  var map={title:'title',battle:'battle',map:'map',maptut:'map',char:'char',shop:'shop',event:'event',boss:'battle',
   resonance:'battle',camp:'camp',reward:'reward',codex:'cards',cards:'cards',achievements:'ach',ach:'ach'};
  /* round6 freeze frames: ?shot=resonance&reso=<id> swaps the held FX
     before first render so only one silhouette shows */
  var resoId=q.get('reso');
  if(shot==='resonance'&&resoId&&battle()){
   var rdef=byId(D().resonances,resoId);
   if(rdef){battle().fxQueue=[{kind:'resonance',target:'player',amount:1,text:rdef.cn,
     meta:{id:rdef.id,name:rdef.name,cn:rdef.cn,text:rdef.desc||rdef.text,
      combo:rdef.combo,rare:resoId==='eclipse'||resoId==='supernova'}}];
    battle().fxHold=true}}
  go(map[shot]||'title');
  if(shot==='boss'&&battle())render()
  /* ?shot=title&ach=1 holds the achievement-unlock banner */
  if(q.get('ach')){var adef=arr(D().achievements)[0];if(adef)showAchUnlock(adef,true)}
  return}
 go('title')}
AR.UI={go:go,render:render,toast:toast,openModal:openModal,settings:settings};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
