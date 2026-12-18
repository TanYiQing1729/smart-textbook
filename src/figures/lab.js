// §1.7  从同一个放大因子计算解曲线、网格节点和误差读数。
const lab = (() => {
  const teal = '#078374', navy = '#435371', ink = '#586b80';
  const methods = {
    euler: ['前向 Euler 法', h => 1 - h],
    heun: ['改进 Euler 法', h => 1 - h + h*h/2],
    trap: ['隐式梯形法', h => (1 - h/2)/(1 + h/2)]
  };
  const name = method => methods[method][0];
  function get(method, N) {
    N = Number(N);
    const a = methods[method][1](1/N);
    const values = Array.from({length:N+1}, (_,n) => a ** n);
    return {
      first: Math.abs(values[1] - Math.exp(-1/N)),
      end: Math.abs(values[N] - Math.exp(-1)),
      values
    };
  }

  const decimal = (n,places = 5) => String(+n.toFixed(places));
  function scientific(n) {
    if (!n) return '0';
    const [m,e] = n.toExponential(4).split('e');
    return m + ' × 10' + String(Number(e)).replace(/[-0-9]/g, c =>
      c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]);
  }
  const px = n => Number(n.toFixed(2));
  function axes(method,N,view,width) {
    const local = view === 'local', error = view === 'error';
    const {values} = get(method,N);
    const count = local ? 1 : N;
    const errors = values.map((v,i) => Math.abs(v - Math.exp(-i/N)));
    let ticks, lo, hi, left, precision;
    if (error) {
      const ideal = Math.max(...errors) / 4;
      const unit = 10 ** Math.floor(Math.log10(ideal));
      const step = [1,1.25,1.5,2,2.5,3,4,5,6,7.5,8,10].find(k => k*unit >= ideal)*unit;
      lo = 0;
      hi = 4*step;
      ticks = [0,step,2*step,3*step,4*step];
      precision = 10;
    } else if (local) {
      lo = 1-1/N;
      hi = 1;
      ticks = [0,1,2,3,4].map(i => lo + i/(4*N));
      precision = N <= 8 ? 3 : 4;
    } else {
      lo = 0.3;
      hi = 1;
      ticks = [0.3,0.4,0.6,0.8,1];
      precision = 1;
    }
    const yLabels = ticks.map(y => decimal(y,precision));
    left = Math.ceil(13 + Math.max(...yLabels.map(t => t.length))*6.9);
    const right = width-19, top = 49, bottom = 201;
    const x = i => px(left + (right-left)*i/count);
    const y = z => px(top + (bottom-top)*(hi-z)/(hi-lo));
    return {N,view,width,local,error,count,values,errors,ticks,yLabels,left,right,top,bottom,x,y};
  }

  // 采用真实比例，重合时由上方读数区分小于一个像素的偏差。
  function marker(a,i) {
    const {width,N,values,errors,x,y,top,bottom,local,error,count} = a;
    const exact = Math.exp(-i/N), cx = x(i), cy = y(error ? errors[i] : values[i]);
    const title = !i ? '起点' : local ? '第一步' : i === count ? '终点' : '第 ' + i + ' 步';
    const pos = title + '  t = ' + decimal(i/N,6);
    let svg = '<g font-size="12" fill="' + navy + '">';
    svg += '<text x="4" y="21" font-weight="600">' + pos + '</text>';
    if (width >= 600) {
      svg += '<text x="' + px(width*0.29) + '" y="21">精确值  ' + exact.toFixed(6) + '</text>';
      svg += '<text x="' + px(width*0.53) + '" y="21" fill="' + teal + '">数值解  ' + values[i].toFixed(6) + '</text>';
    }
    svg += '<text x="' + (width-4) + '" y="21" text-anchor="end">绝对误差　<tspan fill="' + teal + '" font-weight="600">' + scientific(errors[i]) + '</tspan></text>';
    svg += '<path d="M' + cx + ' ' + (top-7) + 'V' + bottom + '" stroke="' + teal + '" opacity=".47" stroke-dasharray="3 3"/>';
    if (!error) {
      svg += '<path d="M' + cx + ' ' + y(exact) + 'V' + cy + '" stroke="' + teal + '" stroke-width="2"/>';
      svg += '<circle cx="' + cx + '" cy="' + y(exact) + '" r="4" fill="white" stroke="' + navy + '" stroke-width="1.8"/>';
    }
    return svg + '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + teal + '" opacity=".14"/><circle cx="' + cx + '" cy="' + cy + '" r="4.4" fill="' + teal + '" stroke="white" stroke-width="1.7"/></g>';
  }

  function chart(method,N,view,width) {
    N = Number(N);
    width = Math.max(300,Math.floor(Number(width)||640));
    const a = axes(method,N,view,width);
    const {local,error,count,values,errors,ticks,yLabels,left,right,top,bottom,x,y} = a;
    const label = name(method) + '，' + (local ? '第一步' : error ? '绝对误差' : '全区间') + '，' + N + ' 步。可用左右方向键查看网格点。';
    let out = '<svg xmlns="http://www.w3.org/2000/svg" data-lab="' + method + '" data-n="' + N + '" data-view="' + (local ? 'local' : error ? 'error' : 'global') + '" viewBox="0 0 ' + width + ' 230" width="100%" role="slider" aria-label="' + label + '" aria-valuemin="0" aria-valuemax="' + count + '" aria-valuenow="' + count + '" tabindex="0" style="display:block;width:100%;height:auto;touch-action:pan-y;cursor:crosshair;user-select:none;font-family:inherit;font-variant-numeric:tabular-nums;background:#fff">';
    out += '<g font-size="11.5" fill="' + ink + '">';
    ticks.forEach((v,i) => {
      out += '<path d="M' + left + ' ' + y(v) + 'H' + right + '" stroke="#e6eeef"/>';
      out += '<text x="' + (left-9) + '" y="' + (y(v)+4) + '" text-anchor="end">' + yLabels[i] + '</text>';
    });
    const div = local ? 2 : 4;
    for (let j = 0; j<=div; j++) {
      const cx = x(j*count/div);
      out += '<path d="M' + cx + ' ' + top + 'V' + bottom + '" stroke="#e8eeee" stroke-dasharray="3 4"/>';
      const tick = local ? ['0','h/2','h'][j] : decimal(j/div);
      out += '<text x="' + cx + '" y="222" text-anchor="middle"' + (local && j===div ? ' font-style="italic"' : '') + '>' + tick + '</text>';
    }
    out += '<path d="M' + left + ' ' + (top-4) + 'V' + bottom + 'H' + right + '" stroke="#c7d5db" fill="none"/></g>';
    const points = Array.from({length:count+1},(_,i) => [x(i),y(error ? errors[i] : values[i])]);
    const solution = points.map(p => p.join(',')).join(' ');
    const exact = Array.from({length:161},(_,j) => {
      const i = count*j/160;
      return x(i)+','+y(Math.exp(-i/N));
    });
    const fillPoints = error ? right+','+bottom+' '+left+','+bottom : exact.slice().reverse().join(' ');
    out += '<polygon points="' + solution + ' ' + fillPoints + '" fill="' + teal + '" opacity=".09"/>';
    out += '<polyline points="' + solution + '" fill="none" stroke="' + teal + '" stroke-width="2.5" stroke-linejoin="round"/>';
    if (!error) out += '<polyline points="' + exact.join(' ') + '" fill="none" stroke="' + navy + '" stroke-width="1.8" stroke-dasharray="6 5"/>';
    const r = Math.max(1.2,Math.min(3.2,(right-left)/count*0.24));
    for (const [cx,cy] of points) {
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + px(r) + '" fill="' + teal + '" stroke="#fff" stroke-width="' + (r<2 ? 0.5 : 1) + '"/>';
    }
    return out + '<g data-lab-point="" pointer-events="none">' + marker(a,count) + '</g></svg>';
  }

  function bind(dom) {
    const svg = dom.matches?.('svg[data-lab]') ? dom : dom.querySelector('svg[data-lab]');
    if (!svg || svg.dataset.bound) return;
    svg.dataset.bound = '1';
    const a = axes(svg.dataset.lab,Number(svg.dataset.n),svg.dataset.view,svg.viewBox.baseVal.width);
    const point = svg.querySelector('[data-lab-point]');
    let active = -1;
    function select(index) {
      const i = Math.min(a.count,Math.max(0,index));
      if (i === active) return;
      active = i;
      point.innerHTML = marker(a,i);
      svg.setAttribute('aria-valuenow',String(i));
      svg.setAttribute('aria-valuetext','第 ' + i + ' 步，t = ' + decimal(i/a.N,6) + '，绝对误差 ' + scientific(a.errors[i]));
    }
    function move(evt) {
      const box = svg.getBoundingClientRect();
      if (!box.width) return;
      const cx = (evt.clientX - box.left) * a.width / box.width;
      select(Math.round((cx - a.left) * a.count/(a.right-a.left)));
    }
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', evt => { if (evt.pointerType === 'mouse') select(a.count); });
    svg.addEventListener('keydown', evt => {
      const steps = {ArrowLeft:active-1,ArrowRight:active+1,ArrowDown:active-1,ArrowUp:active+1,Home:0,End:a.count};
      if (!Object.prototype.hasOwnProperty.call(steps,evt.key)) return;
      evt.preventDefault();
      select(steps[evt.key]);
    });
    select(a.count);
  }
  return {get,chart,name,bind};
})();
