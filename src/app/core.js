const $=id=>document.getElementById(id), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  pen:'m4 16 12-12q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1z M14 6l4 4',
  exam:'M9 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 3h6v4H9z M8 12h8 M8 16h6',
  profile:'M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  menu:'M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3',
  chart:'M3 3v17h18M7 16l5-6 4 3 5-8',
  arrow:'M4 12h16m-6-6 6 6-6 6', left:'M20 12H4m6 6-6-6 6-6', down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6', close:'M5 5l14 14M5 19 19 5',
  up:'M12 20V4M5 11l7-7 7 7',check:'m4 12 5 5 11-11', info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.3',
  spark:'M10 3C9 10 8 11 2 12c6 1 7 2 8 9 1-7 2-8 8-9-6-1-7-2-8-9ZM19 2v6m-3-3h6',
  history:'M3 10a9 9 0 1 1 1 7M3 4v6h6 M12 7v6l4 2',
  target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12 21 3M17 3h4v4',
  bulb:'M9 18v-1q0-1-2-3a7 7 0 1 1 10 0q-2 2-2 3v1zM10 21h4', lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  guide:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M10 8l6 4-6 4z', layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  ext:'M5 19 19 5M7 5h12v12', plus:'M12 4v16M6 12h12', refresh:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 3',
  flask:'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 15h8',
  bars:'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',
  flag:'M5 21V4c5-5 9 5 15 0v11c-6 5-10-5-15 0'
};
function i(key,size=18){return `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`}
function b(k,label,val='',cls='btn',extra=''){return `<button type="button" class="${cls}" data-act="${k}" data-v="${esc(val)}" ${extra}>${label}</button>`}
const pill=(k,items,sel)=>`<div class="seg">${items.map(([v,t])=>b(k,t,v,'seg-item'+(v==sel?' sel':''),`aria-pressed="${v==sel}"`)).join('')}</div>`;
const cite=(ref,txt)=>b("source",`${i("book",14)} ${txt||((ref.startsWith('check'))?'本讲自检':'§'+ref)}`,ref,"cite");
const skills={grid:'网格步数',step:'单步构造与计算',def:'误差定义',prop:'传播控制',order:'整体估阶',cond:'条件辨析'};
const refs={grid:'1.1',step:'1.2',def:'1.3.1',prop:'1.4',order:'1.5',cond:'check-4'};
const statusMap={u:'待观察',v:'待核实',w:'需补强',h:'提示下完成',f:'已有思路',p:'独立通过',r:'延迟复核通过',x:'待复核'};
const modes={learn:'学习',practice:'练习',exam:'备考'};
const stamp=(t,long=false)=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',...(long?{second:'2-digit'}:{})});
const day=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth(),d.getDate()].join('-')};
function fresh(name,trial=false){
 return {name,trial,mode:'learn',tab:'lesson',sec:(typeof DEFAULT_SECTION!=='undefined'?DEFAULT_SECTION:'1.1'),desk:'photo',views:{},autohints:{},bookView:'deep',method:'euler',n:16,view:'global',compare:null,phase:'predict',focus:'prop',chat:[],ask:'',tasks:{},activeTask:'prop',assess:null,results:[],used:[],skills:Object.fromEntries(Object.keys(skills).map(k=>[k,'u'])),history:[],suggest:null,lookup:null,feedback:null,dayOffset:0,seenHelp:false}
}
const key='ode_tutor_chapter_1_v3';
let persisted=true;let db;
try{db=JSON.parse(localStorage.getItem(key)||'null')}catch(e){persisted=false}
if(!db||!db.people?.[db.active]) db={active:'mine',people:{mine:fresh('体验学生'),lin:fresh('林同学',true)}};
let s=db.people[db.active], timer, panelMode='', nextAnchor='', cardFocus='', lastScroll=null;
function save(){try{localStorage.setItem(key,JSON.stringify(db));persisted=true}catch(e){persisted=false}}
function timeNow(){return Date.now()+(s.dayOffset||0)*86400000}
function notify(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3300)}
function closePanel(){stopCam();if($('panel').open)$('panel').close();panelMode=''}
function panel(title,body,mode=''){
 let d=$('panel');panelMode=mode;
 d.className=mode==='picture'?'picture':mode==='profile'||mode==='contents'?'drawer':'popup';
 d.innerHTML=`<div class="panel-top"><h2>${title}</h2>${b('close',i('close',20),'','iconbtn','aria-label="关闭"')}</div><div class="panel-body">${body}</div>`;
 if(!d.open)d.showModal();d.scrollTop=0
}
function changed(k,prev,newState){return `<span class="change">${skills[k]}　${statusMap[prev]} ${i('arrow',13)} <strong>${statusMap[newState]}</strong></span>`}
function log(title,evidence,proposed={},reason='',ref='',meta={}){
 const at=timeNow(),changes=[];
 for(const [k,val] of Object.entries(proposed)){
   let before=s.skills[k],after=val;
   if(!before||!statusMap[val])continue;
   if(val==='p'){
     let past=s.history.findLast(h=>h.proof?.includes(k)&&h.q!==meta.q&&day(h.at)!==day(at));
     if(past||before==='r')after='r'
   }else if(['r','p'].includes(before)){
     after=val==='w'||val==='v'?'x':before
   }else if(before==='x')after='x';
   else if(val==='v'&&['v','w'].includes(before))after='w';
   else if(val==='f'&&['h','w'].includes(before))after=before;
   if(after!==before){changes.push({k,before,after});s.skills[k]=after}
 }
 const e={at,title,evidence,reason,ref,changes,mode:s.mode,focus:s.focus,...meta};
 s.history.push(e);save();
 if(changes.length&&!meta.sim&&s.mode!=='exam'){
   const ch=changes.find(c=>c.k===s.focus)||changes.at(-1);
   notify('画像已更新　'+skills[ch.k]+' · '+statusMap[ch.before]+' → '+statusMap[ch.after])
 }
 return e
}
function recommend(to,target,label,why){s.suggest={to,target,label,why}}
function isLocked(){return s.mode==='exam'&&s.assess?.phase==='doing'}
function currentAdvice(){
 if(s.mode==='exam'&&s.assess?.phase==='result')return s.results.find(r=>r.id===s.assess.id)?.reco||s.suggest;
 if(s.mode==='practice'&&s.desk==='photo')return s.photo?.advice||s.suggest;
 if(s.mode==='practice'&&s.tasks[s.activeTask]?.checked)return s.tasks[s.activeTask].advice||s.suggest;
 return s.suggest
}
function nextBar(compact=false){
 let a=currentAdvice();
 if(!a)return '';
 return `<div class="nextbar ${compact?'compact':''}"><div>${!compact?`<span class="eyebrow">${i('target',16)} 下一步建议</span>`:''}<div>${esc(a.why)}</div></div>${b('recommended',`${esc(a.label)} ${i('arrow',15)}`,'','btn primary')}</div>`
}
function headIcon(k){return `<span class="mark">${i(k,21)}</span>`}
function coachHead(note='本地引导'){return `<div class="boxhead"><h3>${headIcon('spark')} 思考助教</h3>${b('about',`${modelOption&&s.mode!=='exam'?'本机模型已选':note} ${i('info',14)}`,'','mutebtn')}</div><div class="model-status" aria-live="polite" id="modelStatus"></div>`}
function historyItem(h){
 return `<div class="event"><div class="mini">${modes[h.mode]} · ${stamp(h.at)}${h.sim?' · 模拟记录':''}</div><h4>${esc(h.title)}</h4><div class="quote">${esc(h.evidence)}</div>
 ${h.changes.map(c=>changed(c.k,c.before,c.after)).join('')}<p>${esc(h.reason)}</p>${h.support?.length?'<p class="mini">已用帮助　'+esc(h.support.join('、'))+'</p><br>':''}${h.ref?cite(h.ref):''}</div>`
}
function skillTag(k){let v=s.skills[k];return `<span class="status ${v}">${statusMap[v]}</span>`}
function miniProfile(){
 let last=s.history.findLast(h=>h.changes.length),count=s.history.length;
 return `<section class="box mini-profile"><div class="boxhead"><h3>${i('bars',19)} 学习画像</h3>${b('profile',`查看依据 ${i('right',15)}`,'','link')}</div>
 <div class="skillrows">${Object.keys(skills).map(k=>b('detail',`<span>${skills[k]}</span>${skillTag(k)}`,k,'skillrow'+(last?.changes.some(c=>c.k===k)?' recent':''))).join('')}</div>
 <div class="mini-note">${i('history',16)} ${last?'最近更新 · '+esc(last.title):count?'已记录本次关注点，等待作答证据':'提问只记录关注点，作答后更新判断。'}</div></section>`
}
function seed(){
 const was=s;s=db.people.lin;
 s.dayOffset=-1;s.phase='prop';s.n=32;s.compare={n:16,m:'euler',pred:'quarter'};s.focus='prop';
 log('手算前向 Euler 两步','“U₁ = 0.75，第二步用新斜率 −0.75，得 U₂ = 0.5625。”',{step:'p'},'能正确更新斜率并完成单步递推计算。','1.2.4',{sim:true,proof:['step']});
 log('提问 · 局部与整体误差','“步长减半，终点误差怎么只减半了？”',{},'记录关注主题，等待作答。','1.7',{question:true,sim:true});
 log('解释网格变化','“第一步和终点不同。步数翻倍，可是不用管放大吧？”',{grid:'f',prop:'v'},'能解释步数，传播控制仍需核实。','1.4',{sim:true});
 s.mode='practice';log('辨析稳定性','“稳定意味着每一步都不能放大。”',{prop:'v'},'两次回答均遗漏固定区间上的统一界。','1.4',{sim:true});
 log('查看讲义后修正','“每一步可以放大，但乘积应有与步长无关的上界。”',{prop:'h',order:'h'},'参考 §1.4 完成推导，优先换题核实。','1.4',{sim:true,help:true});
 s.mode='learn';s.dayOffset=0;
 recommend('exam','prop','独立验证','昨天你借助 §1.4 解释了误差传播。今天试着在新题中独立完成。');
 s.chat=[{a:'昨天你已经完成 Euler 手算，也借助 §1.4 补全了传播放大界。今天想直接试一道新题，还是先回看讲义？',ref:'1.4'}];s.phase='ready';s.seeded=true;s=was;save()
}
if(!db.people.lin.seeded)seed();
