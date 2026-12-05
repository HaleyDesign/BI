const treatmentDashboard = (() => {
  const leftColumn = document.querySelector('.treatment-left-column');
  const rightColumn = document.querySelector('.treatment-right-column');
  const geography = document.querySelector('#treatment-geography');
  const scrollRegion = document.querySelector('.treatment-right-scroll');
  const chartElements = {
    energy: document.querySelector('#treatment-energy-chart'),
    secondary: document.querySelector('#treatment-secondary-chart'),
    tertiary: document.querySelector('#treatment-tertiary-chart')
  };
  const charts = {};
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // Monthly demonstration records; all three charts use the same date range.
  const costs = [860,940,1710,1510,1620,1010,1200,1110,1000,1630,1510,1630,1020,1260,1420];
  const consumption = [2980,3310,5550,4920,5310,3480,4160,3820,3470,5300,4870,5350,3460,4250,4720];
  const secondary = [5.1,4.9,4.8,5.5,5.6,5.5,5.3,5.1,5.2,5.5,5.6,5.5,5.4,5.5,5.6];
  const tertiary = [7.5,7.2,7.1,7.8,7.9,7.7,7.5,7.4,7.6,7.9,8.0,7.9,7.8,7.9,8.0];
  const records = costs.map((cost,index) => ({
    date: new Date(Date.UTC(2024,index,24)).toISOString().slice(0,10),
    cost, consumption: consumption[index], secondary: secondary[index], tertiary: tertiary[index]
  }));
  let period = { start:'2024-01-24', end:'2025-03-24' };

  function visibleRecords() {
    return records.filter(row => row.date >= period.start && row.date <= period.end);
  }

  function emptyGraphic(rows) {
    return rows.length ? [] : [{type:'text',left:'center',top:'middle',style:{text:'No sample data for this period',fill:'#6d6d6d',font:'10px Manrope, sans-serif'}}];
  }

  function chartFor(key) {
    return charts[key] ??= echarts.init(chartElements[key],null,{renderer:'canvas'});
  }

  // Shared Overview-style white card for all three ECharts charts on this stage.
  // It lives on <body> with the max z-index, floats above every dashboard layer and
  // sits 12px above the cursor, clamped to the viewport rather than the chart section.
  function floatingTooltip(element,formatter) {
    return {
      ...tooltipBase,
      hideDelay:0,
      trigger:'axis',
      confine:false,
      position:(point,_params,_dom,_rect,size)=>{
        const [width,height]=size.contentSize;
        const bounds=element.getBoundingClientRect();
        // The dashboard is CSS-scaled: ECharts' point is in unscaled chart pixels,
        // and it multiplies the coordinates we return by the same factor.
        const scaleX=bounds.width/(element.offsetWidth||bounds.width)||1;
        const scaleY=bounds.height/(element.offsetHeight||bounds.height)||1;
        const cursorX=bounds.left+point[0]*scaleX;
        const cursorY=bounds.top+point[1]*scaleY;
        const edge=8,gap=12;
        const left=Math.max(edge,Math.min(cursorX-width/2,window.innerWidth-width-edge));
        let top=cursorY-height-gap;
        if(top<edge)top=cursorY+gap;
        top=Math.max(edge,Math.min(top,window.innerHeight-height-edge));
        return [(left-bounds.left)/scaleX,(top-bounds.top)/scaleY];
      },
      axisPointer:{type:'line',snap:true,lineStyle:{color:'#ff5f00',width:1,opacity:.7}},
      formatter
    };
  }

  function axisDate(value) {
    const [year,month,day]=String(value).split('-');
    return year&&month&&day?`${month}/${day}/${year}`:value;
  }

  function cardRows(date,items) {
    const rows=items.map(({label,color,value})=>`
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px">
        <span style="color:#6d6d6d"><i style="display:inline-block;width:6px;height:6px;border-radius:2px;background:${color};margin-right:5px;vertical-align:0"></i>${label}</span>
        <strong style="white-space:nowrap">${value}</strong>
      </div>`).join('');
    return `<div style="${tooltipStyle}"><div style="color:#6d6d6d">${date}</div>${rows}</div>`;
  }

  const energyFormatter=(params)=>{
    const items=Array.isArray(params)?params:[params];
    if(!items.length)return '';
    return cardRows(axisDate(items[0].axisValue),items.map(item=>{
      const isCost=item.seriesIndex===0;
      return {label:isCost?'Energy Cost':'Energy Consumption',color:isCost?'#5fc8ff':'#ff5f00',
        value:`${Number(item.value).toLocaleString('en-US')} ${isCost?'SAR':'kWh'}`};
    }));
  };

  function renderEnergy(rows) {
    const costName = 'Total Energy Cost with Wastewater Treatment Services';
    const useName = 'Total Energy Consumption with Wastewater Treatment Services';
    chartEntrance.render(chartFor('energy'), {
      animation:false,
      textStyle:{fontFamily:'Manrope'},
      grid:{left:46,right:48,top:4,bottom:64},
      legend:{bottom:0,left:'center',orient:'vertical',itemGap:6,itemWidth:10,itemHeight:5,textStyle:{fontFamily:'Manrope',fontSize:11,color:'#6d6d6d'},data:[costName,useName]},
      tooltip:floatingTooltip(chartElements.energy,energyFormatter),
      xAxis:{type:'category',data:rows.map(row => row.date),axisTick:{show:false},axisLine:{lineStyle:{color:'#999'}},axisLabel:{color:'#6d6d6d',fontFamily:'Manrope',fontSize:9,lineHeight:10,interval:0,rich:{month:{fontSize:9,lineHeight:10},year:{fontSize:6,lineHeight:8,color:'#999'}},formatter:(date,index) => { const month=monthNames[Number(date.slice(5,7))-1]; return index===0 || date.slice(5,7)==='01' ? `{month|${month}}\n{year|${date.slice(0,4)}}` : month; }}},
      yAxis:[
        {type:'value',min:0,max:1800,interval:900,axisLabel:{fontSize:11,color:'#6d6d6d',formatter:value=>value===0?'(SAR)0':value},splitLine:{lineStyle:{color:'rgba(109,109,109,.12)'}}},
        {type:'value',min:0,max:6000,interval:3000,axisLabel:{fontSize:11,color:'#6d6d6d',formatter:value=>value===0?'0(kWh)':value},splitLine:{show:false}}
      ],
      graphic:emptyGraphic(rows),
      series:[
        {name:costName,type:'bar',yAxisIndex:0,barMaxWidth:18,data:rows.map(row=>row.cost),itemStyle:{color:'#5fc8ff'}},
        {name:useName,type:'line',yAxisIndex:1,data:rows.map(row=>row.consumption),symbol:'circle',symbolSize:5,lineStyle:{color:'#ff5f00',width:1.5},itemStyle:{color:'#fff',borderColor:'#ff5f00',borderWidth:1.5}}
      ]
    },true);
  }

  function renderTrend(key,rows,color,name) {
    chartEntrance.render(chartFor(key), {
      animation:false,
      grid:{left:2,right:3,top:22,bottom:12},
      xAxis:{type:'category',show:false,boundaryGap:false,data:rows.map(row=>row.date)},
      yAxis:{type:'value',show:false,scale:true},
      tooltip:floatingTooltip(chartElements[key],params => {
        const item=Array.isArray(params)?params[0]:params;
        return item ? cardRows(axisDate(item.axisValue),[{label:name,color,value:`${Number(item.value).toFixed(2)}M m³`}]) : '';
      }),
      graphic:emptyGraphic(rows),
      series:[{name,type:'line',smooth:.42,data:rows.map(row=>row[key]),showSymbol:rows.length===1,symbol:'circle',symbolSize:7,lineStyle:{color,width:1.8},itemStyle:{color:'#fff',borderColor:color,borderWidth:1.5},areaStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:color+'66'},{offset:1,color:color+'00'}])}}]
    },true);
  }

  function renderCharts() {
    if (rightColumn.hidden) return;
    const rows = visibleRecords();
    renderEnergy(rows);
    renderTrend('secondary',rows,'#1971e5','Volume treated up to secondary');
    renderTrend('tertiary',rows,'#5fc8ff','Volume treated to at least tertiary');
  }

  function close() {
    Object.values(charts).forEach(chart => chart.dispatchAction({type:'hideTip'}));
  }

  document.querySelector('#treatment-overview').addEventListener('click',() => {
    setDashboardStage('overview');
    document.querySelector('.chain-card--treatment').focus({preventScroll:true});
  });
  document.querySelector('#treatment-print').addEventListener('click',() => window.print());
  document.querySelector('.treatment-alert-card [data-region]').addEventListener('click',event => {
    event.preventDefault();
    const region = document.querySelector(`.map-region[data-region="${event.currentTarget.dataset.region}"]`);
    if (region) zoomToRegion(region);
  });
  scrollRegion.addEventListener('scroll',close,{passive:true});

  return {
    setActive(active) {
      leftColumn.hidden = rightColumn.hidden = !active;
      if (active) {
        renderCharts();
        Object.values(charts).forEach(chart => chart.resize());
      } else close();
    },
    setRegion(region) {
      geography.textContent = region ? `Saudi Arabia / ${region}` : 'Saudi Arabia';
      close();
    },
    setPeriod(next) { period = {...next}; renderCharts(); },
    resize() { if (!rightColumn.hidden) Object.values(charts).forEach(chart => chart.resize()); },
    close
  };
})();
