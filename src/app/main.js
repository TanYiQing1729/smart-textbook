const brand=`<span class="logo"><svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="11" fill="#08786c"/><path d="M7 28Q14 27 20 31Q26 27 33 28M7 24V11Q12 10 16 13M33 24V11L29 11" fill="none" stroke="#d5fff1" stroke-width="2" stroke-linecap="round"/><path d="M11 23C19 30 19 6 26 10M23 24l6-7" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"/><circle cx="29" cy="17" r="2.1" fill="#b7f29b"/></svg></span>`;
let observer;
function header(){
 const locked=isLocked();
 return `<header><div class="topwrap"><div class="brand">${brand}<strong>微分方程数值解法</strong><span>${esc(typeof BOOK_VERSION!=='undefined'?BOOK_VERSION:'智慧教材 3.0')}</span></div>
 <nav>${Object.entries(modes).map(([key,title],n)=>b('mode',`${i(['book','pen','exam'][n],18)} ${title}`,key,'nav'+(s.mode===key?' active':''),s.mode===key?'aria-current="page"':'')).join('')}</nav>
 <div class="tools">${locked?`<span class="mini">${i('lock')}独立作答中</span>`:`${b('profile',i('bars',17)+'<span>学习画像</span>','','btn small','aria-label="学习画像"')}${b('students',`<span class="avatar">${esc(s.name.slice(0,1))}</span><span>${esc(s.name)}</span>${i('down',14)}`,'','student','aria-label="切换学习档案"')}`}</div></div></header>`
}
function renderMath(scope=document){
 if(typeof katex==='undefined')return;
 scope.querySelectorAll('.chapter-equation[data-tex],.chapter-inline[data-tex]').forEach(el=>{
  if(el.dataset.katexDone==='1')return;
  const displayMode=el.classList.contains('chapter-equation');
  try{katex.render(el.dataset.tex,el,{displayMode,throwOnError:false,strict:false});el.dataset.katexDone='1'}catch(e){}
 });
}
function render(){
 save();
 const locked=isLocked(),isLab=s.mode==='learn',isDrill=s.mode==='practice';
 let body=isLab?bookPage():isDrill?deskPage():examPage();
 let side=isLab?bookCoach()+miniProfile():isDrill?deskCoach()+miniProfile():examSide();
 $('app').innerHTML=`${header()}<main>
 ${s.trial?`<div class="trial">${i('info',16)} <span>${db.active==='stage'?s.dayOffset?'演示档案 · 模拟异日复测，个人档案不受影响':'演示档案 · 题 A 模拟答卷，个人档案不受影响':db.active==='paper'?'推导演示 · 自带转写，画像变化独立保存':'林同学 · 预置历史记录，可继续作答'}</span>${locked?'':b('exitSim','返回个人档案','','link')}</div>`:''}
 ${!persisted?'<div class="trial">浏览器未允许保存本地数据。本次操作仅在当前页面有效。</div>':''}
 <div class="crumb"><div>${locked?i('exam'):b('contents',i('menu',17)+' 章节目录','','plain')}<span class="line"></span><span class="crumbtitle">第一章<span class="hide-phone">　常微分方程初值问题的数值解法</span></span></div>
 ${!locked?b('jumpCoach',i('spark',15)+' 思考助教','','link phone'):''}<div>${!locked?b('modelSettings',i('spark',16)+(modelOption?' 本机模型':' 连接模型'),'','mutebtn model-btn'):''}${!locked?b('guide',i('guide',17)+' 体验指南','','mutebtn'):''}</div></div>
 ${s.lookup&&isLab?`<div class="returnbar">${i('pen',18)} <span>${s.lookup.photo?'照片练习已保留':'练习草稿和已用提示已保留'}</span>${b('resume','回到原题 '+i('arrow',15),'','btn primary small')}</div>`:''}
 <div class="layout ${isLab?'learning':''}"><div id="primary">${body}</div><aside id="side">${side}</aside></div>
 <footer><span>微分方程数值解法 · 第一章</span><span>${locked?'独立验证模式':b('about',modelOption?'本机模型与本地引导':'本地规则助教','','mutebtn')+' · '+(persisted?'本机自动保存':'本次会话')}</span></footer></main>`;
 if(observer)observer.disconnect();
 mountPage();
 renderMath($('app'));
 if($('curve')){drawLab();let w=$('curve').clientWidth;observer=new ResizeObserver(()=>{if($('curve')&&$('curve').clientWidth!==w){w=$('curve').clientWidth;drawLab()}});observer.observe($('curve'))}
 if($('thread'))$('thread').scrollTop=$('thread').scrollHeight;
 if(lastScroll!==null){window.scrollTo(0,lastScroll);lastScroll=null}
 if(nextAnchor){let node=$(nextAnchor);if(node){node.scrollIntoView({block:'start'});if(nextAnchor.startsWith('sec-')||nextAnchor.startsWith('check-'))node.classList.add('lit')}nextAnchor=''}
}
function gotoMode(v){
 const rec=currentAdvice();
 if(v==='learn'&&s.mode==='exam'&&s.assess?.phase==='result'&&rec?.to==='learn')return readSection(rec.target);
 if(s.mode===v){if(v==='practice'){s.desk='photo'}else if(v==='exam'&&s.assess?.phase==='result')s.assess=null}
 else if(v==='practice'){
  if(s.lookup)return resumeTask();
  enterPhoto()
 }else{
  if(v==='exam'&&rec?.to==='exam'){s.assess=null;s.testType=rec.target}
  s.mode=v;
 }
 lastScroll=0
}
function resumeTask(){
 let back=s.lookup;if(!back)return;
 if(back.photo){s.lookup=null;s.mode='practice';s.desk='photo';lastScroll=back.scroll;return}
 toPractice(back.key,true);lastScroll=back.scroll;
 requestAnimationFrame(()=>{if($('draft')){$('draft').focus({preventScroll:true});$('draft').setSelectionRange(back.caret,back.caret)}})
}
function routeNext(){
 const a=currentAdvice();if(!a)return;
 if(a.to==='exam'){s.assess=null;s.testType=a.target;s.mode='exam';lastScroll=0}
 else if(a.to==='practice')toPractice(a.target);
 else readSection(a.target)
}
function resetExperiment(){
 s.review=null;s.lookup=null;s.suggest=null;s.tab='lab';s.sec='1.7';s.mode='learn';s.method='euler';s.view='global';s.phase='predict';s.n=16;s.selected='';s.compare=null;s.chat=[];s.focus='prop';lastScroll=0
}
function action(k,v,node){
 const onExam=isLocked();
 if(!onExam&&specialAction(k,v,node))return;
 if(onExam&&['mode','source','profile','students','student','guide','lab','drill','contents'].includes(k)){
   if(k==='mode'&&v==='exam')return;
   k='transfer';
 }
 if(k==='close')return closePanel();
 if(k==='guide')return tour();
 if(k==='about')return about();
 if(k==='jumpCoach')return $('side').scrollIntoView({block:'start'});
 if(k==='modelSettings')return modelSettings();
 if(k==='modelOn'||k==='modelOff')return configureModel(k==='modelOn');
 if(k==='profile')return showProfile();
 if(k==='detail')return showProfile(v);
 if(k==='correct')return correctForm(v);
 if(k==='correctSubmit')return sendCorrection(v);
 if(k==='students')return students();
 if(k==='student')return switchStudent(v);
 if(k==='newStudent'){
  let name=$('newName').value.trim();if(!name){$('newName').focus();return}
  let id='p'+Date.now();db.people[id]=fresh(name);return switchStudent(id)
 }
 if(k==='resetStudent')return resetConfirm();
 if(k==='resetYes')return resetUser();
 if(k==='exitSim')return switchStudent(db.active==='paper'&&db.people[db.paperReturn]?db.paperReturn:db.active==='stage'&&db.returnTo!=='stage'&&db.people[db.returnTo]?db.returnTo:'mine');
 if(k==='contents')return showContents();
 if(k==='allgrids')return showData();
 if(k==='transfer')return panel('将这道题转为练习？',`<p>你可以带着当前草稿继续，使用助教和讲义。这次尝试不计为独立作答，之后将另选新题。</p><div class="actions">${b('confirmTransfer','转为练习','','btn primary')}${b('close','继续作答')}</div>`);
 if(k==='resetTask')return panel('重新练习本题？',`<p>将清空本题草稿和选项，历史记录与已用帮助会保留。</p><div class="actions">${b('confirmTask','重新练习','','btn primary')}${b('close','取消')}</div>`);
 closePanel();
 switch(k){
  case 'mode':gotoMode(v);break;
  case 'beginTour':resetExperiment();break;
  case 'source':s.selected='';readSection(v);break;
  case 'lab':s.tab='lab';s.sec='1.7';s.mode='learn';s.selected='';lastScroll=0;break;
  case 'view':s.view=v;break;
  case 'grid':{
   const old=s.n;s.n=Number(v);
   if(Math.abs(Math.log2(old/s.n))===1){s.compare={n:Math.min(old,s.n),m:s.method,pred:null};s.phase=s.method==='euler'?'reason':'methods';s.chat=[];s.focus=s.phase==='methods'?'methods':'prop'}
   else if(old!==s.n){s.compare=null;s.chat=[];s.phase='predict'}
   break}
  case 'compare':{
   if(s.compare){s.compare=null;s.phase='predict';s.chat=[]}
   else{compareFrom(pair(),null);s.phase=s.method==='euler'?'reason':'methods';s.focus=s.phase==='methods'?'methods':'prop';s.chat=[]}
   break}
  case 'predict':predict(v);break;
  case 'respond':respond(v);break;
  case 'startover':s.n=s.compare?.n||s.n;s.compare=null;s.phase='predict';s.chat=[];break;
  case 'asksection':localAnswer('这段内容的关键是什么？',true);break;
  case 'clearquote':s.selected='';break;
  case 'drill':toPractice(v);break;
  case 'resume':resumeTask();break;
  case 'hint':taskHelp();break;
  case 'confirmTask':{
    let t=currentTask();s.tasks[s.activeTask]={...createTask(s.activeTask),context:t.context,source:t.source,help:t.help,hints:t.hints};lastScroll=0;break}
  case 'verify':verify();break;
  case 'recommended':routeNext();break;
  case 'type':s.testType=v;break;
  case 'startExam':startExam(v);break;
  case 'format':s.assess.format=v;break;
  case 'submit':submitExam(false);break;
  case 'confirmTransfer':transfer();break;
  case 'lobby':s.assess=null;lastScroll=0;break;
  case 'result':s.assess={phase:'result',id:v};lastScroll=0;break;
  case 'sample':simulate(v);break;
  case 'simulateDay':simulate(s.sampleMode,true);break;
  default:return
 }
 render()
}
document.addEventListener('click',e=>{
 let target=e.target.closest('[data-act]');
 if(target)return action(target.dataset.act,target.dataset.v,target);
 let eq=e.target.closest('.chapter-equation,.chapter-inline');
 if(eq&&s.mode==='learn'){s.selected=eq.dataset.tex.trim().slice(0,180);render();$('ask')?.focus({preventScroll:true});if(innerWidth<900)$('side').scrollIntoView()}
});
document.addEventListener('mouseup',e=>{
 if(!e.target.closest('.lecture')||e.target.closest('.chapter-equation,.chapter-inline'))return;
 let q=window.getSelection().toString().trim().slice(0,180);
 if(q){s.selected=q;save();$('side').innerHTML=bookCoach()+miniProfile();notify('已引用原文，可向思考助教提问。')}
});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.id==='method'){
  s.method=el.value;s.phase='predict';s.compare=null;s.chat=[];s.focus=s.method==='euler'?'prop':'methods';render()
 }else if(el.id==='task'){toPractice(el.value,true);render()}
 else if(el.dataset.kind){
  let obj=el.dataset.kind==='exam'?s.assess:currentTask();
  obj.answers[el.dataset.index]=Number(el.value);
  el.closest('.point-options').querySelectorAll('label').forEach(l=>l.classList.toggle('on',l.contains(el)));
  if(obj.checked){obj.checked=null;obj.checkedKey=null;$('feedback')?.remove();$('side').innerHTML=practiceCoach()+miniProfile()}
  save()
 }
});
document.addEventListener('input',e=>{
 let el=e.target;
 if(el.id==='draft'){let t=currentTask();t.text=el.value;t.caret=el.selectionStart;
 if(t.checked){t.checked=null;t.checkedKey=null;$('feedback')?.remove();$('side').innerHTML=practiceCoach()+miniProfile()}}
 else if(el.id==='examText')s.assess.text=el.value;
 else if(el.id==='ask')s.ask=el.value;
 else return;save()
});
document.addEventListener('focusout',e=>{if(e.target.id==='draft'){currentTask().caret=e.target.selectionStart;save()}});
document.addEventListener('submit',e=>{
 if(e.target.id!=='askForm')return;
 e.preventDefault();let txt=$('ask').value.trim();if(!txt)return;
 if(s.mode==='practice'&&s.desk==='photo'){askPhoto(txt);return}
 if(s.mode==='practice'){
  let t=currentTask(),q=problem(s.activeTask),row=getTopic(txt,q.ref||q.items[0].ref);
  t.question=row?row[2]:'请先把你的问题对应到一个步骤。'+q.ask;t.help.push('向助教提问');
  log('练习提问',txt,{},t.question,row?.[0]||q.ref||q.items[0].ref,{question:true,help:true})
   if(modelOption)modelFollowup(txt+'（练习题：'+q.prompt+'）',row?.[0]||q.ref||q.items[0].ref,'practice',t);
 }else {
  const sent=localAnswer(txt);
  if(sent&&modelOption)modelFollowup(sent.q,sent.ref,'learn',sent.target);
 }
 s.ask='';render();if(requestNow&&$('modelStatus'))$('modelStatus').textContent='本机模型思考中，先看讲义引导…'
});
render();
if(typeof katex==='undefined')window.addEventListener('load',()=>renderMath($('app')),{once:true});
