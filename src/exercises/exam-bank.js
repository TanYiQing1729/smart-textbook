// 题目中的误差界均从给定的递推推出，不对具体方法断言精确收敛阶。
const {examBank, examSample, examFree} = (() => {
  const supers = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const pow = n => n === 1 ? 'h' : 'h' + supers[n];
  const O = n => 'O(' + pow(n) + ')';
  const e = n => 'exp(' + n + ')';
  const mul = n => n === 1 ? '' : String(n);
  const terms = [
    // 区间长度、L、局部常数、整体上界幂次、是否改用常数放大界、区间起点
    [1,2,3,2,false,0], [2,1,2,3,true,0], [2],
    [3,1,2,1,false,0], [1,3,4,3,true,1], [1],
    [2,2,1,2,false,1], [3,2,2,3,true,2], [3],
    [1,1,5,1,false,2], [2,3,4,2,true,0], [4],
    [3,1,3,4,false,1], [1,4,2,2,true,3], [5],
    // 单步法构造与手算：['step', lam, u0, hDenom] 对应 u' = -lam * u, u(0) = u0, h = 1/hDenom on [0,1]
    ['step',2,1,4], ['step',1,2,4], ['step',2,1,5]
  ];
  const item = (seed,skill,label,answers,why,ref) => {
    const [right,b,c] = answers;
    const options = seed % 2 ? [b,c] : [c,b];
    const correct = (seed * 7 + 1) % 3;
    options.splice(correct,0,right);
    return {skill,label,options,correct,why,ref};
  };
  const examBank = terms.map((params,i) => {
    const id = String.fromCharCode(i + 65);
    if (params[0] === 'step') {
      const [,lam,u0,den] = params;
      const h = 1/den, u1 = +(u0*(1-lam*h)).toFixed(6), u2 = +(u1*(1-lam*h)).toFixed(6), bad2 = +(u1 - lam*h*u0).toFixed(6);
      const t2 = +(2*h).toFixed(4), slope2 = +(-lam*u1).toFixed(6);
      const whyGrid = '在 [0,1] 上取 h = 1/' + den + '，共走 N = ' + den + ' 步，第二步到达 t₂ = 2h = ' + t2 + '。';
      const whyStep = '第一步 U₁ = ' + u0 + ' + (1/' + den + ')×(' + (-lam*u0) + ') = ' + u1 + '；第二步须用 U₁ 更新斜率为 ' + slope2 + '，得 U₂ = ' + u1 + ' + (1/' + den + ')×(' + slope2 + ') = ' + u2 + '。';
      return {
        id,type:'step',delayed:id==='Q',title:id==='Q'?'更换初值，独立手算 Euler 法':'前向 Euler 方法手算两步',
        prompt:'考虑初值问题 u′ = −' + mul(lam) + 'u，u(0) = ' + u0 + '，在区间 [0, 1] 上采用步长 h = 1/' + den + ' 的前向 Euler 方法。',
        equation:'Uₙ₊₁ = Uₙ + h(−' + mul(lam) + 'Uₙ)，　U₀ = ' + u0 + '，　h = 1/' + den,
        ask:'写出 [0, 1] 上的总步数与 t₂ 时刻，并依次计算前两步数值解 U₁ 与 U₂。',
        solution:whyGrid + whyStep,
        items:[
          item(i,'grid','区间 [0, 1] 共走几步？第二步对应的时刻 t₂ 是多少？',
            ['N = ' + den + ' 步，t₂ = ' + t2, 'N = ' + (den+1) + ' 步，t₂ = ' + t2, 'N = ' + den + ' 步，t₂ = ' + (+(3*h).toFixed(4))],whyGrid,'1.1'),
          item(i+1,'step','前向 Euler 法算出的 (U₁, U₂) 是哪一组？',
            ['U₁ = ' + u1 + '，U₂ = ' + u2, 'U₁ = ' + u1 + '，U₂ = ' + bad2, 'U₁ = ' + (+(u0 - h).toFixed(6)) + '，U₂ = ' + (+(u0 - 2*h).toFixed(6))],whyStep,'1.2.4')
        ]
      };
    }
    if (params.length === 1) {
      const p = params[0];
      const conversion = '由 τₙ = Rₙ/h 得 Rₙ = hτₙ = ' + O(p+1) + '。';
      const summation = '在固定区间上，传播倍数一致有界，累加的项数为 O(1/h)，故整体误差为 ' + O(p) + '。';
      return {
        id,type:'def',delayed:false,title:'两种局部误差记号',
        prompt:'另一份讲义采用除以步长的记号。设区间固定，初值精确，单步法的增量函数对状态变量一致 Lipschitz，局部误差估计对所有步一致成立。',
        equation:'τₙ = Rₙ/h，　τₙ = ' + O(p),
        ask:'按本章定义，写出一步误差 Rₙ 和整体误差可保证的最高幂次，说明换算与估计依据。',
        solution:conversion + summation,
        items:[
          item(i,'def','样章中的 Rₙ 可保证到哪一阶？',[O(p+1),O(p),O(p+2)],conversion,'1.3.1'),
          item(i+2,'order','整体误差可保证到哪一阶？',[O(p),O(p+1),O(p+2)],summation,'1.5')
        ]
      };
    }
    const [T,L,c,p,alt,start] = params;
    const m = T*L, factor = '(1 + ' + mul(L) + 'h)', local = mul(c) + pow(p+1);
    const steps = 'N = ' + T + '/h';
    const whyGrid = '区间长度为 ' + T + '，由 Nh = ' + T + ' 得 ' + steps + '。';
    const whyProp = '由 1 + x ≤ exp(x)，' + factor + 'ᴺ ≤ exp(' + mul(L) + 'Nh) = ' + e(m) + '，与步长无关。';
    const whyOrder = '每项至多为 ' + local + ' × ' + e(m) + '，合计 |e_N| ≤ ' + mul(c*T) + e(m) + pow(p) + ' = ' + O(p) + '。';
    const whyCond = alt
      ? '仅用这个上界，连乘后会出现 2ᴺ = 2^(' + T + '/h)，随网格加密无界，无法保证同阶收敛。'
      : '每步新误差的界没有限制旧误差如何传播，缺少统一放大界时不能直接推出同阶收敛。';
    return {
      id,type:'prop',delayed:id==='B',
      title:id==='A'?'从递推式估计误差':id==='B'?'改变区间，再看误差传播':'区间 [' + start + ', ' + (start+T) + '] 上的误差累积',
      prompt:'某单步法在 [' + start + ', ' + (start+T) + '] 上采用均匀网格，Nh = ' + T + '，初值精确。每一步的误差满足下式。',
      equation:'|eₙ₊₁| ≤ ' + factor + ' |eₙ| + ' + local + '，　e₀ = 0',
      ask:'推导终点误差关于 h 可保证的最高阶上界。' + (alt
        ? '若只能得到每步放大因子的上界为 2，这一估计还能否保证同阶收敛？请说明理由。'
        : '若仅知每步新误差不超过 ' + local + '，能否直接推出同一结论？请说明理由。'),
      solution:whyGrid + whyProp + whyOrder + whyCond,
      items:[
        item(i,'grid','终点前共走多少步？',[steps, 'N = ' + T + '/h²', 'N = ' + mul(T) + 'h'],whyGrid,'1.1'),
        item(i+1,'prop','按题中递推，' + factor + 'ᴺ 的哪个上界对所有网格都成立？',
          [e(m),'1','1 + ' + mul(L) + 'h'],whyProp,'1.4'),
        item(i+3,'order','终点误差可保证的最高阶上界是哪一个？',
          [O(p),O(p+1),p>1?O(p-1):O(p+2)],whyOrder,'1.5'),
        item(i+2,'cond',alt?'若只知每步放大因子不超过 2，能否保证同阶？':'若只知每步新误差的界，能否保证同阶？',
          [alt?'不能保证，2ᴺ 没有与 h 无关的上界':'不能保证，还要控制旧误差的传播',
           alt?'能，单步放大倍数不超过常数即可':'能，把单步误差直接乘以步数即可',
           '必然不收敛，因为无法得到原来的估计'],whyCond,'1.4')
      ]
    };
  });
  function examSample(q,mode='full') {
    const a = terms[q.id.charCodeAt(0)-65];
    if (q.type === 'step') {
      const [,lam,u0,den] = a, h = 1/den, u1 = +(u0*(1-lam*h)).toFixed(6), u2 = +(u1*(1-lam*h)).toFixed(6), t2 = +(2*h).toFixed(4);
      if (mode==='short') return 'U₂ = ' + u2 + '。';
      if (mode==='partial') return 'N = ' + den + '，t₂ = ' + t2 + '，U₁ = ' + u1 + '，U₂ = ' + (+(u1-lam*h*u0).toFixed(6)) + '。';
      return 'N = ' + den + '，t₂ = ' + t2 + '，U₁ = ' + u1 + '，第二步更新斜率后得 U₂ = ' + u2 + '。';
    }
    if (q.type === 'def') {
      const p = a[0];
      const end = '整体误差为 ' + O(p) + '。';
      if (mode==='short') return end;
      if (mode==='partial') return 'Rₙ = τₙ = ' + O(p) + '。' + end;
      return 'Rₙ = hτₙ = ' + O(p+1) + '。误差传播放大倍数有统一上界，累计 O(1/h) 项，' + end;
    }
    const [T,L,c,p,alt] = a;
    if (mode==='short') return '终点误差为 ' + O(p) + '。';
    const proof = 'N = ' + T + '/h，(1 + ' + mul(L) + 'h)ᴺ ≤ ' + e(T*L) +
      '。展开后累加 N 项，终点误差 ≤ ' + mul(c*T) + e(T*L) + pow(p) + '，所以整体误差为 ' + O(p) + '。';
    if (mode==='partial') return proof + (alt?'即使每步放大上界为 2，也能保证同阶收敛。':'仅凭局部误差的界就能保证同阶收敛。');
    return proof + (alt?'每步放大上界改为 2 时，2ᴺ 随网格加密无界，不能保证同阶收敛。':'仅凭局部误差的界不能推出同一结论，还需要控制误差传播。');
  }

  // 只识别有明确依据的常见写法。未识别、存在冲突或有疑问时返回 null。
  function normalize(s) {
    return String(s||'').slice(0,12000)
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,x=>'^'+x.split('').map(c=>supers.indexOf(c)).join(''))
      .replace(/[ᴺⁿ]/g,'^n').replace(/[ₙ]/g,'_n').normalize('NFKC').toLowerCase()
      .replace(/\\(?:mathcal|mathrm|operatorname)\{(o|exp)\}/g,'$1')
      .replace(/\\(?:left|right|bigg?|,|;|!|quad|qquad|mathrm|mathcal|operatorname)/g,'')
      .replace(/\\(?:d|t)?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,'$1/$2')
      .replace(/\\(?:leqslant|leq?)|<=|不超过|至多为|小于等于/g,'≤')
      .replace(/\\(?:cdot|times)|[\s\t*·×$\\]/g,'')
      .replace(/[\[{]/g,'(').replace(/[\]}]/g,')')
      .replace(/\^\(([1-9]|n)\)/g,'^$1')
      .replace(/exp\(([1-9])\)/g,'e^$1')
      .replace(/([ertτ])_?\(n\)/g,'$1n').replace(/_/g,'')
      .replace(/([一二三四五六七八九])阶/g,(_,n)=>('一二三四五六七八九'.indexOf(n)+1)+'阶')
      .replace(/h([1-9])(?!\d)/g,'h^$1')
      .replace(/(\d)\/\(h\)/g,'$1/h');
  }
  function examFree(q,text) {
    const s = normalize(String(text||'').replace(/[\r\n]+/g,'。'));
    const a = terms[q.id.charCodeAt(0)-65];
    if (q.type === 'step') {
      const [,lam,u0,den] = a, h = 1/den, u1 = +(u0*(1-lam*h)).toFixed(6), u2 = +(u1*(1-lam*h)).toFixed(6), t2 = +(2*h).toFixed(4);
      const numMatch = (re) => { const m = s.match(re); return m ? Number(m[1]) : null; };
      const gN = numMatch(/(?:n=|共走?|步数为?)(\d+)/), gT2 = numMatch(/t2[=为是]([0-9.]+)/);
      const gridOk = (gN !== null || gT2 !== null) ? ((gN === null || gN === den) && (gT2 === null || Math.abs(gT2 - t2) < 1e-4)) : null;
      const v1 = numMatch(/u1[=≈为是](-?[0-9.]+)/), v2 = numMatch(/u2[=≈为是](-?[0-9.]+)/);
      const stepOk = (v1 !== null && v2 !== null) ? (Math.abs(v1 - u1) < 1e-4 && Math.abs(v2 - u2) < 1e-4) : (v2 !== null && Math.abs(v2 - u2) >= 1e-4 ? false : null);
      return [gridOk, stepOk];
    }
    const p = q.type==='def'?a[0]:a[3];
    const marks = {grid:[],prop:[],order:[],cond:[],def:[]};
    const statements = s.replace(/(^|[。;!,、])[^。;!,、?]*\?/g,'$1。');
    const clauses = statements.split(/[。；;，,!?！？、]/).filter(Boolean);
    for (const v of clauses) {
      if (/不确定|不清楚|不知道|不是|不对|并非|可能是|错误|不等于|不应|不一定是|猜测/.test(v)) continue;
      if (q.type==='prop') {
        const [T,L] = a;
        const n = v.match(/(?:^|[^a-z0-9])(?:n=|共(?:有)?|步数(?:为|是|=))(\d+)\/h(?![a-z0-9^+\-/])/)
          || v.match(/(?:^|[^a-z0-9])(?:nh|hn)=(\d+)(?![a-z0-9.^+\-/])/)
          || v.match(/(?:^|[^\d])(\d+)\/h(?:步|项)/);
        if (n) marks.grid.push(Number(n[1])===T);
        const factor = '(1+'+mul(L)+'h)^n';
        const hasFactor = [factor,'('+mul(L)+'h+1)^n','(1+'+mul(L)+'h)^('+T+'/h)'].some(x=>v.includes(x));
        const propWords = /总放大|累计放大|传播倍数|连乘|传播因子|放大倍数|放大因子|累积放大|传播放大|传播系数/.test(v);
        const upper = v.match(/(?:≤|=|上界为|至多|不大于|有界于)e\^(\d+)(?![a-z0-9.^+\-/])/);
        if ((hasFactor || propWords) && upper && !/每步|单步|每一步|假如|若|只能|改为/.test(v)) {
          const exp = Number(upper[1]);
          if (exp>=T*L) marks.prop.push(true);
          else if (hasFactor) marks.prop.push(false);
        }
        if ((propWords || hasFactor) && /与(?:步长|h)无关的(?:常数|上界)|一致有界|有统一上界|有与(?:步长|h)无关的界/.test(v)
            && !/若|如果|假设|没有|缺|不能|无法|必须|需要|还要|每步|单步|每一步|2\^n/.test(v)) marks.prop.push(true);
        if (hasFactor && /≤1$/.test(v)) marks.prop.push(false);
      }
      const targetOrder = /整体|终点|全局|总误差|(?:^|[^a-z])\|?en\|?(?:≤|=|为|是)/.test(v);
      const targetDef = /(?:rn(?!\/)|一步误差|单步误差|未归一化|未除以h的局部误差)/.test(v);
      const bare = /^(?:故|所以|因此|结果为|答案是|得到|只能推出|可以推出)?(?:o\(h(?:\^\d+)?\)|\d+阶)$/.test(v);
      const weak = /仅凭|只凭|只知道|如果|即使|无法|不能|缺少|未必|只要|能否|若/.test(v);
      if (weak || (targetOrder && targetDef)) continue;
      const key = targetOrder || bare ? 'order' : targetDef && q.type==='def' ? 'def' : null;
      if (!key) continue;
      const all = Array.from(v.matchAll(/o\(h(?:\^(\d+))?\)|(\d+)阶/g),m=>Number(m[1]||m[2]||1));
      if (!all.length && targetOrder) {
        const bound = v.match(/≤\d*(?:c|e\^\d+|\(e\^\d+-1\))?h(?:\^(\d+))?(?:\/\d+)?$/);
        if (bound) all.push(Number(bound[1]||1));
      }
      if (new Set(all).size===1) {
        const expected = p+(key==='def'?1:0);
        if (all[0]===expected) marks[key].push(true);
        else if (all[0]>expected || /最高|阶|rn=τ|rn=tau/.test(v)) marks[key].push(false);
      }
    }
    if (q.type==='prop') {
      const cant = /不能|不可|不足|无法|不够|未必|不一定|不保证|推不出|得不到|不行/.test(statements);
      const gap = /传播|稳定性|统一(?:上界|界|控制)|一致有界|放大(?:倍数|因子|界|上界)|2\^(?:n|\(\d+\/h\))|指数增长|指数放大|网格加密无界/.test(statements);
      const mistaken = /(?:仅凭|只凭|只要|仅靠|只需|仅需|只有|只知|光凭|仅知|即使|哪怕|局部误差|每步新误差)[^。;不未无]{0,50}(?:就能|即可|足以|也能|仍能|也可以|仍可以|就可以|就可|也可|可以直接|仍然能|能保证同阶|能直接推出)/.test(statements)
        || /(?:不用|无需|不必|不需要)(?:考虑|控制|关心)?(?:误差)?(?:传播|稳定性|放大)/.test(statements)
        || /必然(?:不收敛|发散)|(?:^|[^不])一定(?:不收敛|发散)/.test(statements);
      const needs = /(?:还需|还要|必须|(?:^|[^不])需要|缺少|缺乏|得有)[^。;]{0,18}(?:传播|稳定性|放大|统一上界)/.test(statements);
      if (mistaken && !cant && !needs) marks.cond.push(false);
      else if ((cant && gap && !mistaken) || (needs && !mistaken)) marks.cond.push(true);
    }
    return q.items.map(x => {
      const m = marks[x.skill];
      return m.length && m.every(v=>v===m[0]) ? m[0] : null;
    });
  }
  return {examBank,examSample,examFree};
})();
