const grids=[4,8,16,32,64],methods=['euler','heun','trap'];
function sci(x){let [a,p]=x.toExponential(5).split('e');return `${a} × 10<sup>${Number(p).toString().replace('-','−')}</sup>`}
function drawLab(){
 let el=$('curve');if(!el)return;
 el.innerHTML=lab.chart(s.method,s.n,s.view,el.clientWidth);lab.bind(el)
}
function pair(){return s.n===64?32:s.n}
function labContent(){
 const c=s.compare,from=c?c.n:s.n,coarse=lab.get(s.method,from),fine=c?lab.get(s.method,2*from):null;
 const col=(k,title)=>`<tr><td>${b('view',title,k==='first'?'local':'global','table-link')}</td><td>${sci(coarse[k])}</td>${c?`<td>${sci(fine[k])}</td><td><strong>${(coarse[k]/fine[k]).toFixed(3)} 倍</strong></td>`:''}</tr>`;
 return `<section class="box lab">
 <div class="lab-title"><div><div class="eyebrow">§1.7　数值实验</div><h1>步长减半，误差会怎样变化？</h1></div>${b('source',`${i('book',16)} 读原文`,'1.7','btn small')}</div>
 <div class="equation">u′ = −u <em></em> u(0) = 1 <em></em> t ∈ [0, 1] <span>精确解　u(t) = e<sup>−t</sup></span></div>
 <div class="controls">
 <label>数值方法<select id="method" aria-label="选择数值方法">${methods.map(m=>`<option value="${m}" ${m===s.method?'selected':''}>${lab.name(m)}</option>`).join('')}</select></label>
 <div class="field"><span>步数 N <small>步长 h = 1/${s.n}</small></span>${pill('grid',grids.map(n=>[n,n]),s.n)}</div></div>
 <div class="vizhead"><div class="legend">${s.view==='error'?'<span>绝对误差</span>':'<span>数值解</span><span class="dash">精确解</span>'}</div>${pill('view',[['global','全区间'],['local','第一步'],['error','误差曲线']],s.view)}</div>
 <div id="curve"></div>
 <div class="tablehead"><h3>误差对照</h3>${b('compare',`${i('layers',15)} ${c?'只看当前网格':`对比 ${from===64?'32 与 64':'N = '+(from*2)}`}`,'','link')}</div>
 <div class="tbl"><table><thead><tr><th>绝对误差</th><th>N = ${from}</th>${c?`<th>N = ${from*2}</th><th>缩小倍数</th>`:''}</tr></thead><tbody>${col('first','第一步')}${col('end','固定终点')}</tbody></table></div>
 <div class="below"><span>第一步由 §1.3.1 补算，终点按 §1.7 计算。</span>${b('allgrids','查看全部数据 '+i('ext',14),'','link')}</div>
 ${c?`<div class="line-note">${i('bulb')}<span>${s.method==='euler'?'第一步只走一次，终点则要走完固定区间。怎样把沿途产生的误差联系起来？':'两种二阶方法的终点误差都约缩小 4 倍。它们用的是同一个终点斜率吗？'} ${b('drill','带着数据去练习 '+i('arrow',14),s.method==='euler'?s.focus:'methods','link')}</span></div>`:''}
 </section>`
}
function showData(){
 panel('§1.7　终点绝对误差',`<p>每个数值都由三种递推式计算。选择步数，可将对应网格带回实验。</p><div class="tbl"><table><thead><tr><th>N</th><th>Euler</th><th>改进 Euler</th><th>隐式梯形</th></tr></thead><tbody>${grids.map(n=>`<tr><td>${b('grid',n,n,'link')}</td>${methods.map(m=>`<td>${lab.get(m,n).end.toExponential(6)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>当步长减半，用粗网格误差除以细网格误差，可估计缩小倍数。这个实验只能说明当前算例的表现。</p>${cite("1.7","查看原始实验与 MATLAB 代码")}`)
}
function learning(){
 let section=chapter.find(a=>a.id===s.sec)||chapter[0];
 return s.tab==='lab'?labContent():`<section class="box reading">
 <div class="flex"><span class="eyebrow">第一章　${section.id==='check'?'自检':'§'+section.id}</span>${b('lab','返回实验 '+i('chart',15),'','btn small')}</div>
 <h1>${esc(section.title)}</h1>${reviewLink()}
 <article class="lecture">${section.html}</article>
 <div class="foot-nav">${chapter.indexOf(section)>0?b('source',i('left',14)+' 上一节',chapter[chapter.indexOf(section)-1].id,'btn'):''}${chapter.indexOf(section)<chapter.length-1?b('source','下一节 '+i('arrow',14),chapter[chapter.indexOf(section)+1].id):''}</div>
 </section>`
}
function readSection(ref){
 if(s.mode==='exam'&&s.assess?.phase==='result'){
   const r=s.results.find(x=>x.id===s.assess.id);
   const miss=r.marks.findIndex(a=>a!==true);
   const focus=miss<0?'methods':ticket(r.id).items[miss].skill;
   s.review={id:r.id,key:focus,section:r.reco.target.split('.').slice(0,2).join('.'),why:r.reco.why};
   s.chat=[];s.phase='predict';s.focus=focus;
   if(focus==='cond')say('','只知道单步误差趋于零，可以直接保证终点误差趋于零吗？看看自检第 4 题，再想想连乘后会怎样。','check-4');
 }
 if(s.mode==='practice'&&s.desk==='photo'){photoLeave(ref)}else if(s.mode==='practice'){
   let task=currentTask();task.help=Array.from(new Set([...task.help,'回看 '+ref]));
   s.lookup={key:s.activeTask,scroll:window.scrollY,caret:task.caret||task.text.length};
   log('练习中回看讲义',task.text||'保留当前作答位置。',{},'回到原题时保留草稿和帮助记录。',ref,{help:true})
 }
 s.mode='learn';s.tab='text';s.sec=ref.startsWith('check')?'check':ref.split('.').slice(0,2).join('.');
 nextAnchor=ref.startsWith('check-')?ref:ref.split('.').length===3?'sec-'+ref:'';
 s.curRef=ref;lastScroll=0;
}
const prompts={
 predict:()=>s.n===64?'比较 N = 32 和 64 两张网格。你认为步长减半时，终点绝对误差会变为原来的多少？':`把步数从 ${s.n} 增到 ${s.n*2}，步长就会减半。你觉得${lab.name(s.method)}在终点的绝对误差会变为原来的多少？`,
 reason:()=>`对比两行数据。你是怎样把每一步的误差和终点误差联系起来的？`,
 prop:()=>`第一次产生的偏差还会继续传播。如果每一步都有可能放大，应该控制什么？`,
 grid:()=>`从 0 走到 1，步长由 1/16 改为 1/32，步数会变成多少？`,
 def:()=>`先核对记号。若这份讲义中的 Rₙ 是 O(h²)，把它除以 h 会得到什么量级？`,
 methods:()=>`改进 Euler 和隐式梯形都能达到二阶。它们是如何得到终点斜率的？`,
 ready:()=>`上一次作答已记入画像，你可以继续练习，也可以独立验证。`
};
const replies={
 reason:[['def','教材里截断误差是一阶？'],['grid','每步二阶，整体也二阶'],['prop','步数翻倍，不用管放大吧？']],
 prop:[['wrong','每一步都不能放大'],['ok','控制全程的总放大倍数']],
 grid:[['wrong','还是 16 步'],['ok','变成 32 步']],
 def:[['ok','变成 O(h)'],['wrong','还是 O(h²)']],
 methods:[['wrong','两者都直接使用预测值'],['ok','一个用预测值，一个解隐式方程']]
};
function dialogBlock(){
 const section=s.tab==='text';
 let p=s.phase,last=s.chat.at(-1),intro=section?`正在阅读 ${s.sec==='check'?'本讲自检':'§'+s.sec}。选中一段文字或点击公式，可以带着原文提问。`:prompts[p]();
 let c=s.compare,question=s.selected||'';
 return `<section class="box coach">
 ${coachHead()}
 <div class="coach-body">
 ${s.chat.length?`<div class="thread" id="thread">${s.chat.slice(-8).map(x=>`<div class="${x.a?'bot':'me'}">${esc(x.a||x.q)}${x.ref?`<div>${cite(x.ref)}</div>`:''}</div>`).join('')}</div>`:''}
 ${section?`<div class="hint-text">${intro}</div>${question?`<div class="selection">${esc(question)} ${b('clearquote','取消','','link')}</div>`:''}
 <div class="options">${b('asksection','这段内容的关键是什么？','','choice')}${b('drill','练一练这一节 '+i('arrow',15),s.review?.section===s.sec?s.review.key:taskFor(s.sec),'choice')}</div>`:
 `<div class="coach-prompt">${p==='predict'?'<div class="eyebrow">先做个预测</div>':''}${p==='ready'&&last?'':intro}</div>
 ${p==='predict'?`<div class="predictions">${[['half','约 1/2'],['quarter','约 1/4'],['other','不确定']].map(([k,l])=>b('predict',l,k,'choice')).join('')}</div>`:
 `<div class="options">${(replies[p]||[]).map(([key,text])=>b('respond',text,key,'choice')).join('')}</div>`}
 ${p==='ready'&&s.suggest?nextBar(true):p!=='predict'?b('drill',`带着${c?'数据':'问题'}去练习 ${i('arrow',16)}`,s.focus,'btn primary full'):''}`}
 ${chatInput()}
 ${!section&&p!=='predict'?b('startover',`${i('refresh',13)} 重新预测`,'','mutebtn'):''}
 </div></section>`
}
function chatInput(){return `<form id="askForm" class="ask" autocomplete="off"><input id="ask" aria-label="向思考助教提问" maxlength="400" value="${esc(s.ask)}" placeholder="输入问题，或说说你的想法…"><button class="send" aria-label="发送问题">${i('up',18)}</button></form>`}
function say(q,a,ref){
 if(q)s.chat.push({q});if(a)s.chat.push({a,ref});
 s.chat=s.chat.slice(-36)
}
function compareFrom(n,pred){
 s.compare={n,m:s.method,pred};s.n=2*n;s.view='global';
}
function predict(v){
 let n=pair(),m=s.method;compareFrom(n,v);
 let ratio=lab.get(m,n).end/lab.get(m,n*2).end,local=lab.get(m,n).first/lab.get(m,n*2).first;
 let val={half:'约 1/2',quarter:'约 1/4',other:'不确定'}[v],txt=`${lab.name(m)}，${n} → ${2*n} 步，我预测终点误差变为原来的${v==='other'?'多少还不确定。':val+'。'}`;
 s.chat=[];say(txt,`第一步误差缩小了 ${local.toFixed(3)} 倍，终点误差缩小了 ${ratio.toFixed(3)} 倍。${v==='other'?'先比较这两个位置。':(m==='euler')===(v==='half')?'你的预测与终点数据接近。':'这和预测不同。看看你比较的是哪个位置。'}`,'1.7');
 s.phase=m==='euler'?(s.skills.grid==='u'?'reason':'prop'):'methods';s.focus=m==='euler'?'prop':'methods';
 log('实验预测',txt,{},'预测只记录关注点，不能据此判断掌握程度。','1.7',{context:{method:m,n},question:true})
}
function respond(v,custom=''){
 let p=s.phase,answer=custom||replies[p]?.find(x=>x[0]===v)?.[1];if(!answer)return;
 if(p==='reason'){
  s.phase=s.focus=v;
  let hint={def:'不同教材可能使用不同定义。',grid:'先别急着把单步结论搬到终点。',prop:'步数翻倍说得对。还有一个问题值得检查。'}[v];
  say(answer,hint,refs[v]);log('解释预测',answer,v==='prop'?{grid:'f',prop:'v'}:v==='grid'?{grid:'v'}:{},hint,refs[v],{question:v==='def'})
 }else{
  let ok=v==='ok',hints={def:['你把两种约定分清了。下一步可以做一次反向换算。','先把 h² 写成 h × h，再约掉一个 h。'],grid:['对，区间固定时，步长减半会让步数翻倍。','把区间长度除以步长试试。'],prop:['这个方向对了。怎样证明这个上界与步长无关？','固定区间上的稳定性允许单步放大。试试看连续相乘以后会怎样。'],methods:['这正是预测校正与隐式求解的区别。','隐式梯形的右端含有真正的下一步未知量。']};
  let a=hints[p][ok?0:1],ref=refs[p]||'1.6';
  say(answer,a,ref);s.focus=p;
  log('学习追问 · '+(skills[p]||'方法比较'),answer,p==='methods'?{}:{[p]:ok?'f':'v'},a,ref);
  recommend('practice',p,'带着问题去练习',ok?'把刚才的判断写成推导，检验理由是否充分。':'回到相关片段，补上这一处推理。');s.phase='ready'
 }
}
const lessons=[
 ['1.3.1',/归一|截断|Rₙ|除以|教材|定义|口径|残差|局部精度|相容/i,'这份讲义把从精确起点走一步的偏差记为 Rₙ。另一些教材使用 τₙ = Rₙ/h。你比较的两个表达式是否都除过 h？','def'],
 ['1.6',/梯形|改进|校正|隐式|预测值|迭代/,'先看终点的斜率。改进 Euler 代入一次预测值，隐式梯形使用待求的终点值。你能在公式中找到两处不同的自变量吗？','methods'],
 ['1.4',/稳定|放大|Lipschitz|传播|常数|扰动/i,'这里讨论固定区间内的初值稳定性。即使单步放大因子大于 1，也要看所有步的乘积。哪一个上界在步长缩小时仍保持有限？','prop'],
 ['1.1',/网格|离散|多少步|步数|区间长度/,'步长等于区间长度除以步数。保持区间不变，若每一步只能走原来的一半，需要走几步？','grid'],
 ['1.5',/整体|全局|终点|求和|累积|一阶|二阶|减半|局部|收敛|误差阶|误差方程|误差|阶数/,'先把误差递推分成两部分。旧误差随格式传播，每一步还会引入新误差。固定区间下步数怎样变化？你能给出每项传播到终点时的上界吗？','prop'],
 ['1.8',/Runge|高阶|RK|Adams|多步/i,'RK 使用当前一步内的多个斜率，Adams 复用先前时刻的斜率。它们各自需要保存哪些信息？','methods'],
 ['1.2',/欧拉|Euler|切线|Taylor|求积|差商|差分|推导|手算|代码|Python/i,'从切线、前向差商或左端点矩形求积都能得到同一更新式。推进到第二步时，斜率应当用哪一个状态来重新计算？','step'],
 ['1.7',/数值实验|曲线|精确解|图表|数据/,'选第一步看从真值出发的偏差，再选全区间看终点。两次加密时，哪个观察位置始终不变？','prop'],
 ['1.3.2',/光滑|泰勒/,'从精确起点作 Taylor 展开。减去 Euler 更新式以后，首先保留下来的项含有 h 的几次方？','def']
];
function taskFor(sec){return ({'1.1':'grid','1.2':'step','1.3':'def','1.4':'prop','1.5':'order','1.6':'methods','1.7':'prop','1.8':'methods',check:'cond'})[sec]||'prop'}
function localAnswer(text,force=false){
 let t=text.trim();if(!t)return;
 let reading=s.tab!=='lab',active=reading?s.curRef||s.sec:'1.7',lesson=getTopic(t,active,force,s.selected),recurring=s.history.filter(h=>h.question&&h.ref===lesson?.[0]).length;
 if(!lesson&&/不会|提示|怎么做|为什么|看不懂|继续|不明白/.test(t))lesson=lessons.find(r=>r[0].startsWith(active))||lessons[4];
 let q=s.selected?`「${s.selected}」\n${t}`:t;
 const [ref,,base,focus]=lesson||['',null,'我能依据本章讨论网格、Euler 法、误差、稳定性和收敛性。这个问题还无法可靠定位，请选中讲义原文或补充相关公式。',s.focus];
 s.focus=focus;
 let answer=base;
 if(!reading&&s.phase==='prop'&&/每步都不能|每一步都不|每一步不能/.test(t)&&!/[?？吗]/.test(t)){respond('wrong',t);return}
 if(!reading&&s.phase==='prop'&&/统一上界|与步长无关|总放大倍数有界/.test(t)&&!/[?？吗]/.test(t)){respond('ok',t);return}
 if(focus==='prop'&&lesson&&['p','r','h'].includes(s.skills.prop))answer='你上次已经'+(s.skills.prop==='h'?'在提示下':'独立')+'控制了误差传播。换个角度想，如果去掉统一放大界，仅凭单步误差的阶，还能得到同样的结论吗？';
 else if(recurring&&lesson)answer='这个问题你之前也关注过。'+(targetedHint(focus)||base);
 if(lesson&&!reading)s.phase=focus==='prop'&&s.skills.grid==='u'&&ref==='1.5'?'reason':focus;
 say(q,answer,ref);s.selected='';
 log('自由提问',q,{},lesson?'依据 §'+ref+' 选择追问。重复提问只影响复习建议。':'没有匹配到可靠依据，未改变掌握判断。',ref,{question:true});
 if(lesson)recommend('practice',focus,'针对性练习','根据本次提问，先验证'+(skills[focus]||'两种方法的区别')+'。');
 return {q,ref:ref||active,target:s.chat.at(-1)}
}
