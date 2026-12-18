const kName=k=>skills[k]||'方法辨析';
const normalizeStep=t=>t.replaceAll('²','^2').replaceAll('³','^3').replaceAll('ⁿ','^n').replaceAll('ᴺ','^N').normalize('NFKC').replace(/(?:\\leq?|<=)/g,'≤').replace(/\\frac\{1\}\{h\}/g,'1/h').replace(/\\tau/gi,'τ').replace(/\\(?:left|right|cdot|times)|[\s{}_*×·\\]/g,'').replace(/[−–]/g,'-').replace(/[′’]/g,"'").toLowerCase();
function inspectWork(t){
 const lines=t.work.split(/\n/).map(v=>v.trim()).filter(Boolean);
 const entries=lines.map((line,j)=>({line,n:j+1,z:normalizeStep(line),tone:'plain',note:'保留原文'}));
 const a=normalizeStep(t.problem),z=normalizeStep(t.work),whole=a+' '+z;
 const search=re=>entries.find(r=>re.test(r.z));
 const result={entries,known:true,ok:false,states:{},pin:0,check:!!lines.length};
 const mark=(r,note,tone='yes')=>{if(r){r.tone=tone;r.note=note}};
 const want=(k,ref,headline,question,hints,full)=>Object.assign(result,{k,ref,headline,question,hints,full});
 const gap=(row,note)=>{if(row){mark(row,note,'wait');result.pin=row.n}};
 const done=()=>{result.ok=true;result.headline='关键依据已补上';result.question='这次推导已有关键依据。换个条件后，还能自己完成吗？';return result};
 const readOnly=!t.work.trim();
 const oneInterval=/\[0,1\]|nh=1(?![0-9/])|区间长度为?1|n=1\/h/.test(whole);
 const factorBound=/exp\(l\)|e\^l|exp\(1\)|≤e($|[,。;]|≤)|≤exp\(nh\)|统一上界|与(步长|h)无关的(界|上界|常数)|一致有界/.test(z);
 const hasBound=factorBound&&/连乘|传播|放大|乘积|累计|累积|\(1\+(h|l)|\(1\+2h|每项|总共/.test(z)&&!/没有统一|缺少统一|找不到|不(一定|能)有界/.test(z);
 const newPower=/h\^2|h2\b|单步.{0,5}二阶/.test(whole);
 const issueTau=/τ|归一化|rn\/h|除以(步长|h)/.test(whole);
 const issueStability=/初值稳定|每一?步都?不能放大|不稳定|扰动|稳定性|稳定要求/.test(whole);
 const issueProp=/euler|欧拉|终点|整体误差|全局误差|e[n0]=|e[n0]≤|局部误差|误差传播/.test(whole);
 const noSteps='目前只核对了题目。先写下起步的一行，助教才能判断你的思路。';
 let size=a.match(/(?:h=|步长为?)(0?\.\d+|1\/\d+|1)(?![.\d/])/),steps=a.replace('两','二').match(/(?:求|计算|给出|估算|写出)(?:前|第)?(?:数值解)?(?:u|y)?([1-8一二三四五六七八])(?:步|的值|$|[。,.])/);
 if(size&&steps&&/([uy])'(?:\(t\))?=-\1(?![+\-*/\d])/.test(a)&&/[uy]\(0\)=1(?![\d.])/.test(a)&&/(euler|欧拉|前向)/.test(a)&&!/改进|后向|隐式|中点|梯形/.test(a)){
   const h=size[1].includes('/')?1/Number(size[1].slice(2)):Number(size[1]);
   const n=Number(steps[1])||'一二三四五六七八'.indexOf(steps[1])+1;
   const short=v=>String(+v.toPrecision(7));
   const values=Array.from({length:n+1},(_,j)=>(1-h)**j);
   let explain='在 u′ = −u，u(0) = 1 的条件下，前向 Euler 每一步都用当前的 Uₙ 计算斜率。代入 h = '+size[1]+'，有 Uₙ₊₁ = (1−h)Uₙ。\n'+values.slice(1).map((x,j)=>'第 '+(j+1)+' 步　'+short(values[j])+' × '+short(1-h)+' ≈ '+short(x)).join('\n');
    want('step','1.2.4','沿当前点的切线向前走','在第一步，你准备把哪个值代入右端函数？',['当前的数值是 Uₙ，斜率是 −Uₙ。','把起点的高度与斜率乘步长的结果相加。走第二步时记得更新斜率。'],explain);
    let checked=0;
    for(let j=1;j<=n;j++){
      let found=entries.find(e=>new RegExp('(?:u|y)'+j+'[=≈]').test(e.z));
      let match=found?.z.match(/[=≈](-?\d+(?:\.\d+)?)(?:[。.,]|$)/);
      if(!match){result.question='请补写第 '+j+' 步的计算值，例如用 U_'+j+' = … 标注。';break}
      const approx=match[1].split('.')[1]?.length??0;
      if(Math.abs(Number(match[1])-values[j])>Math.max(1e-7,approx>=2?0.51*10**(-approx):1e-7)){
        gap(found,'核对取斜率的起点和步长');result.states.step='v';result.headline='再算一次第 '+j+' 步';result.question='这一行的起点应该是 '+short(values[j-1])+'。这里的斜率是多少？有没有乘以步长？';break
      }
      mark(found,'与第 '+j+' 步的数值一致');checked++
    }
    if(checked===n){result.states.step='f';done();result.headline='已核对 '+n+' 步数值';result.question='计算结果吻合。若把步长减半，想走到原来的时刻，需要几步？'}
  }else if(issueTau&&newPower&&!/h\^3|改进/.test(whole)){
    want('def','1.3.1','比较两种误差记号','你写的 τₙ 比 Rₙ 多了一个分母。幂次会怎么变？',
    ['先写出 τₙ 与 Rₙ 的等式，在同一行保留分母 h。','把 h² 写成 h × h。约去一个 h 后，还剩几个 h？'],
    '若本讲义的一步误差 Rₙ = O(h²)，则存在与网格无关的 C 使 |Rₙ| ≤ Ch²。由 τₙ = Rₙ/h 及 h > 0，得 |τₙ| ≤ Ch。因此 τₙ = O(h)。换了定义，数值方法本身没有改变。');
   let rel=search(/τn?=rn\/h/),wrong=search(/τn?=(rn\/h=)?o\(h\^?2\)|τn?.{0,6}是二阶/),ok=search(/τn?=(rn\/h=)?o\(h\)|τn?.{0,6}一阶/);
   mark(rel,'已写出分母 h');if(wrong){gap(wrong,'约分前后幂次没有变化');result.states.def='v'}
   else if(ok&&rel){mark(ok,'与换算关系一致');result.states.def='f';done()}else if(ok){gap(ok,'补上换算依据')}
 }else if(issueStability&&!/每步新误差|终点误差|整体误差/.test(a)){
   const pure=/\(1\+h\)/.test(whole)&&!/\(1\+hl\)/.test(whole);
   want('prop','1.4','核对稳定性所要求的条件','某一步允许放大时，连续 N 步的总放大倍数是否仍有统一上界？',
    ['稳定性的考察区间固定。比较各个网格时，请先写出带 N 的连乘。',pure?'用 1 + h ≤ exp(h)。Nh 固定时，exp(Nh) 是否依赖网格？':'从 (1 + hL)ᴺ ≤ exp(LNh) 出发，考虑 Nh 固定时的上界。'],
    pure?'在 [0,1] 且 Nh = 1 的条件下，反复使用递推界得到 |d_N| ≤ (1+h)ᴺ |d₀| ≤ exp(Nh)|d₀| = e |d₀|。对任意 n ≤ N 同样成立。总放大倍数有统一上界，这个估计足以证明固定区间上的初值稳定性。':'本章的一般判据是，在固定区间上，若每次扰动至多乘 1+hL，经过 n 步后总因子至多 exp(Lnh) ≤ exp(L(T−t₀))。它与步长无关，因此可以保证初值稳定。判断其他递推时，请先核对它是否满足相应的单步界。');
   let bad=search(/(稳定要求|稳定就是|需要|必须)?每一?步都?(不能|不许)放大|所以.{0,5}不稳定/);
   if(bad&&!/并非|并不|不是|不要求|无需|不必|并没有/.test(bad.z)){gap(bad,'这里把单步不放大当成了必要条件');result.states.prop='v'}
   else if(hasBound&&/稳定|有界/.test(z)&&!/(^|[^是])不稳定/.test(z)){result.states.prop='f';mark(search(/exp|上界|有界|≤e/),'给出了连乘的控制依据');done()}
 }else if(issueProp&&newPower&&oneInterval&&!/改进|隐式|h\^3|h\^4|h\^5|\[0,[2-9]\]/.test(whole)){
   const grid=search(/n=1\/h|nh=1($|[,.。;])|1\/h(步|项)/),loc=search(/rn.{0,8}h\^?2|每步.{0,6}h\^?2/),last=search(/(en|终点|整体|全局|所以|故).{0,60}(o\(h\)|一阶|≤cexp\(l\)h)|^o\(h\)$/),mul=search(/exp\(l\)|e\^l|连乘|传播.{0,14}(上界|与h无关)|统一上界/);
   const wrongOrder=search(/(en|终点误差|整体误差)(=|为|是)(o\(h\^?2\)|二阶)/);
   const falseGrid=search(/n=(h|1\/h\^2)($|[,。;])/);
   if(loc)mark(loc,'与本题的一步误差条件对应');
   if(grid&&!falseGrid){mark(grid,'步数与固定区间一致');result.states.grid='f'}
   const full='在 [0,1] 上，初值精确且 f 对状态一致 Lipschitz。用 |eₙ₊₁| ≤ (1+hL)|eₙ| + Ch² 递推，每步引入的新误差到达终点时至多放大 (1+hL)ᴺ ≤ exp(LNh) = exp(L) 倍。总计 N = 1/h 项，因此 |e_N| ≤ N exp(L)Ch² = C exp(L)h，即 O(h)。';
   if(!grid&&(!last||falseGrid)){
    want('grid','1.1','先确定求和的项数','从 0 走到 1，若每步走 h，一共要走几步？',['终点的位置等于起点加上 N 个步长。','在 [0,1] 上，步数与步长的乘积是 1。'],full);
    if(falseGrid){gap(falseGrid,'把这个步数乘回步长，看是否到达 1');result.states.grid='v'}
   }else if(!hasBound){
    want('prop','1.4',last?'整体误差阶写对了，还缺一个依据':'检查旧误差的传播','第一步的偏差还要经过许多次递推。为什么它传到终点时，仍能用固定倍数来估计？',
     ['把旧误差和新误差分开。旧误差要继续传，新产生的偏差只从这一刻开始传播。','试着从 |eₙ₊₁| ≤ (1+hL)|eₙ| + Ch² 写出连乘。利用 1+x ≤ exp(x)，再代入 Nh = 1。'],full);
    let line=last||wrongOrder||search(/每一?步都?不能放大|直接相加|不用管放大|n[o(]/);
    if(line){gap(line,'把各步相加之前，还需控制传播');result.states.prop='v'}
   }else{
    mark(mul,'已经提到与网格无关的放大界');result.states.prop='f';
    want('order','1.5','把每项的上界加起来','每份贡献都能控制住了。把项数乘回去，h 最后剩几次方？',
     ['先写每项乘上传播因子后的上界。','N = 1/h，至多累积 N 份，每份至多为 exp(L)Ch²。'],full);
    if(wrongOrder){gap(wrongOrder,'这里还要计入总步数');result.states.order='v'}
    else if(last&&grid){mark(last,'整体阶与推导相符');result.states.order='f';done()}
    else if(!grid){result.question='请补写 Nh = 1 对应的总步数，再把它代入误差界。'}
   }
 }else{
   let row=getTopic(t.problem+'\n'+t.work,''),r=row?.[0]||t.origin||'1.5',n=courseNotes[r.slice(0,3)]||courseNotes['1.5'];
   let question=row?row[2]:'请补充题目的已知条件、想证明的结论，以及你最拿不准的一行。';
   want(row?.[3]||n.skill,r,'需要更多信息才能逐行核对',question,[n.goal,n.trap],n.brief+'\n'+n.formula+'\n'+n.answer);
   result.known=false;for(let e of entries)e.note='未自动判定';
 }
 if(readOnly){result.headline='先找解题入口';result.states={};result.note=noSteps}
 return result
}
function attachAdvice(t){
 const r=t.report;
 if(r.ok&&r.k==='step'){recommend('exam','step','换一道题独立手算','当前手算结果已吻合。用未见过的新初值问题独立验证单步构造与计算。')}
 else if(r.ok&&r.k==='methods'){recommend('learn','1.6','看看预测和校正','接下来比较显式改进 Euler 与隐式梯形法的终点值。')}
 else if(r.ok){recommend('exam',r.k==='def'?'def':'prop','换一道新题独立验证','当前推导已包含关键依据。用未见过的题目检验能否独立完成。')}
 else if(r.known)recommend('learn',r.ref,'回看 '+secTitle(r.ref),'先检查'+kName(r.k)+'，再回到原稿。');
 else recommend('practice',r.k,'练习相关知识','本地规则暂时不能核对这份答案。可按讲义做相关练习。');
 t.advice={...s.suggest}
}
function checkPhoto(t){
 let p=t.problem.trim(),w=t.work.trim();
 if(!w&&!p)return notify('请核对并填写题目或推导，不能只凭图片判断。');
 let sig=JSON.stringify([p,w]);if(sig===t.last&&t.report){t.stage='review';lastScroll=0;return}
 t.last=sig;t.problem=p;t.work=w;t.stage='review';t.ai='';t.askNote='';t.reply='';t.round=(t.round||0)+1;t.report=inspectWork(t);
 const r=t.report;
 s.focus=r.k;
 const prior=s.skills[r.k],help=!!t.help.length;
 t.level=r.ok?0:prior==='w'||prior==='h'?1:0;
 if(t.level===1&&!t.help.includes('按画像补充提示'))t.help.push('按画像补充提示');
 let states={...r.states};
 if(help&&r.ok)for(let k of Object.keys(states))if(states[k]==='f'&&s.skills[k]!=='f')states[k]='h';
 attachAdvice(t);
 const event=log((t.sample!=null?'示例 · ':'')+(w?'核对解题过程':'阅读题目')+' · 第 '+t.round+' 轮',[p,w].filter(Boolean).join('\n'),states,
  (r.pin?'第 '+r.pin+' 行。':'')+r.headline+'。'+(r.ok?'练习结果需通过独立新题验证。':r.question),r.ref,{help,sim:t.sample!=null,support:t.help.slice()});
 t.change=event.changes;lastScroll=0;
 if(modelOption)modelFollowup('请检查以上解题过程，指出第一处关键缺漏。',r.ref,'practice',t)
}
function photoSupport(t,v){
 if(!t.report)return;
 stopModel();t.level=+v;t.ai='';
 if(t.level>0){
  const help=t.level===3?'查看完整讲解':'提示 '+t.level;
  if(!t.help.includes(help)){
   t.help.push(help);log('拍照练习 · '+help,t.report.question,{},'记录帮助，不更新掌握。',t.report.ref,{help:true,sim:t.sample!=null})
  }
  if(modelOption)modelFollowup(t.level===3?'请按原题给出完整讲解。':'给我第 '+t.level+' 级提示。',t.report.ref,'practice',t)
 }
}
function askPhoto(txt){
 let t=s.photo;if(!t?.report)return;
 let row=getTopic(txt,t.report.ref);t.askNote=row?.[2]||t.report.question;
 t.help.push('追问助教');s.ask='';
 log('针对推导提问',txt,{},t.askNote,t.report.ref,{question:true,help:true,sim:t.sample!=null});
 render();if(modelOption)modelFollowup(txt,t.report.ref,'practice',t)
}
