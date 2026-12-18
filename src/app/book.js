Object.assign(icons,{
 camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8q0-1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 image:'M3 3h18v18H3zM3 16l6-6 6 6 2-2 4 4M17 7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 scan:'M3 8V4h5M16 4h5v4M3 16v4h5m8 0h5v-4M2 12h20M8 8h8M8 16h8',
 upload:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
});
const secTitle=sec=>sec==='check'?'本讲自检':'§'+sec;
const bookSkills={'1.1':['grid'],'1.2':['step'],'1.3':['def'],'1.4':['prop','cond'],'1.5':['order','prop'],'1.6':['step','order'],'1.7':['def','order'],'1.8':['step'],check:['grid','step','def','prop','order','cond']};
function viewHint(sec){
 let keys=bookSkills[sec]||[],needs=keys.filter(k=>['v','w','x','h'].includes(s.skills[k]));
 let passed=keys.length&&keys.every(k=>['p','r'].includes(s.skills[k]));
 let last=s.history.findLast(h=>h.ref?.startsWith(sec)&&h.question);
 return {mode:passed?'brief':'deep',needs,passed,last}
}
function openLesson(sec,view){
 if(!courseNotes[sec])sec=(typeof DEFAULT_SECTION!=='undefined'?DEFAULT_SECTION:'1.1');
 if(s.mode==='practice'&&!s.lookup){
   if(s.desk==='photo')photoLeave(sec);else readSection(sec)
 }
 if(s.sec!==sec){s.chat=[];s.selected='';s.phase='predict'}
 s.mode='learn';s.tab='lesson';s.sec=sec;s.curRef=sec;
 s.bookView=view||s.views[sec]||viewHint(sec).mode;
 s.focus=courseNotes[sec].skill;
 lastScroll=0
}
function bookBar(){
 const v=s.tab==='text'?'src':s.tab==='lab'?'deep':s.bookView;
 return `<div class="bookbar"><span class="eyebrow">${i('book',16)} ${secTitle(s.sec)}${s.tab==='text'?' · 样章原文':' · 导读'}</span>
 ${pill('bookView',[['deep','深入学习'],['brief','快速回顾'],['src','讲义原文']],v)}</div>`
}
function paceFoot(){
 const index=chapter.findIndex(c=>c.id===s.sec);
 return `<div class="foot-nav book-bottom">${index>0?b('lesson',i('left',14)+' '+secTitle(chapter[index-1].id),chapter[index-1].id,'link'):'<span></span>'}${b('contents',i('menu',14)+' 目录','','mutebtn')}${index<chapter.length-1?b('lesson',secTitle(chapter[index+1].id)+' '+i('arrow',14),chapter[index+1].id,'link'):''}</div>`
}
function bookPage(){
 if(s.tab==='text')return `<div class="box sourcenav">${bookBar()}</div>`+learning();
 if(s.tab==='lab')return `<div class="box sourcenav">${bookBar()}</div>`+labContent();
 const n=courseNotes[s.sec],quick=s.bookView==='brief',h=viewHint(s.sec);
 const needs=h.needs,steps=n.steps.map((t,j)=>`<div class="study-step"><span>${j+1}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></div>`);
 const keyline=`<div class="keyline"><span>${quick?'关键关系':'把关系写成公式'}</span><div>${esc(n.formula)}</div></div>`;
 const cue=needs.length?`你在「${needs.map(k=>skills[k]).join('、')}」上还有待核实的推理，建议着重看下面的易错点。`:h.passed?'此前已经独立通过本节的相关考查。先试着回忆条件，再看公式。':'试着从记忆中说出关键关系，再展开推导核对。';
 const deep=quick&&s.expandedSec!==s.sec?false:true;
 const graphic=s.sec==='check'?`<div class="orig-card"><h3>讲义中的五道自检</h3><article class="lecture">${chapter.at(-1).html.split('<p>提示')[0]}</article></div>`:s.sec==='1.7'?`<div class="experiment-link">${b('lab',i('flask')+' 打开数值实验 · 先做预测','','btn primary')}</div>`:`<div id="bookFig"></div>`;
 return `<article class="box bookpage">
 ${bookBar()}
 <div class="book-heading"><h1>${esc(n.title)}</h1><p>${esc(n.goal)}</p></div>
 ${quick?`<div class="review-cue">${i('history',17)}<div>${esc(cue)}${h.last?`<small>上次关注　${esc(h.last.evidence.slice(0,95))}</small>`:''}</div></div><p class="summarytext">${esc(n.brief)}</p>${keyline}`:''}
 ${quick&&!deep?`<div class="openfig">${b('unfold',i('layers',16)+' 展开图解与推导','','btn small')}</div>`:''}
 ${deep?`${steps[0]}${graphic}${steps.slice(1).join('')}${quick?'':keyline}`:''}
 <div class="caution"><span>${i('bulb',17)} 容易混淆的地方</span>${esc(n.trap)}</div>
 <div class="recall"><div class="eyebrow">${i('target',16)} 试着自己解释</div><h3>${esc(n.question)}</h3><details><summary>展开参考思路</summary><p>${esc(n.answer)}</p></details></div>
 <div class="actions">${b('goPhoto',i('camera',17)+' 拍下我的推导',s.sec,'btn primary')}${cite(n.ref,'对照原文 '+secTitle(n.ref))}${(s.sec==='1.5'||s.sec==='1.6')?b('lab','验证数值结果 '+i('arrow',15),'','link'):''}</div>
 ${paceFoot()}</article>`
}
function bookCoach(){
 if(s.tab!=='lesson')return dialogBlock();
 let n=courseNotes[s.sec],h=viewHint(s.sec),level=s.autohints[s.sec]||0;
 const guidance=h.needs.length?`你上次在${h.needs.map(k=>skills[k]).join('、')}上${h.needs.some(k=>s.skills[k]==='h')?'用过提示':'还有不确定的地方'}。试着先写出这一步，再同讲义比较。`:h.passed?'这部分你已独立通过。能否举一个去掉关键条件后推理失效的例子？':s.bookView==='brief'?n.question:s.sec==='1.5'?'在图中选第一步，再选最后一步。它们距离终点的步数不同，同样大小的偏差传到终点后还会一样大吗？':n.question;
 return `<section class="box coach">${coachHead()}<div class="coach-body">
 <div class="coach-prompt"><div class="eyebrow">${s.bookView==='brief'?'回忆一下':'带着问题读'}</div>${guidance}</div>
 ${s.chat.length?`<div class="thread" id="thread">${s.chat.slice(-6).map(m=>`<div class="${m.a?'bot':'me'}">${esc(m.a||m.q)}${m.ref?`<div>${cite(m.ref)}</div>`:''}</div>`).join('')}</div>`:''}
 ${level?`<div class="hint-text">${esc(level===1?n.steps[1]?.text||n.brief:n.answer)}<br>${cite(n.ref)}</div>`:''}
 <div class="options">${level<2?b('bookHint',i('bulb',15)+(level?' 展开讲解':' 给我一点提示'),String(level+1),'choice'):b('bookHint','收起讲解','0','link')}
 ${b('goPhoto',i('camera',16)+' 拍照检查我的思路',s.sec,'choice')}
 ${(s.sec==='1.5'||s.sec==='1.6')?b('lab',i('flask',16)+' 用实验验证结论','','choice'):''}</div>
 ${chatInput()}</div></section>`
}
function specialAction(k,v,node){
 if(k==='lesson'){closePanel();openLesson(v);render();return true}
 if(k==='bookView'){
   if(v==='src')readSection(s.sec);
   else{s.expandedSec=null;s.views[s.sec]=v;openLesson(s.sec,v)}
   render();return true
 }
 if(k==='unfold'){s.expandedSec=s.sec;render();return true}
 if(k==='bookHint'){
   s.autohints[s.sec]=+v;if(+v)log('学习 · '+(+v===1?'查看提示':'查看讲解'),courseNotes[s.sec].question,{},'阅读帮助不计作答证据。',courseNotes[s.sec].ref,{help:true});
   render();return true
 }
 if(k==='goPhoto'){closePanel();enterPhoto(v);render();return true}
 if(k==='mode'&&s.mode==='practice'&&s.desk==='photo'&&v==='learn'&&!s.photo?.report&&s.photo?.stage==='edit'){openLesson(s.photo.origin||s.sec);render();return true}
 if(k==='lab'&&s.mode==='practice'&&!s.lookup){if(s.desk==='photo')photoLeave('1.7');else readSection('1.7')}
 if(k==='lab'){s.chat=[];s.phase='predict';s.focus='prop';s.curRef='1.7'}
 if(k==='mode'&&v!==s.mode){cancelImageWork();stopModel()}
 if(k==='mode'&&s.mode==='practice'&&s.desk==='photo'&&v==='learn'&&s.photo?.report){openLesson(s.photo.report.ref.slice(0,3));render();return true}
 if(k==='modelTest'){testConnection();return true}
 if(k==='exitSim'&&db.active==='paper'&&db.paperReturn===db.active){switchStudent('mine');return true}
 if(k.startsWith('pic')){photoAction(k,v);return true}
 return false
}
function mountPage(){
 if($('bookFig'))courseFig.mount($('bookFig'),s.sec);
 if(s.mode==='practice'&&s.desk==='photo')mountPhoto()
}
function tour(){
 panel('跟着学习路径体验新版',`<ol class="tour"><li><b>从 §1.1–§1.2 上手 Euler 方法</b><p>先理解网格离散并跑通前向 Euler 手算与代码；需要严格定义与定理证明时，随时切到“讲义原文”视图。</p></li>
 <li><b>在 §1.5 观察误差传播与收敛</b><p>选中不同步的局部误差，看看传到终点后各自剩多少。切换“快速回顾”，也能直接查公式和条件。</p></li>
 <li><b>在练习里放入解题过程</b><p>拍照、选图、粘贴，或用自带转写的样例。核对题目和每行推导后，助教会先指出需要解释的一步。</p></li>
 <li><b>换题独立验证</b><p>在备考中完成一道新题，查看六维学习画像的变化和下一步建议。模拟答卷另设演示档案。</p></li></ol>
 <div class="actions">${b('lesson','从 §1.2 动手算起','1.2','btn primary')}${b('lesson','到 §1.5 看误差传播','1.5','btn')}${b('goPhoto','体验拍照练习')}${b('sample','对照三种答卷','partial','link')}</div>`)
}
function about(){
 panel('思考助教与学习证据',`<p>原文视图保留教师样章。深入学习、快速回顾和交互图解是依据样章补写的教学内容。已独立通过的知识点优先展示回顾，你手选的视图会被记住。</p><p>默认通过本章规则和关键词选择追问。你可以少看提示、逐步获取帮助或展开讲解。只阅读讲解不会更新为独立通过。</p><p>照片需先核对文字。离线引导只覆盖部分常见推导，识别不清或不在适用范围时会请你补充。模型的反馈供参考，不能自行判定掌握。</p><div class="actions">${b('modelSettings','连接本机模型','','btn primary')}${b('close','知道了')}</div>`)
}
