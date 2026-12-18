'use strict';
const topics = [
  {id:'reversal_5d',name:'跌后修复',tag:'短期反转',icon:'M3 5l6 8 5 3 7-9M16 7h5v5',scene:'看到一只股票连续下跌，你会想：是不是卖过头了，接下来有机会反弹？',logic:'如果集中卖出暂时压低了股价，卖压减轻后，价格可能回升。但公司经营恶化也会导致下跌。',measure:'按过去 5 个交易日的涨跌幅排序，把跌得更多的一组，与跌得较少或涨得更多的一组比较后续表现。',trap:'业绩变差也会导致下跌。这个指标无法单独区分短期情绪与公司经营问题。',use:'当你看到下跌想等反弹，可以先观察：近期类似股票是否普遍出现相对修复。再结合具体公司的情况理解，而不是只凭跌幅下结论。',formula:'5 日反转 = −（当前复权收盘价 ÷ 5 个交易日前复权收盘价 − 1）'},
  {id:'momentum_20d',name:'顺势跟随',tag:'价格趋势',icon:'M3 18l6-6 4 3 8-11M15 4h6v6',scene:'一只股票涨了一段时间，你担心错过行情，也想知道这段上涨能否继续。',logic:'消息可能被逐步理解，交易也可能分批发生，让价格变化延续。但只看价格，不能证明延续是由哪一种行为造成的。',measure:'按过去 20 个交易日的累计涨跌幅排序，比较此前涨幅较高与较低两组之后的表现。',trap:'之前涨得好，不代表买入后还会涨。交易过于拥挤或消息变化，都可能使趋势反转。',use:'当你想追随近期强势股，可以先看看：这段时间强势是否经常延续，还是反而容易回落。这提供市场背景，不给出具体买点。',formula:'20 日动量 = 当前复权收盘价 ÷ 20 个交易日前复权收盘价 − 1'},
  {id:'exposure_size_log_total_mv',name:'小公司风格',tag:'公司规模',icon:'M4 20V11h6v9M14 20V4h6v16M2 20h20',scene:'你可能听过“小盘更活跃，大盘更稳”，想看看近期市场究竟偏向哪一边。',logic:'不同规模公司的流动性、关注度和风险特征可能不同。投资者的偏好变化，可能伴随大小市值股票的表现差异。',measure:'按总市值排序，比较市值较小与较大两组之后的表现。这里的“大小”指股票总市值，不是单股价格。',trap:'小市值不等于公司被低估，也不等于一定更有成长性。公司规模只是一个特征。',use:'如果你关注的股票多数属于小市值，可以借此理解其表现是否与整体小公司风格相似，避免把所有涨跌都归于个股判断。',formula:'小市值得分 = −log（总市值）'},
  {id:'value_ep_ttm',name:'盈利估值',tag:'价格与盈利',icon:'M5 6h14v14H5zM8 3v6M16 3v6M8 13h8M8 16h5',scene:'面对两家有盈利的公司，你会比较：每投入一元，分别对应多少公司的历史盈利？',logic:'价格相对盈利较低，可能来自市场低估，也可能是在补偿经营风险。若预期修复，价格可能重新调整。',measure:'只看市盈率为正的股票，按盈利收益率排序，比较每元价格对应历史盈利较多与较少两组的后续表现。',trap:'历史盈利可能下滑，也可能包含一次性收益。“便宜”未必意味着划算。',use:'当你被低市盈率吸引时，先把它理解为价格与历史盈利的关系，再查看盈利是否可持续。这个指标不评价公司未来盈利质量。',formula:'盈利收益率 = 1 ÷ 滚动市盈率（仅市盈率 > 0）'},
  {id:'lowvol_20d',name:'平稳波动',tag:'价格波动',icon:'M2 12h4l3-4 4 8 4-6 3 2h2',scene:'面对每天大幅涨跌的股票，你会感到难以承受，想知道价格相对平稳的股票表现怎样。',logic:'不同投资者对波动的承受能力不同，也可能偏好高弹性股票。波动大小可以帮助描述风格差异，不能直接推断谁更安全。',measure:'计算过去 20 个交易日每日收益的波动程度，比较波动较小与较大两组的后续表现。',trap:'过去波动小，未来也可能突然下跌。短期平稳不等于本金安全。',use:'当你希望减少持有过程中的起伏，可以先区分股票过去的波动特征，再结合实际持仓风险理解。这里并未衡量你的组合风险。',formula:'低波动得分 = −标准差（过去 20 个交易日收益）'},
  {id:'volume_momentum_5_20',name:'交易升温',tag:'交易活跃变化',icon:'M3 20V14h4v6M10 20V9h4v11M17 20V3h4v17',scene:'一只股票突然成交活跃，你开始关注它：是不是有新的变化正在发生？',logic:'成交变化可能伴随关注度上升、消息冲击或分歧加大。它说明交易活跃度变化，不能识别是谁在买卖。',measure:'比较最近 5 日与最近 20 日的日均成交量，按变化比例分组，观察升温更明显的一组之后是否相对占优。',trap:'放量不等于主力买入。每笔成交都有买卖双方，价格方向还需要另外观察。',use:'当你看到放量时，可以把“更热闹”和“后续涨得更多”分开判断。可以对照近期数据，看看两者是否一致。',formula:'成交量变化 = 最近 5 日日均成交量 ÷ 最近 20 日日均成交量 − 1'}
];

// 仅补充面向读者的分组名称。所有结果都读取同一份公开快照。
const copy = [
  ['等反弹','近 5 日跌幅较大','跌得较少或涨得更多','跌得多，反弹就更强吗？'],
  ['追涨','近 20 日涨幅较高','同期涨幅较低','涨得多的股票还能继续领先吗？'],
  ['选小盘','总市值较小','总市值较大','小市值股票更有弹性吗？'],
  ['找便宜','每元股价对应盈利较多','每元股价对应盈利较少','同样的盈利，买得便宜有优势吗？'],
  ['求稳','近 20 日波动较小','同期波动较大','少一些波动，后续表现会更好吗？'],
  ['看放量','成交量升温更明显','升温较少或降温','成交突然放大，股价也会走强吗？']
];
topics.forEach((t,index) => {
  const [action,first,second,question] = copy[index];
  Object.assign(t,{action,first,second,question,index});
});
const paths = {
  market:'M2 13h5l4-10 4 18 3-11 2 3h2',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  history:'M3 3v18h18M8 16v-5m5 5V5m5 11V9',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  external:'M5 19 19 5M6 5h13v13', right:'M4 12h16m-7-7 7 7-7 7',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4',
  star:'M12 2.5l3 6.1 6.8 1-4.9 4.8 1.15 6.75L12 18l-6.05 3.15 1.15-6.75-4.9-4.8 6.8-1z',
  up:'M12 20V4m-7 7 7-7 7 7', next:'M9 5l7 7-7 7', prev:'M15 5l-7 7 7 7',
  calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h.1M8 17h1m3 0h1'
};
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const svg = path => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
const icon = name => svg(paths[name]);
$$('[data-icon]').forEach(el => el.outerHTML=icon(el.dataset.icon));
$('#waves').innerHTML = Array.from({length:24},(_,i) =>
  `<path d="M0 ${34+i*3} C150 ${180-i*4} 235 ${-12+i*6} 365 ${65+i*2} S520 ${6+i*4} 540 ${45+i*4}"/>`).join('');

let data, mode='weekly', selected=topics[0].id, months=3, onlySaved=false, saved=[], timer;
const storageKey='factor-pulse-investor-saved';
try {
  const stored=JSON.parse(localStorage.getItem(storageKey));
  if(Array.isArray(stored)) saved=topics.filter(t=>stored.includes(t.id)).map(t=>t.id);
} catch { /* 浏览器可能禁止本地存储 */ }
const md=()=>data.modes[mode];
const factor=t=>md().factors[t.id];
const current=()=>topics.find(t=>t.id===selected);
const unit=()=>mode==='weekly'?'周':'月';
const displayDate=s=>s.replace(/-/g,'.');
const sign=n=>n>0?'pos':n<0?'neg':'flat';
const value=n=>Math.abs(n)<0.00005?'≈0.00':(n>0?'+':'−')+Math.abs(100*n).toFixed(2);
const diff=n=>Math.abs(n)<0.00005?'基本持平':(n>0?'领先':'落后')+' '+Math.abs(100*n).toFixed(2)+' 个百分点';
const available=(key=mode)=>topics.filter(t=>{
  const source=data.modes[key];
  const f=source.factors[t.id];
  return f && Number.isFinite(f.mean) && Number.isInteger(f.positive) &&
    f.periods?.length>=source.window && f.periods.every(r=>Number.isFinite(r.spread) && /^\d{4}-\d{2}-\d{2}$/.test(r.date));
});
const shown=()=>available().filter(t=>!onlySaved || saved.includes(t.id));
const pressed=(el,yes)=>el.setAttribute('aria-pressed',String(yes));

function toast(message){
  $('#toast').textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',2300);
}
function renderDates(){
  $('#market-date').textContent=`${data.scope} · 行情截至 ${displayDate(data.asOf)}`;
  const m=md();
  $('#period-date').textContent=`${unit()}度${m.settledThrough?'完整观察至 '+displayDate(m.settledThrough):'最新完整期起点 '+displayDate(m.end)}`;
  $('#data-note').setAttribute('aria-label',$('#period-date').textContent+'，查看日期说明');
  const checked=data.updatedAt?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',dateStyle:'medium',timeStyle:'short'}).format(new Date(data.updatedAt)):'';
  const content=[
    `行情截至 ${displayDate(data.asOf)}。分组之后，还要等整个持有期结束并完成核验，才能比较两组的后续表现。`,
    ...['weekly','monthly'].map(key=>{
      const item=data.modes[key], pending=data.pending?.[key]?.[0];
      return `${key==='weekly'?'周':'月'}度最近完整一期从 ${displayDate(item.end)} 分组观察${item.settledThrough?'，截至 '+displayDate(item.settledThrough):''}。`+
        (pending?`${displayDate(pending.signal)} 的分组尚未计入，计划观察至 ${displayDate(pending.end)}。`:'');
    }),
    `${data.refreshPolicy||'校验通过后更新'}。节假日或数据未齐时保留上次完整结果。${checked?'最近核验时间为 '+checked+'（北京时间）。':''}`
  ];
  $('#fresh').replaceChildren(...content.map(line=>Object.assign(document.createElement('p'),{textContent:line})));
  $('#windows').textContent=`按周取最近 ${data.modes.weekly.window} 期，按月取最近 ${data.modes.monthly.window} 期。各期扣除估算成本后的组间收益差取算术平均，不做复利累积。`;
}
function overview(){
  $$('[data-mode]').forEach(b=>pressed(b,b.dataset.mode===mode));
  const sorted=available().sort((a,b)=>factor(b).mean-factor(a).mean);
  const best=sorted[0], last=sorted[sorted.length-1], f=factor(best), n=md().window;
  const headline=f.positive===n && f.mean>=0.00005?`${best.name}连续 ${n} 期领先`:
    f.mean>=0.00005?`${best.name}的平均优势最大`:
    f.mean< -0.00005?'各项观察均相对落后':'近期未见明显领先';
  const text=`${best.first}的一组，后续平均${diff(f.mean)}。`;
  const contrast=last!==best && factor(last).mean< -0.00005
    ? `同期，${last.first}的一组平均${diff(factor(last).mean)}。` : '';
  $('#insight').innerHTML=`<div class="eyeline">${icon('market')}最近 ${n} 期${unit()}度观察</div>
    <h2>${headline}</h2>
    <p>${text}${contrast}</p>
    <button class="primary" data-select="${best.id}">解读${best.name} ${icon('right')}</button>`;
  const max=Math.max(0.0001,...sorted.map(t=>Math.abs(factor(t).mean)));
  $('#rank').innerHTML=sorted.map(t=>{
    const v=factor(t).mean;
    return `<button class="rank-item ${sign(v)}" data-select="${t.id}" aria-label="${t.name}平均${diff(v)}，查看解读">
      <span>${t.name}</span><span class="track"><i style="width:${Math.abs(v)/max*49}%"></i></span>
      <strong>${value(v)}</strong></button>`;
  }).join('');
}
function saveButton(t,label=false){
  const active=saved.includes(t.id);
  return `<button class="save" data-save="${t.id}" aria-pressed="${active}" aria-label="${active?'取消关注':'关注'}${t.name}">${icon('star')}${label?(active?'已关注':'关注'):''}</button>`;
}
function renderList(){
  const list=shown();
  $('#total').textContent=available().length;
  $('#saved-count').textContent=available().filter(t=>saved.includes(t.id)).length;
  pressed($('#show-saved'),onlySaved);
  pressed($('#all'),!onlySaved);
  $('#story').hidden=!list.length;
  $('.split').classList.toggle('empty',!list.length);
  $('#list').innerHTML=list.length?`<div class="list-head"><span>投资行为</span><span>近 ${md().window} 期平均差（百分点）</span></div>`+list.map(t=>{
    const f=factor(t);
    return `<div class="item" data-active="${selected===t.id}">
      <button class="select" data-select="${t.id}" aria-pressed="${selected===t.id}" aria-controls="story">
        <span class="tile t${t.index}">${svg(t.icon)}</span>
        <span><b>${t.action}</b><small>${t.name}</small></span>
        <span class="number"><b class="${sign(f.mean)}">${value(f.mean)}</b><small>${md().window} 期中 ${f.positive} 期领先</small></span>
      </button>${saveButton(t)}</div>`;
  }).join(''):`<div class="empty-message">${icon('star')}<h3>还没有关注的行为</h3><p>点行为旁的星标，就能在这里查看。</p><button class="text" id="reset">查看全部行为 ${icon('right')}</button></div>`;
}
function renderStory(){
  const t=current(), f=factor(t), n=md().window;
  $('#detail').innerHTML=`<div class="row">
      <h3 id="topic">${t.question}</h3>${saveButton(t,true)}</div>
    <p class="explanation">${t.logic}</p>
    <div class="comparison"><strong>${t.first}</strong><span>对比</span><strong>${t.second}</strong></div>
    <div class="stats"><div><small>近 ${n} 期${unit()}度平均收益差</small><b class="${sign(f.mean)}">${value(f.mean)}</b> 个百分点</div>
      <div><small>前一组领先次数</small><b>${f.positive}</b> / ${n} 期</div></div>`;
  $('#logic').innerHTML=`<h3>怎样理解${t.name}？</h3>
    <p>${t.scene}</p><h4>怎样分组</h4><p>${t.measure}</p>
    <h4>容易忽略的风险</h4><p>${t.trap}</p>
    <h4>怎么看这个结果</h4><p>${t.use}</p>
    <details><summary>指标公式 · ${t.tag}</summary><p>${t.formula}</p><p>${t.id}</p></details>`;
  renderChart();
}
function rangeStart(count){
 const periods=md().factors[selected].periods;
 const end=new Date(periods[periods.length-1].date+'T00:00:00Z'),day=end.getUTCDate();
 end.setUTCDate(1);end.setUTCMonth(end.getUTCMonth()-count);
 const lastDay=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0)).getUTCDate();
 end.setUTCDate(Math.min(day,lastDay));return end.toISOString().slice(0,10);
}
function visiblePeriods(count=months){return md().factors[selected].periods.filter(r=>r.date>=rangeStart(count));}
function rangeAvailable(count){return count===3||visiblePeriods(count).length>visiblePeriods(count===6?3:6).length;}

function renderChart(){
  if(!rangeAvailable(months)) months=rangeAvailable(6)?6:3;
  $$('[data-months]').forEach(b=>{
    b.disabled=!rangeAvailable(+b.dataset.months);
    pressed(b,+b.dataset.months===months);
    b.title=b.disabled?'此范围没有更多已核验的观察':'';
  });
  $('#history h3').textContent=current().name+' · '+unit()+'度比较';
  const rows=visiblePeriods(), last=rows.length-1;
  const all=factor(current()).periods;
  const from=rows[0].date,to=rows[last].date;
  const limited=all[0].date>rangeStart(months);
  const note=limited?'可用历史从 '+displayDate(all[0].date)+' 开始，未覆盖所选时长。':
    !rangeAvailable(12)?(!rangeAvailable(6)?'6 个月和近一年':'近一年')+'范围内没有更多记录。':'';
  const max=Math.max(1,...rows.map(r=>Math.abs(r.spread*100)));
  const scale=Math.ceil(max/(max<=4?1:max<=12?2:5))*(max<=4?1:max<=12?2:5);
  const middle=Math.floor(last/2);
  const dateTick=i=>`<span style="left:${100*(i+0.5)/rows.length}%">${rows[i].date.slice(5).replace('-','/')}</span>`;
  $('#chart').innerHTML=`<p class="coverage" role="status">观察起点　${displayDate(from)} – ${displayDate(to)} · ${rows.length} 期${note?'<br>'+note:''}</p>
    <div class="row plot-title"><span>收益差（百分点）</span><span class="legend"><span>领先</span><span>落后</span></span></div>
    <div class="graph">
      <div class="ticks" aria-hidden="true">${[scale,scale/2,0,-scale/2,-scale].map(n=>`<span>${n>0?'+':''}${n}</span>`).join('')}</div>
      <div id="plot" tabindex="0" role="slider" aria-label="${current().name}，左右方向键逐期查看收益差" aria-valuemin="1" aria-valuemax="${rows.length}">
      ${rows.map(r=>`<span class="column ${sign(r.spread)}" aria-hidden="true"><i style="height:${Math.abs(r.spread*100)/scale*50}%"></i></span>`).join('')}
      </div>
      <div class="axis" aria-hidden="true">${dateTick(0)}${last>2?dateTick(middle):''}${last?dateTick(last):''}</div>
    </div>
    <div class="readout"><button aria-label="上一期" id="prev">${icon('prev')}</button>
      <output id="reading-value"></output><button aria-label="下一期" id="next">${icon('next')}</button>
    </div>
    <p class="note">时间范围只改变历史图。每期用前一组收益减去后一组收益，已扣估算成本。</p>`;
  const plot=$('#plot');
  let index;
  function read(i){
    const next=Math.min(last,Math.max(i,0));
    if(next===index)return;
    plot.children[index]?.classList.remove('highlight');
    index=next;
    plot.children[index].classList.add('highlight');
    const r=rows[index];
    plot.setAttribute('aria-valuenow',index+1);
    plot.setAttribute('aria-valuetext',`${r.date} 分组，后续${diff(r.spread)}`);
    $('#reading-value').innerHTML=`<span>${displayDate(r.date)} 分组</span> <b class="${sign(r.spread)}">${diff(r.spread)}</b>`;
    $('#prev').setAttribute('aria-disabled',String(index===0));
    $('#next').setAttribute('aria-disabled',String(index===last));
  }
  function scrub(e){
    const rect=plot.getBoundingClientRect();
    read(Math.floor((e.clientX-rect.left)/rect.width*rows.length));
  }
  plot.onpointerdown=scrub;
  plot.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons) scrub(e);};
  plot.onkeydown=e=>{
    const keys={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index+1,ArrowDown:index-1,Home:0,End:last};
    if(Object.prototype.hasOwnProperty.call(keys,e.key)){e.preventDefault();read(keys[e.key]);}
  };
  $('#prev').onclick=()=>read(index-1);
  $('#next').onclick=()=>read(index+1);
  read(last);
}

function renderSelection(){
  const list=shown();
  if(list.length && !list.some(t=>t.id===selected))selected=list[0].id;
  renderList();
  if(list.length)renderStory();
}
function render(){
  renderDates();
  overview();
  renderSelection();
}
function wide(){return matchMedia('(min-width: 60rem)').matches;}
function go(hash,push=true){
  if(!['#overview','#explore','#story','#history','#reading','#method'].includes(hash))hash='#overview';
  if((hash==='#story'||hash==='#history') && $('#story').hidden){onlySaved=false;renderSelection();}
  if(hash==='#method')$('#method').open=true;
  if(push && location.hash!==hash)history.pushState(null,'',hash);
  const target=$(hash);
  (hash==='#method'?target.querySelector('summary'):target).focus({preventScroll:true});
  target.scrollIntoView({block:hash==='#method'?'center':'start'});
  setNav(hash);
}
function setNav(hash){
  $$('nav a').forEach(a=>{
    if(a.hash===(hash==='#method'?'#reading':hash==='#story'?'#explore':hash))a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
function markScroll(){
  if(!data || $('#app').hidden)return;
  const y=$('header').getBoundingClientRect().bottom+65;
  let hash='#overview';
  if($('#explore').getBoundingClientRect().top<=y)hash='#explore';
  if(!$('#story').hidden && $('#history').getBoundingClientRect().top<=y)hash='#history';
  if($('#reading').getBoundingClientRect().top<=y || innerHeight+scrollY>=document.documentElement.scrollHeight-3)hash='#reading';
  setNav(hash);
}
window.addEventListener('scroll',markScroll,{passive:true});
window.addEventListener('popstate',()=>{if(data)go(location.hash,false);});
document.addEventListener('click',e=>{
  if(!data || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(a){e.preventDefault();$('#toast').textContent='';go(a.hash);return;}
  const b=e.target.closest('button');
  if(!b || b.disabled)return;
  const {select,save,mode:frequency,months:range}=b.dataset;
  if(frequency && frequency!==mode){
    mode=frequency;
    render();
    $('#toast').textContent='';
  }else if(select){
    $('#toast').textContent='';
    const inList=!!b.closest('#list');
    if(!saved.includes(select)) onlySaved=false;
    selected=select;
    renderSelection();
    if(inList && wide()){
      $(`#list [data-select="${select}"]`).focus({preventScroll:true});
      const top=$('#story').getBoundingClientRect().top;
      if(top<$('header').offsetHeight || top>innerHeight*0.4)$('#story').scrollIntoView({block:'start'});
    }else go('#story');
  }else if(save){
    const inDetail=!!b.closest('#detail');
    const add=!saved.includes(save);
    saved=add?[...saved,save]:saved.filter(id=>id!==save);
    let persisted=true;
    try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{persisted=false;}
    if(onlySaved && !add && selected===save)renderSelection();
    else {
      renderList();
      const btn=$('#detail .save');
      if(btn && selected===save)btn.outerHTML=saveButton(current(),true);
    }
    if($('#story').hidden || (inDetail && onlySaved && !add))go('#explore',false);
    else ($(`${inDetail?'#detail':'#list'} [data-save="${save}"]`)||$(inDetail?'#detail .save':'#list .save'))?.focus({preventScroll:true});
    toast(persisted?(add?'已加入我的关注':'已取消关注'):'浏览器限制存储，变更仅本次有效');
  }else if(['all','show-saved','reset'].includes(b.id)){
    onlySaved=b.id==='show-saved';
    renderSelection();
    if(b.id==='reset')$('#all').focus();
  }else if(range){
    months=+range;
    renderChart();
  }else if(b.id==='data-note')go('#method');
});

// Keep the last usable release separate from the user's saved topics.
const cacheKey='factor-pulse-investor-release-v1';
const syncNote=$('#sync-note'), retry=$('#sync-retry'), message=$('#sync-message');
let refreshing=false;

function validDay(s){
  return typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
}
function validRelease(d){
  if(!validDay(d?.asOf) || typeof d.scope!=='string' ||
     (d.updatedAt && !Number.isFinite(Date.parse(d.updatedAt)))) return false;
  return ['weekly','monthly'].every(key=>{
    const m=d.modes?.[key], pending=d.pending?.[key]?.[0];
    if(!validDay(m?.end) || !validDay(m.settledThrough) || m.end>=m.settledThrough ||
       m.settledThrough>d.asOf || m.window!==(key==='weekly'?4:3))return false;
    if(pending && (!validDay(pending.signal)||!validDay(pending.end)))return false;
    return topics.every(t=>{
      const f=m.factors?.[t.id], rows=f?.periods;
      if(!Array.isArray(rows)||rows.length<m.window||rows[rows.length-1]?.date!==m.end ||
         !Number.isFinite(f.mean)||!Number.isInteger(f.positive))return false;
      if(!rows.every((r,i)=>validDay(r?.date)&&Number.isFinite(r.spread)&&
         (!i||rows[i-1].date<r.date)))return false;
      const recent=rows.slice(-m.window);
      return f.positive===recent.filter(r=>r.spread>0).length &&
        Math.abs(f.mean-recent.reduce((sum,r)=>sum+r.spread,0)/m.window)<1e-9;
    });
  });
}
function readRelease(read){
  try{
    const d=JSON.parse(read());
    return validRelease(d)?d:null;
  }catch{return null;}
}
function compareRelease(a,b){
  return a.asOf.localeCompare(b.asOf) ||
    (Date.parse(a.updatedAt)||0)-(Date.parse(b.updatedAt)||0);
}
function displayRelease(next){
  const previous=data;
  data=next;
  try{
    render();
  }catch(error){
    data=previous;
    if(previous)render();
    throw error;
  }
  $('#loading').hidden=true;
  $('#app').hidden=false;
  if(!previous && location.hash)go(location.hash,false);
  else markScroll();
}
function showProblem(reason){
  if(data){
    message.textContent=reason+'，当前显示 '+displayDate(data.asOf)+' 的已保存数据。';
    syncNote.hidden=false;
  }else{
    $('#loading').innerHTML='<h2></h2><p>没有可用的历史副本，请稍后重试。</p><button class="primary">重新加载</button>';
    $('#loading h2').textContent=reason;
    $('#loading button').onclick=refresh;
  }
}
async function refresh(){
  if(refreshing)return;
  refreshing=true;
  retry.disabled=true;
  retry.textContent='检查中…';
  if(!data)$('#loading').textContent='正在读取历史观察…';
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  let reason='暂时无法获取最新数据';
  try{
    const response=await fetch('./data.json',{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    reason='新数据不完整';
    const next=await response.json();
    if(!validRelease(next))throw Error('Invalid investor release');
    if(data && compareRelease(next,data)<0){
      showProblem('服务器返回了较早的版本');
      return;
    }
    reason='新数据暂时无法显示';
    // Keep chart selection and keyboard focus when this release is unchanged.
    if(!data || JSON.stringify(data)!==JSON.stringify(next))displayRelease(next);
    try{
      const stored=readRelease(()=>localStorage.getItem(cacheKey));
      if(!stored || compareRelease(next,stored)>=0)localStorage.setItem(cacheKey,JSON.stringify(next));
    }catch{ /* The deployed copy works even when storage is blocked. */ }
    if(!syncNote.hidden)toast('已核对，行情截至 '+displayDate(next.asOf));
    syncNote.hidden=true;
  }catch(error){
    showProblem(controller.signal.aborted?'检查更新超时':reason);
  }finally{
    clearTimeout(timeout);
    refreshing=false;
    retry.disabled=false;
    retry.textContent='重新获取';
  }
}
function start(){
  const offline=$('#snapshot');
  const bundled=readRelease(()=>(offline||$('#release-data')).textContent);
  const stored=offline?null:readRelease(()=>localStorage.getItem(cacheKey));
  const candidates=[stored,bundled].filter(Boolean).sort((a,b)=>compareRelease(b,a));
  for(const copy of candidates){
    try{displayRelease(copy);break;}catch{ /* Try the other independent copy. */ }
  }
  if(offline && data)return;
  retry.onclick=refresh;
  window.addEventListener('online',()=>{if(!data || !syncNote.hidden)refresh();});
  refresh();
}
start();
