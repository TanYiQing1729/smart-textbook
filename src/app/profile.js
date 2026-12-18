function showProfile(k=''){
 let valid=!!skills[k],hist=s.history.slice().reverse(),last=hist.find(e=>e.title==='提出异议'&&e.focus===k);
 let qs=hist.filter(h=>h.question);
 let subset=valid?hist.filter(h=>h.focus===k||h.changes.some(c=>c.k===k)||h.proof?.includes(k)||h.ref===refs[k]):hist;
 let list=valid?`<div class="flex">${b('profile',i('left',15)+' 全部能力','','link')}${skillTag(k)}</div><div class="desc">${({grid:'能解释固定区间上步长和网格步数的关系。',step:'能由初值问题构造单步递推格式，正确更新各步斜率并完成手算或代码实现。',def:'能区分未归一化的一步误差 Rₙ 和 τₙ = Rₙ/h，并判断单步法相容性。',prop:'能为固定区间上的误差放大倍数找到与步长无关的上界。',order:'能利用局部误差和传播估计（离散 Gronwall 引理）推导整体误差界。',cond:'能辨别缺少稳定性条件时无法直接推出哪些结论。'})[k]}</div>
 <div class="actions">${cite(refs[k])}${b('drill','针对性练习',k,'btn small')}${b('correct','这个判断不准确',k,'link')}</div>`:
 `<p class="mini">${esc(s.name)}　·　${s.trial?'模拟体验档案':'本机个人档案'}　·　${hist.length} 条记录</p>
 <div class="list">${Object.keys(skills).map(key=>b('detail',`<b>${skills[key]}</b><span>${skillTag(key)} ${i('right',15)}</span>`,key,'record')).join('')}</div>
 <details class="original"><summary>画像如何更新？</summary><p>浏览和提问只记录关注点。可疑回答先核实，再次出现相同问题才建议补强。练习保留帮助记录。独立新题答对并写出依据后，更新相应能力。另一天在不同题目中再次通过，记为延迟复核通过。</p><p>新证据与旧判断冲突时，保留原记录并标记待复核。选择上方任一能力，可以查看依据或补充说明。</p></details>
 ${nextBar(true)}<details class="original"><summary>历史提问与预测　${qs.length}</summary>${qs.map(h=>`<div class="mini">${stamp(h.at)}</div><p>${esc(h.evidence)} ${h.ref?cite(h.ref):''}</p>`).join('')||'<p>暂时没有提问。</p>'}</details>`;
 panel(valid?skills[k]+' · 证据':'学习画像',`${list}<h3>更新记录</h3><div class="timeline">${subset.map(h=>historyItem(h)).join('')||'<p class="mini">还没有相关记录。做一次预测或尝试一题，看看画像如何变化。</p>'}</div>`,'profile')
}
function correctForm(k){
 panel('补充说明',`<p>你认为「${skills[k]}」的判断哪里不准确？提交后会保留原证据，标记为待复核。可通过新题再次检验。</p>
 <textarea id="correction" rows="4" maxlength="800" placeholder="例如，我只是代数计算出错，可以解释传播界。"></textarea><div class="actions">${b('correctSubmit','保存并标为待复核',k,'btn primary')}${b('detail','取消',k)}</div>`)
}
function sendCorrection(k){
 let v=$('correction').value.trim();if(!v){$('correction').placeholder='请写下需要核实的地方';$('correction').focus();return}
 s.focus=k;recommend('exam',k==='step'?'step':k==='def'?'def':'prop','选一道新题','已保留你的说明。通过新题复核「'+skills[k]+'」。');
 log('提出异议',v,{[k]:'x'},s.suggest.why,refs[k]);render();showProfile(k)
}
function showContents(){
 panel('章节目录',`<div class="eyebrow">微分方程数值解法　/　第一章</div><h3>从 Euler 方法到单步法的收敛性</h3>
 ${b('lab',i('flask')+' 打开 §1.7 数值实验','','btn primary full')}
 <div class="toc">${chapter.map(c=>b('lesson',`<span>${c.id==='check'?i('flag',16):c.id}</span><div>${esc(c.title)}</div>${i('right',15)}`,c.id,'sectionbtn'+(s.sec===c.id?' on':''))).join('')}</div><p class="mini">v3 修订版：讲义原文采用规范数学教材体例；深入学习、交互图解与迁移题为配套教学内容。</p>`,'contents')
}
function students(){
 panel('切换学习档案',`<p>不同档案的草稿、答卷和画像分开保存。模拟档案可用于课堂演示。图片只在当前页面保留，核对后的文字会随档案保存。</p><div class="list">${Object.entries(db.people).map(([id,x])=>b('student',`<span>${esc(x.name)}<small>${x.trial?'模拟档案':'个人档案'} · ${x.history.length} 条记录</small></span>${id===db.active?i('check'):i('right')}`,id,'record')).join('')}</div><label class="editor">新建空白档案<input type="text" id="newName" maxlength="12" placeholder="输入昵称即可"></label>
 <div class="actions">${b('newStudent',i('plus',16)+' 新建档案','','btn primary')}${b('resetStudent','重置当前档案','','link')}</div><p class="mini">仅保存在当前设备和浏览器内。更换浏览器、移动文件或清除网站数据后，记录可能无法恢复。</p>`)
}
function switchStudent(id){
 if(!db.people[id])return;
 cancelImageWork();courseFig.reset?.();stopModel();modelOption=null;$('toast').classList.remove('show');closePanel();db.active=id;s=db.people[id];s.selected='';lastScroll=0;nextAnchor='';save();render()
}
function resetConfirm(){
 panel('重置当前档案？',`<p>仅清空「${esc(s.name)}」的答卷、草稿和画像历史。${s.trial?'本次会恢复初始模拟记录。':''}其他档案保持原样。</p><div class="actions">${b('resetYes','确认重置','','btn primary')}${b('students','取消')}</div>`)
}
function resetUser(){
 let id=db.active;delete mediaStore[id];
 if(id==='paper'){samplePaper(0);closePanel();return}
 if(id==='stage'){simulate('partial');switchStudent(id);return}
 db.people[id]=fresh(s.name,s.trial);s=db.people[id];if(id==='lin')seed();switchStudent(id)
}
