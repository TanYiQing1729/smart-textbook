function item(skill,label,options,correct,why,ref){return {skill,label,options,correct,why,ref}}
const countItem=item('grid','区间固定为 [0,1]，需要走几步？',['h 步','1/h 步','1/h² 步'],1,'用区间长度 1 除以步长 h，步数 N = 1/h。','1.1');
const propItem=item('prop','误差从任意一步传到终点，需要怎样的控制？',['每一步都不能放大','每步放大不超过 2 即可','总放大倍数有与 h 无关的上界'],2,'每步至多乘 1 + hL，连乘至多 N 次，得到 (1 + hL)ᴺ ≤ exp(L)。','1.4');
const orderItem=item('order','在上述条件下，能保证的最紧整体误差阶是？',['O(h)','O(h²)','O(1)'],0,'至多累积 1/h 项，每项不超过 exp(L)Ch²，终点误差至多为 C exp(L)h。','1.5');
const propPrompt='在固定区间 [0,1] 上，初值精确，f 对状态变量一致 Lipschitz。假设前向 Euler 每步误差不超过 Ch²，C 与步长无关。请解释终点误差如何随步长变化。';
const drills={
 grid:{title:'固定区间，一共走几步？',prompt:'在 [0,1] 上用均匀网格。先取 h = 1/16，再把步长减半。比较网格的变化，并写出一般关系。',equation:'tₙ = nh，　Nh = 1',ask:'画一条从 0 到 1 的线段。每一小段变短时，需要几段才能到达同一个终点？',items:[countItem,item('grid','步长从 1/16 变为 1/32 时，步数怎样变？',['16 → 8','16 → 16','16 → 32'],2,'区间不变，步长减半，步数翻倍。','1.1')],hints:['先试试长度为 1/4 的网格。','步数与步长的乘积等于全区间的长度。'],ref:'1.1'},
 step:{title:'用前向 Euler 法手算两步',prompt:'考虑初值问题 u′ = −u，u(0) = 1，取步长 h = 1/4。按前向 Euler 递推式依次计算前两步数值解 U₁ 与 U₂。',equation:'Uₙ₊₁ = Uₙ + h f(tₙ, Uₙ)，　f(t, u) = −u',ask:'推进到第二步时，斜率应当从哪个点重新计算？写出 U₁ 和 U₂。',items:[item('step','第一步从 U₀ = 1 出发，算出的 U₁ 等于多少？',['0.75','0.5','0.875'],0,'起点斜率为 −1，U₁ = 1 + 0.25 × (−1) = 0.75。','1.2.4'),item('step','第二步重新计算斜率后，算出的 U₂ 等于多少？',['0.5','0.5625','0.625'],1,'第二步斜率为 f(t₁, U₁) = −0.75，故 U₂ = 0.75 + 0.25 × (−0.75) = 0.5625。','1.2.4')],hints:['第一步斜率是 f(0, 1) = −1，乘以 h = 0.25 加到 U₀ 上。','第二步起点已变为 U₁ = 0.75，必须把新值代回 f(t, u) = −u 得到新斜率 −0.75。'],ref:'1.2.4'},
 def:{title:'两本教材，两个误差阶？',prompt:'本讲义的 Rₙ 从精确起点出发，未除以步长。另一份资料用 τₙ = Rₙ/h。请用前向 Euler 法核对两种说法。',equation:'Rₙ = h²u″(tₙ)/2 + O(h³)',ask:'先看清分母，再讨论谁是一阶、谁是二阶。',items:[item('def','本讲义的一步误差一般是什么量级？',['O(h²)','O(h)','O(h³)'],0,'Taylor 展开中首先保留的误差项含 h²。','1.3.2'),item('def','换成 τₙ = Rₙ/h 后，一般是什么量级？',['O(h³)','O(h)','O(h²)'],1,'除以 h 后幂次降低 1。两个定义可以同时成立。','1.3.1')],hints:['圈出两个表达式里不同的因子。','将 h² 写作 h × h，再与分母约去一个 h。'],ref:'1.3.1'},
 prop:{title:'追踪第一步误差的去向',prompt:propPrompt,equation:'|Rₙ| ≤ Ch²，　Nh = 1，　e₀ = 0',ask:'第一步的偏差经过后面许多步后，为什么仍能用一个固定倍数来估计？',items:[countItem,propItem,orderItem],hints:['先把旧误差的传播和每步新产生的误差拆开。','|eₙ₊₁| ≤ (1 + hL)|eₙ| + Ch²。第一项最多会传递几次？','用 1+x ≤ exp(x)，将连乘化成指数，注意 Nh = 1。'],ref:'1.4'},
 order:{title:'从局部误差到整体误差',prompt:'沿用前向 Euler 法的固定区间假设，初值精确。现在已经知道每一步的新误差传到终点时至多被放大 exp(L) 倍。',equation:'|Rₙ| ≤ Ch²，　0 ≤ nh ≤ 1',ask:'给每项找一个共同的上界，再数一数一共有几项。',items:[countItem,orderItem],hints:['把误差写成各步贡献的和。','每项至多为 C exp(L)h²，总共 N 项。'],ref:'1.5'},
 cond:{title:'只知道局部误差，够吗？',prompt:'考虑区间 [0,1] 上的两种误差传播估计。每步新误差都不超过 Ch²。只看已有误差的传播倍数，二者能得出相同的保证吗？',equation:'甲　1 + hL　　　乙　2　　　N = 1/h',ask:'随着网格加密，两个放大倍数的乘积上界有什么不同？',items:[propItem,item('cond','若只有乙的上界，能否直接保证整体一阶？',['能，单步有界就够了','不能直接保证，还要控制连乘','一定发散'],1,'2ᴺ 随 N 增长，没有统一上界。此估计不足以证明收敛，也不说明方法一定发散。','1.4')],hints:['把一步的估计连乘 N 次。','比较 exp(L) 与 2 的 N 次方，注意 N 随加密而增大。'],ref:'1.4'},
 methods:{title:'一次校正等于隐式求解吗？',prompt:'改进 Euler 和隐式梯形的终点误差都约缩小到原来的四分之一。请比较它们使用终点斜率的方式。',equation:'预测值　Ũₙ₊₁ = Uₙ + h f(tₙ, Uₙ)',ask:'请找出两个更新式右侧各自用到了哪个终点值。',items:[item('methods','改进 Euler 法使用什么计算终点斜率？',['未知的精确解','Euler 预测值','隐式方程的精确根'],1,'改进 Euler 将一次显式预测代入梯形校正。','1.6.1'),item('methods','同为二阶，是否表示任何方程上都能用同样的步长？',['不能，稳定性还需单独比较','是，误差阶相同就够了','是，两者递推式完全相同'],0,'同阶只说明小步长下的量级。两者的放大因子和稳定性仍有区别。','1.7')],hints:['先圈出右端的未知量。','隐式梯形要求解终点，而显式改进 Euler 已经有了预测值。'],ref:'1.6'}
};
function createTask(k){
 return {text:'',answers:{},hints:0,help:[],checked:null,checkedKey:null,question:null,caret:0,context:{method:s.method,n:s.n,c:s.compare?{...s.compare}:null,quote:s.chat.filter(m=>m.q).at(-1)?.q||'',ref:s.tab==='text'?s.curRef||s.sec:''}}
}
function currentTask(){let k=s.activeTask;return s.tasks[k]??=(createTask(k))}
function problem(k){return k.startsWith('test-')?examBank.find(q=>q.id===k.slice(5)):drills[k]}
function toPractice(k,keep=false){
 s.desk="drill";
 const fromResult=s.mode==='exam'&&s.assess?.phase==='result'?s.assess.id:s.mode==='learn'&&s.review?.section===s.sec&&s.tab==='text'?s.review.id:null;
 k=problem(k)?k:'prop';s.mode='practice';s.lookup=null;s.activeTask=k;
 if(!k.startsWith('test-'))s.focus=k;
 let t=currentTask();if(!keep&&!t.text&&!t.checked&&!t.help.length&&!Object.keys(t.answers).length)s.tasks[k]=createTask(k);
 if(fromResult&&!k.startsWith('test-')){
  const current=currentTask();current.source=fromResult;
 }
 lastScroll=0
}
function choices(q,obj,kind){
 return `<div class="checkpoints">${q.items.map((it,n)=>`<fieldset class="point"><legend><span>${String(n+1).padStart(2,'0')}</span>${esc(it.label)}</legend>
 <div class="point-options">${it.options.map((op,j)=>`<label class="pick ${obj.answers[n]===j?'on':''}"><input name="${kind}${n}" type="radio" data-kind="${kind}" data-index="${n}" value="${j}" ${obj.answers[n]===j?'checked':''}><span>${esc(op)}</span></label>`).join('')}</div></fieldset>`).join('')}</div>`
}
function getFeedback(q,marks,exam=false){
 return `<div class="breakdown">${q.items.map((it,n)=>{
 const r=marks[n],ok=r===true;
 return `<div class="reason"><div class="flex"><b>${skills[it.skill]||'方法辨析'}</b><span class="status ${ok?'p':r===null?'u':'w'}">${ok?'通过':r===null?'待核实':'再想一步'}</span></div>
 <p>${(exam||ok)?esc(it.why):r===false?'这一步和讲义中的条件不符。可以回看下方出处再改一次。':'暂未识别出这一步的依据。可以补充推导，或选上面的分步选项。'}</p>${cite(it.ref)}</div>`}).join('')}</div>`
}
function taskContext(t){
 let c=t.context;if(!c)return '';
 let text=c.c?`${lab.name(c.method)} · ${c.c.n} → ${c.c.n*2} 步 · 终点误差缩小 ${(lab.get(c.method,c.c.n).end/lab.get(c.method,c.c.n*2).end).toFixed(3)} 倍`:c.ref?'讲义 '+(c.ref.startsWith('check')?'本讲自检':'§'+c.ref):`${lab.name(c.method)} · N = ${c.n}`;
 return `<div class="fromlab">${i('book',16)}<span>${t.source?'来自备考 · 题 '+t.source:'来自学习 · '+esc(text)}${!t.source&&c.quote?`<small>${esc(c.quote)}</small>`:''}</span></div>`
}
function practice(){
 let k=s.activeTask,q=problem(k),t=currentTask();
 return `<section class="box work">
 <div class="flex"><div class="eyebrow">针对性练习</div><label class="switch-drill"><select id="task" aria-label="选择练习">${[...Object.keys(drills),...Object.keys(s.tasks).filter(x=>x.startsWith('test-'))].map(x=>`<option value="${x}" ${k===x?'selected':''}>${x.startsWith('test-')?'转练习 · 题 '+x.slice(5):skills[x]||'方法辨析'}</option>`).join('')}</select></label></div>
 <h1>${esc(q.title)}</h1>${taskContext(t)}<p class="prompt">${esc(q.prompt)}</p><div class="formula">${esc(q.equation)}</div>
 <p>${esc(q.ask)}</p>
 <label class="editor">我的推导 <span class="mini">自动保留草稿</span><textarea id="draft" maxlength="4000" rows="3" placeholder="先试着写下思路，也可以直接完成下方分步练习。">${esc(t.text)}</textarea></label>
 <h3>分步核对</h3>${choices(q,t,'practice')}
 <div class="actions">${b('verify','检查我的思路 '+i('arrow',15),'','btn primary')}${b('resetTask','重练本题','','link')}</div>
 ${t.checked?`<div id="feedback" class="results"><h2>${t.checked.every(x=>x===true)?'推理已补齐':'看看哪一步还需要理由'}</h2>${getFeedback(q,t.checked)}${nextBar()}</div>`:''}</section>`
}
function practiceCoach(){
 let t=currentTask(),k=s.activeTask,q=problem(k);
 let refs0=q.ref||q.items[0].ref, hints=q.hints||q.items.map(it=>it.why);
 return `<section class="box coach">${coachHead('分层提示')}<div class="coach-body"><div class="bot">${esc(t.checked?t.checked.every(m=>m===true)?'原题的思路已经补齐。换一道没有见过的题，看看能否独立完成。':'先检查没有通过的那一步。你可以查看提示或回到讲义，草稿会留在这里。':q.ask)}</div>
 ${t.hints?hints.slice(0,t.hints).map((a,n)=>`<div class="hint-text"><b>提示 ${n+1}</b>　${esc(a)}</div>`).join(''):''}
 ${t.hints<hints.length?b('hint',i('bulb')+(t.hints?'再给一点提示':'给我一点提示'),'','btn full'):''}
 ${cite(refs0,'回看 §'+refs0+' 原文')}${t.help.length?`<div class="mini">已使用帮助 · ${esc(t.help.join('、'))}</div>`:''}
 ${t.question?`<div class="bot">${esc(t.question)}</div>`:''}${chatInput()}
 ${t.checked&&s.suggest?nextBar(true):''}</div></section>`
}
function taskHelp(){
 let t=currentTask(),q=problem(s.activeTask);if(t.hints>=(q.hints||q.items).length)return;
 t.hints++;t.help.push(`提示 ${t.hints}`);log('查看提示 '+t.hints,q.title,{},'记录求助，原题完成后不计入独立通过。',q.ref||q.items[0].ref,{help:true})
}
function verify(){
 const k=s.activeTask,t=currentTask(),q=problem(k),v=t.text.trim();
 if(!v&&!Object.keys(t.answers).length)return notify('先写下推导或选择至少一项。');
 let signature=JSON.stringify([v,t.answers,t.help]);
 if(signature===t.checkedKey){nextAnchor='feedback';return}
 let free=q.id?examFree(q,v):q.items.map(it=>{
  let z=v.replaceAll(' ','').replace(/²/g,'^2');
  if(!z||/不确定|不是|不对|不能确定/.test(z))return null;
  if(it===countItem&&/(1\/h|h\^-1|h⁻¹)/i.test(z))return true;
  if(it===propItem){if(/每一?步都?不能放大/.test(z))return false;
    if(/exp\(L\)|e\^L|eᴸ|e\^\{L\}/i.test(z)&&/≤|<=|有界|上界|不超过|控制/.test(z))return true;}
  if(it===orderItem&&/O\(h\)(?!\^)|整体.{0,5}一阶/i.test(z))return true;
  if(k==='step'&&it.label.includes('U₁')&&/(?:u_?1|第一步)[=≈为是]?0?\.75\b/i.test(z))return true;
  if(k==='step'&&it.label.includes('U₂')&&/(?:u_?2|第二步)[=≈为是]?0?\.5625\b/i.test(z))return true;
  return null
 });
 const marks=q.items.map((it,n)=>t.answers[n]===undefined?free[n]:it.correct===t.answers[n]);
 t.checked=marks;t.checkedKey=signature;
 let good=marks.every(a=>a===true),states={},unclear=marks.findIndex(a=>a!==true),aim=good?k:q.items[unclear].skill;
 let reason=good?t.help.length?'使用帮助后补全推导。保留帮助标记，换题检验。':'已在练习中完成，换题独立验证。':`先检查${skills[aim]||'方法辨析'}，其他已完成部分保留。`;
 q.items.forEach((it,n)=>{if(!skills[it.skill])return;
  if(marks[n]===false)states[it.skill]='v';
  if(marks[n]===true&&q.items.every((a,j)=>a.skill!==it.skill||marks[j]===true))states[it.skill]=t.help.length?'h':'f'
 });
 if(good&&k==='methods')recommend('learn','1.8','阅读 §1.8','方法比较已完成，看看如何构造更多阶段。');
 else if(good&&k==='grid')recommend('practice','step','继续手算 Euler 法','步数关系已经理清，亲手跑通两步前向 Euler 计算。');
 else if(good)recommend('exam',k==='step'||q.type==='step'?'step':k==='def'||q.type==='def'?'def':'prop','换题独立验证',reason);
 else recommend('learn',q.items[unclear].ref,'回看 §'+q.items[unclear].ref,reason);
 log(good?'完成练习 · '+q.title:'检查思路 · '+q.title,[v,...q.items.map((a,n)=>a.options[t.answers[n]]).filter(Boolean)].join('　'),states,reason,good?q.ref||q.items[0].ref:q.items[unclear].ref,{help:!!t.help.length,support:[...t.help]});
 t.advice={...s.suggest};nextAnchor='feedback'
}
