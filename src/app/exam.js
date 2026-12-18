function ticket(id=s.assess?.id){return examBank.find(z=>z.id===id)}
function pickQuestion(type){
 const available=examBank.filter(q=>q.type===type&&!s.used.includes(q.id));
 const delayed=s.results.some(r=>day(r.at)!==day(timeNow())&&ticket(r.id).type===type);
 return (delayed&&available.find(q=>q.delayed))||available.find(q=>!q.delayed)
}
function lobby(){
 let hintType=s.suggest?.to==='exam'?s.suggest.target:s.focus;
 let type=s.testType||(hintType==='step'?'step':hintType==='def'?'def':'prop'),q=pickQuestion(type);
 let reason=s.suggest?.to==='exam'&&s.suggest.target===type?s.suggest.why:s.results.length?'优先换一道未见过的题，单独核对你能完成的推理。':type==='step'?'独立完成前向 Euler 步数定位与两步手算，检验是否及时更新斜率。':type==='def'?'核对 Rₙ 与 τₙ 的记号约定，再由一步误差判断整体误差阶。':s.skills.prop==='h'?'你已在帮助下完成传播估计。这次换题独立检验。':'从新的误差递推式出发，独立检验能否把局部误差与整体误差联系起来。';
 return `<section class="box work"><div class="eyebrow">备考 · 迁移验证</div><h1>换一道题，独立走完推导</h1><p>${esc(reason)}</p>
 ${pill('type',[['step','单步构造与计算'],['prop','误差传播与收敛'],['def','误差定义换算']],type)}
 ${q?`<div class="ticket"><div class="eyebrow">${q.delayed?'异日复测':'独立新题'}　${q.id}</div><h2>${q.title}</h2><p>${q.items.map(r=>skills[r.skill]).join('　·　')}</p>
 <div class="fine">${i('lock')} 开始后收起助教、讲义和历史记录。需要帮助时可保留草稿转成练习。</div>${b('startExam','开始独立作答 '+i('arrow'),q.id,'btn primary')}</div>`:`<div class="ticket">该组暂无未见题。请改选另一组，或在练习中回顾旧题。</div>`}
 <div class="flex"><h3>备考记录</h3><span class="mini">本档案已接触 ${s.used.length} 题</span></div>
 ${s.results.length?s.results.slice().reverse().map(r=>b('result',`<span>题 ${r.id} · ${ticket(r.id).title}<small>${r.sim?'演示 · ':''}${stamp(r.at)}</small></span><strong>${r.marks.filter(m=>m===true).length} / ${r.marks.length} ${i('right',14)}</strong>`,r.id,'record')).join(''):'<p class="mini">交卷后，分项反馈会保存在这里。</p>'}</section>`
}
function sandboxBox(){
 return `<section class="box coach"><div class="boxhead"><h3>${headIcon('guide')}答卷对照演示</h3></div>
 <div class="coach-body"><p>在独立的演示档案中，比较题 A 的三种答卷和第二天的复测结果。个人档案保持原样。</p>
 ${b('sample','查看三种模拟答卷 '+i('arrow',15),'partial','btn full')}</div></section>`
}
function startExam(id){
 if(s.used.includes(id)||!ticket(id))return notify('这道题已经接触过，请换题。');
 s.assess={id,phase:'doing',answers:{},text:'',format:'structured'};s.used.push(id);
 cancelImageWork();stopModel();s.lookup=null;s.review=null;s.mode='exam';lastScroll=0
}
function examPage(){
 if(!s.assess)return lobby();
 if(s.assess.phase==='result')return resultPage();
 let q=ticket(),t=s.assess;
 return `<section class="box work"><div class="flex"><span class="eyebrow">题 ${q.id}　·　独立作答</span><span class="mini">${i('lock',15)} 帮助已收起</span></div><h1>${q.title}</h1>
 <p class="prompt">${q.prompt}</p><div class="formula">${q.equation}</div><p>${q.ask}</p>
 <div class="tabsline">${pill('format',[['structured','分项选择'],['free','自由推导']],t.format)}<span class="mini">只核对当前作答方式</span></div>
 ${t.format==='structured'?choices(q,t,'exam'):`<div class="fine">支持常见中文和数学写法，例如 O(h^2)、exp(2)。无法识别的推导会标为待核实。</div>`}
 <label class="editor">${t.format==='structured'?'草稿（不计分）':'推导与理由'}<textarea id="examText" rows="${t.format==='structured'?3:7}" maxlength="5000" placeholder="写下你的推导…">${esc(t.text)}</textarea></label>
 <div class="actions">${b('submit','交卷并复盘 '+i('arrow',15),'','btn primary')}${b('transfer','转为练习','','btn')}</div></section>`
}
function examSide(){
 if(isLocked())return `<section class="box sidepad"><h3>${headIcon('lock')}独立验证中</h3>
 <p>本题只记录一次。作答内容自动保留，刷新后可以接着写。</p><p>如果需要帮助，转为练习后可以查看原文和提示。这道题将退出独立题库。</p>${b('transfer','带草稿转为练习','','btn full')}</section>`;
 let r=s.results.find(x=>x.id===s.assess?.id);
 if(!r)return sandboxBox()+miniProfile();
 return (db.active==='stage'?`<section class="box sidepad"><h3>${headIcon('guide')}答卷对照</h3><p>从同一份起始画像重放，切换答卷会重算推荐和能力记录。</p><div class="options">${[['short','只写结论'],['partial','条件判断错误'],['full','完整推理']].map(([key,t])=>b('sample',t+(s.sampleMode===key?'　✓':''),key,'choice'+(s.sampleMode===key?' on':''))).join('')}</div>
 ${b('simulateDay',i('clock',16)+' 模拟异日复测 B','','btn primary full')}${b('exitSim','退出演示档案','','link full')}</section>`:
 `<section class="box coach">${coachHead('交卷复盘')}<div class="coach-body">${nextBar(true)}${b('lobby','再选一道新题','','btn full')}${b('sample','对比模拟答卷','partial','link full')}</div></section>`)+miniProfile()
}
function transfer(){
 let id=s.assess.id,t=s.assess,q=ticket(id);
 let k='test-'+id;s.tasks[k]={...createTask(k),text:t.text,answers:t.format==='structured'?t.answers:{},source:id,help:['考中转练习']};
 log('转入练习 · 题 '+id,t.text||q.title,{},'保留草稿，本题不再用于独立验证。',q.items[0].ref,{q:id,help:true});
 s.focus=q.type;s.assess=null;toPractice(k,true);notify('草稿已带回。下次备考会换题。')
}
function submitExam(sim=false){
 let t=s.assess;if(!t||t.phase!=='doing')return;
 const q=ticket(),free=t.format==='free';
 if((free&&!t.text.trim())||(!free&&!Object.keys(t.answers).length))return notify('请先作答，再交卷。');
 const marks=free?examFree(q,t.text):q.items.map((it,n)=>t.answers[n]===undefined?null:it.correct===t.answers[n]);
 let evidence=free?t.text:q.items.map((it,n)=>`${skills[it.skill]}　${it.options[t.answers[n]]||'未作答'}`).join('\n');
 let total=marks.filter(x=>x===true).length,states={},proof=[],fail=[];
 q.items.forEach((a,j)=>{
  if(marks[j]===true){
    let reasoning=a.skill==='order'&&marks.slice(0,j).some(x=>x!==true);
    if(!reasoning){proof.push(a.skill);states[a.skill]='p'}
  }else{fail.push(a.skill);if(marks[j]===false)states[a.skill]='v'}
 });
 let miss=fail[0],ref=refs[miss]||'1.6';
 if(total===q.items.length){
   if(q.type==='step')recommend('learn','1.3','进入局部误差分析','单步构造与手算已独立通过。接下来读 §1.3，定量刻画局部截断误差。');
   else recommend('learn','1.6','比较两种二阶方法','每一步都有了依据。读 §1.6，比较显式改进 Euler 与隐式梯形法。');
 }
 else if(q.type==='prop'&&total===1&&marks[2]===true){
   ref='1.5';recommend('practice','order','补写求和过程','结论正确，推理仍待核实。回到 §1.5，说明有几项、每项最多多大。')
 }else if(miss==='cond')recommend('learn','1.4','回看 §1.4','其余三项已独立完成。对照自检第 4 题，找出缺少统一放大界时无法推出的结论。');
 else recommend('learn',ref,'回看 §'+ref,`优先核实${skills[miss]}，已通过的部分无需重做。`);
 let ev=log(`备考 · 题 ${t.id}　${total}/${marks.length} 项`,evidence,states,s.suggest.why,ref,{q:t.id,proof,sim,scores:marks});
 s.results.push({id:t.id,at:ev.at,marks,evidence,ev,sim,reco:{...s.suggest},format:t.format,answers:t.answers,draft:t.text});
 s.assess={id:t.id,phase:'result'};s.testType=q.type;s.focus=miss||'methods';lastScroll=0
}
function resultPage(){
 let r=s.results.find(v=>v.id===s.assess.id),q=ticket(r.id);
 const cols=r.marks.length,total=r.marks.filter(x=>x===true).length;
 return `<section class="box work result"><div class="flex"><span class="eyebrow">${r.sim?'模拟答卷':'交卷复盘'}　题 ${q.id}　·　${stamp(r.at)}</span>${b('lobby','回到备考','','link')}</div><h1>${q.title}</h1>
 <div class="grade"><strong>${total}<small> / ${cols}</small></strong><div><b>${total===cols?'推理完整':'分项核对结果'}</b><div class="mini">分数只针对本题，推理证据单独记录。</div></div></div>
 ${nextBar()}
 <details class="original"><summary>查看题面与我的作答</summary><p>${q.prompt}</p><div class="formula">${q.equation}</div><p>${q.ask}</p><div class="quote">${esc(r.evidence)}</div>${r.format==='structured'&&r.draft?`<p>草稿　${esc(r.draft)}</p>`:''}</details>
 <h3>画像变化</h3><div class="changes">${r.ev.changes.map(c=>changed(c.k,c.before,c.after)).join('')||'本次没有足够的新证据改变已有判断。'}</div>
 ${r.marks.includes(null)?'<p class="note">未答或未能可靠识别的部分记为待核实。可从学习画像中补充说明。</p>':''}
 <h3>分项解析</h3>${getFeedback(q,r.marks,true)}
 <details class="original"><summary>完整推导</summary><p>${q.solution}</p></details>
 <div class="actions">${b('lobby','返回选题','','btn')}${b('profile','查看学习画像 '+i('arrow',14),'','btn')}</div></section>`
}
function simulate(mode,delayed=false){
 cancelImageWork();courseFig.reset?.();stopModel();modelOption=null;$('toast').classList.remove('show');if(db.active!=='stage')db.returnTo=db.active;
 const backup=db.people.lin;
 const tmp=fresh('示例学生',true);db.people.lin=tmp;seed();db.people.lin=backup;
 db.people.stage=s=tmp;db.active='stage';s.sampleMode=mode;s.name='演示档案';
 startExam('A');s.assess.format='free';s.assess.text=examSample(ticket('A'),mode);submitExam(true);
 if(delayed){s.dayOffset=1;startExam('B');s.assess.format='free';s.assess.text=examSample(ticket('B'),'full');submitExam(true)}
 save()
}
