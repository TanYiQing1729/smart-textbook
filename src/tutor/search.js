const passages=chapter.flatMap(c=>{
 let host=document.createElement('div');host.innerHTML=c.html;
 for(let eq of host.querySelectorAll('[data-tex]'))eq.replaceWith(' '+eq.dataset.tex+' ');
 let section=c.id,blocks=[];
 for(let e of host.children){
  if(e.id.startsWith('sec-'))section=e.id.slice(4);
  if(e.tagName==='PRE'||e.tagName==='DETAILS')continue;
  let line=e.textContent.trim().replace(/\s+/g,' ');
  if(line)blocks.push({section,line})
 }
 return blocks
});
const focusedTopics=[
 ['1.5.1',/相容|Gronwall|格朗沃尔|增量函数|单步法的收敛定理/i,'相容性约束的是每步新误差随步长消失的速度。试着再为旧误差的传播找一个统一界。两者怎样合起来保证收敛？','prop'],
 ['1.5.2',/椭圆|抛物|离散算子|热方程|跨章/,'把两边都写成“误差满足的方程”。在椭圆问题里用逆算子控制残差，时间推进中则要控制多步传播。你能找出各自需要与网格无关的常数吗？','prop'],
 ['1.6.2',/隐式.{0,6}残差|改进.{0,12}(二阶|精度|误差)|预测.{0,10}(二阶|精度|误差)/,'预测值与精确终点相差 O(h²)。Lipschitz 条件控制了斜率差，斜率进入校正式时还要乘哪个因子？','methods'],
 ['1.4',/绝对稳定|长期推进|初值稳定/,'本节固定时间区间，让步长逐渐变小。绝对稳定性关注固定步长下的长期行为。你这里固定的是终点还是步长？','prop'],
 ['1.6.1',/不动点|压缩映射|反复校正|收缩映射/,'迭代求解的是同一个时间步的终点值，映射的 Lipschitz 常数上界为 hL/2。怎样选 h 才能让它严格小于 1？','methods'],
 ['1.5',/局部.{0,8}整体|单步.{0,8}整体|整体.{0,8}局部|只减半|相差一阶|差一阶|少一阶/,'局部误差从精确值出发只算一步。终点误差还要累积固定区间内每一步的贡献。步长减半时，贡献的项数和单项大小分别怎样变？','prop'],
 ['1.3.2',/为什么.{0,12}(h²|h\^2|二阶)|一步误差|单步误差/,'前向 Euler 已经用掉 Taylor 展开的常数项和一次项。从精确起点出发，第一个被忽略的项是什么？','def'],
 ['1.7',/衰减|Matlab|数值实验|误差曲线|精确解|放大因子|网格加密/i,'在本节 u′ = −u 的例子里，Euler 每次将原值乘以 1−h。连续乘 N 次以后，与固定终点的精确值相差多少？','prop'],
 ['1.2.4',/手算|算例|代码|python|程序|实现/i,'手算或写循环实现前向 Euler 时，每推进一步都要把最新的 Uₙ 代回 f(tₙ, Uₙ) 更新斜率。第二步的起点斜率是多少？','step'],
 ['1.2.3',/积分|求积|矩形/,'把一个时间步内的变化写成斜率的积分。若只用左端点的斜率代表整个区间，乘以什么就得到这一步的变化量？','step'],
 ['1.2.2',/差商|差分/,'用前向差商近似导数，再把等式两端乘以 h。左侧还剩下哪两个时刻的数值？','step'],
 ['1.2.1',/Taylor|切线|泰勒/i,'从当前点用切线前进一步。若精确解曲率较大，你认为误差会怎样受二阶导数影响？','step']
];
const topicBank=[...focusedTopics,...lessons];
function getTopic(txt,section='',force=false,quote=''){
 let topic=topicBank.find(t=>t[1].test(txt)),match=quote&&passages.find(p=>p.line.includes(quote.slice(0,45)));
 if(match) section=match.section;
 const related=lessons.find(x=>x[0]===section)||focusedTopics.find(x=>x[0]===section)||lessons.find(x=>x[0].startsWith(section+'.'));
 if(force||(section&&(!topic||/这段|这里|这个公式|这一行/.test(txt))&&(/不懂|为什么|继续|如何|意思|这里|这个|这段/.test(txt)||quote)))return related||lessons[4];
 if(topic)return topic;
 const pairs=txt.match(/[\u4e00-\u9fff]{2,}|[a-zA-Z]{3,}/g)||[];
 let bits=new Set(pairs.flatMap(z=>z.match(/[a-zA-Z]/)?[z]:Array.from({length:z.length-1},(_,n)=>z.slice(n,n+2))));
 let ranked=passages.map(p=>({p,n:[...bits].filter(a=>p.line.toLowerCase().includes(a.toLowerCase())).length})).sort((a,b)=>b.n-a.n)[0];
 if(ranked?.n>=2){
  let sec=ranked.p.section;
  return topicBank.find(t=>t[0]===sec)||topicBank.find(t=>t[0].split('.').slice(0,2).join('.')===sec)
 }
}
function targetedHint(focus){
 return {prop:'想象第一步带入一个小偏差。若每步放大不超过 1+hL，经过 1/h 步后，用 1+x ≤ exp(x) 能得到怎样的界？',grid:'用最简单的区间 [0,1] 来试。把步长从 1/4 改为 1/8，网格点数和步数各变为多少？',step:'对 u′ = −u, u(0) = 1 取 h = 1/4，算出 U₁ = 0.75 后，第二步的新斜率应是 −0.75 而非 −1。',def:'把 Rₙ = Ch² 代入 τₙ = Rₙ/h，约去公因子后，幂次如何变化？',methods:'以 u′ = −u 为例，把预测值代入校正式。你的乘子里有没有分母 1+h/2？'}[focus]
}
function reviewLink(){
 let m=s.review;if(!m||s.mode!=='learn'||s.tab!=='text'||s.sec!==m.section)return '';
 return `<div class="returnbar"><span>${i('target',15)}　来自题 ${m.id} 的复盘　${esc(m.why)}</span>${b('drill',`练习${skills[m.key]||'方法比较'} ${i('arrow',14)}`,m.key,'btn small primary')}</div>`
}
