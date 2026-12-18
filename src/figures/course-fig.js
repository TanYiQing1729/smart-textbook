const courseFig=(()=>{
const titles={'1.1':'把时间区间分成 N 份','1.2':'沿当前切线，一步步向前','1.3':'同一条切线，三种终点','1.4':'把第一步的偏差放大看','1.5':'追踪两次计算之间的距离','1.6':'追踪每一步留下的误差','1.8':'两种方法从哪里取斜率？'};
const defaults=()=>({'1.1':{n:4,k:2},'1.2':{n:4,k:1},'1.3':{n:4,mode:1},'1.4':{n:4,mode:1},'1.5':{n:4,rate:1,delta:1},'1.6':{n:4,k:1,mode:0},'1.8':{n:4,mode:0}});
let states=defaults(),root=null,watch=null,timer=null;
const teal='#087e70',navy='#405677',gold='#bb5d21',gray='#647887',pale='#dfe9e9',mint='#eaf7f4';
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),round=n=>+n.toFixed(2),dec=(n,d=5)=>String(+n.toFixed(d)).replace('-','−');
const sci=(n,d=3)=>{
 if(!n)return '0';
 const [m,p]=n.toExponential(d).split('e');return m+' × 10'+String(+p).replace(/[-0-9]/g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])
};
const exact=t=>Math.exp(-t),sub=n=>String(n).replace(/\d/g,z=>'₀₁₂₃₄₅₆₇₈₉'[+z]);
const L=(x,y,u,v,c=gray,w=1,d='')=>`<line x1="${round(x)}" y1="${round(y)}" x2="${round(u)}" y2="${round(v)}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d||'none'}"/>`;
const R=(x,y,w,h,c,r=0)=>`<rect x="${round(x)}" y="${round(y)}" width="${round(Math.max(0,w))}" height="${round(Math.max(0,h))}" rx="${r}" fill="${c}"/>`;
const T=(x,y,t,c=gray,anchor='middle',bold=0)=>`<text x="${round(x)}" y="${round(y)}" fill="${c}" text-anchor="${anchor}" font-size="11.5" font-weight="${bold?650:450}">${t}</text>`;
const dot=(x,y,c=teal,r=3.4,selected=false)=>`${selected?`<circle cx="${round(x)}" cy="${round(y)}" r="${r+4}" fill="${c}" opacity=".14"/>`:''}<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${c}" stroke="white" stroke-width="1.3"/>`;
const path=(a,c=teal,w=2.2,d='')=>`<polyline points="${a.map(([x,y])=>round(x)+','+round(y)).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d||'none'}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg=(w,h,inner,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;
const legend=(...pairs)=>`<div class="cf2-key">${pairs.map(([c,name,kind=''])=>`<span><i class="cf2-${kind}" style="color:${c}"></i>${name}</span>`).join('')}</div>`;
const facts=(...pairs)=>`<div class="cf2-facts">${pairs.map(([name,val,c=navy])=>`<div><span>${name}</span><strong style="color:${c}">${val}</strong></div>`).join('')}</div>`;
const note=t=>`<div class="cf2-note">${t}</div>`;
const pick=(label,key,opts)=>`<div class="cf2-pick" role="group" aria-label="${label}"><span>${label}</span><div>${opts.map(v=>{
 let [value,name]=Array.isArray(v)?v:[v,v];return `<button type="button" data-cf-field="${key}" data-cf-value="${value}">${name}</button>`
}).join('')}</div></div>`;
function controls(sec){
 const mesh=(ns=[4,8,16,32])=>pick('步数 N','n',ns);
 const step=(ns=[2,4,8,16])=>pick('步长 h','n',ns.map(n=>[n,'1/'+n]));
 const slider=(name,id='k')=>`<label class="cf2-slide"><span>${name} <b data-cf-label="${id}"></b></span><input type="range" data-cf-key="${id}" min="${id==='delta'||sec==='1.6'?1:0}" max="10" step="1"></label>`;
 const modes=options=>pick('观察','mode',options.map((t,i)=>[i,t]));
 switch(sec){
  case '1.1':return mesh()+slider('选中节点');
  case '1.2':return mesh([2,4,8,16])+`<div class="cf2-actions"><button type="button" data-cf-do="back">上一步</button><button type="button" data-cf-do="next">走一步</button><button type="button" data-cf-do="play"></button></div>`;
  case '1.3':return step([2,4,8])+modes(['Euler 预测','一次校正','隐式梯形']);
  case '1.4':return step([2,4,8,16,32])+modes(['解与切线','偏差对比']);
  case '1.5':return pick('系数 λ','rate',[[-1,'−1'],[0,'0'],[1,'1'],[2,'2']])+mesh([4,8,16,64])+slider('初始差值','delta');
  case '1.6':return mesh()+modes(['全部叠加','单项传播'])+slider('误差来源');
  case '1.8':return step([2,4,8])+modes(['改进 Euler（RK）','两步 Adams']);
 }
}
function axes(W,y0,y1,xt,yt,label='',extraRight=0){
 const l=W>=450?56:40,r=W-18-extraRight,t=30,b=201;
 const x=u=>l+u*(r-l),y=z=>b-(z-y0)/(y1-y0)*(b-t);
 let grid=T(l,14,label,gray,'start',1);
 for(let z of yt){let v=Array.isArray(z)?z[0]:z;grid+=L(l,y(v),r,y(v),pale)+T(l-8,y(v)+4,Array.isArray(z)?z[1]:dec(v,3),gray,'end')}
 for(let [u,str] of xt)grid+=L(x(u),t,x(u),b,'#e8eeee',1,'3 4')+T(x(u),b+19,str);
 grid+=L(l,t,l,b,'#c7d6da')+L(l,b,r,b,'#c7d6da');
 return {l,r,t,b,x,y,grid}
}
const xtimes=W=>arr(W>375?5:3,(i)=>{let v=i/(W>375?4:2);return [v,dec(v)]});
const unitTicks=[[0,'0'],[.5,'h/2'],[1,'h']];
const curve=(x,y,f,c,width,dash)=>path(arr(121,i=>[x(i/120),y(f(i/120))]),c,width,dash);


function gridOrEuler(sec,W,{n,k}){
 const gridOnly=sec==='1.1',h=1/n,u=j=>(1-h)**j;
 const {x,y,t,b,l,r,grid}=axes(W,.2,1,xtimes(W),[.2,.4,.6,.8,1],'u(t)  ·  0 ≤ t ≤ 1');
 let line=grid;
 const value=gridOnly?exact(k*h):u(k),pt=x(k*h),limit=gridOnly?n:k;
 if(gridOnly){
  const j=Math.min(k,n-1);
  line+=R(x(j*h),t,x(h)-l,b-t,mint);
  if(x(h)-l>20)line+=T(x((j+.5)*h),b-10,'h',teal,'middle',1);
  for(let m=0;m<=n;m++)line+=L(x(m*h),y(exact(m*h)),x(m*h),b,'#bdd6d1',1,'3 3');
 }
 line+=curve(x,y,exact,navy,2.1,gridOnly?'':'5 4');
 line+=L(pt,y(value),pt,b,teal,1.3,'3 3')+dot(pt,b,teal,3);
 if(!gridOnly){
  if(k>0)line+=path(arr(k+1,m=>[x(m*h),y(u(m))]),teal,2.6);
  if(k<n)line+=L(pt,y(value),x((k+1)*h),y(u(k+1)),gold,2.15,'4 4')+dot(x((k+1)*h),y(u(k+1)),gold,3.6);
  line+=L(pt,y(value),pt,y(exact(k*h)),gold,2);
  if(k>0)line+=dot(pt,y(exact(k*h)),navy,3.5)
 }
 for(let m=0;m<=limit;m++)line+=dot(x(m*h),y(gridOnly?exact(m*h):u(m)),teal,m===k?5:n>16?2.9:3.8,m===k);
 line+=T(r,14,gridOnly?'网格点 t'+sub(k):'第 '+k+' / '+n+' 步',teal,'end',1);
 const keys=gridOnly?legend([navy,'连续解 e⁻ᵗ'],[teal,'网格点','dot']):legend([navy,'精确解','dash'],[teal,'Euler 折线'],...(k<n?[[gold,'下一步切线','dash']]:[]));
 return keys+svg(W,230,line,gridOnly?'连续解的离散网格':'Euler 切线逼近')+
  (gridOnly?facts(['步长 h','1/'+n],['t'+sub(k),dec(k*h),teal],['u(t'+sub(k)+')',dec(value,6)]):facts(['当前时刻',dec(k*h)],['数值解 U'+sub(k),dec(value,6),teal],['绝对误差',dec(Math.abs(exact(k*h)-value),6),gold]))+
  note(gridOnly?`区间被分成 <b>${n} 段</b>，包含两个端点在内共有 <b>${n+1} 个节点</b>。浅绿色标出长度为 h 的一段，拖动选点可以读出精确解在该时刻的值。`:
  k===n?`到达终点，U${sub(n)} = (1 − h)ᴺ。增大 N 再走一遍，对比两次的终点误差。`:`当前斜率为 −U${sub(k)} = −${dec(value,6)}。沿切线走 h = 1/${n}，下一步得到 <b>U${sub(k+1)} = ${dec(u(k+1),6)}</b>。`)
}
function predictor(W,{n,mode}){
 const h=1/n,p=1-h,c=1-h+h*h/2,z=(1-h/2)/(1+h/2),val=[p,c,z][mode];
 const {x,y,grid}=axes(W,p,1,unitTicks,arr(5,i=>p+i*h/4),'从精确起点出发  ·  u′ = −u');
 const mid=mode===0?gold:teal;
 let line=grid+curve(x,y,q=>exact(q*h),navy,2,'5 4');
 if(mode)line+=L(x(0),y(1),x(1),y(p),gold,1.9,'4 3')+dot(x(1),y(p),gold,3.7);
 line+=L(x(0),y(1),x(1),y(val),mid,2.6)+dot(x(0),y(1),teal,4)+dot(x(1),y(val),mid,5.2,true);
 if(mode)line+=L(x(1)-9,y(p),x(1)-9,y(val),gold,1.2,'2 3');
 const how=['只用起点斜率 −1，得到预测值 Ũ₁ = 1 − h。切到“一次校正”，再把预测值带回终点斜率。',`取终点斜率 −Ũ₁ = −${dec(p)}，与起点斜率 −1 平均。<b>U₁ = 1 − h + h²/2</b>，只校正一次。`,`终点斜率 −U₁ 含有未知量，先解 U₁ = 1 − h(1 + U₁)/2，得到 <b>U₁ = (1 − h/2)/(1 + h/2)</b>。`][mode];
 return legend([navy,'精确解','dash'],[gold,'预测',mode?'dash':''],...(mode?[[teal,mode===1?'一次校正':'隐式求解']]:[]))+
 svg(W,230,line,'Euler 预测与校正线段')+
 facts(['Euler 预测',dec(p,7),mode===0?gold:navy],['一次校正',dec(c,7),mode===1?teal:navy],['隐式梯形',dec(z,7),mode===2?teal:navy])+
 note(how+` 此时精确解 u(h) ≈ ${dec(exact(h),7)}。`)
}
function local(W,{n,mode}){
 const h=1/n,err=t=>Math.expm1(-t)+t,A=err(h),B=err(h/2);
 let line,keys;
 if(mode){
  const scale=10**Math.floor(Math.log10(A)),high=Math.ceil(A/scale*2)/2*scale;
  const {x,y,grid}=axes(W,0,high,[[0,'0'],[.5,'50%'],[1,'100%']],arr(5,i=>[i*high/4,dec(i*high/(4*scale),2)]),'一步内的绝对偏差  ·  单位 '+sci(scale,0),4);
  line=grid+curve(x,y,q=>err(h*q),teal,2.4)+curve(x,y,q=>err(h*q/2),gold,2.2,'4 3')+dot(x(1),y(A),teal,4.3)+dot(x(1),y(B),gold,4.3);
  keys=legend([teal,'h = 1/'+n],[gold,'h/2 = 1/'+(2*n),'dash'])
 }else{
  const {x,y,grid}=axes(W,1-h,1,unitTicks,[[1-h,dec(1-h,4)],[1-h/2,dec(1-h/2,4)],1],'从精确起点出发  ·  u′ = −u');
  line=grid+curve(x,y,q=>exact(h*q),navy,2.15,'5 4')+L(x(0),y(1),x(1),y(1-h),teal,2.1)+L(x(1),y(exact(h)),x(1),y(1-h),gold,3.5)+dot(x(1),y(exact(h)),navy)+dot(x(1),y(1-h),teal);
  keys=legend([navy,'精确解','dash'],[teal,'起点切线'])
 }
 return keys+svg(W,230,line,'第一步误差比较')+
  facts(['|R₀(h)|',sci(A),teal],['|R₀(h/2)|',sci(B),gold],['缩小倍数',dec(A/B,4)+' 倍'])+
  note((mode?'横轴是各自一步的进度，两个右端点分别在 t = h 和 t = h/2。':'真实解 e⁻ᵗ 与切线 1 − t 在图上接近时，可切换到“偏差对比”。')+'取 <b>R₀(h) = e⁻ʰ − (1 − h)</b>，试着继续减小 h，看缩小倍数是否更接近 4。')
}
function propagation(W,{n,rate,delta}){
 const a=delta/100,Lip=Math.abs(rate),growth=j=>(1+rate/n)**j,cap=t=>Math.exp(Lip*t);
 const high=a*cap(1)*1.08,stepScale=high<.25?.005:high<1?.025:.05,yTop=Math.ceil(high/(stepScale*4))*4*stepScale;
 const {x,y,grid}=axes(W,0,yTop,xtimes(W),arr(5,i=>yTop*i/4),'|dₙ|  ·  两列数值解的距离');
 let line=grid+curve(x,y,t=>a*cap(t),navy,2.1,'5 4')+path(arr(n+1,j=>[x(j/n),y(a*growth(j))]),teal);
 for(let j=0;j<=n;j++)line+=dot(x(j/n),y(a*growth(j)),teal,j===n?4.8:n>32?2.25:3.3,j===n);
 return legend([teal,'实际差值'],[navy,'理论上界','dash'])+svg(W,230,line,'初值扰动和传播上界')+
 facts(['单步倍率',dec(1+rate/n),teal],['终点差值',dec(a*growth(n),6),teal],['终点上界',dec(a*cap(1),6)])+
 note(`对 u′ = λu，取两组相差 ${dec(a)} 的初值。固定区间 [0,1] 时，<b>|dₙ| ≤ exp(|λ|)·|d₀|</b>。${rate<0?'这里两解逐步靠近，虚线的上界偏宽。':rate>0?'即便每步都放大，改变 N，终点上界仍保持不变。':'此时斜率为 0，两条线完全重合。'}`)
}


function compute(n,k){
 const h=1/n,a=1-h,d=arr(n,m=>exact(m*h)*(Math.expm1(-h)+h));
 const C=(m,j)=>m<j?d[m]*a**(j-m-1):0;
 const totals=arr(n+1,j=>arr(j,m=>C(m,j)).reduce((sum,val)=>sum+val,0));
 return {a,d,C,totals}
}
function contributions(W,{n,k,mode}){
 const {a,d,C,totals}=compute(n,k),j=k-1;
 const top=mode?d[j]:Math.max(...totals),unit=10**Math.floor(Math.log10(top)),max=Math.ceil(top/unit*2)/2*unit;
 const labels=arr(n,m=>m+1).filter(i=>n<=8||i%(n/8)===0||i===1);
 const {x,y,grid,l,r,b}=axes(W,0,max,[],arr(5,m=>[m*max/4,dec(m*max/(4*unit),3)]),(mode?'单项贡献':'累计偏差')+'  ·  单位 '+sci(unit,0));
 const cols=(r-l)/n,bw=Math.min(65,cols*.72),X=v=>x((v-.5)/n);
 let line=grid+T(r,14,'第 '+k+' 步',gold,'end',1),mid=[];
 for(let m=1;m<=n;m++){
  let cursor=0;
  const pos=X(m);
  for(let f=mode?j:0;f<(mode?j+1:m);f++){
   const part=C(f,m),after=cursor+part;
   if(part>0)line+=R(pos-bw/2,y(after),bw,y(cursor)-y(after),f===j?gold:f%2?'#76c0b5':'#449e93');
   if(!mode&&f>0)line+=L(pos-bw/2,y(cursor),pos+bw/2,y(cursor),'white',.6);
   if(f===j&&m>=k)mid.push([pos,y(mode?after:cursor+part/2)]);
   cursor=after;
  }
  if(labels.includes(m))line+=T(pos,b+18,m,m===k?gold:gray,'middle',m===k);
 }
 if(mid.length>1)line+=path(mid,mode?gold:'#9e4716',1.6,'3 3');
 if(mode)for(const [px,py] of mid)line+=dot(px,py,gold,n<=8?3.8:2.4);
 const val=C(j,n),fact=a**(n-k);
 const factor=n===k?'这份偏差到终点时还没经历后续传播，全部保留。':`每过一步就乘 ${dec(a)}，还要乘 <b>${n-k} 次</b>。最终保留初始值的 ${dec(fact*100,2)}%。`;
 const key=mode?legend([gold,`只追踪第 ${k} 步产生的 R${sub(j)}`,'block']):legend([gold,`第 ${k} 步产生的 R${sub(j)}`,'block'],[teal,'其他各步','block']);
 return key+svg(W,230,line,'前向 Euler 偏差按产生步骤分解')+
 facts(['刚产生的 R'+sub(j),dec(d[j],7),gold],['传到终点',dec(val,7),gold],['全部叠加 e'+sub(n),dec(totals[n],7),teal])+
 note(`横轴为步号。${mode?'图中仅保留选中的一份偏差。':'每根柱子都把当时已有的偏差逐项叠加。'}对 u′ = −u，第 ${k} 步结束时才产生 R${sub(j)}。${factor} <b>终点贡献 = ${dec(fact,6)} × R${sub(j)}</b>。`)
}
function slopes(W,{n,mode}){
 const h=1/n,a=1-h,b=1+h,avg=1+h/2;
 const {x,y,grid}=axes(W,a-h*.3,b+h*.3,[[0,dec(a)],[.5,'1'],[1,dec(b)]],[a,1,b],'斜率  ·  u′ = t',4);
 let line=grid+R(x(.5),y(b+h*.3),x(1)-x(.5),y(a-h*.3)-y(b+h*.3),mint);
 line+=L(x(.5),y(avg),x(1),y(avg),gold,1.7,'4 3');
 line+=L(x(0),y(a),x(.5),y(1),mode?teal:navy,mode?2.8:1.6,mode?'':'3 4');
 line+=L(x(.5),y(1),x(1),y(b),mode?navy:teal,mode?1.6:2.8,mode?'3 4':'');
 line+=dot(x(.5),y(1),teal,4.5,true)+dot(x(mode?0:1),y(mode?a:b),teal,4.5,true);
 line+=T(x(.75),y(1-h*.82),'当前一步',teal,'middle',1);
 let desc=mode?`用当前斜率和前一步斜率外推。平均斜率估计为 <b>(3 × 1 − ${dec(a)}) / 2 = ${dec(avg)}</b>。`:`本例的斜率只依赖时间。当前步两端斜率的平均值是 <b>(1 + ${dec(b)}) / 2 = ${dec(avg)}</b>。`;
 return legend([teal,'两次取样','dot'],[gold,'当前步平均斜率','dash'])+svg(W,230,line,'两种方法的斜率采样时间')+
 facts(['所用斜率',mode?`${dec(a)}、1`:`1、${dec(b)}`,teal],['平均斜率',dec(avg),gold],['一步增量',dec(h*avg,7)])+note(desc+`再乘步长 h = 1/${n}，就得到本步增长量。`)
}
function stop(){
 if(timer!==null)clearInterval(timer);timer=null
}
function reset(){stop();states=defaults();if(root?.isConnected)mount(root.parentElement,root.dataset.cfSection)}
function mount(el,sec){
 stop();if(watch)watch.disconnect();
 if(!el||!titles[sec])return;
 el.innerHTML=`<section class="cf2" data-cf-section="${sec}"><div class="cf2-head"><strong>${titles[sec]}</strong><button type="button" data-cf-do="reset">恢复初值</button></div><div class="cf2-tools">${controls(sec)}</div><div class="cf2-view"></div></section>`;
 const host=root=el.firstElementChild,view=host.querySelector('.cf2-view'),s=states[sec];
 let prev=0;
 function draw(){
  if(root!==host)return;
  const W=Math.max(248,Math.floor(view.clientWidth||host.clientWidth||550));prev=W;
  host.querySelectorAll('[data-cf-field]').forEach(btn=>btn.setAttribute('aria-pressed',String(s[btn.dataset.cfField]===+btn.dataset.cfValue)));
  const slider=host.querySelector('input');
  if(slider){
   let key=slider.dataset.cfKey;slider.max=key==='delta'?10:s.n;slider.value=s[key];
   host.querySelector('[data-cf-label]').textContent=key==='delta'?dec(s.delta/100):sec==='1.6'?`第 ${s.k} 步`:'t'+sub(s.k);
  }
  if(sec==='1.2'){
   host.querySelector('[data-cf-do="back"]').disabled=s.k===0;
   host.querySelector('[data-cf-do="next"]').textContent=s.k===s.n?'从头开始':'走一步';
   host.querySelector('[data-cf-do="play"]').textContent=timer!==null?'暂停':'连续播放'
  }
  let fn={'1.3':predictor,'1.4':local,'1.5':propagation,'1.6':contributions,'1.8':slopes}[sec];
  view.innerHTML=fn?fn(W,s):gridOrEuler(sec,W,s)
 }
 host.addEventListener('input',event=>{
   let key=event.target.dataset.cfKey;
   if(key){s[key]=+event.target.value;draw()}
 });
 host.addEventListener('click',event=>{
  const btn=event.target.closest('button');if(!btn||host!==root)return;
  let {cfField:field,cfValue:value,cfDo:op}=btn.dataset;
  const active=timer!==null;stop();
  if(field){
   if(field==='n'){
    if(sec==='1.1')s.k=Math.round(s.k*value/s.n);
    if(sec==='1.2'&&s.n!==+value)s.k=0;
    if(sec==='1.6')s.k=Math.min(s.k,+value)
   }
   s[field]=+value
  }
  if(op==='reset')Object.assign(s,defaults()[sec]);
  if(op==='next')s.k=(s.k+1)%(s.n+1);
  if(op==='back')s.k=Math.max(0,s.k-1);
  if(op==='play'&&!active){
   if(s.k===s.n)s.k=0;
   timer=setInterval(()=>{
    if(root!==host||!host.isConnected)return stop();
    if(++s.k>=s.n)stop();
    draw()
   },s.n>8?430:780)
  }
  draw()
 });
 draw();
 if(typeof ResizeObserver!=='undefined'){
   watch=new ResizeObserver(()=>{if(host.isConnected&&Math.abs(prev-view.clientWidth)>1)draw()});watch.observe(view)
 }
}
return {mount,reset}
})();
