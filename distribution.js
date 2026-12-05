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
      tooltip:{...tooltipBase,trigger:'axis',confine:true},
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
