/* ASTRAL REQUIEM — UI layer. Renders every screen from AR.S; all buttons call
   AR.Engine (guarded) or mutate run state for real. Graphics-first: every
   name is paired with drawn art (hero/enemy/npc/card/relic/potion/scene). */
(function(){
'use strict';
var AR=window.AR=window.AR||{};
var app=document.getElementById('app');
function D(){return AR.DATA||{}}
function E(){return AR.Engine||{}}
function S(){return AR.S||(AR.S={screen:'title',meta:{},run:null,battle:null,shop:null,event:null,reward:null,pending:null})}
function arr(x){return Array.isArray(x)?x:[]}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(sel,root){return (root||document).querySelector(sel)}
function $all(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}
function byId(list,id){return arr(list).filter(function(x){return x&&(x.id===id)})[0]||null}
function num(v,d){return (typeof v==='number'&&isFinite(v))?v:(d||0)}
/* ---------- settings / language ---------- */
var settings={lang:'zh',music:70,sfx:80,mute:false,speed:1,confirmEnd:true,shake:true,tips:true,uiScale:1};
try{var saved=JSON.parse(localStorage.getItem('ar_settings')||'null');if(saved)for(var k in saved)settings[k]=saved[k];}catch(e){}
function applyUiScale(){try{var z=settings.uiScale||1;app.style.zoom=z;document.documentElement.style.setProperty('--uiscale',z)}catch(e){}}
function saveSettings(){applyUiScale();try{localStorage.setItem('ar_settings',JSON.stringify(settings))}catch(e){}
 if(AR.Audio){try{AR.Audio.setVolume&&AR.Audio.setVolume(settings.music/100,settings.sfx/100);AR.Audio.mute&&AR.Audio.mute(settings.mute)}catch(e){}}}
var L={
 zh:{newRun:'新冒险',cont:'继续冒险',archive:'角色档案',cards:'卡牌图鉴',relics:'遗物收藏',bestiary:'怪物图鉴',atlas:'星轨图鉴',
  ach:'成就',history:'历史战绩',daily:'每日挑战',custom:'自定义冒险',asc:'进阶难度',stats:'生涯统计',settings:'设置',
  howto:'玩法教程',chronicle:'世界纪事',credits:'制作信息',back:'返回',start:'开始冒险',map:'地图',deck:'牌组',endTurn:'结束回合',
  hp:'生命',gold:'金币',chapter:'章节',room:'房间',difficulty:'难度',seed:'种子',time:'时间',pause:'暂停',turn:'回合',
  draw:'抽牌堆',discard:'弃牌堆',exhaust:'消耗堆',master:'完整牌组',energy:'能量',block:'护盾',intent:'敌方意图',
  resonance:'星轨共鸣',log:'战斗记录',bstats:'战斗统计',tactics:'战术情报',profile:'角色档案',vault:'遗物保险库',
  build:'构筑分析',status:'状态效果',objectives:'本局目标',chron:'冒险纪事',potions:'药剂',choose:'选择',skip:'跳过',
  leave:'离开',buy:'购买',sold:'已售罄',confirm:'确认',cancel:'取消',close:'关闭',victory:'胜利',defeat:'败北',
  reward:'战斗奖励',shop:'星辰收藏商店',camp:'营地',event:'事件',treasure:'宝箱',continue:'继续前进',again:'再来一局',menu:'回主菜单'},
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
function t(key){return (L[settings.lang]||L.zh)[key]||L.zh[key]||key}
function bi(en,cn){return settings.lang==='en'?esc(en||cn||''):esc(cn||en||'')}
function nameOf(def){if(!def)return'?';return settings.lang==='en'?(def.name||def.cn||def.id):(def.cn||def.name||def.id)}
function subName(def){if(!def)return'';return settings.lang==='en'?(def.cn||''):(def.name||'')}
var ATTR={solar:{cn:'太阳',en:'Solar',c:'#e9a847'},lunar:{cn:'月亮',en:'Lunar',c:'#79c8f2'},void:{cn:'虚空',en:'Void',c:'#a16deb'},
 nature:{cn:'自然',en:'Nature',c:'#5ecf9b'},astral:{cn:'星灵',en:'Astral',c:'#e2e6ff'},wild:{cn:'万能',en:'Wild',c:'#f2d38a'},none:{cn:'无',en:'None',c:'#8b94a8'}};
var CLS={dawn:{cn:'晨曦守卫',en:'Dawn Sentinel',c:'#e9a847'},lunar:{cn:'月影织者',en:'Lunar Weaver',c:'#79c8f2'},
 void:{cn:'虚渊使徒',en:'Void Harbinger',c:'#a16deb'},verdant:{cn:'翠星先知',en:'Verdant Oracle',c:'#5ecf9b'},common:{cn:'通用',en:'Common',c:'#c8d6ea'}};
var RAR={starter:'初始',common:'普通',uncommon:'优秀',rare:'稀有',legendary:'传说',corrupted:'污染'};
var TYPE={attack:'攻击',skill:'技能',power:'持续',status:'状态',curse:'诅咒',summon:'召唤',ritual:'仪式'};
var RES={resolve:{cn:'决意',c:'#e9a847'},echo:{cn:'回响',c:'#79c8f2'},entropy:{cn:'熵值',c:'#a16deb'},seed:{cn:'种子',c:'#5ecf9b'}};
/* ---------- art guards ---------- */
function art(fn,fallback){try{var r=AR.Art&&AR.Art[fn]&&AR.Art[fn].apply(null,[].slice.call(arguments,2));
 if(r)return r}catch(e){}return fallback||''}
var ICON_ALIAS={gear:'settings',chapter:'gate',room:'door',chart:'compass',target:'eye',hero:'wing',
 play:'arrow',home:'tent',undo:'arrow',hammer:'anvil',seed:'leaf',void:'orbit'};
function icon(name,color){return '<span class="ic">'+art('icon','<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="'+(color||'#e5c98a')+'"/></svg>',ICON_ALIAS[name]||name,color)+'</span>'}
function achIcon(a,done){return '<span class="ic ach-ic">'+art('achievementIcon','<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#e5c98a"/></svg>',a,!!done)+'</span>'}
function attrIcon(a){var m=ATTR[a]||ATTR.none;return '<span class="ic" style="color:'+m.c+'">'+
 art('attrIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="'+m.c+'" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="'+m.c+'"/></svg>',a)+'</span>'}
function sceneBg(ch,boss,phase){return '<div class="scene-bg">'+art('scene',
 '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><rect width="1600" height="900" fill="#10182b"/><circle cx="1180" cy="210" r="150" fill="#e5c98a" opacity=".5"/></svg>',
 ch||0,!!boss,phase||1)+'</div><div class="stars">'+stars(70)+'</div>'}
function stars(n){var s='';for(var i=0;i<n;i++){var x=(i*137.5)%100,y=(i*89.3)%100,r=1+(i%3)*0.8;
 s+='<i style="left:'+x+'%;top:'+y+'%;width:'+r+'px;height:'+r+'px;animation-delay:'+(i%7*0.45)+'s"></i>'}return s}
function heroFig(charId,stage){var r=run();
 if(stage==null&&r&&r.charId===charId)stage=r.growthStage;
 stage=Math.max(1,Math.min(4,num(stage,1)));
 return art('hero','<svg viewBox="0 0 200 260"><circle cx="100" cy="70" r="34" fill="#e5c98a"/><path d="M40 260 L70 120 L130 120 L160 260Z" fill="#33406b"/></svg>',charId,stage)}
function enemyFig(def,boss,phase){return art('enemy','<svg viewBox="0 0 200 220"><circle cx="100" cy="90" r="55" fill="#4b2f7d"/><circle cx="82" cy="80" r="9" fill="#ea626d"/><circle cx="118" cy="80" r="9" fill="#ea626d"/></svg>',def,{boss:!!boss,phase:phase||1})}
function npcFig(def){return art('npc','<svg viewBox="0 0 200 260"><circle cx="100" cy="66" r="32" fill="#c8d6ea"/><path d="M45 260 L75 115 L125 115 L155 260Z" fill="#274b78"/></svg>',def)}
function snd(name){if(AR.Audio&&AR.Audio.play){try{AR.Audio.play(name)}catch(e){}}}
function music(ch,boss){if(AR.Audio&&AR.Audio.music){try{AR.Audio.music(ch,boss)}catch(e){}}}
/* ---------- toast / modal / tooltip / confirm ---------- */
function toast(msg,ic,color){var root=document.getElementById('toast-root');if(!root)return;
 var d=document.createElement('div');d.className='toast';d.innerHTML=icon(ic||'star',color||'#e5c98a')+'<span>'+msg+'</span>';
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
 if(!tx&&def.fx)tx=def.fx.map(fxText).join('；');
 return esc(tx||'').replace(/(\d+)/g,'<b>$1</b>')}
function fxText(f){if(!f)return'';var m={dmg:'造成'+f.n+'伤害'+(f.hits>1?'×'+f.hits:''),block:'获得'+f.n+'护盾',
 draw:'抽'+f.n+'张牌',energy:'获得'+f.n+'能量',heal:'回复'+f.n+'生命',loseHp:'损失'+f.n+'生命',
 status:'施加'+f.n+'层'+statusName(f.s),resource:'获得'+f.n+(RES[f.r]?RES[f.r].cn:f.r),gold:'获得'+f.n+'金币',
 cleanse:'移除负面状态',summon:'召唤星灵',exhaustRandom:'消耗随机手牌',discardRandom:'弃随机手牌',
 retrieveDiscard:'回收弃牌',searchDraw:'检索抽牌堆',retain:'保留',costReduceNext:'下一张牌费用-1'};
 return m[f.k]||f.k}
function statusDef(id){var st=D().statuses;if(Array.isArray(st))return byId(st,id);return st&&st[id]}
function statusName(id){var d=statusDef(id);return d?nameOf(d):id}
function statusChip(id,n){var d=statusDef(id)||{};var c=d.color||'#a7b8cd';
 return '<span class="status-chip" style="color:'+c+';border-color:'+c+'"'+
  tipAttr('<b>'+esc(nameOf(d)||id)+'</b> ×'+n+'<br>'+esc(d.desc||d.text||''))+'><span class="ic">'+
  art('statusIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="'+c+'" opacity=".85"/></svg>',id)+
  '</span>'+esc(nameOf(d)||id)+' '+n+'</span>'}
function statusChips(map){var keys=Object.keys(map||{}).filter(function(k){return map[k]});
 if(!keys.length)return '<span style="color:var(--mut);font-size:11px">— 无状态 —</span>';
 return keys.map(function(k){return statusChip(k,map[k])}).join('')}
function relicDefOf(r){return (r&&r.name)?r:byId(D().relics,r&&r.id||r)}
function potionDefOf(p){return (p&&p.name)?p:byId(D().potions,p&&p.id||p)}
function charDefOf(id){return byId(D().chars,id)||arr(D().chars)[0]||{id:'dawn',name:'Dawn Sentinel',cn:'晨曦守卫',hp:80}}
function chapterDef(i){return arr(D().chapters)[i]||{name:'Chapter '+(i+1),cn:'第'+(i+1)+'章'}}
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
 var KWC={exhaust:'消耗',retain:'保留',unplayable:'不可打出',ethereal:'虚无',innate:'固有'};
 var kw=arr(def.kw).map(function(k){return '<span class="kw">'+esc(KWC[k]||k)+'</span>'}).join(' ');
 return '<div class="'+cls+'" '+(opt.attrs||'')+tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+
   esc((up?(def.upText||def.text):def.text)||'')+'<br><i>'+esc(def.flavor||'')+'</i>')+'>'+
  (up?'<div class="upflag">★ 升级</div>':'')+
  (def.type==='ritual'?'<div class="ritual-crown" title="仪式卡：打出后离战斗循环">'+icon('crown','#ffd98a')+'</div>':'')+
  '<div class="inner"><div class="chead"><div class="cost">'+cost+'</div>'+
  '<div class="cname" title="'+esc(def.name||'')+' '+esc(def.cn||'')+'"><b>'+esc(def.cn||def.name||def.id)+'</b><small>'+esc(def.name||'')+'</small></div>'+
  '<div class="attr" style="color:'+a.c+'">'+attrIcon(def.attr)+'</div></div>'+
  '<div class="art">'+art('cardArt','<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#232e4f"/><circle cx="100" cy="60" r="34" fill="'+a.c+'" opacity=".8"/></svg>',def)+'</div>'+
  '<div class="ctype">'+(TYPE[def.type]||def.type||'')+' · '+(RAR[def.rarity]||def.rarity||'')+' · '+(CLS[def.cls]?CLS[def.cls].cn:'')+'</div>'+
  '<div class="ctext">'+cardText(def,up)+(kw?'<br>'+kw:'')+'</div>'+
  '<div class="cfoot"><span>'+icon(def.type==='attack'?'sword':def.type==='ritual'?'crown':def.type==='power'?'star':def.type==='summon'?'leaf':'scroll',a.c)+' '+(TYPE[def.type]||'')+'</span><span style="color:'+a.c+'">◆ '+a.cn+'属性</span></div>'+
  '</div></div>'}
function relicCell(r){var def=relicDefOf(r);if(!def)return'';
 var used=r&&r.used,avail=r&&r.available;
 return '<button class="relic-cell'+(r&&r.flash?' flash':'')+'" data-relic="'+esc(def.id)+'"'+
  tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+esc(def.desc||def.text||'')+'<br><i>'+esc(def.flavor||'')+'</i>'+
   (r&&r.count!=null?'<br>触发 '+r.count+' 次':''))+
  '>'+art('relicIcon','<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#e5c98a"/></svg>',def)+
  '<small>'+esc(def.cn||def.name||'')+'</small>'+
  (avail&&!used?'<span class="dot"></span>':'')+'</button>'}
function potionBtn(p,i,cls){var def=potionDefOf(p);
 if(!def)return '<button class="'+(cls||'potion-slot')+' empty" disabled'+tipAttr('空药剂槽')+'>'+
  art('potionIcon','<svg viewBox="0 0 48 48"><path d="M20 6h8v10l7 10v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V26l7-10z" fill="#33406b"/></svg>',null)+'</button>';
 return '<button class="'+(cls||'potion-slot')+'" data-potion="'+i+'" draggable="true"'+
  tipAttr('<b>'+esc(def.name||'')+' '+esc(def.cn||'')+'</b><br>'+esc(def.desc||def.text||'')+'<br>点击确认使用 · 或拖到战场/敌人身上')+
  '>'+art('potionIcon','<svg viewBox="0 0 48 48"><path d="M20 6h8v10l7 10v14a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V26l7-10z" fill="#62a6ed"/></svg>',def)+'</button>'}
function hpBar(hp,max,block){var pct=max?Math.max(0,Math.min(100,hp/max*100)):0;
 return '<div class="bar hp"><i style="width:'+pct+'%"></i><span>'+hp+' / '+max+
  (block?'　🛡'+block:'')+'</span></div>'}
var GROWTH_CN=['','缚星者','星辉渐盛','王座回响','星辰充盈'];
var GROWTH_C=['','#a7b8cd','#5ecf9b','#e9a847','#e2e6ff'];
function growthBadge(compact){var r=run()||{};var st=Math.max(1,Math.min(4,num(r.growthStage,1)));
 var label=(r.growth&&r.growth.label)||GROWTH_CN[st];
 var pips='';for(var i=1;i<=4;i++)pips+='<i class="'+(i<=st?'on':'')+'"></i>';
 return '<span class="growth-badge g'+st+'" style="--gc:'+GROWTH_C[st]+'"'+
  tipAttr('<b>星辰成长 · 阶段 '+st+'「'+esc(label)+'」</b><br>遗物≥4 进阶段2 · 击败章节Boss 进阶段3 · 进入第四章 进阶段4')+'>'+
  icon('star',GROWTH_C[st])+'<span class="gb-pips">'+pips+'</span>'+
  (compact?'':'<b>阶段'+st+' '+esc(label)+'</b>')+'</span>'}
function panelTitle(icName,title,color,extra){return '<div class="ptitle">'+icon(icName,color||'#e5c98a')+
 '<span>'+esc(title)+'</span><span class="sp"></span>'+(extra||'')+'</div>'}
/* top HUD shared by battle/map */
function topBar(inBattle){var r=run()||{};var ch=charDefOf(r.charId);var chap=chapterDef(r.chapter||0);
 var diff=byId(D().difficulties,r.difficulty)||arr(D().difficulties)[r.difficulty||0]||{};
 function hud(icName,lab,val,act,cls,tip){return '<button class="hud '+(cls||'')+'" data-act="'+act+'"'+(tip?tipAttr(tip):'')+'>'+
  icon(icName)+'<span><span class="lab">'+lab+'</span><span class="val">'+val+'</span></span></button>'}
 return '<div class="topbar">'+
  '<button class="hud" data-act="pause"'+tipAttr('暂停菜单 (Esc)')+'><span class="ic" style="width:30px;height:30px">'+
   art('logo','<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#e5c98a" stroke-width="3"/></svg>')+'</span></button>'+
  '<button class="hud" data-act="charDetail"'+tipAttr('<b>'+esc(ch.name||'')+'</b><br>'+esc(ch.story||ch.desc||''))+
   '><span class="ava">'+heroFig(ch.id)+'</span><span><span class="lab">'+esc(ch.cn||'')+'</span><span class="val">'+esc(ch.name||'')+'</span></span></button>'+
  hud('heart',t('hp'),'<b>'+num(r.hp)+'</b>/'+num(r.maxHp),'hpLog','hp','生命 · 点击看伤害/治疗记录')+
  hud('coin',t('gold'),'<b>'+num(r.gold)+'</b>','goldLog','gold','金币 · 点击看经济记录')+
  hud('chapter',t('chapter'),esc(chap.cn||chap.name||''),'chapterInfo','','章节背景与进度')+
  hud('room',t('room'),num(r.floor)+' · '+esc(r.roomLabel||''),'roomInfo','','当前房间详情')+
  hud('map',t('map'),'M','openMap','','打开完整地图 (M)')+
  hud('deck',t('deck'),arr(r.deck).length,'openDeck','','牌组浏览器 (D)')+
  hud('relic',t('relics'),arr(r.relics).length,'openRelics','','遗物收藏')+
  hud('potion',t('potions'),arr(r.potions).filter(Boolean).length+'/'+potionCap(r),'openPotions','','药剂管理')+
  hud('skull',t('difficulty'),esc(diff.cn||diff.name||'标准')+(r.ascension?' A'+r.ascension:''),'diffInfo','hide-narrow2','难度修正')+
  hud('seed',t('seed'),esc(String(r.seed==null?'—':r.seed)),'seedInfo','hide-narrow2','随机种子 · 点击复制')+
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
   '</b><br>第 '+((r.chapter||0)+1)+' / 4 章 · 房间 '+(num(r.floor)+1))+'>'+dots+
   '<span><span class="lab">远征进度</span><span class="val">第'+((r.chapter||0)+1)+'章 · 房'+(num(r.floor)+1)+'</span></span></button>';
 var objs=arr(r.objectives),obj=objs.filter(function(o){return !o.done})[0]||objs[0];
 var objHtml=obj?'<button class="hud hide-narrow" data-act="openChronicle"'+tipAttr('<b>本局目标</b><br>'+esc(obj.label||''))+'>'+
   icon(obj.icon||'target','#5ecf9b')+'<span><span class="lab">目标</span><span class="val">'+esc(obj.label||'')+
   ' <b>'+num(obj.cur!=null?obj.cur:obj.progress)+'/'+num(obj.max!=null?obj.max:obj.goal,1)+'</b></span></span></button>':'';
 if(inBattle&&b){
  var slots=arr(b.constellation);
  var mini='<button class="hud" data-act="openAtlas"'+tipAttr('<b>星轨共鸣</b><br>起源 / 运行 / 天顶三槽，填满触发 16 种共鸣')+
   '><span class="mini-slots">'+[0,1,2].map(function(i){var a=slots[i];var m=ATTR[a]||ATTR.none;
    return '<span class="mslot'+(a?' filled':'')+'" style="color:'+(a?m.c:'#626978')+';border-color:'+(a?m.c:'#87673d')+'">'+
     (a?attrIcon(a):'<span style="font-size:13px">✦</span>')+'</span>'}).join('')+'</span>'+
   '<span><span class="lab">星轨</span><span class="val">'+slots.length+' / 3</span></span></button>';
  var resKey=ch.resource,resVal=b.resource?num(b.resource[resKey]):0;
  var res=resKey?'<button class="hud hide-narrow" data-act="charDetail">'+
    icon('energy',RES[resKey]?RES[resKey].c:'#ffd98a')+'<span><span class="lab">职业资源</span><span class="val" style="color:'+
    (RES[resKey]?RES[resKey].c:'#fff')+'">'+(RES[resKey]?RES[resKey].cn:resKey)+' <b>'+resVal+'</b></span></span></button>':'';
  var turn='<span class="hud hide-narrow">'+icon('clock','#79c8f2')+
   '<span><span class="lab">回合</span><span class="val">第 '+(b.turn||1)+' 回合</span></span></span>';
  return '<span class="top-fill">'+mini+prog+objHtml+res+turn+'</span>'}
 var deckN=arr(r.deck).length,upN=arr(r.deck).filter(isUp).length;
 return '<span class="top-fill">'+prog+objHtml+
  '<button class="hud hide-narrow" data-act="openDeck">'+icon('deck','#79c8f2')+
  '<span><span class="lab">牌组</span><span class="val">'+deckN+' 张 · ★'+upN+'</span></span></button>'+
  '<button class="hud hide-narrow" data-act="openRelics">'+icon('relic','#e9a847')+
  '<span><span class="lab">遗物</span><span class="val">'+arr(r.relics).length+' 件</span></span></button></span>'}
/* reusable side panels (battle + map) */
function buildStats(){try{if(E().buildStats){var e=E().buildStats();return{total:e.total,byType:e.types||{},byAttr:e.attrs||{},byRar:e.rarities||{},avgCost:e.avgCost,upgraded:e.upgraded,tags:e.tags||[]}}}catch(e){}
 var r=run()||{},deck=arr(r.deck),byType={},byAttr={},byRar={},cost=0,up=0;
 deck.forEach(function(inst){var d=cardDefOf(inst);if(!d)return;
  byType[d.type]=(byType[d.type]||0)+1;byAttr[d.attr]=(byAttr[d.attr]||0)+1;
  byRar[d.rarity]=(byRar[d.rarity]||0)+1;cost+=num(d.cost);if(isUp(inst))up++});
 return {total:deck.length,byType:byType,byAttr:byAttr,byRar:byRar,avgCost:deck.length?(cost/deck.length).toFixed(2):0,upgraded:up,tags:[]}}
function buildPanel(){var st=buildStats();var total=Math.max(1,st.total);
 var types=[['attack','#ea626d','攻击'],['skill','#62a6ed','技能'],['power','#a16deb','持续'],['summon','#5ecf9b','召唤'],['curse','#7d3fd1','诅咒']];
 var acc=0,segs=types.map(function(x){var v=(st.byType&&st.byType[x[0]])||0;var p=v/total*100;
  var s=x[1]+' '+acc+'% '+(acc+p)+'%';acc+=p;return s}).join(',');
 var attrRows=['solar','lunar','void','nature','astral','wild'].map(function(a){var v=(st.byAttr&&st.byAttr[a])||0;
  return '<div class="attrbar">'+attrIcon(a)+'<span style="width:26px;color:'+ATTR[a].c+'">'+ATTR[a].cn+'</span>'+
  '<span class="track"><i style="width:'+(v/total*100)+'%;background:'+ATTR[a].c+'"></i></span><b>'+v+'</b></div>'}).join('');
 return '<div class="panel buildbox">'+panelTitle('chart',t('build'),'#79c8f2','<button data-act="openDeck">详情›</button>')+
  '<div style="display:flex;gap:8px;align-items:center;min-height:0">'+
  '<div class="donut" style="border-radius:50%;background:conic-gradient('+segs+');display:flex;align-items:center;justify-content:center">'+
  '<div style="width:40px;height:40px;border-radius:50%;background:#141b31;display:flex;flex-direction:column;align-items:center;justify-content:center">'+
  '<b style="color:var(--gold);font-size:15px;line-height:1">'+st.total+'</b><small style="font-size:9px;color:var(--mut)">张牌</small></div></div>'+
  '<div class="attrbars">'+attrRows+'</div></div>'+
  '<div class="build-chips" style="display:flex;flex-wrap:wrap;gap:3px;margin-top:4px">'+
  types.filter(function(x){return ['attack','skill','power'].indexOf(x[0])>=0||((st.byType&&st.byType[x[0]])||0)>0})
   .map(function(x){return '<span class="chip" style="border-color:'+x[1]+'"><i style="width:8px;height:8px;border-radius:2px;background:'+x[1]+';display:inline-block"></i>'+x[2]+' <b>'+((st.byType&&st.byType[x[0]])||0)+'</b></span>'}).join('')+
  '<span class="chip">均费 <b>'+st.avgCost+'</b></span><span class="chip">★升级 <b>'+st.upgraded+'</b></span>'+
  (types.filter(function(x){return ((st.byType&&st.byType[x[0]])||0)>0}).length<=3?
   arr(st.tags).slice(0,1).map(function(x){return '<span class="chip" style="border-color:#a16deb">'+esc(x)+'</span>'}).join(''):'')+
  '</div>'+(view==='battle'?'':'<div style="margin-top:auto;padding-top:6px;border-top:1px dashed rgba(135,103,61,.55)">'+
   [['starter','#7d8aa0','初始'],['common','#a37f47','普通'],['uncommon','#c8d6ea','优秀'],
    ['rare','#e5c98a','稀有'],['legendary','#f2d38a','传说'],['corrupted','#a16deb','污染']].map(function(x){
    var v=(st.byRar&&st.byRar[x[0]])||0;
    return '<div class="attrbar" style="margin-bottom:2.5px"><span style="width:30px;color:'+x[1]+'">'+x[2]+'</span>'+
     '<span class="track"><i style="width:'+(v/total*100)+'%;background:'+x[1]+'"></i></span><b>'+v+'</b></div>'}).join('')+
   '</div>')+'</div>'}
function objectivesPanel(){var r=run()||{};var objs=arr(r.objectives);
 if(!objs.length)objs=[{label:'触发星轨共鸣',cur:(r.stats&&r.stats.resonances)||0,max:10,icon:'star'},
  {label:'击败精英',cur:(r.stats&&r.stats.elites)||0,max:3,icon:'skull'},
  {label:'收集遗物',cur:arr(r.relics).length,max:5,icon:'relic'}];
 return '<div class="panel objbox">'+panelTitle('target',t('objectives'),'#5ecf9b')+
  objs.slice(0,3).map(function(o){var cur=num(o.cur!=null?o.cur:o.progress),max=num(o.max!=null?o.max:o.goal,1);
   var done=o.done||cur>=max;
   return '<div class="obj-row'+(done?' done':'')+'">'+icon(o.icon||'target',done?'#5ecf9b':'#e5c98a')+
   '<span style="flex:1">'+esc(o.label||o.name||'')+(o.reward?' <small style="color:var(--gold)">🪙'+esc(o.reward)+'</small>':'')+'</span>'+
   '<span class="bar xp" style="width:64px;flex:none"><i style="width:'+Math.min(100,cur/max*100)+'%"></i><span>'+cur+'/'+max+'</span></span></div>'}).join('')+
  chapterNodeStrip()+'</div>'}
function chapterNodeStrip(){var r=run()||{},nodes=arr(r.map&&r.map.nodes);
 if(!nodes.length)return'';
 var done=nodes.filter(function(n){return n.visited||n.done}).length;
 return '<div class="node-strip" style="margin-top:auto;padding-top:3px;border-top:1px dashed rgba(135,103,61,.55);display:flex;align-items:center;gap:3px;flex-wrap:wrap;font-size:10.5px;color:var(--mut)">'+
  icon('map','#ffd98a')+'<span>本章</span><b style="color:var(--gold)">'+done+'/'+nodes.length+'</b>'+
  nodes.map(function(n){
   var m=NODE[n.type]||NODE.battle,isDone=n.visited||n.done;
   return '<span title="'+m.cn+'" style="width:11px;height:11px;border-radius:50%;border:1.5px solid '+m.c+
    ';background:'+(isDone?m.c:'rgba(10,14,28,.7)')+';box-shadow:'+(isDone?'0 0 6px '+m.c:'none')+'"></span>'}).join('')+
  '</div>'}
function chroniclePanel(){var r=run()||{};var rows=arr(r.chronicle).slice(view==='battle'?-3:-6).reverse();
 if(!rows.length)rows=[{icon:'star',text:'缚星者踏入坠星圣域'}];
 var st=r.stats||{};
 return '<div class="panel chronbox">'+panelTitle('scroll',t('chron'),'#f28bb4','<button data-act="openChronicle">全部›</button>')+
  rows.map(function(x){return '<div class="chron-row">'+icon(x.icon||'star')+'<span>'+esc(x.text||x)+'</span></div>'}).join('')+
  '<div class="log-cats" style="margin-top:auto;padding-top:4px">'+
  [['sword','胜场',st.wins||0,'#ea626d'],['star','共鸣',st.resonances||0,'#e2e6ff'],
   ['skull','精英',st.elites||0,'#f28bb4'],['coin','金币',num(r.gold),'#ffd98a']].map(function(x){
   return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
  '</div></div>'}
function relicVaultPanel(){var r=run()||{};var rels=arr(r.relics);
 var slots=Math.max(view==='battle'?4:12,Math.ceil(rels.length/4)*4),cells=rels.map(relicCell).join('');
 for(var i=rels.length;i<slots;i++)
  cells+='<span class="relic-cell empty-slot"'+tipAttr('空遗物槽 — 精英、宝箱与 Boss 掉落遗物')+'>'+
   art('relicIcon','<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#87673d" stroke-dasharray="4 4"/></svg>',null)+
   '<small>待获得</small></span>';
 return '<div class="panel relicvault">'+panelTitle('relic',t('vault')+' · '+rels.length,'#e9a847','<button data-act="openRelics">收藏›</button>')+
  '<div class="relic-grid">'+cells+'</div></div>'}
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
   '<span class="chip">共 <b>'+list.length+'</b> 张</span>'+
   '<select data-f="sort"><option value="name">按名称</option><option value="cost">按费用</option><option value="rarity">按稀有度</option></select>'+
   '<select data-f="type"><option value="all">全部类型</option>'+Object.keys(TYPE).map(function(k){return '<option value="'+k+'">'+TYPE[k]+'</option>'}).join('')+'</select>'+
   '<select data-f="attr"><option value="all">全部属性</option>'+Object.keys(ATTR).map(function(k){return '<option value="'+k+'">'+ATTR[k].cn+'</option>'}).join('')+'</select>'+
   '<select data-f="up"><option value="all">升级不限</option><option value="up">已升级</option><option value="no">未升级</option></select>'+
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
   '<div><div style="text-align:center;color:var(--mut);margin-bottom:5px">基础</div>'+cardHTML(def,{size:'lg',up:false})+'</div>'+
   '<div style="align-self:center;font-size:30px;color:var(--gold)">➜</div>'+
   '<div><div style="text-align:center;color:#ffd98a;margin-bottom:5px">★ 升级后</div>'+cardHTML(def,{size:'lg',up:true})+'</div></div>'+
   '<p style="text-align:center;margin-top:12px;color:#cdd9ee"><i>'+esc(def.flavor||'')+'</i></p>')})});
 bindTips(root)}
/* ---------- view router ---------- */
var view='title',viewArg=null,selChar=null,selDiff=1,selBlessing=null,selAsc=0,customOpts={};
var logFilter='all',codexSel=null,codexFilter={};
function go(v,arg){view=v;viewArg=arg||null;S().screen=v;render()}
function render(){var fn=VIEWS[view]||VIEWS.title;app.innerHTML=fn();bindCommon();bindTips(app);
 if(VIEWS[view+'Bind'])VIEWS[view+'Bind']()}
var VIEWS={};
function shellHead(title,sub,right){return '<div class="shell-head"><button class="btn sm" data-act="backTitle">◀ '+t('back')+'</button>'+
 '<h2>'+esc(title)+'</h2><span class="sub">'+esc(sub||'')+'</span><span style="flex:1"></span>'+(right||'')+'</div>'}
function meta(){return S().meta||{}}
function metaStats(){var m=meta();return m.stats||m.career||{}}
/* ---------- title / main menu (17 entries) ---------- */
VIEWS.title=function(){var m=meta(),ms=metaStats(),hasSave=false;
 try{hasSave=!!(E().hasSave&&E().hasSave())||!!run()}catch(e){hasSave=!!run()}
 var chars=arr(D().chars);var achDone=Object.keys(m.achievements||{}).filter(function(k){return m.achievements[k]}).length;
 var menu=[['newRun','sword',t('newRun'),'New Expedition',1],['cont','play',t('cont'),'Continue',0,hasSave],
  ['archive','hero',t('archive'),'Character Archive'],['cards','deck',t('cards'),'Card Compendium'],
  ['relics','relic',t('relics'),'Relic Collection'],['bestiary','skull',t('bestiary'),'Bestiary'],
  ['atlas','star',t('atlas'),'Constellation Atlas'],['ach','trophy',t('ach'),'Achievements'],
  ['history','scroll',t('history'),'Run History'],['daily','sun',t('daily'),'Daily Challenge'],
  ['custom','gear',t('custom'),'Custom Expedition'],['asc','flame',t('asc'),'Ascension'],
  ['stats','chart',t('stats'),'Statistics'],['settings','gear',t('settings'),'Settings'],
  ['howto','book',t('howto'),'How to Play'],['chronicle','moon',t('chronicle'),'World Chronicle'],
  ['credits','heart',t('credits'),'Credits']];
 var last=arr(m.history)[0];
 var daily=null;try{daily=E().dailySeed&&E().dailySeed()}catch(e){}
 return '<div class="screen">'+sceneBg(3,true,2)+
 '<div class="title-wrap"><div class="title-left">'+
   '<div class="logo-box">'+art('logo','')+
  '<div class="game-sub">星 渊 挽 歌 · 破 碎 天 穹</div>'+
  '<div class="title-tagline">'+icon('star','#ffd98a')+' 七座王座 · 一次寂灭 · 十六共鸣 '+icon('moon','#79c8f2')+'</div></div>'+
  '<nav class="menu-grid" aria-label="main menu">'+menu.map(function(x,i){
   var palette=['#ffd98a','#5ecf9b','#e9a847','#79c8f2','#f2d38a','#ea626d','#e2e6ff','#ffd98a','#f28bb4',
    '#e9a847','#4fd8c8','#ea626d','#79c8f2','#a7b8cd','#5ecf9b','#a16deb','#f28bb4'];
   return '<button class="menu-btn'+(x[4]?' hero':'')+'" data-menu="'+x[0]+'"'+(x[0]==='cont'&&!hasSave?' disabled title="暂无存档"':'')+'>'+
   icon(x[1],palette[i%palette.length])+'<span class="mb-main"><b>'+esc(x[2])+'</b><small>'+esc(x[3])+(x[0]==='cont'&&!hasSave?' · 暂无存档':'')+'</small></span>'+
   '<span class="mb-art" style="color:'+palette[i%palette.length]+'">'+icon(x[1],palette[i%palette.length])+'</span></button>'}).join('')+
  '</nav></div>'+
  '<div class="title-mid"><div class="title-heroes">'+chars.slice(0,4).map(function(c){
   return '<div class="th"'+tipAttr('<b>'+esc(c.name||'')+' '+esc(c.cn||'')+'</b><br>'+esc(c.role||c.desc||''))+'>'+heroFig(c.id)+
   '<span class="th-name" style="border-color:'+((CLS[c.id]||{}).c||'#e5c98a')+'">'+esc(c.cn||c.name||'')+'</span></div>'}).join('')+'</div></div>'+
  '<div class="title-right">'+
   '<div class="panel">'+panelTitle('trophy','解锁进度 · 生涯 Lv.'+(m.level||1),'#ffd98a')+
    [['deck','卡牌图鉴',metaSetCount('cardsCollected')+'/'+arr(D().cards).length],
     ['relic','遗物收藏',metaSetCount('relicsFound')+'/'+arr(D().relics).length],
     ['skull','怪物图鉴',metaSetCount('enemiesSeen')+'/'+(arr(D().enemies).length+arr(D().bosses).length)],
     ['star','星轨共鸣',metaSetCount('resonanceTypes')+'/16'],
     ['trophy','成就',achDone+'/'+arr(D().achievements).length]].map(function(x){
      var p=x[2].split('/'),pct=+p[1]?Math.min(100,+p[0]/+p[1]*100):0;
      return '<div class="mini-row">'+icon(x[0])+'<span style="width:64px">'+x[1]+'</span>'+
      '<span class="bar xp" style="flex:1"><i style="width:'+pct+'%"></i><span>'+x[2]+'</span></span></div>'}).join('')+
    '<div class="hero-strip">'+chars.slice(0,4).map(function(c){
     return '<button class="hs" data-menu="archive"'+tipAttr('<b>'+esc(c.name||'')+' '+esc(c.cn||'')+'</b><br>'+esc(c.role||c.desc||''))+'>'+
      heroFig(c.id)+'<small style="color:'+((CLS[c.id]||{}).c||'#fff')+'">'+esc(c.cn||'')+'</small></button>'}).join('')+'</div></div>'+
   '<div class="panel">'+panelTitle('scroll','上一次冒险','#f28bb4')+
    (last?'<div class="mini-row">'+icon(last.win?'trophy':'skull',last.win?'#ffd98a':'#ea626d')+
      '<b>'+(last.win?'通关':'败北')+'</b><span>'+esc(last.charName||last.charId||'')+' · 第'+(last.chapter||1)+'章 · '+fmtTime(last.elapsed||last.seconds)+'</span></div>'+
      '<div class="mini-row">'+icon('deck')+'牌组 <b>'+(last.deckSize||'—')+'</b> 张 · 遗物 <b>'+(last.relics||0)+'</b> · 共鸣 <b>'+(last.resonances||0)+'</b> 次</div>'
     :'<div style="color:#cdd9ee;font-size:12.5px;line-height:1.55">尚无冒险记录。七座星辰王座已经破碎，缚星者——你的第一次远征将从坠星圣域开始。</div>')+
    '<div class="mini-row">'+icon('sun','#e9a847')+'<span>每日挑战种子 <b>'+esc(String(daily==null?'—':daily))+'</b> · 本地记录最佳 '+
      esc(String((m.dailyBest||{}).score||'—'))+'</span></div>'+
    '<div class="mini-row">'+icon('hero','#5ecf9b')+'<span>推荐角色 <b>'+esc((chars[0]&&chars[0].cn)||'晨曦守卫')+'</b>（新手友好）</span></div>'+
    '<div class="ach-strip">'+arr(D().achievements).slice(0,6).map(function(a){
     var done=!!(m.achievements&&m.achievements[a.id]);
     return '<span class="as '+(done?'done':'locked')+'"'+tipAttr('<b>'+esc(a.cn||a.name||'')+'</b><br>'+esc(a.desc||''))+'>'+
      achIcon(a,done)+'<small>'+esc(a.cn||a.name||'')+'</small></span>'}).join('')+'</div>'+
    '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px">'+
     ['盾击流','回响连锁','腐蚀献祭','召唤成长','太阳共鸣','万能星轨'].map(function(x){
      return '<span class="chip" style="border-color:#a16deb">'+icon('star','#e2e6ff')+x+'</span>'}).join('')+'</div></div>'+
   '<div class="panel">'+panelTitle('star','星轨共鸣 · 核心机制','#e2e6ff')+
    '<div style="display:flex;gap:5px;justify-content:space-around;padding:2px 0">'+
    ['solar','lunar','void','nature','astral'].map(function(a){
     return '<span style="text-align:center"><span class="ic" style="width:34px;height:34px;display:block;margin:auto">'+attrIcon(a)+'</span>'+
     '<small style="color:'+ATTR[a].c+'">'+ATTR[a].cn+'</small></span>'}).join('')+'</div>'+
    '<div style="font-size:12px;color:#cdd9ee;line-height:1.5">按顺序打出三种星辰属性的卡牌，填满起源 / 运行 / 天顶三槽，触发 16 种共鸣。出牌顺序即是策略。</div>'+
    '<div class="reso-mini">'+arr(D().resonances).slice(0,16).map(function(rs){
     var combo=arr(rs.combo||rs.attrs||rs.pattern);
     return '<button data-menu="atlas"'+tipAttr('<b>'+esc(rs.name||'')+' '+esc(rs.cn||'')+'</b><br>'+esc(rs.desc||rs.text||''))+'>'+
      '<span class="dots">'+(combo.length?combo:['any','any','any']).map(function(a){
       return '<i style="background:'+((ATTR[a]||{}).c||'#a7b8cd')+'"></i>'}).join('')+'</span>'+
      '<small>'+esc(rs.cn||rs.name||'')+'</small></button>'}).join('')+'</div></div>'+
  '</div></div>'+
  '<div class="footbar"><span>🖱 点击出牌 · 1–9 选牌 · E 结束回合 · M 地图 · D 牌组 · Esc 菜单</span><span class="sp"></span>'+
  '<span>'+(hasSave?'● 本地存档已就绪':'○ 暂无进行中的冒险')+'</span><span>v1.0 · 离线游玩</span>'+
  '<button class="btn sm" data-act="mute">'+(settings.mute?'🔇 已静音':'🔊 音乐')+'</button>'+
  '<button class="btn sm" data-act="lang">'+(settings.lang==='zh'?'EN':'中文')+'</button></div></div>'};
VIEWS.titleBind=function(){$all('[data-menu]').forEach(function(b){b.onclick=function(){
 var k=b.getAttribute('data-menu');snd('click');if(AR.Audio&&AR.Audio.init)try{AR.Audio.init()}catch(e){}
 if(k==='newRun')go('char');
 else if(k==='cont'){try{E().loadRun&&E().loadRun()}catch(e){}
   if(battle()&&!battle().over)go('battle');else if(run())go('map');else toast('没有可继续的冒险','scroll','#ea626d')}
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
  shellHead('选择缚星者','四位职业 · 独立牌组 / 遗物 / 资源 / 流派',
   '<span class="chip">'+icon('clock')+' 60 秒内进入首战</span>')+
  '<div class="char-grid">'+chars.slice(0,4).map(function(c){
   var m=CLS[c.id]||CLS.common;
   return '<button class="char-card'+(c.id===selChar?' sel':'')+'" data-char="'+esc(c.id)+'" style="--cc:'+m.c+'">'+
   '<div class="fig" style="background:radial-gradient(85% 80% at 50% 25%,'+m.c+'33,transparent 70%)">'+heroFig(c.id)+'</div>'+
   '<div class="cinfo"><h3>'+esc(c.name||'')+'</h3><div class="role" style="color:'+m.c+'">'+esc(c.cn||'')+' · '+esc(c.role||c.title||'')+'</div>'+
   '<div style="display:flex;gap:4px;margin-top:4px;flex-wrap:wrap"><span class="chip">'+icon('heart','#ea626d')+'<b>'+c.hp+'</b></span>'+
   '<span class="chip">'+icon('energy','#e9a847')+'<b>'+(c.energy||3)+'</b></span>'+
   '<span class="chip" style="border-color:'+m.c+'">'+esc(RES[c.resource]?RES[c.resource].cn:c.resource||'')+'</span>'+
   '<span class="chip">'+esc(c.difficultyLabel||c.difficulty||'')+'</span></div></div></button>'}).join('')+
  '<div class="panel char-detail">'+panelTitle('hero',(sel.name||'')+' · '+(sel.cn||''),(CLS[sel.id]||{}).c)+
   '<p style="font-size:12.5px;line-height:1.55;color:#e6ddc9">'+esc(sel.story||sel.desc||'')+'</p>'+
   '<div class="kv"><span>❤ 生命 / ⚡ 能量</span><b>'+sel.hp+' / '+(sel.energy||3)+'</b></div>'+
   '<div class="kv"><span>被动</span><b style="text-align:right;max-width:62%">'+esc(sel.passive||'')+'</b></div>'+
   '<div class="kv"><span>职业资源</span><b style="color:'+(RES[sel.resource]?RES[sel.resource].c:'#fff')+'">'+
     esc(RES[sel.resource]?RES[sel.resource].cn:sel.resource||'')+'</b></div>'+
   (starterRelic?'<div style="display:flex;gap:9px;align-items:center;padding:5px;border:1px solid var(--bronze);border-radius:8px;background:rgba(10,14,28,.55)">'+
     '<span class="ic" style="width:48px;height:48px">'+art('relicIcon','',starterRelic)+'</span><span><b style="color:var(--gold)">'+
     esc(starterRelic.name||'')+' '+esc(starterRelic.cn||'')+'</b><br><small style="color:#cdd9ee">'+esc(starterRelic.desc||'')+'</small></span></div>':'')+
   '<div>'+panelTitle('deck','初始牌组')+'<div style="display:flex;flex-wrap:wrap;gap:4px">'+
     Object.keys(deckCounts).map(function(id){var d=byId(D().cards,id);if(!d)return'';
      return '<span class="chip" data-card-detail="'+esc(id)+'" style="cursor:pointer">'+attrIcon(d.attr)+esc(d.cn||d.name)+' ×'+deckCounts[id]+'</span>'}).join('')+'</div></div>'+
   '<div>'+panelTitle('flame','推荐流派')+'<div style="display:flex;flex-wrap:wrap;gap:4px">'+
     arr(sel.builds).map(function(b){return '<span class="chip" style="border-color:#a16deb">'+esc(b)+'</span>'}).join('')+'</div></div>'+
   '<div>'+panelTitle('skull','难度')+'<div class="pick-row">'+diffs.map(function(d,i){
     return '<button class="pick'+(i===selDiff?' on':'')+'" data-diff="'+i+'">'+esc(d.cn||d.name)+'<small>'+esc(d.desc||'')+'</small></button>'}).join('')+'</div></div>'+
   '<div>'+panelTitle('star','初始祝福（'+blessings.length+' 选一）')+'<div class="pick-row">'+blessings.map(function(b){
     var bicons=['sun','moon','void','leaf','star','flame','shield'];
     return '<button class="pick blessing-pick'+(b.id===selBlessing?' on':'')+'" data-blessing="'+esc(b.id)+'"'+
      tipAttr('<b>'+esc(b.name||b.cn||'')+'</b><br>'+esc(b.desc||''))+'>'+icon(b.icon||bicons[blessings.indexOf(b)%bicons.length],'#ffd98a')+
      '<span><b>'+esc(b.cn||b.name)+'</b><small>'+esc(b.desc||'')+'</small></span></button>'}).join('')+'</div></div>'+
   '<button class="btn primary" data-act="startRun" style="margin-top:auto;padding:13px">'+icon('sword','#fff3d6')+t('start')+' · '+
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
  '<span class="load-core">'+icon('star','#ffd98a')+'</span></div>'+
  '<div class="load-text">'+esc(text||'星轨重排中…')+'</div>'+
  '<div class="load-sub">ASTRAL REQUIEM · 星辰正在重新排列</div>';
 root.appendChild(d);
 setTimeout(function(){d.classList.add('done');
  setTimeout(function(){d.remove();done&&done()},180)},ms||650)}
function startRunWith(opts){opts=opts||{};opts.charId=opts.charId||selChar;
 if(opts.difficulty==null){var d=arr(D().difficulties)[selDiff];opts.difficulty=d?d.id:'standard'}
 else if(typeof opts.difficulty==='number'){var d2=arr(D().difficulties)[opts.difficulty];opts.difficulty=d2?d2.id:'standard'}
 opts.blessingId=opts.blessingId||opts.blessing||selBlessing;delete opts.blessing;
 opts.ascension=opts.ascension!=null?opts.ascension:selAsc;
 try{if(E().newRun)E().newRun(opts)}catch(e){toast('开局失败：'+esc(e.message),'skull','#ea626d');return}
 snd('start');music(0,false);
 showLoading('星轨重排 · 生成远征地图…',650,function(){go('map');
  toast('远征开始 — 选择发光的节点前进','map','#5ecf9b')})}
/* ---------- map ---------- */
var NODE={battle:{cn:'战斗',ic:'sword',c:'#ea626d'},elite:{cn:'精英',ic:'skull',c:'#f28bb4'},
 event:{cn:'事件',ic:'moon',c:'#a16deb'},shop:{cn:'商店',ic:'coin',c:'#ffd98a'},camp:{cn:'营地',ic:'flame',c:'#e9a847'},
 treasure:{cn:'宝箱',ic:'chest',c:'#5ecf9b'},boss:{cn:'Boss',ic:'crown',c:'#ea626d'},smith:{cn:'铁匠',ic:'hammer',c:'#f2d38a'},
 alchemy:{cn:'炼金',ic:'potion',c:'#4fd8c8'},shrine:{cn:'神殿',ic:'star',c:'#e2e6ff'},hidden:{cn:'隐藏',ic:'eye',c:'#79c8f2'},forge:{cn:'铁匠',ic:'hammer',c:'#f2d38a'},
 observatory:{cn:'观测站',ic:'eye',c:'#79c8f2'},rift:{cn:'裂隙',ic:'void',c:'#a16deb'},
 start:{cn:'起点',ic:'hero',c:'#5ecf9b'}};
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
 [['sun','坠星祭坛','#e9a847',43,33.5],['flame','烛火回廊','#e9a847',57,69.5],['star','玫瑰窗','#e2e6ff',50,51.5]],
 [['moon','银月喷泉','#79c8f2',43,33.5],['eye','镜湖','#79c8f2',57,69.5],['star','月相仪','#e2e6ff',50,51.5]],
 [['void','虚空裂口','#a16deb',43,33.5],['eye','深渊之眼','#a16deb',57,69.5],['star','噬名祭坛','#e2e6ff',50,51.5]],
 [['crown','破碎王座','#ffd98a',43,33.5],['flame','终焉火炬','#ea626d',57,69.5],['star','天穹裂痕','#e2e6ff',50,51.5]]];
function mapDecor(chapter){var lm=MAP_LANDMARKS[Math.min(3,chapter||0)];
 /* big constellation figure filling the centre band + landmark medallions */
 var pts=[[50,16],[38,26],[62,26],[30,42],[50,40],[70,42],[38,60],[62,60],[50,74],[42,86],[58,86]];
 var links=[[0,1],[0,2],[1,3],[2,5],[1,4],[2,4],[3,6],[5,7],[4,8],[6,8],[7,8],[8,9],[8,10]];
 var svg='<svg class="map-constellation" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
  links.map(function(l){return '<line x1="'+pts[l[0]][0]+'" y1="'+pts[l[0]][1]+'" x2="'+pts[l[1]][0]+
   '" y2="'+pts[l[1]][1]+'" stroke="rgba(226,230,255,.20)" stroke-width="1.1" vector-effect="non-scaling-stroke"/>'}).join('')+
  pts.map(function(p,i){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(i===4?1.5:1)+
   '" fill="rgba(255,243,214,.55)"/>'}).join('')+'</svg>';
 var marks=lm.map(function(m){
  return '<div class="map-landmark" style="left:'+m[3]+'%;top:'+m[4]+'%;--lc:'+m[2]+'">'+
   '<span class="lm-disc">'+icon(m[0],m[2])+'</span><small>'+m[1]+'</small></div>'}).join('');
 return '<div class="map-decor" aria-hidden="true">'+svg+marks+
  '<div class="map-route-flag left">'+icon('sword','#ea626d')+'<small>征途</small></div>'+
  '<div class="map-route-flag right">'+icon('crown','#ffd98a')+'<small>王座</small></div></div>'}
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
  '<div class="bcol"><div class="panel" style="flex:1.2">'+panelTitle('hero','缚星者','#e9a847')+
   '<div style="flex:1;min-height:170px;border:1px solid var(--bronze);border-radius:7px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#33406b,#10182b)">'+heroFig(r.charId)+'</div>'+
   '<div style="margin-top:5px">'+hpBar(r.hp,r.maxHp,0)+'</div>'+
   '<div class="kv"><span>🪙 金币</span><b>'+num(r.gold)+'</b></div>'+
   '<div class="kv"><span>🃏 牌组 / ✦ 遗物</span><b>'+arr(r.deck).length+' / '+arr(r.relics).length+'</b></div>'+
   '<div class="kv"><span>🧪 药剂</span><b>'+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</b></div>'+
   '<div style="display:flex;gap:4px;margin-top:5px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div>'+
   '<div class="log-cats" style="margin-top:6px">'+
    [['sword','胜场',(r.stats&&r.stats.wins)||0,'#ea626d'],['star','共鸣',(r.stats&&r.stats.resonances)||0,'#e2e6ff'],
     ['deck','★升级',arr(r.deck).filter(isUp).length,'#ffd98a'],['room','房间',num(r.floor)+1,'#79c8f2']].map(function(x){
     return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
   '</div></div>'+
   relicVaultPanel()+objectivesPanel()+'</div>'+
  '<div class="map-stage" id="map-stage">'+sceneBg(r.chapter||0,false,1)+
   '<div class="map-tools"><button class="tool-btn" data-mapzoom="in" title="放大">＋</button>'+
   '<button class="tool-btn" data-mapzoom="out" title="缩小">－</button>'+
   '<button class="tool-btn" data-mapzoom="reset" title="复位">⌂ 复位</button>'+
   '<span class="chip">'+icon('map','#ffd98a')+'滚轮缩放 · 拖拽平移</span></div>'+
   '<div class="map-viewport" id="map-viewport" style="transform:translate('+mapView.x+'px,'+mapView.y+'px) scale('+mapView.z+')">'+
   mapDecor(r.chapter||0)+
   '<div style="position:absolute;top:10px;left:14px;z-index:5"><div class="serif" style="font-size:27px;color:#fff3d6;text-shadow:0 2px 10px #000">'+
    esc(chap.name||'')+'</div><div style="color:#cfe2f7;letter-spacing:.35em">'+esc(chap.cn||'')+' · 第'+((r.chapter||0)+1)+' / 4 章</div></div>'+
   '<svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none">'+edges.map(function(e){
     var a=pos[e.from],b=pos[e.to];if(!a||!b)return'';
     var hot=availIds.indexOf(e.to)>=0;
     var doneE=nodes.some(function(n){return n.id===e.from&&(n.visited||n.done)})&&
      nodes.some(function(n){return n.id===e.to&&(n.visited||n.done)});
     var glow=hot?'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+
      '" stroke="rgba(233,168,71,.4)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>':'';
     return glow+'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke-linecap="round" stroke="'+
      (hot?'#ffd98a':doneE?'#5ecf9b':'rgba(150,165,195,.16)')+
      '" stroke-width="'+(hot?4.6:doneE?3:1)+'" stroke-dasharray="'+(hot||doneE?'':'1.6 3.4')+
      '" vector-effect="non-scaling-stroke"/>'}).join('')+'</svg>'+
   nodes.map(function(n){var p=pos[n.id],meta2=NODE[n.type]||NODE.battle;
    var isAvail=availIds.indexOf(n.id)>=0,isDone=n.visited||n.done||(map.visited&&map.visited.indexOf(n.id)>=0);
    var isCur=map.current===n.id||r.currentNode===n.id;
    var revealed=n.revealed!==false||isAvail||isDone;
    return '<button class="map-node '+(n.type==='boss'?'bossnode ':'')+(isAvail?'avail':isDone?'done':'locked')+(isCur?' current':'')+'" '+
     'style="left:'+Math.min(93,Math.max(7,p.x))+'%;top:'+Math.min(93,Math.max(9,p.y))+'%" data-node="'+esc(n.id)+'" '+(isAvail?'':'disabled')+
     tipAttr('<b>'+meta2.cn+'</b>'+(n.label?' · '+esc(n.label):'')+'<br>'+(isAvail?'点击进入':isDone?'已完成':'尚未抵达'))+'>'+
     '<span class="disc" style="border-color:'+(isAvail?'#ffd98a':isDone?'#5ecf9b':revealed?meta2.c:'#555')+
     ';color:'+(revealed?meta2.c:'#8b94a8')+
     ';background:radial-gradient(circle at 50% 28%,'+(revealed?meta2.c:'#33406b')+(isAvail?'cc':isDone?'88':'44')+',#10182b 80%)">'+
     art('nodeIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="'+meta2.c+'"/></svg>',n.type)+
     (isDone?'<span class="node-check">✓</span>':'')+'</span>'+
     '<small>'+(revealed?meta2.cn:'？')+(isAvail?' · 可进入':isDone?' · 已完成':'')+'</small></button>'}).join('')+
   '</div>'+
   '<div style="position:absolute;bottom:9px;left:12px;z-index:5" class="chip">'+icon('map','#ffd98a')+' <b style="color:#ffd98a">金色发光=可进入</b> · <b style="color:#5ecf9b">绿色=已完成</b> · 灰色=未抵达</div>'+
  '</div>'+
  '<div class="bcol">'+buildPanel()+chroniclePanel()+
   '<div class="panel" style="flex:1.1">'+panelTitle('eye','盲眼天文学家 Orin','#79c8f2')+
    '<div style="display:flex;gap:8px"><div style="width:74px;height:96px;flex:none;border:1px solid var(--bronze);border-radius:7px;overflow:hidden">'+
     (orin?npcFig(orin):'')+'</div><div style="font-size:12px;line-height:1.5;color:#e6ddc9">“星轨不会说谎。让我为你揭示前方的道路。”'+
     '<button class="btn sm blue" data-act="orinReveal" style="margin-top:6px">'+icon('eye')+'揭示地图</button></div></div>'+
    '<div class="log-cats" style="margin-top:auto;padding-top:6px">'+
     Object.keys(NODE).filter(function(k){return ['battle','elite','event','shop','camp','treasure','boss'].indexOf(k)>=0})
      .map(function(k){var m=NODE[k];var cnt=nodes.filter(function(n){return n.type===k}).length;
       return '<span class="chip" style="border-color:'+m.c+'">'+icon(m.ic,m.c)+m.cn+' <b>'+cnt+'</b></span>'}).join('')+
    '</div></div>'+
   '<div class="panel chapter-panel" style="flex:1.05">'+panelTitle('star','章节进度','#e2e6ff')+
    [0,1,2,3].map(function(i){var c=chapterDef(i);var st=i<(r.chapter||0)?'done':i===(r.chapter||0)?'now':'lock';
     return '<div class="mini-row" style="flex:1">'+
      '<span style="width:64px;height:100%;min-height:34px;flex:none;border:1px solid '+(st==='now'?'#ffd98a':'var(--bronze)')+
      ';border-radius:6px;overflow:hidden;position:relative;opacity:'+(st==='lock'?.45:1)+'">'+sceneBg(i,false,1)+'</span>'+
      icon(st==='done'?'check':st==='now'?'sword':'lock',
      st==='done'?'#5ecf9b':st==='now'?'#ffd98a':'#626978')+'<span style="color:'+(st==='lock'?'#626978':'#e9e4d9')+'">'+
      esc(c.cn||c.name||'')+'<br><small style="color:var(--mut)">'+esc(c.name||'')+'</small></span>'+
      (st==='now'?'<b style="margin-left:auto">进行中</b>':st==='done'?'<b style="margin-left:auto;color:#5ecf9b">已完成</b>':'')+'</div>'}).join('')+'</div>'+
  '</div></div></div>'+mapTutHTML()+'</div>'};
/* map tutorial (M-579): first map entry, 3 steps, skippable, persisted */
var mapTutStep=0,mapTutForce=false;
var MAP_TUT=[['map','节点：金色发光处前进',
  '地图上的圆盘是房间节点。金色发光并标着「可进入」的节点现在就能点；绿色是已完成，灰色是尚未抵达。图标即类型：双剑战斗、骷髅精英、钱袋商店、篝火营地、皇冠 Boss。','#ffd98a'],
 ['sword','路径：分支就是选择',
  '粗金线连向可进入的节点，绿线是走过的路，细虚线是未抵达的分支。每一步都在选路线：想稳就走营地与商店，想滚雪球就挑战精英拿遗物。滚轮缩放、拖拽平移可看全图。','#5ecf9b'],
 ['crown','目标：抵达章节 Boss',
  '每章 9 层探索后是章节 Boss（底部皇冠节点），共四章。左栏看生命与牌组，右栏看构筑与章节进度；胜利三选一卡牌，牌组越精炼，星轨共鸣越稳定。','#ea626d']];
function mapTutSeen(){try{return localStorage.getItem('ar_map_tut_done')==='1'}catch(e){return false}}
function mapTutHTML(){if(!mapTutForce&&mapTutSeen())return'';
 var st=MAP_TUT[Math.min(mapTutStep,MAP_TUT.length-1)];
 var legend=[['#ffd98a','金色发光 = 可进入'],['#5ecf9b','绿色 = 已完成'],['#8b94a8','灰色 = 未抵达']]
  .map(function(x){return '<span class="chip" style="border-color:'+x[0]+';color:'+x[0]+'">'+x[1]+'</span>'}).join('');
 return '<div class="map-tut" role="dialog" aria-label="地图引导"><div class="map-tut-card">'+
  '<div class="mt-ic">'+icon(st[0],st[3])+'</div>'+
  '<h3>星图引导 '+(mapTutStep+1)+' / '+MAP_TUT.length+' · '+st[1]+'</h3><p>'+st[2]+'</p>'+
  '<div class="map-tut-legend">'+legend+'</div>'+
  '<div class="tut-dots">'+MAP_TUT.map(function(_,i){
   return '<i class="'+(i===mapTutStep?'on':i<mapTutStep?'done':'')+'"></i>'}).join('')+'</div>'+
  '<div class="map-tut-btns"><button class="btn sm" data-maptut="skip">跳过引导</button>'+
  (mapTutStep>0?'<button class="btn sm" data-maptut="prev">上一步</button>':'')+
  '<button class="btn sm primary" data-maptut="next">'+
  (mapTutStep>=MAP_TUT.length-1?'开始探索':'下一步')+'</button></div></div></div>'}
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
 try{res=E().enterNode&&E().enterNode(nodeId)}catch(e){toast(esc(e.message),'skull','#ea626d');return}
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
 return '<div class="intent-badge intent-banner '+cls+'"'+tipAttr('<b>意图：'+esc(it.label||it.kind)+'</b><br>'+
  ((it.kind==='attack'||it.kind==='multi')?'造成 '+it.dmg+(it.hits>1?'×'+it.hits+' 段':'')+' 点伤害':esc(it.label||'')))+'>'+
  '<span class="ic">'+art('intentIcon','<svg viewBox="0 0 24 24"><path d="M4 4l16 8-16 8z" fill="#fff"/></svg>',it.kind)+'</span>'+esc(txt)+'</div>'}
function resonanceSlotsHTML(previewAttr){var b=battle()||{};var slots=arr(b.constellation);
 var names=['ORIGIN 起源','ORBIT 运行','ZENITH 天顶'];
 var html='';
 for(var i=0;i<3;i++){var a=slots[i];var isPreview=!a&&previewAttr&&i===slots.length;
  var show=a||(isPreview?previewAttr:null);var m=ATTR[show]||ATTR.none;
  html+=(i?'<span class="slot-link"></span>':'')+
  '<span class="slot'+(show?' filled':'')+'" style="border-color:'+(show?m.c:'#87673d')+
   ';box-shadow:'+(show?'0 0 16px '+m.c:'none')+';opacity:'+(isPreview?0.55:1)+'"'+
   tipAttr('<b>'+names[i]+'</b><br>'+(a?m.cn+'属性已填充':isPreview?'打出悬停卡牌将填充 '+m.cn:'空槽 — 打出星辰卡牌填充'))+'>'+
   (show?attrIcon(show):'<span style="color:#626978;font-size:19px">✦</span>')+'<small>'+names[i]+'</small></span>'}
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
 return '<div class="panel resobox">'+panelTitle('star',t('resonance'),'#e2e6ff','<button data-act="openAtlas">图鉴›</button>')+
  '<div style="display:flex;align-items:center;gap:5px;padding:2px 6px 3px">'+resonanceSlotsHTML(previewAttrOfHand())+'</div>'+
  (poss.length?poss.slice(0,1).map(function(r){return '<div class="reso-preview hot">'+icon('star','#ffd98a')+
    '<span><b style="color:#fff3d6">'+esc(r.cn||r.name||'')+'</b> <small>'+esc(r.desc||r.text||'')+'</small></span></div>'}).join('')
   :'<div class="reso-preview">'+icon('moon','#79c8f2')+'<span>填满三槽触发共鸣 <small style="color:var(--mut)">悬停手牌预览组合</small></span></div>')+
  hist.map(function(h){return '<div class="chron-row">'+icon('star','#e2e6ff')+'<span>已触发 '+
   esc(typeof h==='string'?h:(h.name||h.cn||''))+'</span></div>'}).join('')+'</div>'}
function intentPanel(){var b=battle()||{};var sum=null;
 try{sum=E().intentSummary&&E().intentSummary()}catch(e){}
 var total=sum?num(sum.total!=null?sum.total:sum.damage):arr(b.enemies).reduce(function(s,e){
  var it=intentOf(e);return s+((e.hp>0&&(it.kind==='attack'||it.kind==='multi'))?it.dmg*it.hits:0)},0);
 var after=sum&&sum.afterBlock!=null?sum.afterBlock:Math.max(0,total-num(b.block));
 return '<div class="panel intentbox">'+panelTitle('eye',t('intent'),'#ea626d')+
  '<div style="overflow-y:auto;min-height:0">'+arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){
   var def=enemyDefOf(e),it=intentOf(e);
   return '<button class="intent-row" data-enemy-focus="'+esc(e.uid)+'"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
   '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-family:var(--serif)">'+
   esc(def.cn||def.name||'')+'</b> <small style="color:var(--mut)">'+
   esc(it.label||it.kind)+'</small></span><span class="ic big">'+
   art('intentIcon','',it.kind)+'</span><b style="color:'+((it.kind==='attack'||it.kind==='multi')?'#ff8f9a':'#9fd0ff')+';font-size:16px">'+
   ((it.kind==='attack'||it.kind==='multi')?it.dmg+(it.hits>1?'×'+it.hits:''):it.block?'🛡'+it.block:'')+'</b></button>'}).join('')+'</div>'+
  '<div class="intent-strip">'+arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){
   var def=enemyDefOf(e);
   return '<span class="chip" style="border-color:#ea626d">'+esc(def.cn||def.name||'')+'</span>'+statusChips(e.statuses)}).join('')+
   (arr(b.enemies).some(function(e){return e.hp>0&&Object.keys(e.statuses||{}).length})?'':'<span class="chip">敌方暂无状态</span>')+'</div>'+
  '<div class="danger'+(after<=0?' safe':'')+'">'+(total<=0?'✦ 本回合敌人不直接攻击 — 全力进攻':after<=0?'🛡 护盾足以抵挡预计 '+total+' 点伤害':
   '⚠ 预计总伤害 '+total+' · 护盾后受伤 '+after)+'</div></div>'}
function logPanel(){var b=battle()||{};var rows=arr(b.log).slice(-16);
 if(logFilter!=='all')rows=rows.filter(function(x){var c=x.cat||x.kind||x.type||'';
  return logFilter==='dmg'?(c==='damage'||c==='battle'||c==='card'):logFilter==='status'?(c==='status'||c==='resonance'):c==='relic'});
 return '<div class="panel logbox">'+panelTitle('scroll',t('log'),'#f2d38a',
  '<span class="log-filter">'+[['all','全部'],['dmg','伤害'],['status','状态'],['relic','遗物']].map(function(x){
   return '<button data-logfilter="'+x[0]+'" class="'+(logFilter===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</span>')+
  '<div class="log" id="battle-log">'+rows.map(function(x){
   var txt=typeof x==='string'?x:(x.text||x.msg||'');var kind=typeof x==='string'?'':({damage:'dmg',resonance:'reso',constellation:'reso'}[x.cat]||x.cat||x.kind||'');
   return '<div class="'+esc(kind)+'">'+esc(txt)+'</div>'}).join('')+'</div>'+logFill()+'</div>'}
function logFill(){var b=battle()||{},r=run()||{};
 var cats={};arr(b.log).forEach(function(x){var c=(x&&x.cat)||'battle';cats[c]=(cats[c]||0)+1});
 var catMeta=[['damage','伤害','#ea626d','sword'],['card','出牌','#79c8f2','deck'],
  ['status','状态','#a16deb','flame'],['resonance','共鸣','#e2e6ff','star'],['relic','遗物','#e9a847','relic']];
 var hist=arr(b.resonanceHistory||(r.stats&&r.stats.resonanceHistory)).slice(-4);
 return '<div class="log-fill">'+
  arr(b.enemies).filter(function(e){return e.hp>0}).map(function(e){var def=enemyDefOf(e);
   return '<div class="foe-hp"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
    '<span style="width:52px;white-space:nowrap;overflow:hidden">'+esc(def.cn||def.name||'')+'</span>'+
    hpBar(Math.max(0,e.hp),e.maxHp,e.block)+'</div>'}).join('')+
  '<div class="log-cats">'+catMeta.map(function(c){
   return '<span class="chip" style="border-color:'+c[2]+'">'+icon(c[3],c[2])+c[1]+' <b>'+(cats[c[0]]||0)+'</b></span>'}).join('')+
  '<span class="chip" style="border-color:#e2e6ff">'+icon('star','#e2e6ff')+'共鸣历史</span>'+
   (hist.length?hist.map(function(h){return '<span class="chip">'+esc(typeof h==='string'?h:(h.cn||h.name||''))+'</span>'}).join('')
    :'<span class="chip">尚未触发 — 凑齐三槽</span>')+'</div></div>'}
function battleStatsPanel(){var b=battle()||{},st=b.stats||{};
 var cells=[['sword','造成伤害',st.dealt||0,'#ea626d'],['heart','受到伤害',st.taken||0,'#f28bb4'],
  ['shield','获得护盾',st.blocked||0,'#62a6ed'],['deck','打出卡牌',st.played||0,'#79c8f2'],
  ['flame','最高单次',st.bestHit||0,'#e9a847'],['star','共鸣次数',st.resonances||0,'#e2e6ff'],
  ['energy','剩余能量',b.energy||0,'#ffd98a'],['leaf','治疗量',st.healed||0,'#5ecf9b']];
 return '<div class="panel statbox">'+panelTitle('chart',t('bstats')+' · '+t('turn')+' '+(b.turn||1),'#4fd8c8')+
  '<div class="stat-grid">'+cells.map(function(c){return '<div class="stat-cell">'+icon(c[0],c[3])+
   '<span>'+c[1]+'</span><b>'+c[2]+'</b></div>'}).join('')+'</div></div>'}
function tacticsPanel(){var hints=[];try{hints=arr(E().tacticalHints&&E().tacticalHints())}catch(e){}
 if(!settings.tips)hints=[];
 return '<div class="panel tactbox">'+panelTitle('eye',t('tactics'),'#5ecf9b',
  '<button data-act="toggleTips">'+(settings.tips?'隐藏':'显示')+'</button>')+
  (hints.length?hints.slice(0,2).map(function(h){var tx=typeof h==='string'?h:h.text;
   tx=String(tx).replace(/solar/g,'太阳').replace(/lunar/g,'月亮').replace(/void/g,'虚空').replace(/nature/g,'自然').replace(/astral/g,'星灵');
   return '<div class="tact-row">'+icon('star','#ffd98a')+'<span>'+esc(tx)+'</span></div>'}).join('')
   :'<div class="tact-row">'+icon('moon','#79c8f2')+'<span>'+(settings.tips?'局面平稳 — 注意出牌顺序以凑共鸣。':'战术提示已关闭。')+'</span></div>')+'</div>'}
function profilePanel(){var r=run()||{},b=battle()||{},ch=charDefOf(r.charId);
 var res=b.resource||{};var resKey=ch.resource;
 return '<div class="panel profile">'+panelTitle('hero',t('profile'),'#e9a847','<button data-act="charDetail">档案›</button>')+
  '<div style="display:flex;gap:8px;flex:1;min-height:0">'+
  '<button class="portrait" data-act="charDetail" style="padding:0;width:44%;flex:none">'+heroFig(ch.id)+'</button>'+
  '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px">'+
   '<div class="pname">'+esc(ch.cn||ch.name||'')+' <small>'+esc(ch.name||'')+'</small></div>'+
   '<div class="growth-row">'+growthBadge(true)+'<span class="growth-lab">成长阶段'+
    Math.max(1,Math.min(4,num(r.growthStage,1)))+'</span></div>'+
  hpBar(r.hp,r.maxHp,b.block)+
  '<div class="kv"><span>🛡 护盾</span><b style="color:#9fd0ff">'+num(b.block)+'</b></div>'+
  (resKey?'<div class="kv"><span style="color:'+(RES[resKey]?RES[resKey].c:'#fff')+'">◆ '+
   (RES[resKey]?RES[resKey].cn:resKey)+'</span><b>'+num(res[resKey])+'</b></div>':'')+
  '</div></div></div>'}
function handSideLeft(){var r=run()||{},b=battle()||{};
 var slots=arr(b.constellation),pa=previewAttrOfHand();
 var reso=null;if(pa&&slots.length===2){try{reso=E().resonanceFor&&E().resonanceFor(slots.concat([pa]))}catch(e){}}
 var hist=arr(b.resonanceHistory).slice(-3).reverse();
 return '<div class="hand-side left"><div class="hs-title">'+icon('star','#e2e6ff')+'星轨预览</div>'+
  '<div class="hs-slots">'+resonanceSlotsHTML(pa)+'</div>'+
  (reso?'<div class="hs-reso hot">'+icon('star','#ffd98a')+'<span><b>'+esc(reso.cn||reso.name||'')+'</b><small>'+esc(reso.desc||reso.text||'')+'</small></span></div>'
   :'<div class="hs-reso">'+icon('moon','#79c8f2')+'<span><b>'+slots.length+' / 3 已填充</b><small>悬停手牌预览下一格与共鸣</small></span></div>')+
  '<div class="hs-title">'+icon('relic','#e9a847')+'遗物触发</div>'+
  '<div class="hs-relics">'+arr(r.relics).slice(0,4).map(relicCell).join('')+
  (arr(r.relics).length?'':'<span class="chip">暂无遗物</span>')+'</div>'+
  (hist.length?'<div class="hs-hist">'+hist.map(function(h){
    return '<span class="chip" style="border-color:#e2e6ff">'+icon('star','#e2e6ff')+esc(typeof h==='string'?h:(h.cn||h.name||''))+'</span>'}).join('')+'</div>':'')+
  '</div>'}
function handSideRight(){var r=run()||{},b=battle()||{};
 var foes=arr(b.enemies).filter(function(e){return e.hp>0});
 return '<div class="hand-side right"><div class="hs-title">'+icon('eye','#ea626d')+'敌方意图</div>'+
  foes.map(function(e){var def=enemyDefOf(e),it=intentOf(e);
   return '<button class="hs-foe" data-enemy-focus="'+esc(e.uid)+'"><span class="thumb">'+enemyFig(def,e.boss,e.phase)+'</span>'+
   '<span class="hs-foe-main"><b>'+esc(def.cn||def.name||'')+'</b><small>'+esc(it.label||it.kind)+'</small>'+
   '<span class="hs-hp"><i style="width:'+Math.max(0,Math.min(100,e.hp/e.maxHp*100))+'%"></i></span></span>'+
   '<span class="hs-intent">'+art('intentIcon','',it.kind)+
   '<b>'+((it.kind==='attack'||it.kind==='multi')?it.dmg+(it.hits>1?'×'+it.hits:''):it.block?'🛡'+it.block:'')+'</b></span></button>'}).join('')+
  '<div class="hs-title">'+icon('flame','#a16deb')+'我的状态</div>'+
  '<div class="hs-status">'+statusChips(b.statuses)+'</div>'+
  '<div class="hs-title">'+icon('potion','#4fd8c8')+'药剂（可拖到战场）</div>'+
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
  '<div class="panel statusbox">'+panelTitle('flame',t('status'),'#a16deb')+
   '<div class="status-row">'+statusChips(b.statuses)+'</div></div>'+
  objectivesPanel()+chroniclePanel()+'</div>'+
 '<div class="stage" id="stage">'+sceneBg(r.chapter||0,b.nodeType==='boss',b.phase||1)+
  '<div class="stage-floor"></div>'+
  (bannerHTML?'<div class="stage-banner"><div>'+bannerHTML+'</div></div>':'')+
  '<div class="fighter hero" id="hero-fig"><div class="fig">'+heroFig(ch.id)+'</div><div class="shadow"></div>'+
   '<div class="nameplate hero-plate"><div class="nm">'+esc(ch.cn||ch.name||'')+' <small>'+esc(ch.name||'')+'</small> '+growthBadge(true)+'</div>'+
   hpBar(r.hp,r.maxHp,b.block)+
   '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:3px;justify-content:center">'+statusChips(b.statuses)+'</div></div></div>'+
  arr(b.summons).slice(0,2).map(function(s,i){var sd=s.def||s;
   return '<div class="summon" style="left:'+(24+i*10)+'%"'+tipAttr('<b>'+esc(sd.cn||sd.name||'星灵')+'</b><br>'+esc(sd.desc||''))+'>'+
   art('summonArt','<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#5ecf9b" opacity=".85"/></svg>',s.id||sd.id)+
   '<span class="chip">'+esc(sd.cn||sd.name||'星灵')+' ❤'+num(s.hp)+'</span></div>'}).join('')+
  enemies.map(function(e,i){var def=enemyDefOf(e);var ai=alive.indexOf(e);
   var isBoss=!!(e.boss||b.nodeType==='boss');
   var left=e.hp>0?(isBoss&&alive.length===1?66:enemyPos[Math.max(0,ai)]):68;
   var w=isBoss?41:alive.length>2?22:25; /* boss +15% over round4 36% */
   return '<div class="fighter enemy'+(isBoss?' boss-fig':'')+(ai%2===1?' np-up':'')+(e.hp<=0?' dead':'')+(targeting&&e.hp>0?' targetable':'')+
    (b.selectedTarget===e.uid?' selected':'')+'" data-enemy="'+esc(e.uid)+'" '+
    'style="left:'+left+'%;width:'+w+'%;transform:translateX(-50%);z-index:'+(3+i)+'">'+
    (e.hp>0?intentBadge(e):'')+
    (targeting&&previewDmg!=null&&e.hp>0?'<div class="dmg-preview">预计 -'+previewDmg+'</div>':'')+
    '<div class="fig" style="animation-delay:'+(i*0.6)+'s">'+enemyFig(def,e.boss||b.nodeType==='boss',e.phase)+'</div><div class="shadow"></div>'+
    '<div class="nameplate"><div class="nm">'+esc(def.cn||def.name||'')+' <small>'+esc(def.name||'')+
     ((e.boss||b.nodeType==='boss')?' · 阶段 '+(e.phase||1):'')+'</small></div>'+hpBar(Math.max(0,e.hp),e.maxHp,e.block)+
    '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:3px;justify-content:center">'+statusChips(e.statuses)+'</div></div></div>'}).join('')+
  '<div id="floaters"></div></div>'+
 '<div class="bcol">'+intentPanel()+resonancePanel()+logPanel()+battleStatsPanel()+tacticsPanel()+'</div></div>'+
 '<div class="bbottom">'+
  '<div class="piles">'+
   [['draw',t('draw'),arr(b.draw).length,'deck'],['discard',t('discard'),arr(b.discard).length,'scroll'],
    ['exhaust',t('exhaust'),arr(b.exhaust).length,'flame'],['master',t('master'),arr(r.deck).length,'book']].map(function(p){
     var pcols={draw:'#79c8f2',discard:'#a7b8cd',exhaust:'#ea626d',master:'#ffd98a'};
     return '<button class="pile" data-pile="'+p[0]+'"><span class="pile-art" style="--pc:'+pcols[p[0]]+'">'+
      '<i class="pcard pc1"></i><i class="pcard pc2"></i><i class="pcard pc3">'+icon(p[3],pcols[p[0]])+'</i></span>'+
      '<span class="pile-meta"><b>'+p[2]+'</b><small>'+p[1]+'</small></span></button>'}).join('')+'</div>'+
  '<div class="energy-const">'+
   '<div class="panel energy-orb"'+tipAttr('<b>'+t('energy')+'</b> '+num(b.energy)+' / '+num(b.maxEnergy,3)+
     '<br>本回合已消耗 '+num(b.energySpent)+'<br>来源：基础 '+(ch.energy||3)+(b.bonusEnergy?' + 临时 '+b.bonusEnergy:''))+'>'+
    '<div class="orb">'+num(b.energy)+'<small style="font-size:13px">/'+num(b.maxEnergy,3)+'</small></div>'+
    '<div><div style="font-family:var(--serif);color:var(--gold);letter-spacing:.15em">'+t('energy')+' ENERGY</div>'+
    '<div style="font-size:11.5px;color:#cdd9ee">已用 '+num(b.energySpent)+' · 可打 <b style="color:#8ff0b8">'+playable+'</b> 张</div>'+
    '<div style="display:flex;gap:2px;margin-top:2px">'+Array.from({length:num(b.maxEnergy,3)}).map(function(_,i){
      return '<span style="width:16px;height:16px;border-radius:50%;border:1.5px solid #e5c98a;background:'+
      (i<num(b.energy)?'radial-gradient(circle at 35% 30%,#fff3d6,#e9a847)':'#141b31')+'"></span>'}).join('')+'</div></div></div>'+
   '<button class="panel constellation" data-act="openAtlas">'+resonanceSlotsHTML(previewAttrOfHand())+'</button>'+
  '</div>'+
  '<div class="hand-zone">'+handSideLeft()+
   '<div class="hand-main">'+(targeting?'<div class="hand-hint chip" style="border-color:#ea626d;color:#ffd9dd">'+
    icon('target','#ea626d')+' 选择目标 — 点击发光的敌人（Esc 取消）</div>':'')+
   '<div class="hand" id="hand">'+hand.map(function(inst,i){var d=cardDefOf(inst);if(!d)return'';
     var can=canPlayInst(inst);
     var cost=null;try{cost=E().cardCost?E().cardCost(inst):null}catch(e){}
     var rot=hand.length>1?(i/(hand.length-1)-0.5)*4:0;
     var lift=hand.length>1?Math.abs(i/(hand.length-1)-0.5)*7:0;
     return cardHTML(inst,{cant:!can,selected:i===selHand,cost:cost,
      attrs:'data-hand="'+i+'" draggable="true" style="transform:rotate('+rot+'deg) translateY('+lift+'px);z-index:'+(10+i)+'"'})}).join('')+
   (hand.length?'':'<div style="align-self:center;color:var(--mut)">手牌已空 — 结束回合抽取新牌</div>')+'</div></div>'+handSideRight()+'</div>'+
  '<div class="turnbox">'+
   '<button class="btn primary endturn" data-act="endTurn">'+t('endTurn')+
    '<small>'+t('turn')+' '+(b.turn||1)+' · 剩余能量 '+num(b.energy)+' · 可打 '+playable+' 张 (E)</small></button>'+
   '<div class="potion-row">'+Array.from({length:r.potionCap||3}).map(function(_,i){
     return potionBtn(arr(r.potions)[i],i)}).join('')+'</div>'+
   '<div class="tool-row">'+
    '<button class="tool-btn" data-act="speed">'+icon('clock')+'速度 ×'+settings.speed+'</button>'+
    '<button class="tool-btn" data-act="keys">'+icon('book')+'快捷键</button>'+
    '<button class="tool-btn" data-act="cancelTarget">'+icon('undo')+'撤销目标</button>'+
    '<button class="tool-btn" data-act="battleHelp">'+icon('eye')+'战斗帮助</button></div>'+
  '</div></div>'+tutOverlayHTML()+'</div></div>'};
function showBanner(main,sub){bannerHTML=esc(main)+(sub?'<small>'+esc(sub)+'</small>':'');
 setTimeout(function(){bannerHTML='';var el=$('.stage-banner');if(el)el.remove()},1750/settings.speed)}
/* 16 resonance FX identities (§98): attribute colour + glyph per resonance */
var RESO_FX={
 solar_trinity:['#e9a847','sun'],lunar_trinity:['#79c8f2','moon'],void_trinity:['#a16deb','void'],
 verdant_trinity:['#5ecf9b','leaf'],astral_trinity:['#e2e6ff','star'],eclipse:['#f28bb4','moon'],
 dawn:['#ffd98a','sun'],dusk:['#f0642e','flame'],singularity:['#a16deb','orbit'],
 genesis:['#5ecf9b','leaf'],celestial_storm:['#79c8f2','star'],blood_moon:['#ea626d','moon'],
 wild_growth:['#5ecf9b','leaf'],supernova:['#ffd166','sun'],twilight:['#b093e2','moon'],
 harmony:['#e2e6ff','star']};
function showResonanceFx(meta,hold){var stage=document.getElementById('stage');if(!stage||!meta)return;
 var fx=RESO_FX[meta.id]||['#e2e6ff','star'];
 var combo=arr(meta.combo).map(function(a){
  return '<span class="ic" style="border-color:'+((ATTR[a]||{}).c||'#e5c98a')+'">'+attrIcon(a)+'</span>'}).join('');
 var d=document.createElement('div');
 d.className='reso-fx'+(hold?' hold':'');d.style.setProperty('--rc',fx[0]);
 d.setAttribute('aria-hidden','true');
 d.innerHTML='<div class="rays"></div><div class="halo"></div><div class="halo h2"></div>'+
  '<div class="core"><div class="ric">'+icon(fx[1],fx[0])+'</div>'+
  '<h3>'+esc(meta.cn||meta.name||'星轨共鸣')+'</h3>'+
  '<small>'+esc((meta.name||'CONSTELLATION RESONANCE').toUpperCase())+(meta.rare?' · 稀有共鸣':'')+'</small>'+
  (meta.text?'<span class="rdesc">'+esc(meta.text)+'</span>':'')+
  (combo?'<div class="combo">'+combo+'</div>':'')+'</div>';
 stage.appendChild(d);
 if(!hold)setTimeout(function(){d.remove()},1250/settings.speed)}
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
   else showBanner(f.text||'星轨共鸣','CONSTELLATION RESONANCE')}
 },i*140/settings.speed)});
 if(settings.shake&&q.some(function(f){return (f.kind||f.type)==='dmg'||(f.kind||f.type)==='damage'})){
  var root=document.getElementById('battle-root');if(root){root.classList.add('shaking');
  setTimeout(function(){root.classList.remove('shaking')},480)}}}
function afterBattleAction(){var b=battle();selHand=-1;hoverHand=-1;
 if(b&&b.over){if(b.over==='win'||b.over===true&&b.won){showBanner('胜利','VICTORY');snd('victory');
   setTimeout(function(){routeAfterWin()},1500/settings.speed)}
  else{showBanner('败北','DEFEAT');snd('defeat');
   setTimeout(function(){try{E().finishRun&&E().finishRun(false)}catch(e){}go('result',{win:false})},1500/settings.speed)}
  render();spawnFloaters();return}
 render();spawnFloaters()}
function routeAfterWin(){var r=run(),b=battle();
 if(!S().reward){try{var rw=E().genReward&&E().genReward(b?b.nodeType||'battle':'battle');if(rw)S().reward=rw}catch(e){}}
 go('reward')}
function tryPlayCard(idx,targetUid){var b=battle();if(!b)return;var inst=arr(b.hand)[idx];var def=cardDefOf(inst);
 if(!def)return;
 var can=canPlayInst(inst);
 if(!can){snd('error');toast('能量不足或条件未满足：'+esc(def.cn||def.name),'energy','#ea626d');
  var el=$('[data-hand="'+idx+'"]');if(el){el.style.animation='shake .4s ease';setTimeout(function(){el.style.animation=''},450)}return}
 if(def.attr==='wild'&&!pendingWild){openWildPicker(idx,targetUid);return}
 var wild=pendingWild;pendingWild=null;
 try{E().playCard&&E().playCard(idx,targetUid,wild)}catch(e){toast(esc(e.message),'skull','#ea626d');return}
 snd(def.type==='attack'?'attack':def.type==='power'?'power':'card');
 if(tutActive&&tutStep<3)tutStep=Math.min(TUT.length-1,tutStep+1);
 afterBattleAction()}
function openWildPicker(idx,targetUid){var m=openModal('Wild 万能属性 — 选择替代星辰',
 '<p style="text-align:center;color:#cdd9ee;margin-bottom:12px">由你选择，不会随机。选择后立即打出这张牌。</p>'+
 '<div class="wild-grid">'+['solar','lunar','void','nature','astral'].map(function(a){
  return '<button class="wild-btn" data-wild="'+a+'" style="border-color:'+ATTR[a].c+';color:'+ATTR[a].c+'">'+
  attrIcon(a)+'<div style="font-family:var(--serif);font-size:16px;margin-top:5px">'+ATTR[a].cn+'</div>'+
  '<small>'+ATTR[a].en+'</small></button>'}).join('')+'</div>');
 $all('[data-wild]',m).forEach(function(b){b.onclick=function(){pendingWild=b.getAttribute('data-wild');
  closeModal();tryPlayCard(idx,targetUid)}})}
function endTurnUI(){var b=battle();if(!b||b.over)return;
 var doEnd=function(){try{E().endTurn&&E().endTurn()}catch(e){toast(esc(e.message),'skull','#ea626d');return}
  snd('turn');var nb=battle();if(nb&&!nb.over)showBanner('回合 '+(nb.turn||1),'YOUR TURN');afterBattleAction()};
 var hand=arr(b.hand),playable=hand.filter(function(inst){return canPlayInst(inst)}).length;
 if(settings.confirmEnd&&num(b.energy)>0&&playable>0)
  confirmBox('结束回合？','你还有 <b style="color:var(--gold)">'+num(b.energy)+' 点能量</b>，且有 '+playable+
   ' 张可打出的牌。确定结束回合吗？（可在设置中关闭此提示）',doEnd);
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
   else toast('攻击牌需要拖到敌人身上','target','#ea626d')})}
 $all('[data-pile]').forEach(function(el){el.onclick=function(){var k=el.getAttribute('data-pile');var r=run();
  var titles={draw:t('draw'),discard:t('discard'),exhaust:t('exhaust'),master:t('master')};
  var cards=k==='master'?arr(r.deck):arr(b[k]);
  openDeckBrowser(titles[k]+' · '+cards.length+' 张',cards,
   {note:k==='draw'?'仅显示剩余构成，不泄露抽牌顺序':''})}});
 $all('[data-logfilter]').forEach(function(el){el.onclick=function(){logFilter=el.getAttribute('data-logfilter');render()}});
 $all('[data-enemy-focus]').forEach(function(el){el.onclick=function(){openEnemyDetail(el.getAttribute('data-enemy-focus'))}});
 var handEl=document.getElementById('hand');
 if(handEl)handEl.addEventListener('wheel',function(e){e.preventDefault();
  var n=arr(b.hand).length;if(!n)return;
  selHand=((selHand<0?0:selHand)+(e.deltaY>0?1:-1)+n)%n;hoverHand=selHand;render()},{passive:false});
 bindPotionButtons(app);bindTutorial();spawnFloaters()};
function usePotionUI(i,targetUid){
 try{E().usePotion&&E().usePotion(i,targetUid)}catch(e){toast(esc(e.message),'potion','#ea626d');return}
 snd('potion');if(view==='battle')afterBattleAction();else render()}
function bindPotionButtons(root){$all('[data-potion]',root||document).forEach(function(el){
 if(el._pot)return;el._pot=true;
 el.addEventListener('dragstart',function(e){el.classList.add('dragging');
  e.dataTransfer.setData('text/potion',el.getAttribute('data-potion'));
  e.dataTransfer.setData('text/plain','potion:'+el.getAttribute('data-potion'))});
 el.addEventListener('dragend',function(){el.classList.remove('dragging')});
 el.onclick=function(){var i=+el.getAttribute('data-potion');
  var def=potionDefOf(arr(run().potions)[i]);if(!def)return;
  confirmBox('使用药剂','<div style="display:flex;gap:14px;align-items:center"><span class="ic" style="width:74px;height:74px">'+
   art('potionIcon','',def)+'</span><span><b style="color:var(--gold);font-size:17px">'+esc(def.name||'')+' '+esc(def.cn||'')+
   '</b><br>'+esc(def.desc||def.text||'')+'</span></div>',function(){
   usePotionUI(i)})}})}
function openEnemyDetail(uid){var b=battle();var e=arr(b&&b.enemies).filter(function(x){return x.uid===uid})[0];
 if(!e)return;var def=enemyDefOf(e);var it=intentOf(e);
 openModal((def.name||'')+' · '+(def.cn||''),
 '<div style="display:grid;grid-template-columns:300px 1fr;gap:16px"><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#33406b,#10182b)">'+
  enemyFig(def,e.boss,e.phase)+'</div><div>'+
  hpBar(Math.max(0,e.hp),e.maxHp,e.block)+
  '<div class="kv"><span>当前意图</span><b>'+esc(it.label||it.kind)+
   ((it.kind==='attack'||it.kind==='multi')?' · '+it.dmg+(it.hits>1?'×'+it.hits:''):'')+'</b></div>'+
  '<div class="kv"><span>护盾</span><b style="color:#9fd0ff">'+num(e.block)+'</b></div>'+
  (e.phase?'<div class="kv"><span>Boss 阶段</span><b>'+e.phase+'</b></div>':'')+
  '<div style="margin:7px 0">'+statusChips(e.statuses)+'</div>'+
  '<p style="line-height:1.6;color:#e6ddc9">'+esc(def.mechanic||def.desc||'')+'</p>'+
  '<p style="line-height:1.6;color:var(--mut)"><i>'+esc(def.flavor||'')+'</i></p>'+
  '<h3 class="serif" style="color:var(--gold);margin:9px 0 4px">已知行动模式</h3>'+
  arr(def.moves).map(function(mv){return '<div class="mini-row"><span class="ic">'+
   art('intentIcon','',mv.kind||mv.type||'attack')+'</span><b>'+esc(mv.name||mv.label||mv.kind||'')+'</b><span>'+
   esc(mv.desc||((mv.dmg?'造成 '+mv.dmg+(mv.hits>1?'×'+mv.hits:'')+' 伤害':'')+(mv.block?' 获得 '+mv.block+' 护盾':'')))+'</span></div>'}).join('')+
  '</div></div>',true)}
/* ---------- reward / shop / camp / event / treasure / special ---------- */
function npcByRole(keys,fallbackIdx){var npcs=arr(D().npcs);
 for(var i=0;i<keys.length;i++){var f=npcs.filter(function(n){
  return (n.id||'').indexOf(keys[i])>=0||(n.role||'').indexOf(keys[i])>=0})[0];if(f)return f}
 return npcs[fallbackIdx||0]||{name:'???',cn:'神秘人'}}
function npcStage(npc,speech,chapter,boss){return '<div class="npc-portrait">'+sceneBg(chapter||0,!!boss,1)+
 '<div class="fig">'+npcFig(npc)+'</div><div class="npc-speech"><b>'+esc(npc.name||'')+' · '+esc(npc.cn||'')+
 '</b><br>'+speech+'</div></div>'}
function backToMapBtn(label){return '<button class="btn primary" data-act="toMap">'+icon('map')+(label||t('continue'))+'</button>'}
var RELIC_CAT={attack:'进攻',offense:'进攻',defense:'防御',draw:'抽牌能量',energy:'抽牌能量',status:'状态特殊',
 special:'状态特殊',economy:'经济探索',explore:'经济探索',boss:'Boss 遗物',starter:'职业初始'};
var RELIC_TRIG={battleStart:'战斗开始',turnStart:'回合开始',turnEnd:'回合结束',firstAttack:'首张攻击牌',
 firstBlock:'首张防御牌',resonance:'触发共鸣',kill:'击杀敌人',bossKill:'击败 Boss',cardPlayed:'打出卡牌',
 exhaustCard:'消耗卡牌',potionUse:'使用药剂',shopVisit:'进入商店',campRest:'营地休息',chapterStart:'章节开始',
 hpLow:'生命危急',lowHp:'生命危急',damageTaken:'受到伤害',goldGain:'获得金币',always:'常驻生效',
 attackPlayed:'打出攻击牌',shopDiscount:'商店折扣',restHeal:'营地休息'};
function relicChips(d){if(!d)return'';
 var chips=[['relic',RELIC_CAT[d.cat]||d.cat||'遗物','#ffd98a'],
  ['clock',RELIC_TRIG[d.trigger]||d.trigger||'被动触发','#79c8f2'],
  ['hero',(CLS[d.cls]?CLS[d.cls].cn:d.cls==='any'?'全职业可用':d.cls||'全职业可用'),'#5ecf9b']];
 return '<span class="relic-fx-chips">'+chips.map(function(c){
  return '<span class="chip" style="border-color:'+c[2]+'">'+icon(c[0],c[2])+esc(c[1])+'</span>'}).join('')+'</span>'}
function rewardLeftRail(){var r=run(),ch=charDefOf(r.charId),st=buildStats();
 return '<div class="reward-rail"><div class="panel">'+panelTitle('hero','缚星者状态','#e9a847',growthBadge(true))+
  '<div class="reward-hero"><div class="fig">'+heroFig(r.charId)+'</div><div style="flex:1;min-width:0">'+
  '<b style="color:#fff3d6;font-size:16px">'+esc(ch.cn||'')+'</b> <small style="color:var(--mut)">'+esc(ch.name||'')+'</small>'+
  '<div style="margin:6px 0">'+hpBar(r.hp,r.maxHp,0)+'</div>'+
  '<div class="kv"><span>🪙 金币</span><b>'+num(r.gold)+'</b></div>'+
  '<div class="kv"><span>🃏 牌组</span><b>'+st.total+' 张 · 均费 '+st.avgCost+'</b></div>'+
  '<div class="kv"><span>✦ 遗物</span><b>'+arr(r.relics).length+' 件</b></div>'+
  '<div class="kv"><span>🧪 药剂</span><b>'+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</b></div>'+
  '<div style="display:flex;gap:4px;margin-top:6px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div>'+
  '</div></div></div>'+buildPanel()+'</div>'}
function rewardRightRail(cards){var r=run();
 var offers=arr(cards).map(function(c){var d=cardDefOf(typeof c==='string'?{id:c}:c);if(!d)return'';
  var a=ATTR[d.attr]||ATTR.none;
  var rel=arr(D().resonances).filter(function(rs){return arr(rs.combo).indexOf(d.attr)>=0}).slice(0,2);
  var names=rel.length?rel.map(function(rs){return rs.cn||rs.name}).join(' · '):'谐律（任意三属性）';
  return '<div class="ro"><span class="ic" style="color:'+a.c+'">'+attrIcon(d.attr)+'</span><span>'+
   '<b>'+esc(d.cn||d.name)+'</b> <small style="display:inline;color:'+a.c+'">'+a.cn+'属性 · '+(TYPE[d.type]||'')+'</small>'+
   '<small>助推共鸣：'+esc(names)+'</small></span></div>'}).join('');
 var next=[];try{next=arr(E().availableNodes&&E().availableNodes())}catch(e){}
 if(!next.length){var nodes=arr(r.map&&r.map.nodes);
  var cur=nodes.filter(function(n){return n.id===(r.map&&r.map.current)})[0];
  var row=cur?(cur.row||0)+1:0;
  next=nodes.filter(function(n){return (n.row||0)===row&&!n.visited})}
 var nextHTML=next.slice(0,4).map(function(n){var m=NODE[n.type]||NODE.battle;
  var hint={battle:'普通战斗 · 卡牌三选一',elite:'精英战 · 遗物奖励',event:'随机事件 · 抉择与机缘',
   shop:'商店 · 买牌买遗物可移除',camp:'营地 · 休息或锻造升级',treasure:'宝箱 · 金币药剂遗物',
   boss:'章节 Boss · 大遗物三选一',smith:'铁匠 · 升级卡牌',alchemy:'炼金 · 药剂交换',
   shrine:'神殿 · 祝福与净化',observatory:'观测站 · 揭示道路',rift:'裂隙 · 高风险高回报'}[n.type]||'未知房间';
  return '<div class="next-node" style="--nc:'+m.c+'"><span class="disc">'+
   art('nodeIcon','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="'+m.c+'"/></svg>',n.type)+
   '</span><span><b style="color:'+m.c+'">'+m.cn+'</b><small>'+hint+'</small></span><span class="go">›</span></div>'}).join('');
 return '<div class="reward-rail"><div class="panel">'+panelTitle('star','共鸣预览 · 选牌影响','#e2e6ff',
   '<button data-act="openAtlas">星轨图鉴›</button>')+
  '<div class="reso-offer">'+(offers||'<span style="color:var(--mut)">卡牌奖励已领取</span>')+'</div></div>'+
  '<div class="panel">'+panelTitle('map','下一节点预告','#5ecf9b')+
  '<div class="reward-next">'+(nextHTML||'<span style="color:var(--mut)">前方道路尚未揭示</span>')+'</div></div></div>'}
VIEWS.reward=function(){var r=run(),rw=S().reward||{};if(!r)return VIEWS.title();
 var cards=arr(rw.cards||rw.cardChoices),relics=arr(rw.relicChoices||rw.relics);var claimed=rw.claimed||{};
 var pot=rw.potion?potionDefOf(rw.potion):null;
 var owned=arr(r.relics).slice(-6).map(function(rel){var d=relicDefOf(rel);if(!d)return'';
  return '<span class="ros-ic"'+tipAttr('<b>'+esc(d.name||'')+' '+esc(d.cn||'')+'</b><br>'+esc(d.desc||''))+'>'+
   art('relicIcon','',d)+'</span>'}).join('');
 var ownedCats={};arr(r.relics).forEach(function(rel){var d=relicDefOf(rel);
  if(d)ownedCats[d.cat]=(ownedCats[d.cat]||0)+1});
 var ownedCatChips=Object.keys(ownedCats).map(function(c){
  return '<span class="chip" style="border-color:#ffd98a">'+icon('relic','#ffd98a')+
   esc(RELIC_CAT[c]||c)+' <b>'+ownedCats[c]+'</b></span>'}).join('');
 return '<div class="screen">'+sceneBg(r.chapter||0,!!rw.boss,1)+topBar(false)+
 '<div class="shell"><div class="result-banner" style="padding:9px 14px"><h2 style="font-size:29px">'+(rw.nodeType==='boss'?'章节 Boss 已击败':rw.nodeType==='elite'?'精英已击败':'战斗胜利')+'</h2>'+
 '<div style="display:flex;gap:10px;justify-content:center;align-items:center;margin-top:4px;flex-wrap:wrap">'+
 '<span>🪙 金币 <b style="color:#ffd98a">+'+num(rw.gold)+'</b></span>'+
 (pot?'<span>🧪 药剂 '+esc(pot.cn||pot.name)+'</span>':'')+
 (rw.heal?'<span>❤ 回复 '+rw.heal+'</span>':'')+
 '<button class="btn sm" data-act="claimGold" '+(claimed.gold?'disabled':'')+'>'+(claimed.gold?'金币已领取':'领取金币 🪙'+num(rw.gold))+'</button>'+
 (pot?'<button class="btn sm" data-act="claimPotion" '+(claimed.potion?'disabled':'')+'>'+(claimed.potion?'药剂已领取':'领取药剂 🧪')+'</button>':'')+
 '</div></div>'+
 (relics.length&&!claimed.relic?'<div class="panel">'+panelTitle('relic',(rw.nodeType==='boss'?'Boss 遗物三选一':'遗物奖励'),'#ffd98a',
   '<span style="color:var(--mut);font-size:11.5px">点击遗物领取 · 已拥有 '+arr(r.relics).length+' 件</span>')+
  '<div class="choice-grid">'+relics.map(function(rel,i){var d=relicDefOf(rel);
   return '<button class="choice relic-choice" data-reward-relic="'+i+'"><span class="ic" style="width:72px;height:72px;flex:none">'+
    art('relicIcon','',d)+'</span><span style="flex:1;min-width:0"><h3>'+esc(d.name||'')+' '+esc(d.cn||'')+'</h3><p>'+esc(d.desc||'')+
    '</p><p><i>'+esc(d.flavor||'')+'</i></p>'+relicChips(d)+'</span>'+
    (relics.length===1&&owned?'<span class="relic-owned-strip"><span style="display:flex;flex-direction:column;gap:5px;align-items:flex-end">'+
     '<small style="color:var(--mut);letter-spacing:.14em">已拥有遗物 · 分类构成</small>'+
     '<span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">'+ownedCatChips+'</span></span>'+owned+'</span>':'')+
    '</button>'}).join('')+'</div></div>':'')+
 '<div class="reward-layout">'+rewardLeftRail()+
 '<div class="panel reward-panel" style="overflow:hidden;display:flex;flex-direction:column;min-height:0">'+
  panelTitle('deck','选择一张卡牌加入牌组（或跳过）','#79c8f2',
   '<button data-act="openDeck">查看牌组›</button>')+
  '<div style="display:flex;gap:16px;justify-content:center;align-items:center;flex:1;min-height:0;overflow-x:auto;padding:8px">'+
  (claimed.card?[]:cards).map(function(c,i){var inst=typeof c==='string'?{id:c}:c;
   return '<div style="text-align:center">'+cardHTML(inst,{size:'lg',attrs:'data-reward-card="'+i+'"'})+
   '<button class="btn sm primary" data-reward-card="'+i+'" style="margin-top:7px">'+t('choose')+'</button></div>'}).join('')+
  ((cards.length&&!claimed.card)?'':'<span style="color:var(--mut)">卡牌奖励已领取</span>')+'</div>'+
  '<div style="display:flex;gap:10px;justify-content:center;padding-top:6px">'+
  '<button class="btn" data-act="skipReward">'+t('skip')+'卡牌</button>'+backToMapBtn('领取并继续')+'</div></div>'+
 rewardRightRail(claimed.card?[]:cards)+'</div>'+
 '</div></div>'};
VIEWS.rewardBind=function(){
 $all('[data-reward-card]').forEach(function(el){el.onclick=function(){
  var rw=S().reward||{};var c=arr(rw.cards)[+el.getAttribute('data-reward-card')];
  var res=null;try{res=E().takeRewardCard&&E().takeRewardCard(typeof c==='string'?c:c.id)}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'已选择'),'deck','#ea626d');return}
  snd('card');toast('卡牌已加入牌组','deck','#5ecf9b');render()}});
 $all('[data-reward-relic]').forEach(function(el){el.onclick=function(){
  var rw=S().reward||{};var rel=arr(rw.relicChoices||rw.relics)[+el.getAttribute('data-reward-relic')];
  var res=null;try{res=E().takeRewardRelic&&E().takeRewardRelic(typeof rel==='string'?rel:rel.id)}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'已选择'),'relic','#ea626d');return}
  snd('relic');toast('遗物已获得','relic','#ffd98a');render()}});
 bindPotionButtons(app);bindCardDetail(app)};
function finishReward(){var res=null;
 try{res=E().skipReward?E().skipReward():null}catch(e){}
 if(res&&res.victory){go('result',{win:true});return}
 if(res&&res.nextChapter)showBannerSoon('新章节',chapterDef(run()?run().chapter||0:0).cn||'');
 go('map')}
function showBannerSoon(main,sub){setTimeout(function(){toast('<b>'+esc(main)+'</b> '+esc(sub||''),'chapter','#ffd98a')},60)}
VIEWS.shop=function(){var r=run(),shop=S().shop||{};if(!r)return VIEWS.title();
 var npc=npcByRole(['meridian','curator','merchant'],0);
 function itemCard(it,i,kind){var def=kind==='card'?cardDefOf(it):kind==='relic'?relicDefOf(it):potionDefOf(it);
  if(!def)return'';var key=kind+':'+i;
  var price=num(it&&it.price!=null?it.price:(shop.prices||{})[key]),cant=num(r.gold)<price;
  it={sold:!!(it&&it.sold)||!!(shop.sold||{})[key]};
  var visual=kind==='card'?cardHTML(def,{size:'sm'}):
   '<div class="big-ic">'+art(kind==='relic'?'relicIcon':'potionIcon','',def)+'</div>';
  return '<div class="shop-item'+(it.sold?' sold':'')+'">'+visual+
   (kind!=='card'?'<b class="serif" style="color:#fff3d6;text-align:center">'+esc(def.name||'')+'<br><small style="color:var(--lunar)">'+
    esc(def.cn||'')+'</small></b><small style="color:#cdd9ee;text-align:center;line-height:1.35">'+esc(def.desc||'')+'</small>':'')+
   '<span class="price'+(cant?' cant':'')+'">'+icon('coin')+price+'</span>'+
   '<button class="btn sm '+(cant?'':'primary')+'" data-buy="'+kind+':'+i+'" '+(it.sold||cant?'disabled':'')+'>'+
   (it.sold?t('sold'):cant?'金币不足':t('buy'))+'</button></div>'}
 var services=arr(shop.services);
 if(!services.length)services=[{kind:'remove',label:'移除一张卡牌',price:shop.removePrice||60,icon:'flame'},
  {kind:'upgrade',label:'升级一张卡牌 ★',price:shop.upgradePrice||65,icon:'hammer'},
  {kind:'transform',label:'转化一张卡牌',price:shop.transformPrice||70,icon:'star'},
  {kind:'reroll',label:'重掷商品（剩 '+(shop.rerollsLeft==null?3:shop.rerollsLeft)+' 次）',price:25+num(r.rerollCount)*15,icon:'moon'}];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(t('shop'),'The Curator of Stars · Meridian 的古代收藏陈列室',
   '<span class="chip">'+icon('coin')+' 金币 <b>'+num(r.gold)+'</b></span>'+backToMapBtn(t('leave')+'商店'))+
  '<div class="npc-stage shop">'+npcStage(npc,'“星辰的碎片从不贬值，缚星者。看看今天的收藏——卡牌、遗物、药剂，还有为你牌组瘦身的服务。”',r.chapter)+
  '<div class="shop-scroll"><div class="panel">'+panelTitle('deck','卡牌货架','#79c8f2')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.cards).length)+',1fr)">'+
   arr(shop.cards).map(function(it,i){return itemCard(it,i,'card')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">我的牌组构成 · '+arr(r.deck).length+' 张（买牌前对照属性与类型）</div>'+
   '<div class="log-cats">'+(function(){var st=buildStats();
     return ['solar','lunar','void','nature','astral','wild'].map(function(a){
      return '<span class="chip" style="border-color:'+ATTR[a].c+'">'+attrIcon(a)+ATTR[a].cn+' <b>'+((st.byAttr||{})[a]||0)+'</b></span>'}).join('')+
     '<span class="chip">'+icon('sword','#ea626d')+'攻击 <b>'+((st.byType||{}).attack||0)+'</b></span>'+
     '<span class="chip">'+icon('shield','#62a6ed')+'技能 <b>'+((st.byType||{}).skill||0)+'</b></span>'+
     '<span class="chip">'+icon('star','#a16deb')+'持续 <b>'+((st.byType||{}).power||0)+'</b></span>'})()+
   '</div></div></div>'+
  '<div class="grid cols2"><div class="panel" style="display:flex;flex-direction:column">'+panelTitle('relic','遗物陈列','#e9a847')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.relics).length)+',1fr)">'+
   arr(shop.relics).map(function(it,i){return itemCard(it,i,'relic')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">已拥有遗物 · '+arr(r.relics).length+' 件</div>'+
   '<div class="relic-grid" style="grid-template-columns:repeat(8,1fr)">'+arr(r.relics).slice(0,8).map(relicCell).join('')+'</div></div></div>'+
  '<div style="display:flex;flex-direction:column;gap:9px;min-height:0"><div class="panel" style="flex:1;display:flex;flex-direction:column">'+panelTitle('potion','药剂','#4fd8c8')+
   '<div class="shop-grid" style="grid-template-columns:repeat('+Math.max(1,arr(shop.potions).length)+',1fr)">'+
   arr(shop.potions).map(function(it,i){return itemCard(it,i,'potion')}).join('')+'</div>'+
   '<div class="shop-fill"><div style="font-size:11px;color:var(--mut);margin-bottom:3px">药剂栏 '+arr(r.potions).filter(Boolean).length+'/'+potionCap(r)+'</div>'+
   '<div style="display:flex;gap:4px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</div></div></div>'+
  '<div class="panel">'+panelTitle('hammer','服务','#f2d38a')+
   services.map(function(s,i){var cant=num(r.gold)<num(s.price);
    return '<div class="mini-row">'+icon(s.icon||'star')+'<span style="flex:1">'+esc(s.label||s.kind)+'</span>'+
    '<span class="price'+(cant?' cant':'')+'">'+icon('coin')+num(s.price)+'</span>'+
    '<button class="btn sm" data-service="'+i+'" '+(cant||s.sold?'disabled':'')+'>'+(s.sold?'已用':'使用')+'</button></div>'}).join('')+
   '</div></div></div></div></div></div></div>'};
VIEWS.shopBind=function(){var shop=S().shop||{};
 $all('[data-buy]').forEach(function(b){b.onclick=function(){var p=b.getAttribute('data-buy').split(':');
  confirmBox('确认购买','花费金币购买这件商品？',function(){
   var res=null;try{res=E().buy?E().buy(p[0],+p[1]):null}catch(e){toast(esc(e.message),'coin','#ea626d')}
   if(res&&res.ok===false)toast(esc(res.reason||'购买失败'),'coin','#ea626d');
   else{snd('coin');toast('购买成功','coin','#ffd98a')}render()})}});
 $all('[data-service]').forEach(function(b){b.onclick=function(){
  var services=[{kind:'remove'},{kind:'upgrade'},{kind:'transform'},{kind:'reroll'}];
  var kind=(arr(shop.services)[+b.getAttribute('data-service')]||services[+b.getAttribute('data-service')]||{}).kind;
  function svc(uid){var res=null;try{res=E().shopService?E().shopService(kind,uid):null}catch(e){}
   if(res&&res.ok===false){toast(esc(res.reason||'服务失败'),'hammer','#ea626d');return}
   snd('coin');toast('服务完成','hammer','#ffd98a');render()}
  if(kind==='reroll')svc(null);
  else pickDeckCard(kind==='remove'?'选择要移除的卡牌':kind==='upgrade'?'选择要升级的卡牌':'选择要转化的卡牌',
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
 var opts=[['rest','flame','Rest 休息','恢复 '+heal+' 点生命（30% 上限）','#ea626d'],
  ['smith','hammer','Smith 锻造','由 Bram 升级一张卡牌 ★','#ffd98a'],
  ['meditate','moon','Meditate 冥想','下场战斗开始时获得护盾与能量','#79c8f2'],
  ['purify','star','Purify 净化','移除一张诅咒 / 状态牌','#e2e6ff'],
  ['brew','potion','Brew 炼制','获得一瓶随机药剂（有空槽时）','#4fd8c8'],
  ['scout','eye','Scout 侦察','揭示前方全部地图节点','#5ecf9b'],
  ['study','book','Study 研习','获得一张随机优质卡牌','#f28bb4']];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(t('camp'),'The Keeper of the Last Flame · Mira 的篝火旁',
   '<span class="chip">'+icon('heart','#ea626d')+' <b>'+num(r.hp)+'/'+num(r.maxHp)+'</b></span>')+
  '<div class="npc-stage">'+npcStage(mira,'“火还燃着，坐下吧。休息、锻造，或只是望一会儿星星——选择之后我们继续赶路。”',r.chapter)+
  '<div><div class="choice-grid">'+opts.map(function(o){
   return '<button class="choice" data-camp="'+o[0]+'">'+icon(o[1],o[4])+
    '<span><h3>'+o[2]+'</h3><p>'+o[3]+'</p></span></button>'}).join('')+'</div>'+
  '<div class="panel" style="margin-top:10px;display:flex;gap:12px;align-items:center">'+
   '<div style="width:86px;height:112px;flex:none;border:1px solid var(--bronze);border-radius:8px;overflow:hidden">'+npcFig(bram)+'</div>'+
   '<div><b class="serif" style="color:var(--gold);font-size:16px">'+esc(bram.name||'Bram Ashforge')+' · '+esc(bram.cn||'余烬铁匠')+'</b>'+
   '<p style="color:#cdd9ee;line-height:1.55">机械手臂敲打着星辰钢。“把牌放上铁砧，孩子。火候到了，它会自己记住星光。”选择 Smith 即可升级卡牌，升级前后效果可在牌组中对比。</p></div></div>'+
  '</div></div></div></div>'};
VIEWS.campBind=function(){$all('[data-camp]').forEach(function(b){b.onclick=function(){
 var k=b.getAttribute('data-camp');
 function done(res){if(res&&res.ok===false){toast(esc(res.reason||'行动失败'),'flame','#ea626d');return}
  snd('heal');toast('营地行动完成'+(res&&res.text?'：'+esc(res.text):''),'flame','#ffd98a');
  try{E().leaveRoom&&E().leaveRoom()}catch(e){}go('map')}
 function act(uid){var res=null;try{res=E().campAction?E().campAction(k,uid):null}catch(e){}
  if(!res){try{res=k==='rest'?E().restHeal():k==='smith'?E().smithUpgrade(uid):E().meditate&&E().meditate()}catch(e){}}
  done(res)}
 if(k==='smith')pickDeckCard('Bram 的铁砧 — 选择升级的卡牌',function(inst){act(inst.uid)},
  function(inst){return !isUp(inst)});
 else act(null)}})};
VIEWS.event=function(){var r=run(),ev=S().event||{};if(!r)return VIEWS.title();
 var def=ev.def||byId(D().events,ev.defId||ev.id)||ev;
 var npc=byId(D().npcs,def.npc)||npcByRole([],7);
 var choices=arr(ev.choices&&ev.choices.length?ev.choices:def.choices);
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+
  shellHead(esc(def.cn||def.name||t('event')),esc(def.name||''),
   '<span class="chip">'+icon('heart','#ea626d')+' <b>'+num(r.hp)+'/'+num(r.maxHp)+'</b></span>'+
   '<span class="chip">'+icon('coin')+' <b>'+num(r.gold)+'</b></span>')+
  '<div class="npc-stage">'+npcStage(npc,esc(def.desc||def.text||''),r.chapter)+
  '<div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="panel" style="flex:1.15;min-height:190px;overflow:hidden;position:relative">'+
   sceneBg(r.chapter||0,false,1)+
   '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:26px">'+
   '<span class="ic" style="width:150px;height:150px;filter:drop-shadow(0 10px 22px #000)">'+
   art('icon','',def.icon||'moon','#e2e6ff')+'</span>'+
   '<span class="event-illu-text"><span class="serif">'+esc(def.cn||def.name||'')+'</span>'+
   '<span class="event-illu-desc">'+esc(def.desc||def.text||'')+'</span>'+
   '<span class="log-cats">'+choices.map(function(c,i){
     return '<span class="chip" style="border-color:#ffd98a">'+icon('star','#ffd98a')+'选项 '+(i+1)+' '+esc(c.label||c.cn||'')+'</span>'}).join('')+
   '</span></span></div></div>'+
  (ev.result?'<div class="result-banner"><div style="font-size:16px;line-height:1.6">'+
    esc(typeof ev.result==='string'?ev.result:ev.result.text||'')+'</div></div>'+
    '<div style="text-align:center">'+backToMapBtn()+'</div>'
   :'<div class="event-choices">'+choices.map(function(c,i){
     var fxMeta={heal:['heart','#5ecf9b','治疗'],gold:['coin','#ffd98a','金币'],goldRisk:['coin','#e9a847','金币风险'],
      cardReward:['deck','#79c8f2','卡牌'],relic:['relic','#f2d38a','遗物'],potion:['potion','#4fd8c8','药剂'],
      curse:['skull','#a16deb','诅咒'],upgrade:['hammer','#ffd98a','升级'],remove:['flame','#ea626d','移除'],
      maxHp:['heart','#f28bb4','生命上限'],damage:['sword','#ea626d','受伤'],blessing:['star','#e2e6ff','祝福']};
     var chips=arr(c.fx).map(function(f){var m=fxMeta[f.k]||['star','#e2e6ff',f.k];
      return '<span class="chip" style="border-color:'+m[1]+'">'+icon(m[0],m[1])+m[2]+(f.n?' <b>'+f.n+'</b>':'')+'</span>'}).join('');
     var firstFx=arr(c.fx)[0],fm=firstFx?fxMeta[firstFx.k]:null;
     return '<button class="choice event-opt" data-event-choice="'+i+'">'+
     '<span class="eo-icon" style="color:'+(fm?fm[1]:'#ffd98a')+';border-color:'+(fm?fm[1]:'#ffd98a')+'">'+
      icon(c.icon||(fm?fm[0]:'star'),fm?fm[1]:'#ffd98a')+'</span>'+
     '<span class="eo-main"><h3>'+esc(c.label||c.cn||c.name||('选项 '+(i+1)))+'</h3><p>'+esc(c.desc||c.text||'')+'</p>'+
     (chips?'<span class="eo-chips">'+chips+'</span>':'')+'</span>'+
     '<span class="eo-go">'+icon('arrow','#ffd98a')+'<small>选择</small></span></button>'}).join('')+'</div>')+
  '<div class="panel party-strip"><span class="thumb">'+heroFig(r.charId)+'</span>'+
   '<span style="flex:1;min-width:0"><b class="serif" style="color:#fff3d6">'+esc(charDefOf(r.charId).cn||'')+'</b>'+
   '<span style="display:block;margin-top:3px">'+hpBar(r.hp,r.maxHp,0)+'</span></span>'+
   '<span class="log-cats">'+
    [['coin','金币',num(r.gold),'#ffd98a'],['deck','牌组',arr(r.deck).length,'#79c8f2'],
     ['relic','遗物',arr(r.relics).length,'#e9a847'],['potion','药剂',arr(r.potions).filter(Boolean).length+'/'+potionCap(r),'#4fd8c8'],
     ['room','房间',num(r.floor)+1,'#f28bb4']].map(function(x){
     return '<span class="chip" style="border-color:'+x[3]+'">'+icon(x[0],x[3])+x[1]+' <b>'+x[2]+'</b></span>'}).join('')+
   '</span><span style="display:flex;gap:4px">'+arr(r.potions).map(function(p,i){return potionBtn(p,i)}).join('')+'</span></div>'+
  '</div></div></div></div>'};
VIEWS.eventBind=function(){$all('[data-event-choice]').forEach(function(b){b.onclick=function(){
 var i=+b.getAttribute('data-event-choice');var res=null;
 try{res=E().chooseEvent&&E().chooseEvent(i)}catch(e){toast(esc(e.message),'moon','#ea626d');return}
 snd('event');
 if(battle()&&!battle().over){go('battle');return}
 if(res&&res.ok===false){toast(esc(res.reason||'选择失败'),'moon','#ea626d');return}
 if(res&&typeof res==='object'&&res.result&&S().event)S().event.result=res.result;
 else if(typeof res==='string'&&S().event)S().event.result=res;
 if(S().event&&!S().event.result)S().event.result='命运的丝线轻轻颤动，你的选择已经生效。';
 render()}})};
VIEWS.treasure=function(){var r=run();if(!r)return VIEWS.title();
 var opened=S().pending&&S().pending.opened?(S().pending._uiText||'宝箱已开启'):null;
 return '<div class="screen">'+sceneBg(r.chapter||0,false,1)+topBar(false)+'<div class="shell">'+
  shellHead(t('treasure'),'古代星辰宝箱 · 领取或放弃由你决定','')+
  '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">'+
  '<button id="chest-btn" style="width:min(430px,60vh);animation:floaty 3s ease-in-out infinite"'+
   tipAttr(opened?'宝箱已开启':'点击开启宝箱')+'>'+
   art('icon','<svg viewBox="0 0 200 160"><rect x="25" y="65" width="150" height="75" rx="10" fill="#5d3a0e" stroke="#e5c98a" stroke-width="5"/><path d="M25 70a75 55 0 0 1 150 0z" fill="#8a5a1d" stroke="#e5c98a" stroke-width="5"/><circle cx="100" cy="82" r="15" fill="#ffd98a"/></svg>','chest','#ffd98a')+'</button>'+
  (opened?'<div class="result-banner"><h2 style="font-size:26px">宝箱开启</h2><div>'+esc(opened)+'</div></div>'+backToMapBtn()
   :'<div style="display:flex;gap:11px"><button class="btn primary" data-act="openChest">'+icon('chest')+'开启宝箱</button>'+
    '<button class="btn" data-act="toMap">放弃并离开</button></div>')+
  '</div></div></div>'};
VIEWS.treasureBind=function(){var b=document.getElementById('chest-btn');
 function open(){var res=null;try{res=E().openTreasure&&E().openTreasure()}catch(e){}
  if(res&&res.ok===false){toast(esc(res.reason||'开启失败'),'chest','#ea626d');return}
  var rr=(res&&res.result)||{};
  var txt='🪙 +'+num(rr.gold)+' 金币';
  if(rr.relic){var rd=relicDefOf(rr.relic);txt+='　·　✦ 遗物 '+(rd?(rd.cn||rd.name):rr.relic)}
  if(rr.potion){var pd=potionDefOf(rr.potion);txt+='　·　🧪 药剂 '+(pd?(pd.cn||pd.name):rr.potion)}
  S().pending=S().pending||{};S().pending.opened=true;S().pending._uiText=txt;
  snd('chest');render()}
 if(b)b.onclick=open;
 $all('[data-act="openChest"]').forEach(function(x){x.onclick=open})};
VIEWS.special=function(){var r=run(),kind=viewArg||'special';if(!r)return VIEWS.title();
 var conf={forge:{npc:['bram','smith'],title:'余烬铁匠铺',speech:'“升级、转化、复制——铁砧上什么都能重铸。”'},
  smith:{npc:['bram','smith'],title:'余烬铁匠铺',speech:'“升级、转化、复制——铁砧上什么都能重铸。”'},
  shrine:{npc:['priestess','silent'],title:'静默神殿',speech:'祭司捧着白色星辰水晶，无声地注视着你。'},
  observatory:{npc:['orin','astronomer'],title:'星轨观测站',speech:'“星轨不会说谎。选择一种属性，下场战斗预置两格。”'},
  special:{npc:[],title:'特殊房间',speech:'星辰在此处格外明亮。'}}[kind]||{npc:[],title:'特殊房间',speech:''};
 var npc=npcByRole(conf.npc,2);
 var opts={
  forge:[['upgrade','hammer','升级卡牌','选择一张卡牌升级 ★'],['transform','star','转化卡牌','将一张牌转化为随机新牌'],
   ['copy','deck','复制卡牌','复制一张牌加入牌组（限一次）']],
  shrine:[['purify','star','净化诅咒','移除一张诅咒牌'],['bless','sun','星辰祝福','下场战斗 +14 护盾 +1 力量'],
   ['risk','void','风险与奖励','失去 8 生命，换取 Boss 遗物']],
  observatory:[['constellation:solar','sun','预置太阳星轨','下场战斗星轨预置两格太阳'],
   ['constellation:lunar','moon','预置月亮星轨','下场战斗星轨预置两格月亮'],
   ['constellation:void','void','预置虚空星轨','下场战斗星轨预置两格虚空'],
   ['reveal','eye','揭示星图','揭示本章全部地图节点'],
   ['card','deck','星灵卡牌','获得一张星灵属性卡牌']],
  special:[['reveal','eye','揭示星图','揭示全部节点']]}[kind]||[];
 return '<div class="screen">'+topBar(false)+'<div class="shell">'+shellHead(conf.title,'特殊房间 · 真实结算','')+
  '<div class="npc-stage">'+npcStage(npc,conf.speech,r.chapter)+
  '<div><div class="choice-grid" style="grid-template-columns:1fr">'+opts.map(function(o){
   return '<button class="choice" data-special="'+o[0]+'">'+icon(o[1],'#ffd98a')+
   '<span><h3>'+o[2]+'</h3><p>'+o[3]+'</p></span></button>'}).join('')+'</div>'+
  '<div style="margin-top:12px;text-align:center"><button class="btn" data-act="toMap">'+t('leave')+'</button></div>'+
  '</div></div></div></div>'};
VIEWS.specialBind=function(){$all('[data-special]').forEach(function(b){b.onclick=function(){
 var raw=b.getAttribute('data-special'),parts=raw.split(':'),k=parts[0],arg=parts[1]||null;
 function done(res){if(res&&res.ok===false){toast(esc(res.reason||'行动失败'),'star','#ea626d');return}
  snd('relic');toast('完成'+(res&&res.text?'：'+esc(res.text):''),'star','#ffd98a');
  try{E().leaveRoom&&E().leaveRoom()}catch(e){}go('map')}
 function act(a){var res=null;try{res=E().specialAction?E().specialAction(k,a):null}catch(e){}done(res)}
 if(k==='upgrade'||k==='transform'||k==='copy')
  pickDeckCard(k==='upgrade'?'升级卡牌':k==='transform'?'转化卡牌':'复制卡牌',
   function(inst){act(inst.uid)},k==='upgrade'?function(inst){return !isUp(inst)}:null);
 else act(arg)}})};
VIEWS.result=function(){var r=run()||{},win=viewArg&&viewArg.win,m=meta(),st=r.stats||{};
 var ch=charDefOf(r.charId);
 return '<div class="screen">'+sceneBg(win?3:(r.chapter||0),win,win?3:1)+
 '<div class="shell" style="align-items:center;justify-content:center">'+
 '<div style="width:min(880px,94vw);display:flex;flex-direction:column;gap:11px;position:relative;z-index:2">'+
 '<div class="result-banner"><h2>'+(win?'✦ 天穹重光 ✦':'星辰熄灭')+'</h2>'+
 '<div>'+(win?'永恒挽歌沉寂，新的第一缕晨光升起。缚星者重构了命运。':'缚星者倒在了第'+((r.chapter||0)+1)+'章，但星轨记得每一次尝试。')+'</div></div>'+
 '<div class="grid cols2"><div class="panel" style="display:flex;gap:13px;align-items:center">'+
  '<div style="width:130px;height:170px;flex:none;border:1px solid var(--bronze);border-radius:9px;overflow:hidden">'+heroFig(ch.id)+'</div>'+
  '<div style="flex:1"><b class="serif" style="font-size:19px;color:#fff3d6">'+esc(ch.name||'')+' · '+esc(ch.cn||'')+'</b>'+
  [['clock','用时',fmtTime(runSeconds())],['room','抵达房间',(num(r.floor)+1)],
   ['deck','最终牌组',arr(r.deck).length+' 张'],['relic','遗物',arr(r.relics).length+' 件'],
   ['coin','剩余金币',num(r.gold)]].map(function(x){
    return '<div class="kv"><span>'+icon(x[0])+' '+x[1]+'</span><b>'+x[2]+'</b></div>'}).join('')+'</div></div>'+
 '<div class="panel">'+panelTitle('chart','本局统计','#4fd8c8')+
  [['sword','造成伤害',st.dealt||0],['skull','战斗胜利',st.wins||0],['star','星轨共鸣',st.resonances||0],
   ['flame','精英胜利',st.elites||0],['deck','打出卡牌',st.cardsPlayed||0],['trophy','Boss 胜利',st.bosses||0]].map(function(x){
   return '<div class="kv"><span>'+icon(x[0])+' '+x[1]+'</span><b>'+x[2]+'</b></div>'}).join('')+'</div></div>'+
 '<div style="display:flex;gap:11px;justify-content:center">'+
 '<button class="btn primary" data-act="again">'+icon('sword')+t('again')+'</button>'+
 '<button class="btn" data-act="backTitle">'+icon('home')+t('menu')+'</button>'+
 '<button class="btn blue" data-act="openHistory">'+icon('scroll')+t('history')+'</button></div>'+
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
 return codexShell(t('cards'),'共 '+cards.length+' 张 · 已发现 '+metaSetCount('cardsCollected'),
  panelTitle('deck','分类筛选')+
  '<input type="text" id="codex-q" placeholder="搜索名称 / 效果" value="'+esc(f.q||'')+'">'+
  '<div class="ptitle" style="margin-top:6px">职业</div>'+filterBtns('cls',[['all','全部']].concat(
    Object.keys(CLS).map(function(k){return[k,CLS[k].cn]})))+
  '<div class="ptitle" style="margin-top:6px">稀有度</div>'+filterBtns('rarity',[['all','全部']].concat(
    Object.keys(RAR).map(function(k){return[k,RAR[k]]})))+
  '<div class="ptitle" style="margin-top:6px">星辰属性</div>'+filterBtns('attr',[['all','全部']].concat(
    Object.keys(ATTR).map(function(k){return[k,ATTR[k].cn]}))),
  '<div class="card-grid">'+list.map(function(c){
   return cardHTML(c,{size:'sm',attrs:'data-codex-card="'+esc(c.id)+'"'})}).join('')+'</div>',
  sel?'<div style="display:flex;flex-direction:column;align-items:center;gap:9px">'+cardHTML(sel,{size:'lg'})+
   '<button class="btn sm" data-card-detail="'+esc(sel.id)+'">升级前后对比</button>'+
   '<p style="color:#cdd9ee;line-height:1.6;text-align:center"><i>'+esc(sel.flavor||'')+'</i></p>'+
   '<div class="kv" style="width:100%"><span>收藏状态</span><b>'+(((m.stats||{}).cardsCollected||{})[sel.id]?'已发现':'未发现')+'</b></div>'+
   '<div class="kv" style="width:100%"><span>历史使用</span><b>'+(((m.cardStats||{})[sel.id]||{}).uses||0)+' 次</b></div></div>':'')};
VIEWS.cardsBind=function(){bindCodexFilters();bindCardDetail(app);
 $all('[data-codex-card]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-card');render()}});
 var q=document.getElementById('codex-q');if(q)q.oninput=function(){codexFilter.q=q.value;
  var pos=q.selectionStart;render();var nq=document.getElementById('codex-q');
  if(nq){nq.focus();nq.setSelectionRange(pos,pos)}}};
VIEWS.relics=function(){var relics=arr(D().relics),m=meta();
 var sel=relicDefOf(codexSel)||relics[0];
 var cats={};relics.forEach(function(r){cats[r.cat||r.category||'特殊']=1});
 var list=relics.filter(function(r){return !codexFilter.cat||codexFilter.cat==='all'||(r.cat||r.category)===codexFilter.cat});
 return codexShell(t('relics'),'共 '+relics.length+' 件（含职业初始遗物）· 已发现 '+metaSetCount('relicsFound'),
  panelTitle('relic','类别')+filterBtns('cat',[['all','全部']].concat(Object.keys(cats).map(function(k){return[k,k]}))),
  '<div class="tile-grid">'+list.map(function(r){var seen=((m.stats||{}).relicsFound||{})[r.id];
   return '<button class="tile'+(sel&&sel.id===r.id?' sel':'')+(seen?'':' locked')+'" data-codex-relic="'+esc(r.id)+'">'+
   '<div class="big-ic">'+art('relicIcon','',r)+'</div><b>'+esc(r.name||'')+'</b><small>'+esc(r.cn||'')+' · '+esc(r.cat||'')+'</small></button>'}).join('')+'</div>',
  sel?'<div style="text-align:center"><div class="ic" style="width:150px;height:150px;margin:auto">'+art('relicIcon','',sel)+'</div>'+
   '<h3 class="serif" style="font-size:21px;color:#fff3d6">'+esc(sel.name||'')+'</h3><div style="color:var(--lunar)">'+esc(sel.cn||'')+'</div>'+
   '<p style="line-height:1.65;margin:9px 0">'+esc(sel.desc||'')+'</p><p style="color:var(--mut)"><i>'+esc(sel.flavor||'')+'</i></p>'+
   '<div class="kv"><span>发现状态</span><b>'+(((m.stats||{}).relicsFound||{})[sel.id]?'已发现':'未发现')+'</b></div>'+
   '<div class="kv"><span>历史获得 / 触发</span><b>'+(((m.relicStats||{})[sel.id]||{}).got||0)+' / '+(((m.relicStats||{})[sel.id]||{}).triggers||0)+'</b></div></div>':'')};
VIEWS.relicsBind=function(){bindCodexFilters();
 $all('[data-codex-relic]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-relic');render()}})};
VIEWS.bestiary=function(){var all=arr(D().enemies).concat(arr(D().bosses)),m=meta();
 var sel=byId(all,codexSel)||all[0];
 var list=all.filter(function(e){return !codexFilter.ch||codexFilter.ch==='all'||String(e.chapter)===codexFilter.ch});
 return codexShell(t('bestiary'),'32 种敌人 + 8 个 Boss · 已遭遇 '+metaSetCount('enemiesSeen'),
  panelTitle('skull','章节')+filterBtns('ch',[['all','全部'],['0','第一章'],['1','第二章'],['2','第三章'],['3','第四章']]),
  '<div class="tile-grid">'+list.map(function(e){var seen=((m.stats||{}).enemiesSeen||{})[e.id];
   return '<button class="tile'+(sel&&sel.id===e.id?' sel':'')+(seen?'':' locked')+'" data-codex-enemy="'+esc(e.id)+'">'+
   '<div class="big-ic">'+enemyFig(e,e.tier==='boss'||e.boss,1)+'</div><b>'+esc(e.name||'')+'</b><small>'+
   esc(e.cn||'')+' · '+esc(e.tier||'')+'</small></button>'}).join('')+'</div>',
  sel?'<div><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden;background:radial-gradient(85% 90% at 50% 20%,#33406b,#10182b)">'+
   enemyFig(sel,sel.tier==='boss'||sel.boss,1)+'</div>'+
   '<h3 class="serif" style="font-size:21px;color:#fff3d6;margin-top:7px">'+esc(sel.name||'')+' · '+esc(sel.cn||'')+'</h3>'+
   '<div class="kv"><span>所属区域</span><b>'+esc(chapterDef(sel.chapter||0).cn||'')+'</b></div>'+
   '<div class="kv"><span>生命范围</span><b>'+(Array.isArray(sel.hp)?sel.hp.join(' – '):sel.hp||'—')+'</b></div>'+
   '<p style="line-height:1.6;margin:7px 0">'+esc(sel.mechanic||sel.desc||'')+'</p>'+
   arr(sel.moves).map(function(mv){return '<div class="mini-row"><span class="ic">'+
    art('intentIcon','',mv.kind||mv.type||'attack')+'</span><b>'+esc(mv.name||mv.label||'')+'</b><span>'+
    esc(mv.desc||(mv.dmg?'伤害 '+mv.dmg+(mv.hits>1?'×'+mv.hits:''):''))+'</span></div>'}).join('')+
   '<p style="color:var(--mut)"><i>'+esc(sel.flavor||'')+'</i></p></div>':'')};
VIEWS.bestiaryBind=function(){bindCodexFilters();
 $all('[data-codex-enemy]').forEach(function(el){el.onclick=function(){codexSel=el.getAttribute('data-codex-enemy');render()}})};
VIEWS.atlas=function(){var res=arr(D().resonances),m=meta();
 return '<div class="screen">'+sceneBg(3,false,1)+'<div class="shell">'+
  shellHead(t('atlas'),'16 种星轨共鸣 · 精确顺序优先 · Wild 由玩家选择','')+
  '<div class="scroll"><div class="grid cols4">'+res.map(function(r){var seen=((m.stats||{}).resonanceTypes||{})[r.id];
   return '<div class="panel" style="'+(seen?'border-color:#ffd98a':'opacity:.88')+'">'+
   '<div style="display:flex;justify-content:center;gap:5px;padding:5px 0">'+
   arr(r.combo||r.attrs).map(function(a){return '<span class="slot filled" style="width:42px;height:42px;border-color:'+
    (ATTR[a]?ATTR[a].c:'#fff')+'">'+attrIcon(a)+'</span>'}).join('<span class="slot-link" style="align-self:center"></span>')+'</div>'+
   '<h3 class="serif" style="text-align:center;color:#fff3d6;font-size:16.5px">'+esc(r.name||'')+'</h3>'+
   '<div style="text-align:center;color:var(--lunar);font-size:12px">'+esc(r.cn||'')+(seen?' · 已触发':'')+'</div>'+
   '<p style="text-align:center;font-size:12.5px;line-height:1.5;margin-top:4px">'+esc(r.desc||r.text||'')+'</p></div>'}).join('')+
  '</div></div></div></div>'};
VIEWS.archive=function(){var chars=arr(D().chars),m=meta();
 var sel=charDefOf(codexSel||(chars[0]&&chars[0].id));
 return codexShell(t('archive'),'四位缚星者 · 独立立绘 / 牌组 / 通关记录',
  panelTitle('hero','职业')+chars.map(function(c){
   return '<button class="pick'+(c.id===sel.id?' on':'')+'" data-codex-char="'+esc(c.id)+'">'+esc(c.cn||c.name)+
   '<small>'+esc(c.name||'')+'</small></button>'}).join(''),
  '<div style="height:100%;min-height:420px;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(80% 85% at 50% 25%,'+
   ((CLS[sel.id]||{}).c||'#33406b')+'2e,transparent 72%)">'+
   '<div style="height:100%;max-height:640px">'+heroFig(sel.id)+'</div></div>',
  '<h3 class="serif" style="font-size:22px;color:#fff3d6">'+esc(sel.name||'')+'</h3>'+
  '<div style="color:var(--lunar)">'+esc(sel.cn||'')+' · '+esc(sel.role||sel.title||'')+'</div>'+
  '<p style="line-height:1.65;margin:9px 0">'+esc(sel.story||sel.desc||'')+'</p>'+
  '<div class="kv"><span>生命 / 能量</span><b>'+sel.hp+' / '+(sel.energy||3)+'</b></div>'+
  '<div class="kv"><span>被动</span><b style="max-width:64%;text-align:right">'+esc(sel.passive||'')+'</b></div>'+
  '<div class="kv"><span>通关 / 出战</span><b>'+(((m.charStats||{})[sel.id]||{}).wins||0)+' / '+(((m.charStats||{})[sel.id]||{}).runs||0)+'</b></div>'+
  '<div style="margin-top:8px">'+panelTitle('flame','推荐流派')+
  arr(sel.builds).map(function(b){return '<span class="chip" style="border-color:#a16deb;margin:2px">'+esc(b)+'</span>'}).join('')+'</div>')};
VIEWS.archiveBind=function(){$all('[data-codex-char]').forEach(function(el){
 el.onclick=function(){codexSel=el.getAttribute('data-codex-char');render()}})};
VIEWS.ach=function(){var list=arr(D().achievements),m=meta();
 var done=list.filter(function(a){return (m.achievements||{})[a.id]}).length;
 var achPct=list.length?Math.round(done/list.length*100):0;
 return '<div class="screen">'+sceneBg(0,false,1)+'<div class="shell">'+
  shellHead(t('ach'),'已解锁 '+done+' / '+list.length+' · 本地真实保存','')+
  '<div class="ach-head panel">'+icon('trophy','#ffd98a')+
   '<div class="ach-head-main"><b>成就总览 '+done+' / '+list.length+'</b>'+
   '<div class="bar xp"><i style="width:'+achPct+'%"></i><span>'+achPct+'%</span></div></div>'+
   '<span class="chip" style="border-color:#ffd98a">'+icon('check','#5ecf9b')+'已解锁 <b>'+done+'</b></span>'+
   '<span class="chip" style="border-color:#8b94a8">'+icon('lock','#a7b8cd')+'未解锁 <b>'+(list.length-done)+'</b></span>'+
   '<span class="chip" style="border-color:#79c8f2">'+icon('scroll','#79c8f2')+'下方区域可滚动查看全部 '+list.length+' 个</span></div>'+
  '<div class="scroll ach-scroll"><div class="ach-grid ach40">'+list.map(function(a){
   var st=(m.achievements||{})[a.id];var ap=null;
   try{ap=E().achievementProgress&&E().achievementProgress(a)}catch(e){}
   var prog=ap?num(ap.value!=null?ap.value:ap.progress):(st?1:0);
   var goal=ap?num(ap.goal!=null?ap.goal:ap.target,1):(a.goal||a.max||(a.cond&&a.cond.n)||1);
   return '<div class="ach'+(st?' done':'')+'">'+achIcon(a,!!st)+
   '<div style="flex:1"><b class="serif" style="color:#fff3d6">'+esc(a.name||'')+' '+esc(a.cn||'')+'</b>'+
   '<div style="font-size:12px;color:#cdd9ee;line-height:1.45">'+esc(a.desc||'')+'</div>'+
   '<div class="bar xp" style="margin-top:4px"><i style="width:'+Math.min(100,prog/goal*100)+'%"></i><span>'+
   Math.min(prog,goal)+' / '+goal+(st?' · '+esc(String((typeof st==='object'&&st.at)||st).slice(0,10)):'')+'</span></div></div></div>'}).join('')+
  '</div></div></div></div>'};
VIEWS.history=function(){var m=meta(),rows=arr(m.history);
 return '<div class="screen">'+sceneBg(1,false,1)+'<div class="shell">'+
  shellHead(t('history'),'本地战绩 · 共 '+rows.length+' 局','')+
  '<div class="scroll">'+(rows.length?'<div class="grid cols2">'+rows.map(function(h){
   return '<div class="panel" style="display:flex;gap:12px;align-items:center">'+
   '<div style="width:76px;height:100px;flex:none;border:1px solid var(--bronze);border-radius:8px;overflow:hidden">'+heroFig(h.charId)+'</div>'+
   '<div style="flex:1"><b class="serif" style="font-size:17px;color:'+(h.win?'#ffd98a':'#ff8f9a')+'">'+
   (h.win?'✦ 通关':'败北')+'</b> <span style="color:var(--mut)">'+esc(String(h.date||'').slice(0,10))+'</span>'+
   '<div class="kv"><span>职业 / 章节</span><b>'+esc(h.charName||h.charId||'')+' · 第'+((h.chapter||0)+1)+'章</b></div>'+
   '<div class="kv"><span>用时 / 牌组 / 遗物</span><b>'+fmtTime(h.elapsed||h.seconds)+' · '+(h.deckSize||'—')+' 张 · '+(h.relics||0)+' 件</b></div>'+
   '<div class="kv"><span>共鸣 / 种子</span><b>'+(h.resonances||0)+' 次 · '+esc(String(h.seed==null?'—':h.seed))+'</b></div></div></div>'}).join('')+'</div>'
   :'<div class="panel" style="text-align:center;padding:44px"><div class="serif" style="font-size:23px;color:#fff3d6">尚无战绩</div>'+
    '<p style="color:#cdd9ee;margin:9px 0 15px">完成第一次远征后，这里会记录你的每一局。</p>'+
    '<button class="btn primary" data-act="again">开始新冒险</button></div>')+'</div></div></div>'};
VIEWS.stats=function(){var m=meta(),ms=metaStats();
 var cells=[['sword','总出战',ms.runs||0,'#ea626d'],['trophy','通关',ms.wins||0,'#ffd98a'],
  ['skull','击败敌人',ms.kills||0,'#f28bb4'],['star','星轨共鸣',ms.resonances||0,'#e2e6ff'],
  ['deck','收集卡牌',metaSetCount('cardsCollected'),'#79c8f2'],['relic','发现遗物',metaSetCount('relicsFound'),'#e9a847'],
  ['coin','累计金币',ms.goldEarned||0,'#ffd98a'],['clock','战斗胜利',ms.battlesWon||0,'#4fd8c8'],
  ['flame','无伤胜利',ms.flawlessWins||0,'#f28bb4'],['crown','Boss 击杀',ms.bossesKilled||0,'#ea626d'],
  ['heart','遭遇敌人',metaSetCount('enemiesSeen'),' #5ecf9b'.trim()],['moon','事件完成',metaSetCount('eventsDone'),'#79c8f2']];
 return '<div class="screen">'+sceneBg(2,false,1)+'<div class="shell">'+
  shellHead(t('stats'),'生涯统计 · 本地真实数据','')+
  '<div class="grid cols4" style="flex:1;align-content:start">'+cells.map(function(c){
   return '<div class="panel" style="text-align:center;padding:18px 8px"><span class="ic" style="width:52px;height:52px;display:block;margin:auto">'+
   icon(c[0],c[3])+'</span><div class="serif" style="font-size:30px;color:#fff3d6">'+c[2]+'</div>'+
   '<div style="color:var(--mut)">'+c[1]+'</div></div>'}).join('')+'</div>'+
  '<div class="panel">'+panelTitle('hero','各职业战绩')+'<div class="grid cols4">'+
   arr(D().chars).map(function(c){var cs=(m.charStats||{})[c.id]||{};
    return '<div style="display:flex;gap:9px;align-items:center"><div style="width:56px;height:74px;flex:none;border:1px solid var(--bronze);border-radius:7px;overflow:hidden">'+
    heroFig(c.id)+'</div><div><b style="color:#fff3d6">'+esc(c.cn||c.name)+'</b><br><small style="color:#cdd9ee">出战 '+
    (cs.runs||0)+' · 通关 '+(cs.wins||0)+'</small></div></div>'}).join('')+'</div></div>'+
  '</div></div>'};
VIEWS.chronicle=function(){var vesper=npcByRole(['vesper','archivist'],5);
 var chapters=arr(D().chapters);
 return '<div class="screen">'+topBarIfRun()+'<div class="shell">'+
  shellHead(t('chronicle'),'World Chronicle · Vesper 星图档案官','')+
  '<div class="npc-stage"><div class="npc-portrait">'+sceneBg(3,false,1)+
   '<div class="fig">'+npcFig(vesper)+'</div><div class="npc-speech"><b>'+esc(vesper.name||'Vesper')+' · '+
   esc(vesper.cn||'星图档案官')+'</b><br>“七座王座、一次寂灭、无尽黑夜——我把它们都写在这里。”</div></div>'+
  '<div class="scroll"><div class="panel" style="margin-bottom:10px"><h3 class="serif" style="color:#fff3d6;font-size:20px">第一次寂灭</h3>'+
   '<p style="line-height:1.75;color:#e6ddc9;margin-top:6px">数千年前，天空由七座星辰王座维系，分别掌管生命、时间、死亡、记忆、秩序、混沌与重力。第一次寂灭撕碎了天穹：星辰坠落，时间断层，神灵疯狂。缚星者将星辰碎片、远古符文与神灵记忆封印为卡牌，穿越四个区域，抵达破碎天穹深处。</p></div>'+
  chapters.map(function(c,i){return '<div class="panel" style="margin-bottom:10px;display:grid;grid-template-columns:1fr 300px;gap:12px">'+
   '<div><h3 class="serif" style="color:#fff3d6;font-size:19px">第'+(i+1)+'章 · '+esc(c.name||'')+' '+esc(c.cn||'')+'</h3>'+
   '<p style="line-height:1.7;color:#e6ddc9;margin-top:5px">'+esc(c.desc||c.story||'')+'</p></div>'+
   '<div style="height:150px;border:1px solid var(--bronze);border-radius:8px;overflow:hidden;position:relative">'+sceneBg(i,false,1)+'</div></div>'}).join('')+
  '</div></div></div></div>'};
function topBarIfRun(){return run()?topBar(false):''}
VIEWS.credits=function(){var npcs=arr(D().npcs);
 return '<div class="screen">'+sceneBg(3,true,3)+'<div class="shell" style="align-items:center">'+
  shellHead(t('credits'),'ASTRAL REQUIEM: THE SHATTERED HEAVENS','')+
  '<div class="scroll" style="width:min(980px,96vw)"><div class="panel" style="text-align:center;padding:22px">'+
  art('logo','')+
  '<p style="line-height:1.8;color:#e6ddc9;margin-top:10px">原创 Roguelike Deckbuilder · 星轨共鸣系统 · 四职业 / 四章节 / 60 卡牌 / 24 遗物 / 32 敌人 / 8 Boss<br>'+
  '全部美术由程序化 SVG 在本地生成，全部音乐与音效由 Web Audio 本地合成，零外部请求，离线可玩。</p></div>'+
  '<div class="panel" style="margin-top:10px">'+panelTitle('hero','登场人物 · 12 位 NPC')+
  '<div class="tile-grid">'+npcs.map(function(n){return '<div class="tile"><div class="big-ic" style="width:96px;height:120px">'+
   npcFig(n)+'</div><b>'+esc(n.name||'')+'</b><small>'+esc(n.cn||'')+' · '+esc(n.role||'')+'</small></div>'}).join('')+'</div></div>'+
  '</div></div></div>'};
var tutStep=0,tutActive=false;
var TUT=[['energy','能量与手牌','每回合 3 点能量、抽 5 张牌。卡牌左上角是费用，金色能量球在手牌左侧。','#hand'],
 ['sword','打出攻击牌','点击攻击牌选中，再点击发光的敌人；也可以拖拽到敌人身上，双击自动攻击第一个敌人。','#hand'],
 ['eye','看懂敌人意图','敌人头顶徽章是下回合行动，红色数字是将受到的伤害。护盾不足时先打防御牌。','.stage'],
 ['star','星轨共鸣','卡牌属性按顺序填满起源 / 运行 / 天顶三槽，触发 16 种共鸣。悬停手牌可预览。','.constellation'],
 ['clock','结束回合','打完想打的牌后点击右下角「结束回合」。敌人按意图行动，然后你抽新牌。','.endturn'],
 ['map','探索与构筑','胜利后三选一卡牌；地图上金色发光节点可进入，商店买牌、营地休息锻造。','.hand-side']];
function tutOverlayHTML(){if(!tutActive)return'';
 var st=TUT[Math.min(tutStep,TUT.length-1)];
 return '<div class="tutorial-overlay"><div class="tut-card">'+
  '<div class="tut-head">'+icon(st[0],'#ffd98a')+'<b>互动教程 '+(tutStep+1)+' / '+TUT.length+' · '+st[1]+'</b></div>'+
  '<p>'+st[2]+'</p><div class="tut-dots">'+TUT.map(function(_,i){
   return '<i class="'+(i===tutStep?'on':i<tutStep?'done':'')+'"></i>'}).join('')+'</div>'+
  '<div class="tut-btns"><button class="btn sm" data-tut="skip">跳过教程</button>'+
  (tutStep>0?'<button class="btn sm" data-tut="prev">上一步</button>':'')+
  '<button class="btn sm primary" data-tut="next">'+(tutStep>=TUT.length-1?'完成教程':'下一步')+'</button></div></div></div>'}
function bindTutorial(){
 $all('[data-tut]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-tut');
  if(k==='skip'||(k==='next'&&tutStep>=TUT.length-1)){tutActive=false;tutStep=0;
   document.querySelectorAll('.tut-hl').forEach(function(x){x.classList.remove('tut-hl')});
   toast('教程结束 — 星轨与你同在','star','#ffd98a');render();return}
  tutStep=Math.max(0,Math.min(TUT.length-1,tutStep+(k==='next'?1:-1)));snd('click');render()}});
 if(tutActive){var sel=TUT[Math.min(tutStep,TUT.length-1)][3];
  var el=document.querySelector(sel);if(el)el.classList.add('tut-hl')}}
VIEWS.howto=function(){var steps=[
 ['sword','1 · 出牌战斗','每回合 3 能量、抽 5 张牌。点击手牌打出；攻击牌先选中，再点击发光的敌人。也可以把卡牌拖到敌人身上，双击攻击牌自动打第一个敌人。','#ea626d'],
 ['star','2 · 星轨共鸣','卡牌带太阳 / 月亮 / 虚空 / 自然 / 星灵属性。按顺序填满起源、运行、天顶三槽，触发 16 种共鸣——出牌顺序就是策略。Wild 万能牌由你选择属性。','#e2e6ff'],
 ['eye','3 · 看懂意图','敌人头顶的徽章是下回合行动：红色数字是将受到的伤害。右侧面板汇总预计总伤害，护盾不足时先防御。','#79c8f2'],
 ['map','4 · 探索地图','分支地图中发光的节点可以进入：战斗、精英、事件、商店、营地、宝箱与 Boss。每章终点是章节 Boss，第四章是最终 Boss。','#5ecf9b'],
 ['deck','5 · 构筑牌组','胜利后三选一卡牌；商店可买牌 / 遗物 / 药剂并移除卡牌；营地可休息或锻造升级。牌组越精炼，共鸣越稳定。','#e9a847'],
 ['relic','6 · 遗物与药剂','遗物提供被动增益，战斗中自动触发；药剂在右下角点击确认使用。职业资源（决意 / 回响 / 熵值 / 种子）是各职业的核心引擎。','#f28bb4']];
 return '<div class="screen">'+sceneBg(0,false,1)+'<div class="shell">'+
  shellHead(t('howto'),'60 秒上手 · 边玩边学',
   '<button class="btn primary" data-act="startTutorial">'+icon('play')+'互动教程（首战跟随）</button>'+
   '<button class="btn" data-act="again">直接开始</button>')+
  '<div class="scroll"><div class="grid cols3">'+steps.map(function(s,i){
   return '<button class="panel tut-step'+(i===tutStep?' on':'')+'" data-tutstep="'+i+'" style="padding:16px;text-align:left">'+
   '<span class="ic" style="width:54px;height:54px;display:block">'+
   icon(s[0],s[3])+'</span><h3 class="serif" style="color:#fff3d6;font-size:18px;margin:7px 0">'+s[1]+'</h3>'+
   '<p style="line-height:1.7;color:#e6ddc9">'+s[2]+'</p>'+
   '<span class="chip" style="border-color:'+s[3]+'">'+(i===tutStep?'● 当前步骤':'点击查看此步')+'</span></button>'}).join('')+'</div>'+
  '<div class="panel" style="margin-top:10px;display:flex;gap:10px;align-items:center;justify-content:center">'+
   '<button class="btn sm" data-tutnav="prev">上一步</button>'+
   '<span class="tut-dots">'+steps.map(function(_,i){return '<i class="'+(i===tutStep?'on':'')+'"></i>'}).join('')+'</span>'+
   '<button class="btn sm primary" data-tutnav="next">下一步</button>'+
   '<button class="btn sm" data-act="startTutorial">进入首战跟随教程</button></div>'+
  '<div class="panel" style="margin-top:10px">'+panelTitle('book','快捷键')+
  '<div style="display:flex;flex-wrap:wrap;gap:7px">'+['1–9 / 0 选牌','Tab 切目标','Enter 确认','E / 空格 结束回合','M 地图','D 牌组','R 遗物','P 药剂','C 星轨图鉴','B 怪物图鉴','L 战斗记录','H 帮助','Esc 关闭 / 暂停'].map(function(k){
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
  shellHead(t('daily'),'本地日期种子 · 无联网排行榜 · 本地最佳记录','')+
  '<div class="npc-stage"><div class="npc-portrait">'+sceneBg(1,false,1)+
   '<div class="fig">'+heroFig(fixed.id)+'</div><div class="npc-speech"><b>今日固定职业：'+esc(fixed.cn||'')+
   '</b><br>种子 '+esc(String(seed==null?'—':seed))+' · 所有玩家今天面对同一张地图。</div></div>'+
  '<div><div class="choice-grid" style="grid-template-columns:1fr">'+
   [['sun','固定种子','由本地日期生成：'+esc(String(seed==null?'—':seed))],
    ['hero','固定职业',(fixed.name||'')+' · '+(fixed.cn||'')],
    ['trophy','本地最佳','最佳成绩 '+esc(String((m.dailyBest||{}).score||'暂无'))+'（仅本地记录）'],
    ['star','特殊规则','星轨共鸣伤害与护盾 +2；精英房间更常见。']].map(function(x){
     return '<div class="choice" style="cursor:default">'+icon(x[0],'#ffd98a')+
     '<span><h3>'+x[1]+'</h3><p>'+x[2]+'</p></span></div>'}).join('')+'</div>'+
   '<div style="text-align:center;margin-top:14px"><button class="btn primary" data-act="startDaily" style="padding:13px 34px">'+
   icon('sun')+'开始今日挑战</button></div></div></div></div></div>'};
VIEWS.custom=function(){var chars=arr(D().chars),diffs=arr(D().difficulties);
 if(!customOpts.charId&&chars[0])customOpts={charId:chars[0].id,seed:'',difficulty:1,energyBonus:0,eventRate:1,eliteRate:1,ascension:0};
 return '<div class="screen">'+sceneBg(2,false,1)+'<div class="shell">'+
  shellHead(t('custom'),'全部参数真实生效','')+
  '<div class="grid cols2" style="flex:1;align-content:start"><div class="panel">'+panelTitle('hero','职业与难度')+
   '<div class="pick-row">'+chars.map(function(c){return '<button class="pick'+(customOpts.charId===c.id?' on':'')+
    '" data-custom-char="'+esc(c.id)+'">'+esc(c.cn||c.name)+'<small>'+esc(c.name||'')+'</small></button>'}).join('')+'</div>'+
   '<div class="pick-row" style="margin-top:9px">'+diffs.map(function(d,i){
    return '<button class="pick'+(customOpts.difficulty===i?' on':'')+'" data-custom-diff="'+i+'">'+esc(d.cn||d.name)+'</button>'}).join('')+'</div>'+
   '<label class="f">随机种子 <input type="text" id="custom-seed" placeholder="留空随机" value="'+esc(customOpts.seed||'')+'"></label>'+
   '<label class="f">初始能量修正 <select id="custom-energy">'+[-1,0,1,2].map(function(v){
     return '<option value="'+v+'"'+(customOpts.energyBonus===v?' selected':'')+'>'+(v>0?'+':'')+v+'</option>'}).join('')+'</select></label></div>'+
  '<div class="panel">'+panelTitle('gear','世界修正')+
   '<label class="f">事件频率 <select id="custom-event">'+[[0.5,'低'],[1,'标准'],[1.8,'高']].map(function(v){
     return '<option value="'+v[0]+'"'+(customOpts.eventRate===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select></label>'+
   '<label class="f">精英频率 <select id="custom-elite">'+[[0.5,'低'],[1,'标准'],[1.8,'高']].map(function(v){
     return '<option value="'+v[0]+'"'+(customOpts.eliteRate===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select></label>'+
   '<label class="f">进阶等级 <select id="custom-asc">'+Array.from({length:11}).map(function(_,i){
     return '<option value="'+i+'"'+(customOpts.ascension===i?' selected':'')+'>Ascension '+i+'</option>'}).join('')+'</select></label>'+
   '<p style="color:#cdd9ee;line-height:1.6;margin-top:7px">修正会写入本局种子与地图生成：事件 / 精英频率改变节点权重，能量修正改变每回合基础能量。</p></div></div>'+
  '<div style="text-align:center"><button class="btn primary" data-act="startCustom" style="padding:13px 38px">'+
  icon('sword')+'开始自定义冒险</button></div></div></div>'};
VIEWS.customBind=function(){
 $all('[data-custom-char]').forEach(function(b){b.onclick=function(){customOpts.charId=b.getAttribute('data-custom-char');render()}});
 $all('[data-custom-diff]').forEach(function(b){b.onclick=function(){customOpts.difficulty=+b.getAttribute('data-custom-diff');render()}})};
VIEWS.ascension=function(){var list=arr(D().ascensions);var m=meta();
 if(!list.length)list=Array.from({length:10}).map(function(_,i){
  return{level:i+1,cn:'进阶 '+(i+1),desc:'敌人更强，奖励更丰厚。'}});
 return '<div class="screen">'+sceneBg(3,true,2)+'<div class="shell">'+
  shellHead(t('asc'),'已解锁至 Ascension '+((m.unlocks||{}).ascension||0)+' · 选择后开始新冒险','')+
  '<div class="scroll"><div class="grid cols2">'+
  '<button class="choice'+(selAsc===0?'':'')+'" data-asc="0" style="'+(selAsc===0?'border-color:#ffd98a':'')+'">'+
   icon('leaf','#5ecf9b')+'<span><h3>Ascension 0 · 标准</h3><p>无额外修正。</p></span></button>'+
  list.map(function(a,i){var lv=a.level!=null?a.level:i+1;var locked=lv>((m.unlocks||{}).ascension||0)+1;
   return '<button class="choice" data-asc="'+lv+'" '+(locked?'disabled':'')+
   ' style="'+(selAsc===lv?'border-color:#ffd98a':'')+'">'+icon(locked?'lock':'flame',locked?'#626978':'#ea626d')+
   '<span><h3>Ascension '+lv+' · '+esc(a.cn||a.name||'')+'</h3><p>'+esc(a.desc||'')+(locked?'（通关上一级解锁）':'')+'</p></span></button>'}).join('')+
  '</div></div><div style="text-align:center"><button class="btn primary" data-act="ascStart" style="padding:12px 34px">'+
  icon('flame')+'以 Ascension '+selAsc+' 选择职业</button></div></div></div>'};
VIEWS.ascensionBind=function(){$all('[data-asc]').forEach(function(b){b.onclick=function(){
 selAsc=+b.getAttribute('data-asc');render()}})};
/* ---------- settings / pause ---------- */
function openSettings(){var m=openModal(t('settings'),
 '<div class="grid cols2"><div>'+
 '<label class="f">🎵 音乐音量 <input type="range" id="set-music" min="0" max="100" value="'+settings.music+'"><b id="set-music-v">'+settings.music+'</b></label>'+
 '<label class="f">🔊 音效音量 <input type="range" id="set-sfx" min="0" max="100" value="'+settings.sfx+'"><b id="set-sfx-v">'+settings.sfx+'</b></label>'+
 '<label class="f"><input type="checkbox" id="set-mute" '+(settings.mute?'checked':'')+'> 静音</label>'+
 '<label class="f">动画速度 <span class="seg" id="set-speed">'+[0.5,1,1.5,2,3].map(function(v){
   return '<button data-speed="'+v+'" class="'+(settings.speed===v?'on':'')+'">×'+v+'</button>'}).join('')+'</span></label>'+
 '<label class="f"><input type="checkbox" id="set-confirm" '+(settings.confirmEnd?'checked':'')+'> 有可用牌时确认结束回合</label>'+
 '<label class="f"><input type="checkbox" id="set-shake" '+(settings.shake?'checked':'')+'> 屏幕震动</label>'+
 '<label class="f"><input type="checkbox" id="set-tips" '+(settings.tips?'checked':'')+'> 战术提示</label>'+
 '<label class="f">界面缩放 UI Scale <span class="seg" id="set-uiscale">'+[0.85,1,1.15,1.3].map(function(v){
   return '<button data-uiscale="'+v+'" class="'+((settings.uiScale||1)===v?'on':'')+'">'+Math.round(v*100)+'%</button>'}).join('')+'</span></label>'+
 '<label class="f">语言 Language <span class="seg" id="set-lang">'+
  '<button data-lang="zh" class="'+(settings.lang==='zh'?'on':'')+'">中文</button>'+
  '<button data-lang="en" class="'+(settings.lang==='en'?'on':'')+'">English</button></span></label></div>'+
 '<div><div class="ptitle">'+icon('scroll')+'存档管理</div>'+
 '<div style="display:flex;flex-direction:column;gap:8px">'+
 '<button class="btn blue" data-set="export">导出存档（复制文本）</button>'+
 '<textarea id="save-text" rows="4" placeholder="粘贴存档文本后点击导入"></textarea>'+
 '<button class="btn green" data-set="import">导入存档</button>'+
 '<button class="btn red" data-set="wipe">删除进行中的冒险</button>'+
 '<button class="btn" data-set="defaults">恢复默认设置</button></div></div></div>');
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
   toast('存档已导出到文本框','scroll','#5ecf9b')}
  else if(k==='import'){var v=m.querySelector('#save-text').value.trim();if(!v)return;
   try{if(E().importSave)E().importSave(v);else{S().run=JSON.parse(v).run}
    toast('存档导入成功','scroll','#5ecf9b');closeModal();go(run()?'map':'title')}
   catch(e){toast('导入失败：存档文本无效','scroll','#ea626d')}}
  else if(k==='wipe')confirmBox('删除冒险？','进行中的冒险将被删除，生涯记录保留。',function(){
   try{E().clearRun&&E().clearRun()}catch(e){}S().run=null;S().battle=null;closeAllModals();go('title')});
  else{settings={lang:settings.lang,music:70,sfx:80,mute:false,speed:1,confirmEnd:true,shake:true,tips:true,uiScale:1};
   saveSettings();closeModal();openSettings()}}})}
function openPause(){var r=run();
 var m=openModal(t('pause'),
 '<div style="display:flex;flex-direction:column;gap:9px;max-width:380px;margin:auto">'+
 '<button class="btn primary" data-pause="resume">'+icon('play')+'继续游戏</button>'+
 (r?'<button class="btn" data-pause="map">'+icon('map')+t('map')+'</button>'+
     '<button class="btn" data-pause="deck">'+icon('deck')+t('deck')+'</button>'+
     '<button class="btn" data-pause="save">'+icon('scroll')+'保存并回主菜单</button>':'')+
 '<button class="btn" data-pause="settings">'+icon('gear')+t('settings')+'</button>'+
 '<button class="btn" data-pause="howto">'+icon('book')+t('howto')+'</button>'+
 '<button class="btn red" data-pause="abandon">'+icon('skull')+'放弃本局</button></div>');
 $all('[data-pause]',m).forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-pause');
  closeModal();
  if(k==='map')go('map');else if(k==='deck'&&run())openDeckBrowser(t('master'),run().deck);
  else if(k==='save'){try{E().saveRun&&E().saveRun()}catch(e){}toast('已保存','scroll','#5ecf9b');go('title')}
  else if(k==='settings')openSettings();else if(k==='howto')go('howto');
  else if(k==='abandon')confirmBox('放弃本局？','本局将以败北结算并记入历史。',function(){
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
  case 'lang':settings.lang=settings.lang==='zh'?'en':'zh';saveSettings();render();break;
  case 'settings':openSettings();break;
  case 'pause':openPause();break;
  case 'endTurn':endTurnUI();break;
  case 'speed':settings.speed=settings.speed>=2?0.5:settings.speed*1.5;saveSettings();render();break;
  case 'cancelTarget':selHand=-1;if(b)b.selectedTarget=null;render();break;
  case 'toggleTips':settings.tips=!settings.tips;saveSettings();render();break;
  case 'keys':openModal('快捷键','<div class="grid cols2">'+
    [['1–9 / 0','选中 / 打出手牌（0=第10张）'],['Tab','切换攻击目标'],['Enter','确认出牌'],
     ['E / 空格','结束回合'],['M','打开地图'],['D','打开牌组'],['R','遗物收藏'],['P','药剂管理'],
     ['C','星轨图鉴'],['B','怪物图鉴'],['L','战斗记录过滤'],['H','玩法帮助'],
     ['Esc','关闭窗口 / 暂停 / 取消目标'],['拖拽','攻击牌拖到敌人，药剂拖到战场'],
     ['滚轮','手牌区滚轮选牌；地图滚轮缩放'],['双击攻击牌','自动攻击第一个敌人']].map(function(x){
      return '<div class="mini-row"><span class="chip"><b>'+x[0]+'</b></span><span>'+x[1]+'</span></div>'}).join('')+'</div>');break;
  case 'battleHelp':go('howto');break;
  case 'startTutorial':tutActive=true;tutStep=0;
   if(!run()){selChar=selChar||'dawn';startRunWith({charId:selChar,seed:20261212});
    setTimeout(function(){var av=[];try{av=E().availableNodes()}catch(e){}
     if(av&&av[0])enterNodeUI(av[0].id)},800)}
   else if(battle()&&!battle().over)go('battle');
   else{var av2=[];try{av2=E().availableNodes()}catch(e){}
    if(av2&&av2[0])enterNodeUI(av2[0].id);else go('map')}
   toast('互动教程开始 — 跟随左下角卡片操作','star','#ffd98a');break;
  case 'openMap':if(r)openModal(t('map'),'').querySelector('.modal-body').innerHTML=
    '<p style="text-align:center;color:#cdd9ee">完整地图在探索界面查看。</p>'+
    '<div style="text-align:center;margin-top:10px"><button class="btn primary" onclick="document.querySelectorAll(\'.modal-back\').forEach(function(x){x.remove()});window.__arGoMap&&window.__arGoMap()">前往地图</button></div>';
   break;
  case 'openDeck':if(r)openDeckBrowser(t('master')+' · '+arr(r.deck).length+' 张',r.deck);break;
  case 'openRelics':codexSel=null;go('relics');break;
  case 'openAtlas':go('atlas');break;
  case 'openChronicle':go('chronicle');break;
  case 'openHistory':go('history');break;
  case 'openPotions':if(r){var m=openModal(t('potions'),
    '<div style="display:flex;gap:13px;justify-content:center;padding:8px">'+
    Array.from({length:r.potionCap||3}).map(function(_,i){
     var d=potionDefOf(arr(r.potions)[i]);
     return '<div style="text-align:center;width:130px">'+potionBtn(arr(r.potions)[i],i)+
     '<div style="margin-top:5px"><b style="color:#fff3d6">'+esc(d?(d.cn||d.name):'空槽')+'</b><br><small style="color:#cdd9ee">'+
     esc(d?(d.desc||''):'战斗奖励 / 商店 / 炼金可获得')+'</small></div></div>'}).join('')+'</div>');
    bindPotionButtons(m);bindTips(m)}break;
  case 'charDetail':{var ch=charDefOf(r?r.charId:selChar);
   openModal((ch.name||'')+' · '+(ch.cn||''),
    '<div style="display:grid;grid-template-columns:260px 1fr;gap:16px"><div style="border:1px solid var(--bronze);border-radius:9px;overflow:hidden">'+
    heroFig(ch.id)+'</div><div><p style="line-height:1.7">'+esc(ch.story||ch.desc||'')+'</p>'+
    '<div class="kv"><span>被动</span><b style="max-width:66%;text-align:right">'+esc(ch.passive||'')+'</b></div>'+
    '<div class="kv"><span>推荐流派</span><b>'+esc(arr(ch.builds).join(' / '))+'</b></div>'+
    (r&&r.stats?'<div class="kv"><span>本局统计</span><b>伤害 '+(r.stats.damageDealt||0)+' · 共鸣 '+(r.stats.resonances||0)+'</b></div>':'')+
    '</div></div>',true);break}
  case 'hpLog':openModal('生命记录','<div class="log" style="max-height:50vh">'+
    arr(b&&b.log).filter(function(x){return /伤害|治疗|生命|受伤/.test(typeof x==='string'?x:x.text||'')})
     .map(function(x){return '<div>'+esc(typeof x==='string'?x:x.text)+'</div>'}).join('')+
    (b?'':'<div>当前生命 '+(r?r.hp+'/'+r.maxHp:'—')+'</div>')+'</div>');break;
  case 'goldLog':openModal('经济记录','<div class="log" style="max-height:50vh">'+
    arr(r&&r.chronicle).filter(function(x){return /金币|购买|商店/.test(x.text||x)})
     .map(function(x){return '<div>'+esc(x.text||x)+'</div>'}).join('')+
    '<div>当前金币 '+(r?num(r.gold):0)+' 🪙</div></div>');break;
  case 'chapterInfo':{var chap=chapterDef(r?r.chapter||0:0);
   openModal((chap.name||'')+' · '+(chap.cn||''),
    '<div style="height:240px;border:1px solid var(--bronze);border-radius:9px;overflow:hidden;position:relative;margin-bottom:11px">'+
    sceneBg(r?r.chapter||0:0,false,1)+'</div><p style="line-height:1.75">'+esc(chap.desc||chap.story||'')+'</p>');break}
  case 'roomInfo':openModal('当前房间','<p style="line-height:1.7">第 '+((r?r.chapter||0:0)+1)+' 章 · 房间 '+
    ((r?num(r.floor):0)+1)+' · '+esc(r&&r.roomLabel||'')+'<br>种子 '+esc(String(r&&r.seed))+'</p>');break;
  case 'diffInfo':{var diff=arr(D().difficulties)[r?r.difficulty||0:1]||{};
   openModal('难度修正','<p style="line-height:1.75"><b style="color:var(--gold)">'+esc(diff.cn||diff.name||'标准')+
    '</b>'+(r&&r.ascension?' · Ascension '+r.ascension:'')+'<br>'+esc(diff.desc||'')+'</p>');break}
  case 'seedInfo':{var seed=r?String(r.seed):'—';
   try{navigator.clipboard&&navigator.clipboard.writeText(seed)}catch(e){}
   toast('种子已复制：'+esc(seed),'seed','#ffd98a');break}
  case 'orinReveal':arr(r&&r.map&&r.map.nodes).forEach(function(n){n.revealed=true});
   toast('Orin 揭示了全部节点 👁','eye','#79c8f2');render();break;
  case 'skipReward':finishReward();break;
  case 'claimGold':{var rg=null;try{rg=E().claimRewardGold&&E().claimRewardGold()}catch(e){}
   if(rg&&rg.ok===false)toast(esc(rg.reason||''),'coin','#ea626d');else snd('coin');render();break}
  case 'claimPotion':{var rp=null;try{rp=E().claimRewardPotion&&E().claimRewardPotion()}catch(e){}
   if(rp&&rp.ok===false)toast(esc(rp.reason||'药剂栏已满'),'potion','#ea626d');else snd('potion');render();break}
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
   toast('战斗记录过滤：'+({all:'全部',dmg:'伤害',status:'状态',relic:'遗物'}[logFilter]),'scroll','#f2d38a');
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
  if(shot==='maptut')mapTutForce=true;
  else try{localStorage.setItem('ar_map_tut_done','1')}catch(e){} /* shots stay clean */
  try{E().shotSetup&&E().shotSetup(shot==='maptut'?'map':shot,seed,
   isFinite(growth)?{growth:growth}:null)}catch(e){}
  var map={title:'title',battle:'battle',map:'map',maptut:'map',char:'char',shop:'shop',event:'event',boss:'battle',
   resonance:'battle',camp:'camp',reward:'reward',codex:'cards',cards:'cards',achievements:'ach',ach:'ach'};
  go(map[shot]||'title');
  if(shot==='boss'&&battle())render()
  return}
 go('title')}
AR.UI={go:go,render:render,toast:toast,openModal:openModal,settings:settings};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
