const distributionDashboard = (() => {
  const leftColumn = document.querySelector('.distribution-left-column');
  const rightColumn = document.querySelector('.distribution-right-column');
  const chartElement = document.querySelector('#distribution-volume-chart');
  const geography = document.querySelector('#distribution-geography');
  const dates = ['2025-01-24','2025-01-31','2025-02-07','2025-02-14','2025-02-21','2025-02-28','2025-03-07','2025-03-14','2025-03-24'];
  const series = [
    { name:'Total into', color:'#1971e5', values:[7.55,7.58,7.61,7.59,7.63,7.62,7.65,7.64,7.66] },
    { name:'Total by', color:'#009e73', values:[6.72,6.69,6.74,6.71,6.70,6.75,6.73,6.78,6.76] },
    { name:'Total from', color:'#5fc8ff', values:[5.88,5.90,5.86,5.91,5.89,5.92,5.90,5.95,5.93] }
  ];
  let chart = null;
  let period = { start:'2024-01-24', end:'2025-03-24' };

  function visibleRows() {
    return dates.map((date,index)=>({date,index})).filter(({date})=>date>=period.start&&date<=period.end);
  }

  function renderChart() {
    if(rightColumn.hidden)return;
    const rows=visibleRows();
    chart ??= echarts.init(chartElement,null,{renderer:'canvas'});
    chartEntrance.render(chart, {
      animation:false,
      color:series.map(item=>item.color),
      grid:{left:42,right:8,top:6,bottom:40},
      legend:{bottom:0,itemWidth:10,itemHeight:3,itemGap:12,textStyle:{color:'#6d6d6d',fontFamily:'Manrope',fontSize:10},data:series.map(item=>item.name)},
      // Same Overview-style white card as the Production/Storage charts: it lives on
      // <body> with the max z-index and floats above every dashboard layer, 12px above
      // the cursor, clamped to the viewport instead of being pinned inside the section.
      tooltip:{
        ...tooltipBase,
        trigger:'axis',
        confine:false,
        position:(point,_params,_dom,_rect,size)=>{
          const [width,height]=size.contentSize;
          const bounds=chartElement.getBoundingClientRect();
          // The dashboard is CSS-scaled: ECharts' point is in unscaled chart pixels,
          // while bounds and the cursor are viewport pixels. ECharts applies the same
          // factor to the coordinates we return, so convert back to chart-local values.
          const scaleX=bounds.width/(chartElement.offsetWidth||bounds.width)||1;
          const scaleY=bounds.height/(chartElement.offsetHeight||bounds.height)||1;
          const cursorX=bounds.left+point[0]*scaleX;
          const cursorY=bounds.top+point[1]*scaleY;
          const edge=8;
          const gap=12;
          const left=Math.max(edge,Math.min(cursorX-width/2,window.innerWidth-width-edge));
          let top=cursorY-height-gap;
          if(top<edge)top=cursorY+gap;
          top=Math.max(edge,Math.min(top,window.innerHeight-height-edge));
          return [(left-bounds.left)/scaleX,(top-bounds.top)/scaleY];
        },
        axisPointer:{type:'line',snap:true,lineStyle:{color:'#ff5f00',width:1,opacity:.7}},
        formatter:(params)=>{
          const items=Array.isArray(params)?params:[params];
          if(!items.length)return '';
          const [year,month,day]=String(items[0].axisValue).split('-');
          const date=year&&month&&day?`${month}/${day}/${year}`:items[0].axisValue;
          const rows=items.map(item=>`
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px">
              <span style="color:#6d6d6d"><i style="display:inline-block;width:6px;height:6px;border-radius:2px;background:${item.color};margin-right:5px;vertical-align:0"></i>${item.seriesName}</span>
              <strong style="white-space:nowrap">${Number(item.value).toFixed(2)}M m³</strong>
            </div>`).join('');
          return `<div style="${tooltipStyle}"><div style="color:#6d6d6d">${date}</div>${rows}</div>`;
        }
      },
      xAxis:{
        type:'category',boundaryGap:true,data:rows.map(({date})=>date),
        axisLine:{lineStyle:{color:'#999'}},axisTick:{show:false},
        axisLabel:{color:'#6d6d6d',fontSize:10,showMinLabel:true,showMaxLabel:true,interval:3,
          formatter:(value,index)=>index===0?formatPeriodDate(value):formatPeriodShortDate(value)}
      },
      yAxis:{type:'value',min:4,max:8,interval:4,axisLine:{show:false},axisTick:{show:false},
        axisLabel:{color:'#6d6d6d',fontSize:9,formatter:value=>value===8?'8M':value===4?'4M(m³)':''},
        splitLine:{lineStyle:{color:'rgba(109,109,109,.14)'}}},
      graphic:rows.length?[]:[{type:'text',left:'center',top:'middle',style:{text:'No sample data for this period',fill:'#6d6d6d',font:'12px Manrope, sans-serif'}}],
      series:series.map(item=>({name:item.name,type:'line',symbol:'none',smooth:.15,
        data:rows.map(({index})=>item.values[index]),lineStyle:{width:1.6}}))
    },true);
  }

  document.querySelector('#distribution-overview').addEventListener('click',()=>{
    setDashboardStage('overview');
    document.querySelector('.chain-card--distribution').focus({preventScroll:true});
  });
  document.querySelector('#distribution-print').addEventListener('click',()=>window.print());
  document.querySelector('.distribution-right-scroll').addEventListener('scroll',()=>{
    // The floating tooltip lives on <body>; hide it when the chart scrolls away.
    chart?.dispatchAction({type:'hideTip'});
  });

  return {
    setActive(active) {
      leftColumn.hidden=rightColumn.hidden=!active;
      if(active)renderChart();
      else chart?.dispatchAction({type:'hideTip'});
    },
    setRegion(region) { geography.textContent=region?'Saudi Arabia / '+region:'Saudi Arabia'; },
    setPeriod(nextPeriod) { period={...nextPeriod};renderChart(); },
    escape() { return false; },
    resize() { if(!rightColumn.hidden)chart?.resize(); }
  };
})();
